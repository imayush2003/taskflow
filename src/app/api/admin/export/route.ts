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

  const exportData = {
    exportedAt: new Date().toISOString(),
    users: users.map((u: { id: string; username: string; email?: string; name?: string; role?: string }) => ({
      id: u.id,
      username: u.username,
      email: u.email,
      name: u.name,
      role: u.role || 'user'
    })),
    tasks
  };

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    headers: {
      'Content-Disposition': 'attachment; filename="taskflow-export.json"',
      'Content-Type': 'application/json',
    },
  });
}
