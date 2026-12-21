import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDate } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

export default function Opportunities() {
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
          <div className="kicker">Supplier</div>
          <h1>Open opportunities</h1>
          <p>Review requester needs and submit a matching property option.</p>
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="card">
        {requests.length === 0 ? (
          <div className="empty">No open requests right now.</div>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Destination</th>
                <th>Stay</th>
                <th>Need</th>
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
                  </td>
                  <td>
                    {item.bedrooms} bd · {item.adults + item.children} guests
                  </td>
                  <td>
                    {item.currency} {item.maxPrice} {item.rateType}
                  </td>
                  <td>
                    <StatusBadge status={item.status} />
                  </td>
                  <td>
                    <Link to={`/opportunities/${item.id}`}>View</Link>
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
