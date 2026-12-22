import { expect, type Page } from "@playwright/test";
import { stay } from "../data";

type RequestList = { requests?: { destinationCity?: string }[] };

function isOpportunityList(url: URL) {
  return url.pathname === "/api/requests";
}

export class OpportunitiesPage {
  constructor(private readonly page: Page) {}

  get heading() {
    return this.page.getByRole("heading", { name: "Open opportunities" });
  }

  get emptyState() {
    return this.page.getByText("No open requests right now.");
  }

  row(city: string) {
    return this.page.getByRole("row").filter({ hasText: `${city}, ${stay.state}` });
  }

  rowContaining(text: string) {
    return this.page.getByRole("row").filter({ hasText: text });
  }

  async open() {
    await this.page.getByRole("link", { name: "Opportunities", exact: true }).click();
    await expect(this.heading).toBeVisible();
  }

  async viewByName(city: string) {
    await this.page.getByRole("row", { name: city }).getByRole("link", { name: "View" }).click();
  }

  async view(city: string) {
    await this.open();
    await this.row(city).getByRole("link", { name: "View", exact: true }).click();
    await expect(this.page.getByRole("heading", { name: "Request details" })).toBeVisible();
  }

  // Firefox revalidates GET /api/requests and the server answers 304. That
  // response is not response.ok(), so waitForResponse never matches it.
  // Capture the list inside a route installed before navigation.
  private async loadList() {
    let resolveLoaded!: (payload: RequestList) => void;
    let rejectLoaded!: (error: unknown) => void;
    const loaded = new Promise<RequestList>((resolve, reject) => {
      resolveLoaded = resolve;
      rejectLoaded = reject;
    });

    await this.page.route(isOpportunityList, async (route) => {
      if (route.request().method() !== "GET") {
        await route.fallback();
        return;
      }
      const headers = { ...route.request().headers() };
      delete headers["if-none-match"];
      delete headers["if-modified-since"];
      headers["cache-control"] = "no-cache";
      headers.pragma = "no-cache";
      try {
        const response = await route.fetch({ headers });
        const body = await response.text();
        const payload = JSON.parse(body) as RequestList;
        await route.fulfill({ response, body });
        resolveLoaded(payload);
      } catch (error) {
        rejectLoaded(error);
        await route.abort().catch(() => {});
      }
    });

    try {
      if (new URL(this.page.url()).pathname === "/opportunities") {
        await this.page.reload();
      } else {
        await this.page.goto("/opportunities");
      }
      return await loaded;
    } finally {
      await this.page.unroute(isOpportunityList);
    }
  }

  async expectCitiesAbsent(cities: string[]) {
    const payload = await this.loadList();
    const listedCities = (payload.requests || [])
      .map((item) => item.destinationCity)
      .filter((city): city is string => Boolean(city));
    for (const city of cities) {
      expect(listedCities).not.toContain(city);
    }
    const other = listedCities.find((city) => !cities.includes(city));
    if (other) {
      await expect(this.row(other)).toBeVisible();
    }
    for (const city of cities) {
      await expect(this.row(city)).toHaveCount(0);
    }
  }
}
