import { expect, test } from "@playwright/test";

test.describe("Simple Todo app", () => {
  test("happy path: user lands on the app and sees core content", async ({ page }) => {
    await page.goto("/");
    await page.waitForURL("**/");

    await expect(page.getByText("shipped by moonshift")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("the idea")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("what ships next")).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByText("auth + database wired via Better Auth + Drizzle"),
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByText("api routes extend from app/api/"),
    ).toBeVisible({ timeout: 20_000 });
    await expect(
      page.getByText("owned repo, owned URL, owned launch"),
    ).toBeVisible({ timeout: 20_000 });

    const moonshiftLink = page.getByRole("link", { name: "Moonshift on OpenCode" });
    await expect(moonshiftLink).toBeVisible({ timeout: 20_000 });
    await expect(moonshiftLink).toHaveAttribute(
      "href",
      "https://github.com/HarjjotSinghh/moonshift-opencode",
    );
  });

  test("error path: navigating to an unknown route shows 404", async ({ page }) => {
    await page.goto("/this-route-does-not-exist");
    await page.waitForURL("**/this-route-does-not-exist");

    await expect(page.getByText("404")).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText("This page could not be found.")).toBeVisible({
      timeout: 20_000,
    });
  });
});