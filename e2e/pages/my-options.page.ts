import { expect, type Page } from "@playwright/test";

export class MyOptionsPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Options you submitted" });
  }

  get emptyState() {
    return this.page.getByText("You have not submitted any options yet.");
  }

  row(property: string) {
    const escaped = property.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return this.page.getByRole("row", {
      name: new RegExp(`^${escaped}(?! again)(?=\\s|$)`),
    });
  }

  rowContaining(text: string) {
    return this.page.getByRole("row", { name: text });
  }

  async open() {
    await this.page.getByRole("link", { name: "My options" }).click();
    await expect(this.heading).toBeVisible();
  }
}
