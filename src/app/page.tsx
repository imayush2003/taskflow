'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Check, Trash2, Plus, Calendar, Info, LogOut, Search, Tag, Edit2, X, Clock } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  category?: string;
  dueDate?: string;
  createdAt: number;
}

interface User {
  id: string;
  username: string;
  role?: string;
}

type FilterType = 'all' | 'active' | 'completed';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [newTask, setNewTask] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [category, setCategory] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [sortOption, setSortOption] = useState<'dateDesc' | 'dateAsc' | 'priority'>('dateDesc');
  const [loading, setLoading] = useState(true);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const router = useRouter();

  const fetchTasks = async () => {
    try {
      const res = await fetch('/api/tasks');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUser = async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = await res.json();
      if (!data.user) {
        router.push('/login');
      } else {
        setUser(data.user);
      }
    } catch {
      router.push('/login');
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect, react-hooks/exhaustive-deps
    fetchUser().then(() => fetchTasks());
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  const addTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          title: newTask, 
          description, 
          priority, 
          category: category.trim(), 
          dueDate: dueDate || undefined 
        }),
      });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      const data = await res.json();
      setTasks([data, ...tasks]); // Add to top
      setNewTask('');
      setDescription('');
      setPriority('medium');
      setCategory('');
      setDueDate('');
      setShowDetails(false);
    } catch (error) {
      console.error('Failed to add task:', error);
    }
  };

  const saveEdit = async (id: string) => {
    if (!editTitle.trim()) return;
    try {
      setTasks(tasks.map(t => t.id === id ? { ...t, title: editTitle, description: editDesc } : t));
      setEditingId(null);
      await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title: editTitle, description: editDesc }),
      });
    } catch (error) {
      console.error('Failed to update task:', error);
      fetchTasks();
    }
  };

  const toggleTask = async (id: string, completed: boolean) => {
    try {
      setTasks(tasks.map(t => t.id === id ? { ...t, completed: !completed } : t));
      
      const res = await fetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, completed: !completed }),
      });
      if (res.status === 401) router.push('/login');
    } catch (error) {
      console.error('Failed to update task:', error);
      fetchTasks();
    }
  };

  const deleteTask = async (id: string) => {
    try {
      setTasks(tasks.filter(t => t.id !== id));
      const res = await fetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
      if (res.status === 401) router.push('/login');
    } catch (error) {
      console.error('Failed to delete task:', error);
      fetchTasks();
    }
  };

  const clearCompleted = async () => {
    if (!confirm('Are you sure you want to delete all completed tasks?')) return;
    try {
      setTasks(tasks.filter(t => !t.completed));
      await fetch('/api/tasks?clearCompleted=true', { method: 'DELETE' });
    } catch (error) {
      console.error('Failed to clear completed tasks:', error);
      fetchTasks();
    }
  };

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase()));
    
    if (!matchesSearch) return false;
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  }).sort((a, b) => {
    if (sortOption === 'dateDesc') return b.createdAt - a.createdAt;
    if (sortOption === 'dateAsc') return a.createdAt - b.createdAt;
    if (sortOption === 'priority') {
      const p = { high: 3, medium: 2, low: 1 };
      return p[b.priority] - p[a.priority];
    }
    return 0;
  });

  const hasCompletedTasks = tasks.some(t => t.completed);

  if (!user || loading) {
    return (
      <main className="app-container">
        <div className="glass-panel" style={{ minHeight: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="loading">
            <div className="spinner"></div>
            Loading...
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="app-container">
      <div className="glass-panel">
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <h1 style={{ margin: 0 }}>TaskFlow</h1>
              {user.role === 'admin' && (
                <button 
                  onClick={() => router.push('/admin')} 
                  style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: 'none', padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: 600, cursor: 'pointer' }}
                >
                  ADMIN PANEL
                </button>
              )}
            </div>
            <p className="subtitle">Hello, {user.username}. Manage your tasks elegantly.</p>
          </div>
          <button 
            onClick={handleLogout}
            className="priority-btn" 
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <LogOut size={16} /> Logout
          </button>
        </header>

        {/* Search Bar */}
        <div className="task-form" style={{ padding: '0.75rem 1rem', marginBottom: '1.5rem', flexDirection: 'row', alignItems: 'center', gap: '0.75rem' }}>
          <Search size={18} style={{ color: 'var(--text-secondary)' }} />
          <input
            type="text"
            className="task-input"
            placeholder="Search tasks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <form className="task-form" onSubmit={addTask}>
          <div className="input-group">
            <Plus className="text-secondary" style={{ color: 'var(--text-secondary)', marginTop: '2px', alignSelf: 'center' }} />
            <input
              type="text"
              className="task-input"
              placeholder="What needs to be done?"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onFocus={() => setShowDetails(true)}
            />
            {showDetails && (
              <button 
                type="button" 
                onClick={() => setShowDetails(false)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
              >
                <X size={18} />
              </button>
            )}
          </div>
          
          {showDetails && (
            <div style={{ animation: 'slideIn 0.15s ease' }}>
              <textarea
                className="task-textarea"
                placeholder="Add details or notes (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                style={{ width: '100%', marginBottom: '1rem', marginTop: '1rem' }}
              />
              
              <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--accent-light)', padding: '0.25rem 0.5rem', borderRadius: '6px' }}>
                  <Tag size={14} style={{ color: 'var(--text-secondary)' }} />
                  <input 
                    type="text" 
                    placeholder="Category (e.g. Work)" 
                    value={category} 
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '0.85rem', color: 'var(--text-primary)', width: '120px' }}
                  />
                </div>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--accent-light)', padding: '0.25rem 0.5rem', borderRadius: '6px' }}>
                  <Clock size={14} style={{ color: 'var(--text-secondary)' }} />
                  <input 
                    type="date" 
                    value={dueDate} 
                    onChange={(e) => setDueDate(e.target.value)}
                    style={{ background: 'transparent', border: 'none', outline: 'none', fontSize: '0.85rem', color: 'var(--text-primary)', fontFamily: 'inherit' }}
                  />
                </div>
              </div>
              
              <div className="form-footer">
                <div className="priority-selector">
                  {(['low', 'medium', 'high'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      className={`priority-btn ${p === priority ? 'active' : ''}`}
                      onClick={() => setPriority(p)}
                    >
                      {p.charAt(0).toUpperCase() + p.slice(1)}
                    </button>
                  ))}
                </div>
                
                <button type="submit" className="add-btn" disabled={!newTask.trim()}>
                  Add Task
                </button>
              </div>
            </div>
          )}
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
          <div className="tabs" style={{ marginBottom: 0, borderBottom: 'none' }}>
            <button className={`tab ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All</button>
            <button className={`tab ${filter === 'active' ? 'active' : ''}`} onClick={() => setFilter('active')}>Active</button>
            <button className={`tab ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>Completed</button>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <select 
              value={sortOption} 
              onChange={(e) => setSortOption(e.target.value as 'dateDesc' | 'dateAsc' | 'priority')}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', fontSize: '0.85rem', outline: 'none', cursor: 'pointer' }}
            >
              <option value="dateDesc">Newest First</option>
              <option value="dateAsc">Oldest First</option>
              <option value="priority">Highest Priority</option>
            </select>

            {hasCompletedTasks && (
              <button 
                onClick={clearCompleted}
                className="priority-btn" 
                style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}
              >
                Clear Completed
              </button>
            )}
          </div>
        </div>

        <ul className="task-list">
          {filteredTasks.length > 0 ? filteredTasks.map((task) => (
            <li key={task.id} className={`task-item priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
              <div 
                className="checkbox" 
                onClick={() => toggleTask(task.id, task.completed)}
              >
                {task.completed && <Check size={14} strokeWidth={3} />}
              </div>
              
              <div className="task-content">
                {editingId === task.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <input 
                      type="text" 
                      value={editTitle} 
                      onChange={(e) => setEditTitle(e.target.value)} 
                      className="task-input" 
                      style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.25rem', borderRadius: 0 }}
                      autoFocus
                    />
                    <textarea 
                      value={editDesc} 
                      onChange={(e) => setEditDesc(e.target.value)} 
                      className="task-textarea" 
                      style={{ minHeight: '60px' }}
                      placeholder="Description"
                    />
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.25rem' }}>
                      <button onClick={() => saveEdit(task.id)} className="add-btn" style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem' }}>Save</button>
                      <button onClick={() => setEditingId(null)} className="priority-btn">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="task-header">
                      <span className="task-text">{task.title}</span>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        <button 
                          className="delete-btn" 
                          onClick={() => {
                            setEditingId(task.id);
                            setEditTitle(task.title);
                            setEditDesc(task.description || '');
                          }} 
                          title="Edit Task"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button className="delete-btn" onClick={() => deleteTask(task.id)} title="Delete Task">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                    
                    {task.description && (
                      <div className="task-desc">
                        {task.description}
                      </div>
                    )}
                    
                    <div className="task-meta">
                      <span className={`badge ${task.priority}`}>
                        {task.priority}
                      </span>
                      {task.category && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'var(--accent-light)', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>
                          <Tag size={10} />
                          {task.category}
                        </span>
                      )}
                      {task.dueDate && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: new Date(task.dueDate) < new Date() && !task.completed ? 'var(--danger)' : 'inherit' }}>
                          <Clock size={10} />
                          {task.dueDate}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            </li>
          )) : (
            <div className="empty-state">
              <Info size={48} />
              <h3>No tasks found</h3>
              <p>You&apos;re all caught up for now!</p>
            </div>
          )}
        </ul>
      </div>
    </main>
  );
}
