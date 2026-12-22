import type { Page } from "@playwright/test";
import { stay } from "../data";

export class RequestDetailPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Review housing options" });
  }

  get cancelButton() {
    return this.page.getByRole("button", { name: "Cancel request" });
  }

  get selectButton() {
    return this.page.getByRole("button", { name: "Select this option" });
  }

  get backLink() {
    return this.page.getByRole("link", { name: "Back to requests" });
  }

  get emptyOptions() {
    return this.page.getByText("No options yet. Suppliers can respond while this request is open.");
  }

  get cancelledEmptyOptions() {
    return this.page.getByText("No options were submitted for this request.");
  }

  place(city: string) {
    return this.page.getByRole("heading", { level: 2, name: `${city}, ${stay.state}`, exact: true });
  }

  badge(city: string) {
    return this.place(city).locator('xpath=ancestor::div[contains(@class,"hero")][1]').locator(".badge");
  }

  option(property: string) {
    return this.page.getByRole("article").filter({
      has: this.page.getByRole("heading", { level: 3, name: property, exact: true }),
    });
  }

  guest(name: string) {
    return this.page.getByText("Guest", { exact: true }).locator("..").getByText(name, { exact: true });
  }

  text(value: string, exact = false) {
    return this.page.getByText(value, { exact });
  }
}
