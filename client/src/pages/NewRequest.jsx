import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, nightsBetween } from '../api';
import AmenityChecks from '../components/AmenityChecks.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const empty = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  destinationCity: '',
  stateRegion: '',
  country: '',
  neighborhood: '',
  checkInDate: '',
  checkOutDate: '',
  unitsNeeded: 1,
  adults: 1,
  children: 0,
  bedrooms: 1,
  bathrooms: 1,
  furnished: 'preferred',
  minPrice: '',
  maxPrice: '',
  rateType: 'monthly',
  currency: 'USD',
  amenities: [],
  housekeeping: 'none',
  bringingPets: 'no',
  petCount: 1,
  petType: '',
  petBreed: '',
  petWeight: '',
  parkingNeeded: 'no',
  parkingSpaces: 1,
  parkingType: 'either',
  accessibilityNeeds: '',
  comments: '',
};

export default function NewRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    ...empty,
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    company: user?.company || '',
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const lengthOfStay = useMemo(
    () => nightsBetween(form.checkInDate, form.checkOutDate),
    [form.checkInDate, form.checkOutDate]
  );

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function validate() {
    const next = {};
    if (!form.fullName.trim()) next.fullName = 'Required';
    if (!form.email.trim()) next.email = 'Required';
    if (!form.phone.trim()) next.phone = 'Required';
    if (!form.destinationCity.trim()) next.destinationCity = 'Required';
    if (!form.stateRegion.trim()) next.stateRegion = 'Required';
    if (!form.country.trim()) next.country = 'Required';
    if (!form.checkInDate) next.checkInDate = 'Required';
    if (!form.checkOutDate) next.checkOutDate = 'Required';
    if (form.checkInDate && form.checkOutDate && form.checkOutDate <= form.checkInDate) {
      next.checkOutDate = 'Check-out must be after check-in';
    }
    if (form.minPrice === '') next.minPrice = 'Required';
    if (form.maxPrice === '') next.maxPrice = 'Required';
    if (form.minPrice !== '' && form.maxPrice !== '' && Number(form.maxPrice) < Number(form.minPrice)) {
      next.maxPrice = 'Max must be greater than or equal to min';
    }
    if (form.bringingPets === 'yes') {
      if (!form.petCount) next.petCount = 'Required';
      if (!form.petType.trim()) next.petType = 'Required';
      if (!form.petBreed.trim()) next.petBreed = 'Required';
      if (!String(form.petWeight).trim()) next.petWeight = 'Required';
    }
    if (form.parkingNeeded === 'yes') {
      if (!form.parkingSpaces) next.parkingSpaces = 'Required';
      if (!form.parkingType) next.parkingType = 'Required';
    }
    if (form.comments.length > 900) next.comments = 'Max 900 characters';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event) {
    event.preventDefault();
    if (!validate()) return;
    setBusy(true);
    setError('');
    try {
      const data = await api.createRequest({
        ...form,
        bringingPets: form.bringingPets === 'yes',
        parkingNeeded: form.parkingNeeded === 'yes',
        lengthOfStay,
      });
      navigate(`/requests/${data.request.id}`);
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
          <div className="kicker">Requester</div>
          <h1>Housing needs</h1>
          <p>Share the stay details suppliers need in order to propose a property.</p>
        </div>
      </div>
      <form className="card" onSubmit={onSubmit}>
        {error && <div className="form-error">{error}</div>}

        <h2 className="section-title">Contact</h2>
        <div className="grid-2">
          <label>
            Full name
            <input value={form.fullName} onChange={(e) => update('fullName', e.target.value)} />
            {errors.fullName && <span className="field-error">{errors.fullName}</span>}
          </label>
          <label>
            Email
            <input type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </label>
          <label>
            Phone
            <input value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </label>
          <label>
            Company (optional)
            <input value={form.company} onChange={(e) => update('company', e.target.value)} />
          </label>
        </div>

        <h2 className="section-title">Stay</h2>
        <div className="grid-3">
          <label>
            Destination city
            <input
              value={form.destinationCity}
              onChange={(e) => update('destinationCity', e.target.value)}
            />
            {errors.destinationCity && <span className="field-error">{errors.destinationCity}</span>}
          </label>
          <label>
            State / region
            <input value={form.stateRegion} onChange={(e) => update('stateRegion', e.target.value)} />
            {errors.stateRegion && <span className="field-error">{errors.stateRegion}</span>}
          </label>
          <label>
            Country
            <input value={form.country} onChange={(e) => update('country', e.target.value)} />
            {errors.country && <span className="field-error">{errors.country}</span>}
          </label>
        </div>
        <div className="grid-2" style={{ marginTop: '0.9rem' }}>
          <label>
            Preferred neighborhood or landmark (optional)
            <input value={form.neighborhood} onChange={(e) => update('neighborhood', e.target.value)} />
          </label>
          <label>
            Length of stay (nights)
            <input value={lengthOfStay} readOnly />
          </label>
          <label>
            Check-in
            <input
              type="date"
              value={form.checkInDate}
              onChange={(e) => update('checkInDate', e.target.value)}
            />
            {errors.checkInDate && <span className="field-error">{errors.checkInDate}</span>}
          </label>
          <label>
            Check-out
            <input
              type="date"
              value={form.checkOutDate}
              onChange={(e) => update('checkOutDate', e.target.value)}
            />
            {errors.checkOutDate && <span className="field-error">{errors.checkOutDate}</span>}
          </label>
        </div>
        <div className="grid-3" style={{ marginTop: '0.9rem' }}>
          <label>
            Units needed
            <input
              type="number"
              min="1"
              value={form.unitsNeeded}
              onChange={(e) => update('unitsNeeded', e.target.value)}
            />
          </label>
          <label>
            Adults
            <input
              type="number"
              min="1"
              value={form.adults}
              onChange={(e) => update('adults', e.target.value)}
            />
          </label>
          <label>
            Children
            <input
              type="number"
              min="0"
              value={form.children}
              onChange={(e) => update('children', e.target.value)}
            />
          </label>
        </div>

        <h2 className="section-title">Unit</h2>
        <div className="grid-3">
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
        </div>

        <h2 className="section-title">Budget</h2>
        <div className="grid-4">
          <label>
            Min price
            <input
              type="number"
              min="0"
              value={form.minPrice}
              onChange={(e) => update('minPrice', e.target.value)}
            />
            {errors.minPrice && <span className="field-error">{errors.minPrice}</span>}
          </label>
          <label>
            Max price
            <input
              type="number"
              min="0"
              value={form.maxPrice}
              onChange={(e) => update('maxPrice', e.target.value)}
            />
            {errors.maxPrice && <span className="field-error">{errors.maxPrice}</span>}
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
        </div>

        <h2 className="section-title">Amenities and housekeeping</h2>
        <AmenityChecks value={form.amenities} onChange={(amenities) => update('amenities', amenities)} />
        <label style={{ marginTop: '0.9rem', maxWidth: 280 }}>
          Housekeeping
          <select value={form.housekeeping} onChange={(e) => update('housekeeping', e.target.value)}>
            <option value="none">None</option>
            <option value="weekly">Weekly</option>
            <option value="biweekly">Biweekly</option>
            <option value="monthly">Monthly</option>
          </select>
        </label>

        <h2 className="section-title">Pets</h2>
        <label style={{ maxWidth: 240 }}>
          Bringing pets
          <select value={form.bringingPets} onChange={(e) => update('bringingPets', e.target.value)}>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
        {form.bringingPets === 'yes' && (
          <div className="grid-4" style={{ marginTop: '0.9rem' }}>
            <label>
              Count
              <input
                type="number"
                min="1"
                value={form.petCount}
                onChange={(e) => update('petCount', e.target.value)}
              />
              {errors.petCount && <span className="field-error">{errors.petCount}</span>}
            </label>
            <label>
              Type
              <input value={form.petType} onChange={(e) => update('petType', e.target.value)} />
              {errors.petType && <span className="field-error">{errors.petType}</span>}
            </label>
            <label>
              Breed
              <input value={form.petBreed} onChange={(e) => update('petBreed', e.target.value)} />
              {errors.petBreed && <span className="field-error">{errors.petBreed}</span>}
            </label>
            <label>
              Weight
              <input value={form.petWeight} onChange={(e) => update('petWeight', e.target.value)} />
              {errors.petWeight && <span className="field-error">{errors.petWeight}</span>}
            </label>
          </div>
        )}

        <h2 className="section-title">Parking</h2>
        <label style={{ maxWidth: 240 }}>
          Parking needed
          <select
            value={form.parkingNeeded}
            onChange={(e) => update('parkingNeeded', e.target.value)}
          >
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select>
        </label>
        {form.parkingNeeded === 'yes' && (
          <div className="grid-2" style={{ marginTop: '0.9rem' }}>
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
              </select>
            </label>
          </div>
        )}

        <h2 className="section-title">Other</h2>
        <label>
          Accessibility needs (optional)
          <textarea
            value={form.accessibilityNeeds}
            onChange={(e) => update('accessibilityNeeds', e.target.value)}
          />
        </label>
        <label style={{ marginTop: '0.9rem' }}>
          Comments (optional, max 900)
          <textarea
            maxLength={900}
            value={form.comments}
            onChange={(e) => update('comments', e.target.value)}
          />
          <span className="hint">{form.comments.length}/900</span>
        </label>

        <div className="actions">
          <button className="btn primary" disabled={busy} type="submit">
            {busy ? 'Submitting…' : 'Submit request'}
          </button>
        </div>
      </form>
    </div>
  );
}
