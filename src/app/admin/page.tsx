'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Users, CheckSquare, ListTodo, ArrowLeft, Download, Trash2, UserPlus } from 'lucide-react';
import Link from 'next/link';

interface UserData {
  id: string;
  username: string;
  email?: string;
  name?: string;
  role: string;
  taskCount: number;
}

interface Stats {
  totalUsers: number;
  totalTasks: number;
  completedTasks: number;
}

export default function AdminPanel() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        const res = await fetch('/api/admin/stats');
        if (res.status === 403 || res.status === 401) {
          router.push('/');
          return;
        }
        const data = await res.json();
        setUsers(data.users);
        setStats(data.stats);
      } catch (error) {
        console.error('Failed to fetch admin stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchAdminData();
  }, [router]);

  const deleteUser = async (id: string) => {
    if (!confirm('Are you sure you want to completely delete this user and all their tasks? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/admin/users?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== id));
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const promoteUser = async (id: string) => {
    if (!confirm('Promote this user to Admin?')) return;
    try {
      const res = await fetch('/api/admin/users', { 
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role: 'admin' })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === id ? { ...u, role: 'admin' } : u));
      } else {
        const data = await res.json();
        alert(data.error);
      }
    } catch (error) {
      console.error('Failed to promote user:', error);
    }
  };

  if (loading) {
    return (
      <main className="app-container" style={{ maxWidth: '800px' }}>
        <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="loading">
            <div className="spinner"></div>
            Loading Admin Data...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="app-container" style={{ maxWidth: '800px' }}>
      <div className="glass-panel">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
              <Shield size={28} style={{ color: 'var(--danger)' }} />
              <h1 style={{ margin: 0 }}>Admin Dashboard</h1>
            </div>
            <p className="subtitle">Overview of platform usage and users.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <a 
              href="/api/admin/export" 
              download
              className="priority-btn"
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', background: 'var(--surface)', color: 'var(--text-primary)' }}
            >
              <Download size={16} /> Export Data
            </a>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>
              <ArrowLeft size={16} /> Back to App
            </Link>
          </div>
        </header>

        {stats && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            <div className="task-form" style={{ margin: 0, padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={24} style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalUsers}</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Users</div>
            </div>
            <div className="task-form" style={{ margin: 0, padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <ListTodo size={24} style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.totalTasks}</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Total Tasks</div>
            </div>
            <div className="task-form" style={{ margin: 0, padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <CheckSquare size={24} style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '2rem', fontWeight: 700, color: 'var(--text-primary)' }}>{stats.completedTasks}</div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Completed Tasks</div>
            </div>
          </div>
        )}

        <h3 style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>Registered Users</h3>
        <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: '8px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'var(--surface-hover)', borderBottom: '1px solid var(--border)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Username</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Name</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Email</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem' }}>Role</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem', textAlign: 'right' }}>Tasks</th>
                <th style={{ padding: '1rem', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '0.9rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem', fontSize: '0.95rem', fontWeight: 500 }}>{u.username}</td>
                  <td style={{ padding: '1rem', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{u.name || '-'}</td>
                  <td style={{ padding: '1rem', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{u.email || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ 
                      background: u.role === 'admin' ? 'var(--danger-light)' : 'var(--accent-light)', 
                      color: u.role === 'admin' ? 'var(--danger)' : 'var(--text-primary)', 
                      padding: '0.2rem 0.5rem', 
                      borderRadius: '4px', 
                      fontSize: '0.8rem', 
                      fontWeight: 500 
                    }}>
                      {u.role.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 500 }}>{u.taskCount}</td>
                  <td style={{ padding: '1rem', textAlign: 'right' }}>
                    {u.role !== 'admin' && (
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => promoteUser(u.id)}
                          title="Promote to Admin"
                          style={{ background: 'none', border: 'none', color: 'var(--success)', cursor: 'pointer', padding: '0.25rem' }}
                        >
                          <UserPlus size={16} />
                        </button>
                        <button 
                          onClick={() => deleteUser(u.id)}
                          title="Delete User"
                          style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
