import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUsers, saveUsers, getTasks, saveTasks } from '@/lib/db';

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('id');
    
    if (userId === session.id) {
      return NextResponse.json({ error: 'Cannot delete yourself' }, { status: 400 });
    }

    let users = await getUsers();
    const initialUsersLength = users.length;
    users = users.filter((u: { id: string }) => u.id !== userId);
    
    if (users.length === initialUsersLength) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    await saveUsers(users);

    // Cascade delete tasks
    let tasks = await getTasks();
    tasks = tasks.filter((t: { userId: string }) => t.userId !== userId);
    await saveTasks(tasks);

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { id, role } = body;

    if (id === session.id) {
      return NextResponse.json({ error: 'Cannot change your own role' }, { status: 400 });
    }

    const users = await getUsers();
    const userIndex = users.findIndex((u: { id: string }) => u.id === id);

    if (userIndex !== -1) {
      users[userIndex].role = role;
      await saveUsers(users);
      return NextResponse.json({ success: true, role });
    }

    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}
