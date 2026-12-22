import { useEffect, useState } from 'react';
import './App.css';

const API = 'http://localhost:3000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [events, setEvents] = useState([]);
  const [myRegs, setMyRegs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [mode, setMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [eventForm, setEventForm] = useState({
    title: '',
    description: '',
    location: '',
    startsAt: '2027-02-01T17:00',
    capacity: 50,
  });

  const loadEvents = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API}/events`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'فشل تحميل الإيفنتات');
      setEvents(Array.isArray(data) ? data : data.events || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadMyRegs = async (activeToken = token) => {
    if (!activeToken) return;
    try {
      const res = await fetch(`${API}/me/registrations`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyRegs(Array.isArray(data) ? data : data.registrations || []);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadEvents();
    if (token) loadMyRegs(token);
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
    const body =
      mode === 'login'
        ? { email: authForm.email, password: authForm.password }
        : authForm;

    try {
      const res = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'تأكدي من البيانات وحاولي تاني');

      if (mode === 'register') {
        setMessage('تم إنشاء الحساب بنجاح! اعملي Login دلوقتي.');
        setMode('login');
      } else {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user || { email: authForm.email }));
        setToken(data.token);
        setUser(data.user || { email: authForm.email });
        setMessage('تم تسجيل الدخول بنجاح!');
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken('');
    setUser(null);
    setMyRegs([]);
    setMessage('تم تسجيل الخروج.');
  };

  const handleRegisterEvent = async (eventId) => {
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API}/events/${eventId}/registrations`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'مينفعش تسجلي في الإيفنت ده');
      setMessage('تم حجز مكانك بنجاح!');
      loadEvents();
      loadMyRegs();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await fetch(`${API}/events`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...eventForm,
          capacity: Number(eventForm.capacity),
          startsAt: new Date(eventForm.startsAt).toISOString(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'مفيش صلاحية أو بيانات غلط');
      setMessage('تم إضافة الإيفنت بنجاح!');
      setEventForm({
        title: '',
        description: '',
        location: '',
        startsAt: '2027-02-01T17:00',
        capacity: 50,
      });
      loadEvents();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div style={{ maxWidth: 850, margin: '0 auto', padding: 20, fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h1>Campus Events</h1>
        {token && (
          <button onClick={logout} style={{ padding: '8px 14px', cursor: 'pointer' }}>
            Logout
          </button>
        )}
      </header>

      {error && <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 6, marginBottom: 12 }}>{error}</div>}
      {message && <div style={{ background: '#dcfce7', color: '#166534', padding: 10, borderRadius: 6, marginBottom: 12 }}>{message}</div>}

      {!token ? (
        <section style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8, marginBottom: 24 }}>
          <h2>{mode === 'login' ? 'Login' : 'Register'}</h2>
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 350 }}>
            {mode === 'register' && (
              <input
                placeholder="Name"
                required
                value={authForm.name}
                onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
              />
            )}
            <input
              type="email"
              placeholder="Email"
              required
              value={authForm.email}
              onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
            />
            <input
              type="password"
              placeholder="Password"
              required
              minLength={6}
              value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
            />
            <button type="submit">{mode === 'login' ? 'Login' : 'Create Account'}</button>
          </form>
          <button
            onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
            style={{ marginTop: 10, background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer' }}
          >
            {mode === 'login' ? 'معندكيش حساب؟ اعملي Register' : 'عندك حساب؟ اعملي Login'}
          </button>
        </section>
      ) : (
        <p>أهلاً بيكي، <strong>{user?.name || user?.email}</strong></p>
      )}

      {token && user?.role === 'organizer' && (
        <section style={{ border: '1px solid #ddd', padding: 16, borderRadius: 8, marginBottom: 24 }}>
          <h2>Add New Event (Organizer)</h2>
          <form onSubmit={handleCreateEvent} style={{ display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 400 }}>
            <input
              placeholder="Title"
              required
              value={eventForm.title}
              onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
            />
            <input
              placeholder="Description"
              required
              value={eventForm.description}
              onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
            />
            <input
              placeholder="Location"
              required
              value={eventForm.location}
              onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
            />
            <input
              type="datetime-local"
              required
              value={eventForm.startsAt}
              onChange={(e) => setEventForm({ ...eventForm, startsAt: e.target.value })}
            />
            <input
              type="number"
              min="1"
              required
              value={eventForm.capacity}
              onChange={(e) => setEventForm({ ...eventForm, capacity: e.target.value })}
            />
            <button type="submit">Create Event</button>
          </form>
        </section>
      )}

      <section>
        <h2>Upcoming Events</h2>
        {loading && <p>Loading events...</p>}
        {!loading && events.length === 0 && <p>مفيش إيفنتات حالياً.</p>}
        <div style={{ display: 'grid', gap: 12 }}>
          {events.map((ev) => (
            <div key={ev.id} style={{ border: '1px solid #ddd', padding: 14, borderRadius: 8 }}>
              <h3>{ev.title}</h3>
              <p>{ev.description}</p>
              <p><strong>Location:</strong> {ev.location} | <strong>Capacity:</strong> {ev.capacity}</p>
              {token && (
                <button onClick={() => handleRegisterEvent(ev.id)} style={{ padding: '6px 12px', cursor: 'pointer' }}>
                  Reserve Seat
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {token && myRegs.length > 0 && (
        <section style={{ marginTop: 24 }}>
          <h2>My Registrations</h2>
          <ul>
            {myRegs.map((r) => (
              <li key={r.id || r.event_id}>{r.title || `Event #${r.event_id}`}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export default App;