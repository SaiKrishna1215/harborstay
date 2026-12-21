const AMENITIES = [
  'Wi-Fi',
  'full kitchen',
  'laundry in unit',
  'laundry on site',
  'dedicated workspace',
  'parking',
  'pet friendly',
  'gym',
  'pool',
  'air conditioning',
  'utilities included',
];

function isNonEmpty(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function toNumber(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  return Number(value);
}

function toBool(value) {
  if (typeof value === 'boolean') return value;
  if (value === 'true' || value === 'yes' || value === '1') return true;
  if (value === 'false' || value === 'no' || value === '0') return false;
  return null;
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function nightsBetween(checkIn, checkOut) {
  const ms = checkOut.getTime() - checkIn.getTime();
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function validateRequestPayload(body) {
  const errors = {};

  if (!isNonEmpty(body.fullName)) errors.fullName = 'Full name is required';
  if (!validateEmail(body.email)) errors.email = 'A valid email is required';
  if (!isNonEmpty(body.phone)) errors.phone = 'Phone is required';

  if (!isNonEmpty(body.destinationCity)) errors.destinationCity = 'Destination city is required';
  if (!isNonEmpty(body.stateRegion)) errors.stateRegion = 'State or region is required';
  if (!isNonEmpty(body.country)) errors.country = 'Country is required';

  const checkInDate = parseDate(body.checkInDate);
  const checkOutDate = parseDate(body.checkOutDate);
  if (!checkInDate) errors.checkInDate = 'Check-in date is required';
  if (!checkOutDate) errors.checkOutDate = 'Check-out date is required';
  if (checkInDate && checkOutDate && checkOutDate <= checkInDate) {
    errors.checkOutDate = 'Check-out must be after check-in';
  }

  const unitsNeeded = toNumber(body.unitsNeeded ?? 1);
  if (!Number.isFinite(unitsNeeded) || unitsNeeded < 1) {
    errors.unitsNeeded = 'At least one unit is required';
  }

  const adults = toNumber(body.adults);
  if (!Number.isFinite(adults) || adults < 1) errors.adults = 'At least one adult is required';

  const children = toNumber(body.children);
  if (!Number.isFinite(children) || children < 0) errors.children = 'Children must be 0 or more';

  const bedrooms = toNumber(body.bedrooms);
  if (!Number.isFinite(bedrooms) || bedrooms < 0) errors.bedrooms = 'Bedrooms are required';

  const bathrooms = toNumber(body.bathrooms);
  if (!Number.isFinite(bathrooms) || bathrooms < 0) errors.bathrooms = 'Bathrooms are required';

  if (!['yes', 'no', 'preferred'].includes(body.furnished)) {
    errors.furnished = 'Furnished preference is required';
  }

  const minPrice = toNumber(body.minPrice);
  const maxPrice = toNumber(body.maxPrice);
  if (!Number.isFinite(minPrice) || minPrice < 0) errors.minPrice = 'Minimum price is required';
  if (!Number.isFinite(maxPrice) || maxPrice < 0) errors.maxPrice = 'Maximum price is required';
  if (Number.isFinite(minPrice) && Number.isFinite(maxPrice) && maxPrice < minPrice) {
    errors.maxPrice = 'Maximum price must be greater than or equal to minimum price';
  }

  if (!['nightly', 'monthly'].includes(body.rateType)) {
    errors.rateType = 'Rate type is required';
  }

  if (!['none', 'weekly', 'biweekly', 'monthly'].includes(body.housekeeping)) {
    errors.housekeeping = 'Housekeeping preference is required';
  }

  const bringingPets = toBool(body.bringingPets);
  if (bringingPets === null) errors.bringingPets = 'Please indicate whether you are bringing pets';
  if (bringingPets) {
    const petCount = toNumber(body.petCount);
    if (!Number.isFinite(petCount) || petCount < 1) errors.petCount = 'Pet count is required';
    if (!isNonEmpty(body.petType)) errors.petType = 'Pet type is required';
    if (!isNonEmpty(body.petBreed)) errors.petBreed = 'Pet breed is required';
    if (!isNonEmpty(body.petWeight)) errors.petWeight = 'Pet weight is required';
  }

  const parkingNeeded = toBool(body.parkingNeeded);
  if (parkingNeeded === null) errors.parkingNeeded = 'Please indicate whether parking is needed';
  if (parkingNeeded) {
    const parkingSpaces = toNumber(body.parkingSpaces);
    if (!Number.isFinite(parkingSpaces) || parkingSpaces < 1) {
      errors.parkingSpaces = 'Number of parking spaces is required';
    }
    if (!['covered', 'garage', 'either'].includes(body.parkingType)) {
      errors.parkingType = 'Parking type is required';
    }
  }

  if (typeof body.comments === 'string' && body.comments.length > 900) {
    errors.comments = 'Comments must be 900 characters or fewer';
  }

  const amenities = Array.isArray(body.amenities)
    ? body.amenities.filter((item) => AMENITIES.includes(item))
    : [];

  if (Object.keys(errors).length) {
    return { errors };
  }

  const lengthOfStay = nightsBetween(checkInDate, checkOutDate);

  return {
    data: {
      fullName: body.fullName.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone.trim(),
      company: (body.company || '').trim(),
      destinationCity: body.destinationCity.trim(),
      stateRegion: body.stateRegion.trim(),
      country: body.country.trim(),
      neighborhood: (body.neighborhood || '').trim(),
      checkInDate,
      checkOutDate,
      lengthOfStay,
      unitsNeeded,
      adults,
      children,
      bedrooms,
      bathrooms,
      furnished: body.furnished,
      minPrice,
      maxPrice,
      rateType: body.rateType,
      currency: (body.currency || 'USD').trim() || 'USD',
      amenities,
      housekeeping: body.housekeeping,
      bringingPets,
      petCount: bringingPets ? toNumber(body.petCount) : null,
      petType: bringingPets ? body.petType.trim() : '',
      petBreed: bringingPets ? body.petBreed.trim() : '',
      petWeight: bringingPets ? String(body.petWeight).trim() : '',
      parkingNeeded,
      parkingSpaces: parkingNeeded ? toNumber(body.parkingSpaces) : null,
      parkingType: parkingNeeded ? body.parkingType : '',
      accessibilityNeeds: (body.accessibilityNeeds || '').trim(),
      comments: (body.comments || '').trim(),
    },
  };
}

function validateOptionPayload(body) {
  const errors = {};

  if (!isNonEmpty(body.propertyName)) errors.propertyName = 'Property name is required';
  if (!isNonEmpty(body.streetAddress)) errors.streetAddress = 'Street address is required';
  if (!isNonEmpty(body.city)) errors.city = 'City is required';
  if (!isNonEmpty(body.stateRegion)) errors.stateRegion = 'State or region is required';
  if (!isNonEmpty(body.postalCode)) errors.postalCode = 'Postal code is required';
  if (!isNonEmpty(body.country)) errors.country = 'Country is required';

  const availableFrom = parseDate(body.availableFrom);
  const availableTo = parseDate(body.availableTo);
  if (!availableFrom) errors.availableFrom = 'Available from date is required';
  if (!availableTo) errors.availableTo = 'Available to date is required';
  if (availableFrom && availableTo && availableTo <= availableFrom) {
    errors.availableTo = 'Available to must be after available from';
  }

  const offeredRate = toNumber(body.offeredRate);
  if (!Number.isFinite(offeredRate) || offeredRate < 0) {
    errors.offeredRate = 'Offered rate is required';
  }
  if (!['nightly', 'monthly'].includes(body.rateType)) {
    errors.rateType = 'Rate type is required';
  }

  const bedrooms = toNumber(body.bedrooms);
  if (!Number.isFinite(bedrooms) || bedrooms < 0) errors.bedrooms = 'Bedrooms are required';
  const bathrooms = toNumber(body.bathrooms);
  if (!Number.isFinite(bathrooms) || bathrooms < 0) errors.bathrooms = 'Bathrooms are required';
  if (!['yes', 'no', 'preferred'].includes(body.furnished)) {
    errors.furnished = 'Furnished status is required';
  }

  const maxOccupancy = toNumber(body.maxOccupancy);
  if (!Number.isFinite(maxOccupancy) || maxOccupancy < 1) {
    errors.maxOccupancy = 'Max occupancy is required';
  }

  const petsAllowed = toBool(body.petsAllowed);
  if (petsAllowed === null) errors.petsAllowed = 'Pet policy is required';
  if (petsAllowed) {
    const maxPets = toNumber(body.maxPets);
    if (!Number.isFinite(maxPets) || maxPets < 1) errors.maxPets = 'Max pets is required';
  }

  const parkingAvailable = toBool(body.parkingAvailable);
  if (parkingAvailable === null) errors.parkingAvailable = 'Parking availability is required';
  if (parkingAvailable) {
    const parkingSpaces = toNumber(body.parkingSpaces);
    if (!Number.isFinite(parkingSpaces) || parkingSpaces < 1) {
      errors.parkingSpaces = 'Parking spaces are required';
    }
    if (!['covered', 'garage', 'either', 'street'].includes(body.parkingType)) {
      errors.parkingType = 'Parking type is required';
    }
    if (!['included', 'extra'].includes(body.parkingFee)) {
      errors.parkingFee = 'Indicate whether parking is included or extra';
    }
  }

  if (!['none', 'weekly', 'biweekly', 'monthly'].includes(body.housekeeping)) {
    errors.housekeeping = 'Housekeeping offered is required';
  }

  if (typeof body.supplierNotes === 'string' && body.supplierNotes.length > 900) {
    errors.supplierNotes = 'Notes must be 900 characters or fewer';
  }

  const amenities = Array.isArray(body.amenities)
    ? body.amenities.filter((item) => AMENITIES.includes(item))
    : [];

  if (Object.keys(errors).length) {
    return { errors };
  }

  return {
    data: {
      propertyName: body.propertyName.trim(),
      streetAddress: body.streetAddress.trim(),
      unitNumber: (body.unitNumber || '').trim(),
      city: body.city.trim(),
      stateRegion: body.stateRegion.trim(),
      postalCode: body.postalCode.trim(),
      country: body.country.trim(),
      availableFrom,
      availableTo,
      offeredRate,
      rateType: body.rateType,
      currency: (body.currency || 'USD').trim() || 'USD',
      rateIncludes: (body.rateIncludes || '').trim(),
      bedrooms,
      bathrooms,
      furnished: body.furnished,
      maxOccupancy,
      amenities,
      petsAllowed,
      maxPets: petsAllowed ? toNumber(body.maxPets) : null,
      petSizeBreedLimits: petsAllowed ? (body.petSizeBreedLimits || '').trim() : '',
      petFee: petsAllowed ? (body.petFee || '').trim() : '',
      parkingAvailable,
      parkingSpaces: parkingAvailable ? toNumber(body.parkingSpaces) : null,
      parkingType: parkingAvailable ? body.parkingType : '',
      parkingFee: parkingAvailable ? body.parkingFee : '',
      housekeeping: body.housekeeping,
      accessibilityFeatures: (body.accessibilityFeatures || '').trim(),
      supplierNotes: (body.supplierNotes || '').trim(),
    },
  };
}

module.exports = {
  AMENITIES,
  validateEmail,
  validateRequestPayload,
  validateOptionPayload,
};
