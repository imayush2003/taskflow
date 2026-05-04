'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, ArrowRight, Mail, Type } from 'lucide-react';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const body = isLogin 
        ? { username, password } 
        : { username, password, passwordConfirm, email, name };
        
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      router.push('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '440px', padding: '2.5rem' }}>
        <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h1>TaskFlow</h1>
          <p className="subtitle">
            {isLogin ? 'Welcome back. Sign in to continue.' : 'Create an account to get started.'}
          </p>
        </header>

        {error && (
          <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '0.8rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.9rem', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          
          {!isLogin && (
            <>
              <div className="task-form" style={{ margin: 0, padding: '0.75rem 1rem' }}>
                <div className="input-group" style={{ alignItems: 'center' }}>
                  <Type size={18} className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
                  <input
                    type="text"
                    className="task-input"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required={!isLogin}
                  />
                </div>
              </div>
              
              <div className="task-form" style={{ margin: 0, padding: '0.75rem 1rem' }}>
                <div className="input-group" style={{ alignItems: 'center' }}>
                  <Mail size={18} className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
                  <input
                    type="email"
                    className="task-input"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required={!isLogin}
                  />
                </div>
              </div>
            </>
          )}

          <div className="task-form" style={{ margin: 0, padding: '0.75rem 1rem' }}>
            <div className="input-group" style={{ alignItems: 'center' }}>
              <User size={18} className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="text"
                className="task-input"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="task-form" style={{ margin: 0, padding: '0.75rem 1rem' }}>
            <div className="input-group" style={{ alignItems: 'center' }}>
              <Lock size={18} className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
              <input
                type="password"
                className="task-input"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>
          
          {!isLogin && (
            <div className="task-form" style={{ margin: 0, padding: '0.75rem 1rem' }}>
              <div className="input-group" style={{ alignItems: 'center' }}>
                <Lock size={18} className="text-secondary" style={{ color: 'var(--text-secondary)' }} />
                <input
                  type="password"
                  className="task-input"
                  placeholder="Confirm Password"
                  value={passwordConfirm}
                  onChange={(e) => setPasswordConfirm(e.target.value)}
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <button type="submit" className="add-btn" style={{ width: '100%', padding: '0.85rem', marginTop: '0.5rem', justifyContent: 'center' }} disabled={loading}>
            {loading ? 'Please wait...' : isLogin ? 'Sign In' : 'Create Account'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <div style={{ marginTop: '2rem', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            type="button" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }} 
            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', textDecoration: 'underline', cursor: 'pointer', fontWeight: 500, fontFamily: 'inherit' }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </div>

        {isLogin && (
          <div style={{ marginTop: '1.5rem', textAlign: 'center', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <button 
              type="button" 
              onClick={() => router.push('/admin/login')} 
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 500 }}
            >
              Secure Admin Login
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
