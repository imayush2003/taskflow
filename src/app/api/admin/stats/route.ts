import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUsers, getTasks } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
  }

  const users = await getUsers();
  const tasks = await getTasks();

  const safeUsers = users.map((u: { id: string; username: string; email?: string; name?: string; role?: string }) => ({
    id: u.id,
    username: u.username,
    email: u.email,
    name: u.name,
    role: u.role || 'user',
    taskCount: tasks.filter((t: { userId: string; completed: boolean }) => t.userId === u.id).length
  }));

  const stats = {
    totalUsers: users.length,
    totalTasks: tasks.length,
    completedTasks: tasks.filter((t: { completed: boolean }) => t.completed).length,
  };

  return NextResponse.json({ users: safeUsers, stats });
}
