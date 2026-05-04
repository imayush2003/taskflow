'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield, Lock, User, ArrowRight } from 'lucide-react';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      // Explicitly check for admin role
      if (data.user.role !== 'admin') {
        // Log them out immediately if they are not an admin to clear the session
        await fetch('/api/auth/logout', { method: 'POST' });
        throw new Error('Access denied. Administrator privileges required.');
      }

      router.push('/admin');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '400px', padding: '2.5rem', borderTop: '4px solid var(--danger)' }}>
        <header style={{ marginBottom: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ background: 'var(--danger-light)', padding: '1rem', borderRadius: '50%', marginBottom: '1rem' }}>
            <Shield size={32} style={{ color: 'var(--danger)' }} />
          </div>
          <h1>Admin Portal</h1>
          <p className="subtitle">
            Secure access for administrators only.
          </p>
        </header>

        {error && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '0.8rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div className="task-form" style={{ margin: 0, padding: '1rem' }}>
            <div className="input-group">
              <User className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="task-input"
                placeholder="Admin Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="task-form" style={{ margin: 0, padding: '1rem' }}>
            <div className="input-group">
              <Lock className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="password"
                className="task-input"
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="add-btn" style={{ width: '100%', padding: '1rem', marginTop: '0.5rem', justifyContent: 'center', background: 'var(--danger)' }} disabled={loading}>
            {loading ? 'Authenticating...' : 'Secure Login'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>
        
        <div style={{ marginTop: '2rem', textAlign: 'center' }}>
          <button 
            type="button" 
            onClick={() => router.push('/login')} 
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem' }}
          >
            ← Return to Standard Login
          </button>
        </div>
      </div>
    </main>
  );
}
