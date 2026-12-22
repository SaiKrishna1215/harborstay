import { formatDate, money } from '../api';
import StatusBadge from './StatusBadge.jsx';

export default function RequestSummary({ request }) {
  if (!request) return null;
  return (
    <div className="card">
      <div className="hero" style={{ marginBottom: '0.8rem' }}>
        <div>
          <h2>
            {request.destinationCity}, {request.stateRegion}
          </h2>
          <p>
            {request.country}
            {request.neighborhood ? ` · ${request.neighborhood}` : ''}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>
      <div className="meta">
        <div>
          <span>Guest</span>
          <strong>{request.fullName}</strong>
        </div>
        <div>
          <span>Contact</span>
          <strong>
            {request.email} · {request.phone}
          </strong>
        </div>
        <div>
          <span>Stay</span>
          <strong>
            {formatDate(request.checkInDate)} – {formatDate(request.checkOutDate)} ({request.lengthOfStay}{' '}
            {request.lengthOfStay === 1 ? 'night' : 'nights'})
          </strong>
        </div>
        <div>
          <span>Party</span>
          <strong>
            {request.adults} adult{request.adults === 1 ? '' : 's'}, {request.children}{' '}
            {request.children === 1 ? 'child' : 'children'}, {request.unitsNeeded}{' '}
            {request.unitsNeeded === 1 ? 'unit' : 'units'}
          </strong>
        </div>
        <div>
          <span>Unit</span>
          <strong>
            {request.bedrooms} bd / {request.bathrooms} ba · furnished {request.furnished}
          </strong>
        </div>
        <div>
          <span>Budget</span>
          <strong>
            {money(request.minPrice, request.currency)} – {money(request.maxPrice, request.currency)}{' '}
            {request.rateType}
          </strong>
        </div>
        <div>
          <span>Amenities</span>
          <strong>{request.amenities?.length ? request.amenities.join(', ') : 'None listed'}</strong>
        </div>
        <div>
          <span>Housekeeping</span>
          <strong>{request.housekeeping}</strong>
        </div>
        <div>
          <span>Pets</span>
          <strong>
            {request.bringingPets
              ? `${request.petCount} ${request.petType}, ${request.petBreed}, ${request.petWeight}`
              : 'No'}
          </strong>
        </div>
        <div>
          <span>Parking</span>
          <strong>
            {request.parkingNeeded
              ? `${request.parkingSpaces} space(s), ${request.parkingType}`
              : 'Not needed'}
          </strong>
        </div>
        {request.accessibilityNeeds && (
          <div>
            <span>Accessibility</span>
            <strong>{request.accessibilityNeeds}</strong>
          </div>
        )}
        {request.comments && (
          <div>
            <span>Comments</span>
            <strong>{request.comments}</strong>
          </div>
        )}
      </div>
    </div>
  );
}
