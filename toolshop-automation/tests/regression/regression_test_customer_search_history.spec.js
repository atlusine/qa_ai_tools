import { test, expect } from "@playwright/test";

test.describe.serial("Customer search", { tag: "@regression" }, () => {
  let resultNames = [];

  test("TC11 Logged-in customer searches for hammer and sees only hammers", async ({ page }) => {
    await page.goto("/auth/login");
    await page.locator("[data-test='email']").fill("customer2@practicesoftwaretesting.com");
    await page.locator("[data-test='password']").fill("Demo1234!");
    await page.locator("[data-test='login-submit']").click();
    await page.waitForTimeout(3000);

    await page.goto("/");
    await page.locator("[data-test='search-query']").fill("hammer");
    await page.locator("[data-test='search-submit']").click();
    await page.waitForTimeout(2000);

    resultNames = await page.locator("[data-test='product-name']").allTextContents();
    expect(resultNames.every((name) => name.toLowerCase().includes("hammer"))).toBeTruthy();
  });

  test("TC12 Search results from the previous test are sorted by name", async () => {
    const sorted = [...resultNames].sort();
    expect(resultNames).toEqual(sorted);
  });
});
