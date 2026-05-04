import { NextResponse } from 'next/server';
import { getTasks, saveTasks } from '@/lib/db';
import { getSession } from '@/lib/auth';
import crypto from 'crypto';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  dueDate?: string;
  createdAt: number;
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const allTasks = await getTasks();
  const tasks = allTasks.filter((t: Task) => t.userId === session.id);
  tasks.sort((a: Task, b: Task) => b.createdAt - a.createdAt);
  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const newTask: Task = {
      id: crypto.randomUUID(),
      userId: session.id,
      title: body.title,
      description: body.description || '',
      completed: false,
      priority: body.priority || 'medium',
      category: body.category || '',
      dueDate: body.dueDate || undefined,
      createdAt: Date.now(),
    };
    
    const tasks = await getTasks();
    tasks.push(newTask);
    await saveTasks(tasks);
    
    return NextResponse.json(newTask, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create task' }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { id, ...updates } = body;
    
    const tasks = await getTasks();
    const taskIndex = tasks.findIndex((t: Task) => t.id === id && t.userId === session.id);
    
    if (taskIndex !== -1) {
      tasks[taskIndex] = { ...tasks[taskIndex], ...updates };
      await saveTasks(tasks);
      return NextResponse.json(tasks[taskIndex]);
    }
    
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Failed to update task' }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const clearCompleted = searchParams.get('clearCompleted');
    
    let tasks = await getTasks();
    
    if (clearCompleted === 'true') {
      const initialLength = tasks.length;
      tasks = tasks.filter((t: Task) => !(t.userId === session.id && t.completed));
      if (tasks.length !== initialLength) {
        await saveTasks(tasks);
      }
      return NextResponse.json({ success: true });
    }
    
    const taskIndex = tasks.findIndex((t: Task) => t.id === id && t.userId === session.id);
    if (taskIndex !== -1) {
      tasks.splice(taskIndex, 1);
      await saveTasks(tasks);
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: 'Task not found' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 400 });
  }
}
