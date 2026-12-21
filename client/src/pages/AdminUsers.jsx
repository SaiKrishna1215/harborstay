import { useEffect, useState } from 'react';
import { api, formatDate } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('requester');
  const [resetPasswords, setResetPasswords] = useState({});
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const data = await api.users();
    setUsers(data.users);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function createUser(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.createUser({ email, password, role, name });
      setEmail('');
      setName('');
      setPassword('');
      setNotice('Account created. Share the email and password with the user so they can sign in.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function setPasswordForUser(id) {
    const nextPassword = resetPasswords[id] || '';
    setError('');
    setNotice('');
    try {
      await api.setUserPassword(id, { password: nextPassword });
      setResetPasswords((current) => ({ ...current, [id]: '' }));
      setNotice('Password updated. The user can sign in with the new password.');
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page stack">
      <div className="hero">
        <div>
          <div className="kicker">Admin</div>
          <h1>People and accounts</h1>
          <p>Create requester and supplier accounts with an email and password. Users can reset their own password after they sign in.</p>
        </div>
      </div>

      <form className="card stack" onSubmit={createUser}>
        <h2>Create a user</h2>
        {error && <div className="form-error">{error}</div>}
        {notice && <div className="banner ok">{notice}</div>}
        <div className="grid-2">
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Name (optional)
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Password
            <input
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <span className="hint">At least 8 characters.</span>
          </label>
          <label>
            Role
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="requester">Requester</option>
              <option value="supplier">Supplier</option>
            </select>
          </label>
        </div>
        <div>
          <button className="btn primary" disabled={busy} type="submit">
            {busy ? 'Creating…' : 'Create user'}
          </button>
        </div>
      </form>

      <div className="card">
        <h2>Accounts</h2>
        {users.length === 0 ? (
          <div className="empty">No users yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Set password</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.email}</td>
                  <td>{user.name || '—'}</td>
                  <td>{user.role}</td>
                  <td>
                    <StatusBadge status={user.status} />
                  </td>
                  <td>{formatDate(user.createdAt)}</td>
                  <td>
                    <div className="inline-reset">
                      <input
                        type="password"
                        minLength={8}
                        placeholder="New password"
                        value={resetPasswords[user.id] || ''}
                        onChange={(e) =>
                          setResetPasswords((current) => ({ ...current, [user.id]: e.target.value }))
                        }
                      />
                      <button
                        className="btn ghost"
                        type="button"
                        onClick={() => setPasswordForUser(user.id)}
                      >
                        Save
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
