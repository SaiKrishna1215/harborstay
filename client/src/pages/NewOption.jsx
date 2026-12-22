import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, toDateInput } from '../api';
import AmenityChecks from '../components/AmenityChecks.jsx';
import RequestSummary from '../components/RequestSummary.jsx';

export default function NewOption() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    propertyName: '',
    streetAddress: '',
    unitNumber: '',
    city: '',
    stateRegion: '',
    postalCode: '',
    country: '',
    availableFrom: '',
    availableTo: '',
    offeredRate: '',
    rateType: 'monthly',
    currency: 'USD',
    rateIncludes: '',
    bedrooms: 1,
    bathrooms: 1,
    furnished: 'yes',
    maxOccupancy: 2,
    amenities: [],
    petsAllowed: 'no',
    maxPets: 1,
    petSizeBreedLimits: '',
    petFee: '',
    parkingAvailable: 'no',
    parkingSpaces: 1,
    parkingType: 'either',
    parkingFee: 'included',
    housekeeping: 'none',
    accessibilityFeatures: '',
    supplierNotes: '',
  });

  useEffect(() => {
    api
      .requestById(id)
      .then((data) => {
        setRequest(data.request);
        setForm((current) => ({
          ...current,
          city: data.request.destinationCity,
          stateRegion: data.request.stateRegion,
          country: data.request.country,
          availableFrom: toDateInput(data.request.checkInDate),
          availableTo: toDateInput(data.request.checkOutDate),
          rateType: data.request.rateType,
          currency: data.request.currency,
          bedrooms: data.request.bedrooms,
          bathrooms: data.request.bathrooms,
          furnished: data.request.furnished === 'preferred' ? 'yes' : data.request.furnished,
          amenities: data.request.amenities || [],
          housekeeping: data.request.housekeeping,
        }));
      })
      .catch((err) => setError(err.message));
  }, [id]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.propertyName.trim()) next.propertyName = 'Required';
    if (!form.streetAddress.trim()) next.streetAddress = 'Required';
    if (!form.city.trim()) next.city = 'Required';
    if (!form.stateRegion.trim()) next.stateRegion = 'Required';
    if (!form.postalCode.trim()) next.postalCode = 'Required';
    if (!form.country.trim()) next.country = 'Required';
    if (!form.availableFrom) next.availableFrom = 'Required';
    if (!form.availableTo) next.availableTo = 'Required';
    if (form.availableFrom && form.availableTo && form.availableTo <= form.availableFrom) {
      next.availableTo = 'Must be after available from';
    }
    if (form.offeredRate === '') next.offeredRate = 'Required';
    if (form.petsAllowed === 'yes' && !form.maxPets) next.maxPets = 'Required';
    if (form.parkingAvailable === 'yes') {
      if (!form.parkingSpaces) next.parkingSpaces = 'Required';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setError('');
    try {
      await api.createOption(id, {
        ...form,
        petsAllowed: form.petsAllowed === 'yes',
        parkingAvailable: form.parkingAvailable === 'yes',
      });
      navigate('/options');
    } catch (err) {
      setError(err.message);
      if (err.errors) setErrors(err.errors);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <div className="hero">
        <div>
          <div className="kicker">Supplier</div>
          <h1>Submit a housing option</h1>
          <p>Match the original request on the left with the property you can offer.</p>
        </div>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="split">
        {request ? <RequestSummary request={request} /> : <div className="card empty">Loading request…</div>}
        <form className="card" onSubmit={onSubmit}>
          <h2 className="section-title">Property</h2>
          <div className="grid-2">
            <label>
              Property name
              <input value={form.propertyName} onChange={(e) => update('propertyName', e.target.value)} />
              {errors.propertyName && <span className="field-error">{errors.propertyName}</span>}
            </label>
            <label>
              Street address
              <input
                value={form.streetAddress}
                onChange={(e) => update('streetAddress', e.target.value)}
              />
              {errors.streetAddress && <span className="field-error">{errors.streetAddress}</span>}
            </label>
            <label>
              Unit / apartment (optional)
              <input value={form.unitNumber} onChange={(e) => update('unitNumber', e.target.value)} />
            </label>
            <label>
              City
              <input value={form.city} onChange={(e) => update('city', e.target.value)} />
              {errors.city && <span className="field-error">{errors.city}</span>}
            </label>
            <label>
              State / region
              <input value={form.stateRegion} onChange={(e) => update('stateRegion', e.target.value)} />
              {errors.stateRegion && <span className="field-error">{errors.stateRegion}</span>}
            </label>
            <label>
              Postal code
              <input value={form.postalCode} onChange={(e) => update('postalCode', e.target.value)} />
              {errors.postalCode && <span className="field-error">{errors.postalCode}</span>}
            </label>
            <label>
              Country
              <input value={form.country} onChange={(e) => update('country', e.target.value)} />
              {errors.country && <span className="field-error">{errors.country}</span>}
            </label>
          </div>

          <h2 className="section-title">Availability and price</h2>
          <div className="grid-2">
            <label>
              Available from
              <input
                type="date"
                value={form.availableFrom}
                onChange={(e) => update('availableFrom', e.target.value)}
              />
              {errors.availableFrom && <span className="field-error">{errors.availableFrom}</span>}
            </label>
            <label>
              Available to
              <input
                type="date"
                value={form.availableTo}
                onChange={(e) => update('availableTo', e.target.value)}
              />
              {errors.availableTo && <span className="field-error">{errors.availableTo}</span>}
            </label>
            <label>
              Offered rate
              <input
                type="number"
                min="0"
                value={form.offeredRate}
                onChange={(e) => update('offeredRate', e.target.value)}
              />
              {errors.offeredRate && <span className="field-error">{errors.offeredRate}</span>}
            </label>
            <label>
              Rate type
              <select value={form.rateType} onChange={(e) => update('rateType', e.target.value)}>
                <option value="nightly">Nightly</option>
                <option value="monthly">Monthly</option>
              </select>
            </label>
            <label>
              Currency
              <input value={form.currency} onChange={(e) => update('currency', e.target.value)} />
            </label>
            <label>
              Included in the rate
              <input
                value={form.rateIncludes}
                onChange={(e) => update('rateIncludes', e.target.value)}
              />
            </label>
          </div>

          <h2 className="section-title">Stay details</h2>
          <div className="grid-4">
            <label>
              Bedrooms
              <input
                type="number"
                min="0"
                value={form.bedrooms}
                onChange={(e) => update('bedrooms', e.target.value)}
              />
            </label>
            <label>
              Bathrooms
              <input
                type="number"
                min="0"
                step="0.5"
                value={form.bathrooms}
                onChange={(e) => update('bathrooms', e.target.value)}
              />
            </label>
            <label>
              Furnished
              <select value={form.furnished} onChange={(e) => update('furnished', e.target.value)}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="preferred">Preferred</option>
              </select>
            </label>
            <label>
              Max occupancy
              <input
                type="number"
                min="1"
                value={form.maxOccupancy}
                onChange={(e) => update('maxOccupancy', e.target.value)}
              />
            </label>
          </div>
          <div style={{ marginTop: '0.9rem' }}>
            <AmenityChecks
              legend="Amenities offered"
              value={form.amenities}
              onChange={(amenities) => update('amenities', amenities)}
            />
          </div>

          <h2 className="section-title">Pets</h2>
          <label style={{ maxWidth: 240 }}>
            Pet policy
            <select value={form.petsAllowed} onChange={(e) => update('petsAllowed', e.target.value)}>
              <option value="no">Not allowed</option>
              <option value="yes">Allowed</option>
            </select>
          </label>
          {form.petsAllowed === 'yes' && (
            <div className="grid-3" style={{ marginTop: '0.9rem' }}>
              <label>
                Max pets
                <input
                  type="number"
                  min="1"
                  value={form.maxPets}
                  onChange={(e) => update('maxPets', e.target.value)}
                />
                {errors.maxPets && <span className="field-error">{errors.maxPets}</span>}
              </label>
              <label>
                Size / breed limits
                <input
                  value={form.petSizeBreedLimits}
                  onChange={(e) => update('petSizeBreedLimits', e.target.value)}
                />
              </label>
              <label>
                Pet fee
                <input value={form.petFee} onChange={(e) => update('petFee', e.target.value)} />
              </label>
            </div>
          )}

          <h2 className="section-title">Parking</h2>
          <label style={{ maxWidth: 240 }}>
            Parking
            <select
              value={form.parkingAvailable}
              onChange={(e) => update('parkingAvailable', e.target.value)}
            >
              <option value="no">Not available</option>
              <option value="yes">Available</option>
            </select>
          </label>
          {form.parkingAvailable === 'yes' && (
            <div className="grid-3" style={{ marginTop: '0.9rem' }}>
              <label>
                Spaces
                <input
                  type="number"
                  min="1"
                  value={form.parkingSpaces}
                  onChange={(e) => update('parkingSpaces', e.target.value)}
                />
                {errors.parkingSpaces && <span className="field-error">{errors.parkingSpaces}</span>}
              </label>
              <label>
                Type
                <select value={form.parkingType} onChange={(e) => update('parkingType', e.target.value)}>
                  <option value="covered">Covered</option>
                  <option value="garage">Garage</option>
                  <option value="either">Either</option>
                  <option value="street">Street</option>
                </select>
              </label>
              <label>
                Fee
                <select value={form.parkingFee} onChange={(e) => update('parkingFee', e.target.value)}>
                  <option value="included">Included</option>
                  <option value="extra">Extra fee</option>
                </select>
              </label>
            </div>
          )}

          <h2 className="section-title">Other</h2>
          <label>
            Housekeeping offered
            <select value={form.housekeeping} onChange={(e) => update('housekeeping', e.target.value)}>
              <option value="none">None</option>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Biweekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </label>
          <label style={{ marginTop: '0.9rem' }}>
            Accessibility features
            <textarea
              value={form.accessibilityFeatures}
              onChange={(e) => update('accessibilityFeatures', e.target.value)}
            />
          </label>
          <label style={{ marginTop: '0.9rem' }}>
            Supplier notes
            <textarea
              maxLength={900}
              value={form.supplierNotes}
              onChange={(e) => update('supplierNotes', e.target.value)}
            />
          </label>
          <div className="actions">
            <button className="btn primary" disabled={busy} type="submit">
              {busy ? 'Submitting…' : 'Submit option'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
