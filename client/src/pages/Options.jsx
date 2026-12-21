import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDate, money } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Options() {
  const [options, setOptions] = useState([]);
  const [error, setError] = useState('');

  async function load() {
    const data = await api.options();
    setOptions(data.options);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  async function withdraw(id) {
    setError('');
    try {
      await api.withdrawOption(id);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page stack">
      <div className="hero">
        <div>
          <div className="kicker">Supplier</div>
          <h1>Options you submitted</h1>
          <p>Track whether a requester selected, declined, or is still reviewing your offer.</p>
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="card">
        {options.length === 0 ? (
          <div className="empty">You have not submitted any options yet.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Property</th>
                <th>Request</th>
                <th>Rate</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {options.map((option) => (
                <tr key={option.id}>
                  <td>
                    {option.propertyName}
                    <div className="hint">
                      {option.city}, {option.stateRegion}
                    </div>
                  </td>
                  <td>
                    {option.request ? (
                      <>
                        {option.request.destinationCity}
                        <div className="hint">
                          {formatDate(option.request.checkInDate)} – {formatDate(option.request.checkOutDate)}
                        </div>
                      </>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td>
                    {money(option.offeredRate, option.currency)} {option.rateType}
                  </td>
                  <td>
                    <StatusBadge status={option.status} />
                  </td>
                  <td>
                    {option.request && (
                      <Link to={`/opportunities/${option.request.id}`}>View request</Link>
                    )}
                    {option.status === 'submitted' && (
                      <div>
                        <button className="btn ghost" type="button" onClick={() => withdraw(option.id)}>
                          Withdraw
                        </button>
                      </div>
                    )}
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
