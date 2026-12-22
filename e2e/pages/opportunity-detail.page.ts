import { expect, type Page } from "@playwright/test";

export class OpportunityDetailPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Request details" });
  }

  get addOptionLink() {
    return this.page.getByRole("link", { name: "Add an option" });
  }

  get yourOption() {
    return this.page.locator("div.card").filter({
      has: this.page.getByRole("heading", { level: 2, name: "Your option", exact: true }),
    });
  }

  get yourOptionHeading() {
    return this.page.getByRole("heading", { name: "Your option" });
  }

  async addOption() {
    await this.addOptionLink.click();
    await expect(this.page.getByRole("heading", { name: "Submit a housing option" })).toBeVisible();
  }
}
