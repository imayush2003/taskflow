import { promises as fs } from 'fs';
import path from 'path';
import mysql from 'mysql2/promise';

const dbPathTasks = path.join(process.cwd(), 'tasks.json');
const dbPathUsers = path.join(process.cwd(), 'users.json');

// MySQL / MariaDB Pool Singleton
let mysqlPool: mysql.Pool | null = null;

async function getMysqlPool() {
  const uri = process.env.MYSQL_URI;
  if (!uri) return null;
  
  if (!mysqlPool) {
    mysqlPool = mysql.createPool(uri);
    
    // Auto-create tables if they don't exist
    await mysqlPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(255) PRIMARY KEY,
        username VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        name VARCHAR(255),
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) DEFAULT 'user'
      )
    `);

    await mysqlPool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id VARCHAR(255) PRIMARY KEY,
        userId VARCHAR(255) NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        completed BOOLEAN DEFAULT FALSE,
        priority VARCHAR(50) DEFAULT 'medium',
        category VARCHAR(50),
        dueDate VARCHAR(255),
        createdAt BIGINT NOT NULL
      )
    `);
    console.log('Connected to MySQL/MariaDB successfully!');
  }
  return mysqlPool;
}

// File-based fallback methods
async function readDb(p: string) {
  try {
    const data = await fs.readFile(p, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeDb(p: string, data: unknown) {
  await fs.writeFile(p, JSON.stringify(data, null, 2), 'utf8');
}

// Universal Getters
export async function getTasks() {
  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query('SELECT * FROM tasks');
    return (rows as Array<{ completed: number, [key: string]: unknown }>).map(r => ({
      ...r,
      completed: r.completed === 1 // Convert TINYINT(1) back to boolean
    }));
  }
  return readDb(dbPathTasks);
}

export async function getUsers() {
  const pool = await getMysqlPool();
  if (pool) {
    const [rows] = await pool.query('SELECT * FROM users');
    return rows;
  }
  return readDb(dbPathUsers);
}

// Universal Setters (Adapter Pattern)
export async function saveTasks(tasks: Array<{ id: string; userId: string; title: string; description?: string; completed: boolean; priority?: string; category?: string; dueDate?: string; createdAt: number }>) {
  const pool = await getMysqlPool();
  if (pool) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('DELETE FROM tasks');
      
      if (tasks.length > 0) {
        const values = tasks.map(t => [
          t.id, t.userId, t.title, t.description || '', t.completed ? 1 : 0, 
          t.priority || 'medium', t.category || '', t.dueDate || '', t.createdAt
        ]);
        await connection.query(`
          INSERT INTO tasks (id, userId, title, description, completed, priority, category, dueDate, createdAt)
          VALUES ?
        `, [values]);
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    return;
  }
  return writeDb(dbPathTasks, tasks);
}

export async function saveUsers(users: Array<{ id: string; username: string; email?: string; name?: string; password?: string; role?: string }>) {
  const pool = await getMysqlPool();
  if (pool) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      await connection.query('DELETE FROM users');
      
      if (users.length > 0) {
        const values = users.map(u => [
          u.id, u.username, u.email || '', u.name || '', u.password, u.role || 'user'
        ]);
        await connection.query(`
          INSERT INTO users (id, username, email, name, password, role)
          VALUES ?
        `, [values]);
      }
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
    return;
  }
  return writeDb(dbPathUsers, users);
}
