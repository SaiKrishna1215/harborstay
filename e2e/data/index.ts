import { randomInt } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

export type UsersData = {
  emailDomain: string;
  requesterLocal: string;
  supplierLocal: string;
  nobodyLocal: string;
  guestPrefix: string;
  supplierPrefix: string;
  password: string;
  nextPassword: string;
  thirdPassword: string;
  shortPassword: string;
  unknownPassword: string;
  malformedEmail: string;
  anyPassword: string;
  resetCurrent: string;
  resetNew: string;
  resetMismatch: string;
  wrongCurrent: string;
  roles: { requester: "Requester"; supplier: "Supplier" };
};

export type StayData = {
  cities: string[];
  phone: string;
  company: string;
  state: string;
  country: string;
  neighborhood: string;
  checkIn: string;
  checkOut: string;
  sameDay: string;
  beforeCheckIn: string;
  oneNightCheckOut: string;
  nights: string;
  oneNight: string;
  units: string;
  adults: string;
  children: string;
  bedrooms: string;
  bathrooms: string;
  minPrice: string;
  maxPrice: string;
  swappedMinPrice: string;
  swappedMaxPrice: string;
  comments: string;
  commentLimit: number;
  commentUnit: string;
  commentOverflow: string;
  amenity: string;
  contactDot: string;
  defaults: {
    units: string;
    adults: string;
    children: string;
    bedrooms: string;
    bathrooms: string;
    furnished: string;
    rateType: string;
    currency: string;
    housekeeping: string;
    pets: string;
    parking: string;
  };
  staySummary: string;
  oneNightSummary: string;
  listStay: string;
  oneNightListStay: string;
  partySummary: string;
  unitSummary: string;
  detailBudget: string;
  equalBudget: string;
  listBudget: string;
  listNights: string;
  oneNightList: string;
  opportunityGuests: string;
  opportunityBudget: string;
  pets: { type: string; breed: string; weight: string; summary: string };
  parking: { type: string; summary: string };
};

export type OptionData = {
  propertyPrefix: string;
  otherPrefix: string;
  replacementSuffix: string;
  street: string;
  alternateStreet: string;
  unit: string;
  postalCode: string;
  rate: string;
  alternateRate: string;
  included: string;
  maxOccupancy: string;
  notes: string;
  rateSummary: string;
  availableFrom: string;
  availableTo: string;
  dateFromDisplay: string;
  dateToDisplay: string;
  furnished: string;
  rateType: string;
  currency: string;
  housekeeping: string;
  bedrooms: string;
  bathrooms: string;
  parkingTypes: string[];
  parkingFees: string[];
  pets: {
    max: string;
    limits: string;
    fee: string;
    spaces: string;
    type: string;
    feeType: string;
    summary: string;
    parkingSummary: string;
  };
};

function readJson<T>(file: string): T {
  const filePath = path.join(process.cwd(), "e2e", "data", file);
  return JSON.parse(readFileSync(filePath, "utf8")) as T;
}

export const users = readJson<UsersData>("users.json");
export const stay = readJson<StayData>("housing-request.json");
export const option = readJson<OptionData>("housing-option.json");

let sequence = 0;

export function uniqueNumber(): string {
  sequence += 1;
  const stamp = Date.now().toString();
  const count = sequence.toString().padStart(4, "0");
  const salt = randomInt(0, 1000).toString().padStart(3, "0");
  return `${stamp}${count}${salt}`;
}

export function guestName(): string {
  return `${users.guestPrefix} ${uniqueNumber()}`;
}

export function supplierName(): string {
  return `${users.supplierPrefix} ${uniqueNumber()}`;
}

export function cityName(id = uniqueNumber()): string {
  const name = stay.cities[randomInt(0, stay.cities.length)];
  return `${name} ${id}`;
}

export function propertyName(): string {
  return `${option.propertyPrefix} ${uniqueNumber()}`;
}

export function emailFor(localPrefix: string): string {
  return `${localPrefix}-${uniqueNumber()}@${users.emailDomain}`;
}

export function requesterEmail(): string {
  return emailFor(users.requesterLocal);
}

export function supplierEmail(): string {
  return emailFor(users.supplierLocal);
}

export function nobodyEmail(): string {
  return emailFor(users.nobodyLocal);
}

export function contactLine(email: string): string {
  return `${email} ${stay.contactDot} ${stay.phone}`;
}

export function optionAddress(city: string): string {
  return `${option.street}, ${option.unit}, ${city}, ${stay.state} ${option.postalCode}`;
}

export function placeHeading(city: string): string {
  return `${city}, ${stay.state}`;
}
