import { cityName, uniqueNumber, users, option } from "../data";

export type Actors = {
  tag: string;
  city: string;
  requesterEmail: string;
  supplierEmail: string;
  supplierBEmail: string;
  guestName: string;
  supplierName: string;
  propertyName: string;
  propertyNameB: string;
};

export function actorsFor(): Actors {
  const tag = uniqueNumber();
  return {
    tag,
    city: cityName(tag),
    requesterEmail: `${users.requesterLocal}-${tag}@${users.emailDomain}`,
    supplierEmail: `${users.supplierLocal}-${tag}@${users.emailDomain}`,
    supplierBEmail: `${users.supplierLocal}-b-${tag}@${users.emailDomain}`,
    guestName: `${users.guestPrefix} ${tag}`,
    supplierName: `${users.supplierPrefix} ${tag}`,
    propertyName: `${option.propertyPrefix} ${tag}`,
    propertyNameB: `${option.propertyPrefix} ${tag}-b`,
  };
}
