import { test } from "@playwright/test";
import { CatalogPage } from "../../module_object/CatalogPage";

test.describe("Guest sorting within a price range", { tag: "@regression" }, () => {
  let priceScale;
  let defaultPriceRange;
  let widePriceRange;
  let narrowPriceRange;
  let lowestPriceRange;
  let formerMaximumPrice;

  test.beforeAll("Test data preparation", () => {
    priceScale = { minimum: 0, maximum: 200 };
    defaultPriceRange = { minimum: 1, maximum: 100 };
    widePriceRange = { minimum: 19, maximum: 200 };
    narrowPriceRange = { minimum: 19, maximum: 99 };
    lowestPriceRange = { minimum: 0, maximum: 99 };
    formerMaximumPrice = 100;
  });

  test("TC27 Open the catalog and verify the price range slider defaults to 1-100 on 0-200", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.assert_price_range_slider(priceScale, defaultPriceRange);
  });

  test("TC28 Set the price range to 19-200 and verify every product is priced inside it", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range_minimum(widePriceRange.minimum);
    await catalogPage.set_price_range_maximum(widePriceRange.maximum);
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_price_range_applied(products, widePriceRange);
    await catalogPage.assert_some_product_priced_above(products, formerMaximumPrice);
  });

  test("TC29 Sort by name A to Z within a price range and verify order and range are kept", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(widePriceRange);
    await catalogPage.sort_products_by_name_a_to_z();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_a_to_z_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, widePriceRange);
  });

  test("TC30 Sort by name Z to A within a price range and verify order and range are kept", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(widePriceRange);
    await catalogPage.sort_products_by_name_z_to_a();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_z_to_a_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, widePriceRange);
  });

  test("TC31 Lower the maximum price while sorted Z to A and verify sort and range are kept", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(widePriceRange);
    await catalogPage.sort_products_by_name_z_to_a();
    await catalogPage.set_price_range_maximum(narrowPriceRange.maximum);
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_z_to_a_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, narrowPriceRange);
  });

  test("TC32 Switch the sort from Z to A to A to Z and verify the narrowed range is kept", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(narrowPriceRange);
    await catalogPage.sort_products_by_name_z_to_a();
    await catalogPage.sort_products_by_name_a_to_z();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_a_to_z_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, narrowPriceRange);
  });

  test("TC33 Switch the sort from A to Z back to Z to A and verify the narrowed range is kept", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(narrowPriceRange);
    await catalogPage.sort_products_by_name_a_to_z();
    await catalogPage.sort_products_by_name_z_to_a();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_z_to_a_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, narrowPriceRange);
  });

  test("TC34 Lower the minimum price to 0 while sorted and verify cheaper products return", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(narrowPriceRange);
    await catalogPage.sort_products_by_name_z_to_a();
    await catalogPage.set_price_range_minimum(lowestPriceRange.minimum);
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_name_z_to_a_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, lowestPriceRange);
    await catalogPage.assert_some_product_priced_below(products, narrowPriceRange.minimum);
  });

  test("TC35 Sort by price high to low within a range and verify the most expensive is first", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.set_price_range(widePriceRange);
    await catalogPage.sort_products_by_price_high_to_low();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_price_high_to_low_sort_applied(products);
    await catalogPage.assert_price_range_applied(products, widePriceRange);
    await catalogPage.assert_some_product_priced_above(products, formerMaximumPrice);
  });
});
