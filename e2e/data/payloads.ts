import { option, stay } from "./index";

export function completeOptionPayload(city: string, propertyName: string) {
  return {
    propertyName,
    streetAddress: option.street,
    unitNumber: option.unit,
    city,
    stateRegion: stay.state,
    postalCode: option.postalCode,
    country: stay.country,
    availableFrom: option.availableFrom,
    availableTo: option.availableTo,
    offeredRate: Number(option.rate),
    rateType: "monthly",
    currency: option.currency,
    rateIncludes: option.included,
    bedrooms: Number(option.bedrooms),
    bathrooms: Number(option.bathrooms),
    furnished: "yes",
    maxOccupancy: Number(option.maxOccupancy),
    amenities: [stay.amenity],
    petsAllowed: false,
    parkingAvailable: false,
    housekeeping: "none",
    supplierNotes: option.notes,
  };
}
