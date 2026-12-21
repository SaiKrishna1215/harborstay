import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import RequestSummary from '../components/RequestSummary.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function OpportunityDetail() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [myOption, setMyOption] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .requestById(id)
      .then((data) => {
        setRequest(data.request);
        setMyOption(data.myOption);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  if (!request && !error) return <div className="page empty">Loading opportunity…</div>;

  const canSubmit =
    request &&
    ['open', 'options_received'].includes(request.status) &&
    (!myOption || myOption.status === 'withdrawn');

  return (
    <div className="page stack">
      <div className="hero">
        <div>
          <div className="kicker">Opportunity</div>
          <h1>Request details</h1>
        </div>
        <Link className="btn ghost" to="/opportunities">
          Back
        </Link>
      </div>
      {error && <div className="form-error">{error}</div>}
      {request && <RequestSummary request={request} />}
      {myOption && (
        <div className="card">
          <h2>Your option</h2>
          <p>
            {myOption.propertyName} · <StatusBadge status={myOption.status} />
          </p>
        </div>
      )}
      {canSubmit && (
        <Link className="btn primary" to={`/opportunities/${id}/options/new`}>
          Add an option
        </Link>
      )}
    </div>
  );
}
