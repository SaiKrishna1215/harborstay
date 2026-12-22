import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDate } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .requests()
      .then((data) => setRequests(data.requests))
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="page stack">
      <div className="hero">
        <div>
          <div className="kicker">Requester</div>
          <h1>Your housing requests</h1>
          <p>Track open searches, review supplier options, and confirm a stay.</p>
        </div>
        <Link className="btn primary" to="/requests/new">
          New request
        </Link>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="card">
        {requests.length === 0 ? (
          <div className="empty">No requests yet. Start with the housing needs form.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>Stay</th>
                <th>Budget</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {requests.map((item) => (
                <tr key={item.id}>
                  <td>
                    {item.destinationCity}, {item.stateRegion}
                    <div className="hint">{item.country}</div>
                  </td>
                  <td>
                    {formatDate(item.checkInDate)} – {formatDate(item.checkOutDate)}
                    <div className="hint">
                      {item.lengthOfStay} {item.lengthOfStay === 1 ? 'night' : 'nights'}
                    </div>
                  </td>
                  <td>
                    {item.currency} {item.minPrice}–{item.maxPrice} / {item.rateType}
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <Link to={`/requests/${item.id}`}>Open</Link>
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
