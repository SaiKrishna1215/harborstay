import { expect, type Page, type Response } from "@playwright/test";
import { CREATED_PASSWORD } from "./credentials";

const ADMIN_UI_TIMEOUT = 15_000;

function postedEmail(response: Response) {
  try {
    const payload = response.request().postDataJSON() as { email?: string } | null;
    return String(payload?.email ?? "")
      .trim()
      .toLowerCase();
  } catch {
    return "";
  }
}

function isCreateForEmail(response: Response, email: string) {
  return (
    response.request().method() === "POST" &&
    new URL(response.url()).pathname === "/api/admin/users" &&
    postedEmail(response) === email.trim().toLowerCase()
  );
}

function isAdminPasswordPatch(response: Response) {
  return (
    response.request().method() === "PATCH" &&
    /\/api\/admin\/users\/[^/]+\/password$/.test(new URL(response.url()).pathname)
  );
}

export class AdminUsersPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "People and accounts" });
  }

  get createHeading() {
    return this.page.getByRole("heading", { name: "Create a user" });
  }

  get accountsHeading() {
    return this.page.getByRole("heading", { level: 2, name: "Accounts" });
  }

  get createdNotice() {
    return this.page.getByText(
      "Account created. Share the email and password with the user so they can sign in.",
    );
  }

  get passwordUpdatedNotice() {
    return this.page.getByText("Password updated. The user can sign in with the new password.");
  }

  get shortPasswordError() {
    return this.page.getByText("Password must be at least 8 characters");
  }

  get createForm() {
    return this.page.locator("form").filter({
      has: this.page.getByRole("heading", { name: "Create a user" }),
    });
  }

  get email() {
    return this.createForm.getByLabel("Email");
  }

  get name() {
    return this.createForm.getByLabel("Name (optional)");
  }

  get password() {
    return this.createForm.getByLabel("Password");
  }

  get role() {
    return this.createForm.getByLabel("Role");
  }

  get createButton() {
    return this.createForm.getByRole("button", { name: "Create user" });
  }

  accountRow(email: string) {
    return this.page.getByRole("row").filter({
      has: this.page.getByRole("cell", { name: email, exact: true }),
    });
  }

  waitForCreateResponse(email: string) {
    return this.page.waitForResponse((response) => isCreateForEmail(response, email));
  }

  async waitForCreatedAccount(email: string, role: "requester" | "supplier") {
    await expect(this.createdNotice).toBeVisible({ timeout: ADMIN_UI_TIMEOUT });
    await expect(this.createButton).toBeEnabled({ timeout: ADMIN_UI_TIMEOUT });
    const account = this.accountRow(email);
    await expect(account).toBeVisible({ timeout: ADMIN_UI_TIMEOUT });
    await expect(account.getByRole("cell", { name: role, exact: true })).toBeVisible();
    await expect(account.getByRole("cell", { name: "active", exact: true })).toBeVisible();
    return account;
  }

  async createUser(input: {
    email: string;
    password?: string;
    name?: string;
    role?: "Requester" | "Supplier";
    waitForApi?: boolean;
  }) {
    const role = input.role ?? "Requester";
    await this.email.fill(input.email);
    if (input.name) {
      await this.name.fill(input.name);
    }
    await this.password.fill(input.password ?? CREATED_PASSWORD);
    if (input.role) {
      await this.role.selectOption({ label: input.role });
    }
    const created = this.waitForCreateResponse(input.email);
    await this.createButton.click();
    const response = await created;
    if (!response.ok()) {
      throw new Error(`Account creation failed (${response.status()})`);
    }
    await this.waitForCreatedAccount(input.email, role.toLowerCase() as "requester" | "supplier");
  }

  async createRequester(email: string, name?: string) {
    await this.email.fill(email);
    if (name) {
      await this.name.fill(name);
    }
    await this.password.fill(CREATED_PASSWORD);
    await this.role.selectOption("requester");
    const created = this.waitForCreateResponse(email);
    await this.createButton.click();
    const response = await created;
    if (!response.ok()) {
      throw new Error(`Account creation failed (${response.status()})`);
    }
    await this.waitForCreatedAccount(email, "requester");
  }

  async createNamedActive(email: string, name: string, role: "Requester" | "Supplier") {
    const form = this.createForm;
    await form.getByRole("textbox", { name: "Email" }).fill(email);
    await form.getByRole("textbox", { name: "Name (optional)" }).fill(name);
    await form.getByRole("textbox", { name: "Password" }).fill(CREATED_PASSWORD);
    await form.getByRole("combobox", { name: "Role" }).selectOption({ label: role });
    const created = this.waitForCreateResponse(email);
    await form.getByRole("button", { name: "Create user" }).click();
    const response = await created;
    if (!response.ok()) {
      throw new Error(`Account creation failed (${response.status()})`);
    }
    await expect(this.createdNotice).toBeVisible({ timeout: ADMIN_UI_TIMEOUT });
    await expect(this.createButton).toBeEnabled({ timeout: ADMIN_UI_TIMEOUT });
    const account = this.accountRow(email);
    await expect(account.getByRole("cell", { name: role.toLowerCase(), exact: true })).toBeVisible({
      timeout: ADMIN_UI_TIMEOUT,
    });
    await expect(account.getByRole("cell", { name: "active", exact: true })).toBeVisible();
  }

  async createRoleAccount(email: string, role: "Requester" | "Supplier") {
    const form = this.createForm;
    await form.getByRole("textbox", { name: "Email" }).fill(email);
    await form.getByRole("textbox", { name: "Password" }).fill(CREATED_PASSWORD);
    await form.getByRole("combobox", { name: "Role" }).selectOption({ label: role });
    const created = this.waitForCreateResponse(email);
    await form.getByRole("button", { name: "Create user" }).click();
    const response = await created;
    if (!response.ok()) {
      throw new Error(`Account creation failed (${response.status()})`);
    }
    await expect(form.getByRole("textbox", { name: "Email" })).toHaveValue("");
    await this.waitForCreatedAccount(email, role.toLowerCase() as "requester" | "supplier");
  }

  async setPassword(email: string, password: string) {
    const row = this.accountRow(email);
    await expect(row).toBeVisible({ timeout: ADMIN_UI_TIMEOUT });
    await row.getByPlaceholder("New password").fill(password);
    const updated = this.page.waitForResponse(isAdminPasswordPatch);
    await row.getByRole("button", { name: "Save" }).click();
    const response = await updated;
    if (!response.ok()) {
      throw new Error(`Password update failed (${response.status()})`);
    }
    await expect(this.passwordUpdatedNotice).toBeVisible({ timeout: ADMIN_UI_TIMEOUT });
  }
}
