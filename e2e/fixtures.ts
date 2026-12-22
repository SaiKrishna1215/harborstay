import { test as base } from "@playwright/test";
import { HarborStay } from "./pages/harborstay";

export const test = base.extend<{ app: HarborStay }>({
  app: async ({ page }, use) => {
    await use(new HarborStay(page));
  },
});

export { expect } from "@playwright/test";
