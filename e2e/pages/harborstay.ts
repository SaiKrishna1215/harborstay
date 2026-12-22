import { expect, type Page } from "@playwright/test";
import type { Actors } from "./actors";
import { AdminLoginPage } from "./admin-login.page";
import { AdminUsersPage } from "./admin-users.page";
import { ChangePasswordPage } from "./change-password.page";
import { LoginPage } from "./login.page";
import { MyOptionsPage } from "./my-options.page";
import { NewOptionPage } from "./new-option.page";
import { NewRequestPage } from "./new-request.page";
import { OpportunitiesPage } from "./opportunities.page";
import { OpportunityDetailPage } from "./opportunity-detail.page";
import { RequestDetailPage } from "./request-detail.page";
import { RequestsPage } from "./requests.page";
import { ResetPasswordPage } from "./reset-password.page";
import { ShellPage } from "./shell.page";

export class HarborStay {
  readonly shell: ShellPage;
  readonly login: LoginPage;
  readonly adminLogin: AdminLoginPage;
  readonly resetPassword: ResetPasswordPage;
  readonly changePassword: ChangePasswordPage;
  readonly adminUsers: AdminUsersPage;
  readonly requests: RequestsPage;
  readonly newRequest: NewRequestPage;
  readonly requestDetail: RequestDetailPage;
  readonly opportunities: OpportunitiesPage;
  readonly opportunity: OpportunityDetailPage;
  readonly newOption: NewOptionPage;
  readonly myOptions: MyOptionsPage;

  constructor(readonly page: Page) {
    this.shell = new ShellPage(page);
    this.login = new LoginPage(page);
    this.adminLogin = new AdminLoginPage(page);
    this.resetPassword = new ResetPasswordPage(page);
    this.changePassword = new ChangePasswordPage(page);
    this.adminUsers = new AdminUsersPage(page);
    this.requests = new RequestsPage(page);
    this.newRequest = new NewRequestPage(page);
    this.requestDetail = new RequestDetailPage(page);
    this.opportunities = new OpportunitiesPage(page);
    this.opportunity = new OpportunityDetailPage(page);
    this.newOption = new NewOptionPage(page);
    this.myOptions = new MyOptionsPage(page);
  }

  async provisionOptionActors(actors: Actors) {
    await this.adminLogin.signInToAccounts();
    await this.adminUsers.createNamedActive(actors.requesterEmail, actors.guestName, "Requester");
    await this.adminUsers.createNamedActive(actors.supplierEmail, actors.supplierName, "Supplier");
    await this.shell.logout();
    await expect(this.page).toHaveURL((url) => url.pathname === "/admin/login");
    await expect(this.adminLogin.heading).toBeVisible({ timeout: 15_000 });
  }

  async submitRequesterStay(actors: Actors) {
    await this.login.signInExpecting(actors.requesterEmail, "Your housing requests");
    await this.requests.startFromContent();
    await this.newRequest.fillForOptionActor(actors.guestName, actors.requesterEmail, actors.city);
    await this.newRequest.submit();
    await expect(this.requestDetail.heading).toBeVisible();
    await expect(this.requestDetail.text("open", true)).toBeVisible();
    await this.shell.signOutToSignIn();
  }

  async openSupplierOptionForm(actors: Actors) {
    await this.login.signInExpecting(actors.supplierEmail, "Open opportunities");
    await this.opportunities.viewByName(actors.city);
    await this.opportunity.addOption();
    await this.newOption.waitUntilPrefilled(actors.city);
  }
}
