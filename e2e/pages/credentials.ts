import { users } from "../data";

export const CREATED_PASSWORD = users.password;

export function adminEmail() {
  return process.env.ADMIN_EMAIL || "admin@harborstay.local";
}

export function adminPassword() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) {
    throw new Error("ADMIN_PASSWORD is not set");
  }
  return password;
}
