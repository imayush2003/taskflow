import { NextResponse } from 'next/server';
import { getUsers } from '@/lib/db';
import { encrypt } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();
    const users = await getUsers();
    const user = users.find((u: { username: string, password?: string, id: string, role?: string }) => u.username === username && u.password === password);
    
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });

    const role = user.role || 'user'; // Fallback for old users
    const session = await encrypt({ id: user.id, username: user.username, role });
    const cookieStore = await cookies();
    cookieStore.set('session', session, { httpOnly: true, secure: process.env.NODE_ENV === 'production', path: '/' });

    return NextResponse.json({ success: true, user: { id: user.id, username: user.username, role } });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
