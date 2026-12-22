import { expect, type Page } from "@playwright/test";
import { stay } from "../data";

export class RequestsPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Your housing requests" });
  }

  get emptyState() {
    return this.page.getByText("No requests yet. Start with the housing needs form.");
  }

  get newRequestInContent() {
    return this.heading
      .locator("xpath=ancestor::div[contains(@class,'page')]")
      .getByRole("link", { name: "New request" });
  }

  row(city: string) {
    return this.page.getByRole("row").filter({ hasText: city });
  }

  async openNewRequestFromNav() {
    await this.page.getByRole("navigation").getByRole("link", { name: "New request" }).click();
  }

  async open(city: string) {
    await this.page.getByRole("link", { name: "My requests" }).click();
    await expect(this.heading).toBeVisible();
    const row = this.page.getByRole("row").filter({ hasText: `${city}, ${stay.state}` });
    await row.getByRole("link", { name: "Open", exact: true }).click();
    await expect(this.page.getByRole("heading", { name: "Review housing options" })).toBeVisible();
  }

  async startFromContent() {
    await this.newRequestInContent.click();
    await expect(this.page.getByRole("heading", { name: "Housing needs" })).toBeVisible();
  }

  async startFromFirstLink() {
    await this.page.getByRole("link", { name: "New request" }).first().click();
    await expect(this.page.getByRole("heading", { name: "Housing needs" })).toBeVisible();
  }
}
