import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDate, money } from '../api';
import RequestSummary from '../components/RequestSummary.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

export default function RequestDetail() {
  const { id } = useParams();
  const [request, setRequest] = useState(null);
  const [options, setOptions] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function load() {
    const data = await api.requestById(id);
    setRequest(data.request);
    setOptions(data.options || []);
  }

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [id]);

  async function cancel() {
    setBusy(true);
    setError('');
    try {
      await api.cancelRequest(id);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function selectOption(optionId) {
    setBusy(true);
    setError('');
    try {
      const data = await api.selectOption(id, optionId);
      setRequest(data.request);
      setOptions(data.options);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!request && !error) return <div className="page empty">Loading request…</div>;

  const canCancel = request && ['open', 'options_received'].includes(request.status);
  const canSelect = request && ['open', 'options_received'].includes(request.status);

  return (
    <div className="page stack">
      <div className="hero">
        <div>
          <div className="kicker">Request detail</div>
          <h1>Review housing options</h1>
        </div>
        <Link className="btn ghost" to="/requests">
          Back to requests
        </Link>
      </div>
      {error && <div className="form-error">{error}</div>}
      {request && <RequestSummary request={request} />}
      {canCancel && (
        <div className="actions">
          <button className="btn danger" type="button" disabled={busy} onClick={cancel}>
            Cancel request
          </button>
        </div>
      )}

      <div className="card stack">
        <h2>Supplier options</h2>
        {options.length === 0 ? (
          <div className="empty">
            {canCancel
              ? 'No options yet. Suppliers can respond while this request is open.'
              : 'No options were submitted for this request.'}
          </div>
        ) : (
          options.map((option) => (
            <article
              key={option.id}
              className={`option-card ${option.status === 'selected' ? 'selected' : ''}`}
            >
              <div className="hero" style={{ marginBottom: '0.6rem' }}>
                <div>
                  <h3>{option.propertyName}</h3>
                  <p>
                    {option.streetAddress}
                    {option.unitNumber ? `, ${option.unitNumber}` : ''}, {option.city},{' '}
                    {option.stateRegion} {option.postalCode}
                  </p>
                </div>
                <StatusBadge status={option.status} />
              </div>
              <div className="grid-3">
                <div>
                  <div className="hint">Rate</div>
                  <strong>
                    {money(option.offeredRate, option.currency)} {option.rateType}
                  </strong>
                </div>
                <div>
                  <div className="hint">Available</div>
                  <strong>
                    {formatDate(option.availableFrom)} – {formatDate(option.availableTo)}
                  </strong>
                </div>
                <div>
                  <div className="hint">Supplier</div>
                  <strong>{option.supplier?.company || option.supplier?.name || 'Supplier'}</strong>
                </div>
                <div>
                  <div className="hint">Unit</div>
                  <strong>
                    {option.bedrooms} bd / {option.bathrooms} ba · sleeps {option.maxOccupancy}
                  </strong>
                </div>
                <div>
                  <div className="hint">Pets</div>
                  <strong>{option.petsAllowed ? `Allowed, max ${option.maxPets}` : 'Not allowed'}</strong>
                </div>
                <div>
                  <div className="hint">Parking</div>
                  <strong>
                    {option.parkingAvailable
                      ? `${option.parkingSpaces} ${option.parkingType}, ${option.parkingFee}`
                      : 'Not available'}
                  </strong>
                </div>
              </div>
              {option.rateIncludes && <p style={{ marginTop: '0.8rem' }}>Includes: {option.rateIncludes}</p>}
              {option.supplierNotes && <p>Notes: {option.supplierNotes}</p>}
              {canSelect && option.status === 'submitted' && (
                <div className="actions">
                  <button
                    className="btn primary"
                    type="button"
                    disabled={busy}
                    onClick={() => selectOption(option.id)}
                  >
                    Select this option
                  </button>
                </div>
              )}
            </article>
          ))
        )}
      </div>
    </div>
  );
}
