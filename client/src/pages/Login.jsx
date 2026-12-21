import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const notice = location.state?.notice;

  if (user?.role === 'requester') return <Navigate to="/requests" replace />;
  if (user?.role === 'supplier') return <Navigate to="/opportunities" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin/users" replace />;

  async function onSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api.login({ email, password });
      setUser(data.user);
      navigate(data.user.role === 'supplier' ? '/opportunities' : '/requests');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-wrap">
      <form className="card auth-card stack" onSubmit={onSubmit}>
        <div>
          <div className="kicker">HarborStay</div>
          <h1>Sign in</h1>
          <p>Requesters and suppliers use this page. Your administrator creates the account and initial password.</p>
        </div>
        {notice && <div className="banner ok">{notice}</div>}
        {error && <div className="form-error">{error}</div>}
        <label>
          Email
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button className="btn primary" disabled={busy} type="submit">
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p>
          Need to change your password? <Link to="/reset-password">Reset password</Link>
        </p>
        <p>
          Administrator? <Link to="/admin/login">Use the admin login</Link>
        </p>
      </form>
    </div>
  );
}
