import { expect, type Page } from "@playwright/test";
import { option, stay } from "../data";

export class NewOptionPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Submit a housing option" });
  }

  get form() {
    return this.page.locator("form");
  }

  get submitButton() {
    return this.page.getByRole("button", { name: "Submit option" });
  }

  field(name: string) {
    return this.form.getByLabel(name);
  }

  get wifi() {
    return this.form.getByRole("checkbox", { name: stay.amenity });
  }

  get petPolicy() {
    return this.form.getByLabel("Pet policy");
  }

  get parking() {
    return this.form.getByRole("combobox", { name: "Parking", exact: true });
  }

  async waitUntilPrefilled(city: string) {
    await expect(this.heading).toBeVisible();
    await expect(this.field("City")).toHaveValue(city);
    await expect(this.field("State / region")).toHaveValue(stay.state);
    await expect(this.field("Country")).toHaveValue(stay.country);
    await expect(this.field("Available from")).toHaveValue(option.availableFrom);
    await expect(this.field("Available to")).toHaveValue(option.availableTo);
  }

  async fillStandard(propertyName: string) {
    await this.field("Property name").fill(propertyName);
    await this.field("Street address").fill(option.street);
    await this.field("Unit / apartment (optional)").fill(option.unit);
    await this.field("Postal code").fill(option.postalCode);
    await this.field("Offered rate").fill(option.rate);
    await this.field("Included in the rate").fill(option.included);
    await this.field("Max occupancy").fill(option.maxOccupancy);
    await this.field("Supplier notes").fill(option.notes);
  }

  async submit() {
    await this.submitButton.click();
    await expect(this.page).toHaveURL((url) => url.pathname === "/options");
  }

  async fillAndSubmit(property: string, city: string) {
    const form = this.form;
    await expect(form.getByLabel("City")).toHaveValue(city);
    await form.getByLabel("Property name").fill(property);
    await form.getByLabel("Street address").fill(option.street);
    await form.getByLabel("Unit / apartment (optional)").fill(option.unit);
    await form.getByLabel("Postal code").fill(option.postalCode);
    await form.getByLabel("Offered rate").fill(option.rate);
    await form.getByLabel("Included in the rate").fill(option.included);
    await form.getByLabel("Max occupancy").fill(option.maxOccupancy);
    await form.getByLabel("Supplier notes").fill(option.notes);
    await form.getByRole("button", { name: "Submit option" }).click();
    await expect(this.page).toHaveURL((url) => url.pathname === "/options");
    await expect(this.page.getByRole("heading", { name: "Options you submitted" })).toBeVisible();
  }

  fieldError(name: string) {
    return this.field(name).locator("..");
  }

  required(label: string) {
    return this.fieldError(label).getByText("Required", { exact: true });
  }
}
