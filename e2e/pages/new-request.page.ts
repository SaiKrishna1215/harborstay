import { expect, type Page } from "@playwright/test";
import { stay } from "../data";

export type StandardRequest = {
  guest: string;
  email?: string;
  city: string;
  comments?: string;
};

export class NewRequestPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Housing needs" });
  }

  get submitButton() {
    return this.page.getByRole("button", { name: "Submit request" });
  }

  section(name: string) {
    return this.page.getByRole("heading", { name, level: 2 });
  }

  field(name: string, exact = false) {
    return this.page.getByLabel(name, { exact });
  }

  get petCount() {
    return this.page.getByLabel("Count", { exact: true });
  }

  get petType() {
    return this.page.getByRole("textbox", { name: "Type" });
  }

  get parkingType() {
    return this.page.getByRole("combobox", { name: "Type", exact: true });
  }

  get wifi() {
    return this.page.getByRole("checkbox", { name: stay.amenity });
  }

  get comments() {
    return this.page.getByLabel("Comments (optional, max 900)");
  }

  fieldError(name: string, exact = false) {
    return this.field(name, exact).locator("..");
  }

  async fillStandard(details: StandardRequest) {
    await this.field("Full name").fill(details.guest);
    if (details.email) {
      await this.field("Email").fill(details.email);
    }
    await this.field("Phone").fill(stay.phone);
    await this.field("Company (optional)").fill(stay.company);
    await this.field("Destination city").fill(details.city);
    await this.field("State / region").fill(stay.state);
    await this.field("Country").fill(stay.country);
    await this.field("Preferred neighborhood or landmark (optional)").fill(stay.neighborhood);
    await this.field("Check-in").fill(stay.checkIn);
    await this.field("Check-out").fill(stay.checkOut);
    await this.field("Units needed").fill(stay.units);
    await this.field("Adults").fill(stay.adults);
    await this.field("Children").fill(stay.children);
    await this.field("Bedrooms").fill(stay.bedrooms);
    await this.field("Bathrooms").fill(stay.bathrooms);
    await this.field("Min price").fill(stay.minPrice);
    await this.field("Max price").fill(stay.maxPrice);
    await this.wifi.check();
    if (details.comments !== undefined) {
      await this.comments.fill(details.comments);
    }
  }

  async submit() {
    await this.submitButton.click();
  }

  async submitAndOpenDetail() {
    await this.submit();
    await expect(this.page).toHaveURL((url) => /^\/requests\/[a-f0-9]{24}$/.test(url.pathname));
  }

  async fillContactAndStay(details: StandardRequest) {
    await this.field("Full name").fill(details.guest);
    await this.field("Phone").fill(stay.phone);
    await this.field("Company (optional)").fill(stay.company);
    await this.field("Destination city").fill(details.city);
    await this.field("State / region").fill(stay.state);
    await this.field("Country").fill(stay.country);
    await this.field("Preferred neighborhood or landmark (optional)").fill(stay.neighborhood);
    await this.field("Check-in").fill(stay.checkIn);
    await this.field("Check-out").fill(stay.checkOut);
    await this.field("Adults").fill(stay.adults);
    await this.field("Children").fill(stay.children);
    await this.field("Bedrooms").fill(stay.bedrooms);
    await this.field("Bathrooms").fill(stay.bathrooms);
    await this.field("Min price").fill(stay.minPrice);
    await this.field("Max price").fill(stay.maxPrice);
    await this.wifi.check();
    if (details.comments !== undefined) {
      await this.comments.fill(details.comments);
    }
  }

  async fillForOptionActor(guest: string, email: string, city: string) {
    await this.field("Full name").fill(guest);
    await this.field("Email").fill(email);
    await this.field("Phone").fill(stay.phone);
    await this.field("Company (optional)").fill(stay.company);
    await this.field("Destination city").fill(city);
    await this.field("State / region").fill(stay.state);
    await this.field("Country").fill(stay.country);
    await this.field("Preferred neighborhood or landmark (optional)").fill(stay.neighborhood);
    await this.field("Check-in").fill(stay.checkIn);
    await this.field("Check-out").fill(stay.checkOut);
    await this.field("Units needed").fill(stay.units);
    await this.field("Adults").fill(stay.adults);
    await this.field("Children").fill(stay.children);
    await this.field("Bedrooms").fill(stay.bedrooms);
    await this.field("Bathrooms").fill(stay.bathrooms);
    await this.field("Min price").fill(stay.minPrice);
    await this.field("Max price").fill(stay.maxPrice);
    await this.wifi.check();
    await this.comments.fill(stay.comments);
  }

  async fillScoped(guest: string, city: string) {
    const form = this.page.locator("form");
    await form.getByLabel("Full name").fill(guest);
    await form.getByLabel("Phone").fill(stay.phone);
    await form.getByLabel("Company (optional)").fill(stay.company);
    await form.getByLabel("Destination city").fill(city);
    await form.getByLabel("State / region").fill(stay.state);
    await form.getByLabel("Country").fill(stay.country);
    await form.getByLabel("Preferred neighborhood or landmark (optional)").fill(stay.neighborhood);
    await form.getByLabel("Check-in").fill(stay.checkIn);
    await form.getByLabel("Check-out").fill(stay.checkOut);
    await form.getByLabel("Units needed").fill(stay.units);
    await form.getByLabel("Adults").fill(stay.adults);
    await form.getByLabel("Children").fill(stay.children);
    await form.getByLabel("Bedrooms").fill(stay.bedrooms);
    await form.getByLabel("Bathrooms").fill(stay.bathrooms);
    await form.getByLabel("Min price").fill(stay.minPrice);
    await form.getByLabel("Max price").fill(stay.maxPrice);
    await form.getByRole("checkbox", { name: stay.amenity }).check();
    await form.getByLabel("Comments (optional, max 900)").fill(stay.comments);
    await form.getByRole("button", { name: "Submit request" }).click();
    await expect(this.page).toHaveURL((url) => /^\/requests\/[a-f0-9]{24}$/.test(url.pathname));
    await expect(this.page.getByRole("heading", { level: 2, name: `${city}, ${stay.state}`, exact: true })).toBeVisible();
    const requestId = this.page.url().match(/([a-f0-9]{24})$/)?.[1];
    if (!requestId) {
      throw new Error("Request id missing from the URL");
    }
    return requestId;
  }

  required(label: string, exact = false) {
    return this.fieldError(label, exact).getByText("Required", { exact: true });
  }
}
