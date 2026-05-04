import { NextResponse } from 'next/server';
import { getUsers, saveUsers } from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';
import crypto from 'crypto';

export async function POST(request: Request) {
  try {
    const { username, email, name, password, passwordConfirm } = await request.json();
    
    if (!username || !email || !name || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }
    
    if (password !== passwordConfirm) {
      return NextResponse.json({ error: 'Passwords do not match' }, { status: 400 });
    }
    
    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const users = await getUsers();
    if (users.find((u: { username: string, email?: string }) => u.username === username || u.email === email)) {
      return NextResponse.json({ error: 'Username or email already exists' }, { status: 400 });
    }

    // First user or username 'admin' is automatically admin
    const role = (users.length === 0 || username.toLowerCase() === 'admin') ? 'admin' : 'user';

    const id = crypto.randomUUID();
    users.push({ id, username, email, name, password, role });
    await saveUsers(users);

    const session = await encrypt({ id, username, role });
    const cookieStore = await cookies();
    cookieStore.set('session', session, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });

    return NextResponse.json({ success: true, user: { id, username, role } });
  } catch {
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
