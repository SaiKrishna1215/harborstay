import { useState } from 'react';
import { api } from '../api';

export default function ChangePassword() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event) {
    event.preventDefault();
    if (newPassword !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirm('');
      setNotice('Password updated.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page narrow stack">
      <div className="hero">
        <div>
          <div className="kicker">Account</div>
          <h1>Reset password</h1>
          <p>Choose a new password for your HarborStay account.</p>
        </div>
      </div>
      <form className="card stack" onSubmit={onSubmit}>
        {error && <div className="form-error">{error}</div>}
        {notice && <div className="banner ok">{notice}</div>}
        <label>
          Current password
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </label>
        <label>
          New password
          <input
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <span className="hint">At least 8 characters.</span>
        </label>
        <label>
          Confirm new password
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </label>
        <button className="btn primary" disabled={busy} type="submit">
          {busy ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </div>
  );
}
