import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = '';

function App() {
  const [view, setView] = useState('login');
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [conversations, setConversations] = useState([]);
  const [selectedConvo, setSelectedConvo] = useState(null);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      fetchConversations();
      setView('chat');
    }
  }, [token]);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/signup', { email, password });
      handleLogin(e);
    } catch (err) {
      setError(err.response?.data?.detail || 'Signup failed');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await axios.post('/token', new URLSearchParams({ username: email, password }));
      setToken(res.data.access_token);
      localStorage.setItem('token', res.data.access_token);
      setView('chat');
      fetchConversations();
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed');
    }
  };

  const fetchConversations = async () => {
    try {
      const res = await axios.get('/conversations', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setConversations(res.data);
    } catch (err) {
      setConversations([]);
    }
  };

  const fetchChatHistory = async (conversation_id) => {
    setSelectedConvo(conversation_id);
    try {
      const res = await axios.get('/chats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      setChatHistory(res.data.chats.filter(c => c.conversation_id === conversation_id));
    } catch (err) {
      setChatHistory([]);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await axios.post(
        '/chat',
        { message, conversation_id: selectedConvo },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage('');
      fetchChatHistory(res.data.conversation_id);
      if (!conversations.includes(res.data.conversation_id)) {
        setConversations([res.data.conversation_id, ...conversations]);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Send failed');
    } finally {
      setLoading(false);
    }
  };

  const handleNewConversation = () => {
    setSelectedConvo(null);
    setChatHistory([]);
  };

  const handleLogout = () => {
    setToken('');
    localStorage.removeItem('token');
    setView('login');
    setEmail('');
    setPassword('');
    setConversations([]);
    setSelectedConvo(null);
    setChatHistory([]);
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      {token && (
        <aside style={{ width: 260, background: '#23232a', padding: 20, display: 'flex', flexDirection: 'column' }}>
          <button onClick={handleNewConversation} style={{ marginBottom: 16, background: '#4f46e5', color: '#fff', border: 'none', padding: 10, borderRadius: 6, cursor: 'pointer' }}>+ New Conversation</button>
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.map((cid) => (
              <div key={cid} onClick={() => fetchChatHistory(cid)} style={{ padding: 10, marginBottom: 8, background: selectedConvo === cid ? '#4f46e5' : '#18181b', color: selectedConvo === cid ? '#fff' : '#f4f4f5', borderRadius: 6, cursor: 'pointer' }}>
                {cid.slice(0, 8)}...{cid.slice(-4)}
              </div>
            ))}
          </div>
          <button onClick={handleLogout} style={{ marginTop: 16, background: '#ef4444', color: '#fff', border: 'none', padding: 10, borderRadius: 6, cursor: 'pointer' }}>Logout</button>
        </aside>
      )}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#18181b' }}>
        <div style={{ maxWidth: 700, margin: '40px auto', width: '100%' }}>
          <h1 style={{ color: '#4f46e5', textAlign: 'center', marginBottom: 32 }}>ChatGPT Clone</h1>
          {view === 'login' && (
            <form onSubmit={handleLogin} style={{ maxWidth: 400, margin: '0 auto', background: '#23232a', padding: 32, borderRadius: 8 }}>
              <h2>Login</h2>
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: 'none', background: '#18181b', color: '#fff' }} />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: 'none', background: '#18181b', color: '#fff' }} />
              <button type="submit" style={{ width: '100%', background: '#4f46e5', color: '#fff', border: 'none', padding: 10, borderRadius: 6, cursor: 'pointer', marginBottom: 8 }}>Login</button>
              <button type="button" onClick={() => setView('signup')} style={{ width: '100%', background: '#23232a', color: '#4f46e5', border: '1px solid #4f46e5', padding: 10, borderRadius: 6, cursor: 'pointer' }}>Sign Up</button>
              {error && <div style={{ color: '#ef4444', marginTop: 10 }}>{error}</div>}
            </form>
          )}
          {view === 'signup' && (
            <form onSubmit={handleSignup} style={{ maxWidth: 400, margin: '0 auto', background: '#23232a', padding: 32, borderRadius: 8 }}>
              <h2>Sign Up</h2>
              <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: 'none', background: '#18181b', color: '#fff' }} />
              <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', marginBottom: 12, padding: 10, borderRadius: 6, border: 'none', background: '#18181b', color: '#fff' }} />
              <button type="submit" style={{ width: '100%', background: '#4f46e5', color: '#fff', border: 'none', padding: 10, borderRadius: 6, cursor: 'pointer', marginBottom: 8 }}>Sign Up</button>
              <button type="button" onClick={() => setView('login')} style={{ width: '100%', background: '#23232a', color: '#4f46e5', border: '1px solid #4f46e5', padding: 10, borderRadius: 6, cursor: 'pointer' }}>Back to Login</button>
              {error && <div style={{ color: '#ef4444', marginTop: 10 }}>{error}</div>}
            </form>
          )}
          {view === 'chat' && (
            <div style={{ background: '#23232a', borderRadius: 8, padding: 24, minHeight: 500, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              <div style={{ flex: 1, overflowY: 'auto', marginBottom: 16, maxHeight: 400 }}>
                {chatHistory.map((c, i) => (
                  <div key={c.id} style={{ marginBottom: 18 }}>
                    <div style={{ color: '#4f46e5', fontWeight: 600 }}>You:</div>
                    <div style={{ background: '#18181b', padding: 10, borderRadius: 6, marginBottom: 4 }}>{c.message}</div>
                    <div style={{ color: '#10b981', fontWeight: 600 }}>AI:</div>
                    <div style={{ background: '#18181b', padding: 10, borderRadius: 6 }}>{c.response}</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{new Date(c.timestamp).toLocaleString()}</div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSend} style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Type your message..."
                  style={{ flex: 1, padding: 12, borderRadius: 6, border: 'none', background: '#18181b', color: '#fff' }}
                  disabled={loading}
                />
                <button type="submit" style={{ background: '#4f46e5', color: '#fff', border: 'none', padding: '0 24px', borderRadius: 6, cursor: 'pointer' }} disabled={loading}>
                  {loading ? '...' : 'Send'}
                </button>
              </form>
              {error && <div style={{ color: '#ef4444', marginTop: 10 }}>{error}</div>}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
