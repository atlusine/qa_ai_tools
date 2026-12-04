import { test } from "@playwright/test";
import { CatalogPage } from "../../module_object/CatalogPage";

test.describe("Product search, filter and sort", { tag: "@regression" }, () => {
  let searchTerm;
  let searchTermUpperCase;
  let searchTermTitleCase;
  let unknownSearchTerm;
  let resetSearchTerm;
  let firstCategory;
  let secondCategory;
  let outOfStockProductName;

  test.beforeAll("Test data preparation", () => {
    searchTerm = "pliers";
    searchTermUpperCase = "PLIERS";
    searchTermTitleCase = "Pliers";
    unknownSearchTerm = "xyz123";
    resetSearchTerm = "hammer";
    firstCategory = "Pliers";
    secondCategory = "Hammer";
    outOfStockProductName = "Long Nose Pliers";
  });

  test("TC11 Search in upper and title case and verify the results match lower case", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.search_for_product(searchTerm);
    await catalogPage.assert_every_product_name_contains(searchTerm);
    const lowerCaseResults = await catalogPage.get_listed_product_names();
    await catalogPage.search_for_product(searchTermUpperCase);
    await catalogPage.assert_listed_product_names(lowerCaseResults);
    await catalogPage.search_for_product(searchTermTitleCase);
    await catalogPage.assert_listed_product_names(lowerCaseResults);
  });

  test("TC12 Search for an unknown term and verify the no-results message is shown", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.search_for_product(unknownSearchTerm);
    await catalogPage.assert_no_products_found();
  });

  test("TC13 Reset a search and verify the full product list is shown from page 1", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    const firstPageProducts = await catalogPage.get_listed_product_names();
    await catalogPage.search_for_product(resetSearchTerm);
    await catalogPage.reset_search();
    await catalogPage.assert_search_is_cleared();
    await catalogPage.assert_listed_product_names(firstPageProducts);
  });

  test("TC14 Sort by name A to Z and verify names stay in order across all pages", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.sort_products_by_name_a_to_z();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_product_names_sorted_a_to_z(products);
  });

  test("TC15 Sort by price low to high and verify prices never drop across all pages", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.sort_products_by_price_low_to_high();
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_product_prices_ascending(products);
  });

  test("TC16 Sort by price high to low and verify prices are descending", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.sort_products_by_price_high_to_low();
    await catalogPage.assert_product_prices_sorted_descending();
  });

  test("TC17 Filter by one category and verify only its products are listed", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.filter_products_by_category(firstCategory);
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_every_product_in_categories(products, [firstCategory]);
  });

  test("TC18 Filter by two categories and verify only their products are listed", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.filter_products_by_category(firstCategory);
    await catalogPage.filter_products_by_category(secondCategory);
    const { products } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_every_product_in_categories(products, [firstCategory, secondCategory]);
  });

  test("TC19 Search and sort by price and verify only matches are listed cheapest first", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.search_for_product(resetSearchTerm);
    await catalogPage.sort_products_by_price_low_to_high();
    await catalogPage.assert_every_product_name_contains(resetSearchTerm);
    await catalogPage.assert_product_prices_sorted_ascending();
  });

  test("TC20 Page through the catalog and verify every product appears exactly once", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    const { products, total } = await catalogPage.get_products_from_all_pages();
    await catalogPage.assert_every_product_listed_once(products, total);
  });

  test("TC21 Search an out-of-stock product and verify its card shows the label", async ({ page }) => {
    const catalogPage = new CatalogPage(page);

    await catalogPage.open_catalog();
    await catalogPage.search_for_product(outOfStockProductName);
    await catalogPage.assert_product_is_out_of_stock(outOfStockProductName);
  });
});
