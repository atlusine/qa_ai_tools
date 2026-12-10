import { test } from "@playwright/test";
import { CategoryPage } from "../../module_object/CategoryPage";

test.describe("SCRUM-999 Categories", { tag: ["@regression", "@with-bugs"] }, () => {
  let handToolsSlug;
  let handToolsName;
  let powerToolsSlug;
  let powerToolsName;
  let otherSlug;
  let otherName;
  let hammerSubcategory;

  test.beforeAll("Test data preparation", () => {
    handToolsSlug = "hand-tools";
    handToolsName = "Hand Tools";
    powerToolsSlug = "power-tools";
    powerToolsName = "Power Tools";
    otherSlug = "other";
    otherName = "Other";
    hammerSubcategory = "Hammer";
  });

  test("TC27 Open the Categories menu and verify it lists every category", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    const expectedEntries = await categoryPage.get_expected_menu_entries();
    await categoryPage.assert_menu_lists_every_category(expectedEntries);
  });

  test("TC28 Select Hand Tools in the menu and verify the Hand Tools page opens", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    await categoryPage.open_category_from_menu(handToolsName);
    await categoryPage.assert_category_page_opened(handToolsSlug);
  });

  test("TC29 Select Power Tools in the menu and verify the Power Tools page opens", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    await categoryPage.open_category_from_menu(powerToolsName);
    await categoryPage.assert_category_page_opened(powerToolsSlug);
  });

  test("TC30 Select Other in the menu and verify the Other page opens", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    await categoryPage.open_category_from_menu(otherName);
    await categoryPage.assert_category_page_opened(otherSlug);
  });

  test("TC31 Select Rentals in the menu and verify every rental product is shown", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    await categoryPage.open_rentals_from_menu();
    await categoryPage.assert_rentals_page_opened();
  });

  test("TC32 Open Hand Tools and verify the filter lists only its sub-categories", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_category(handToolsSlug);
    await categoryPage.assert_subcategory_filters_match_category(handToolsSlug);
  });

  test("TC33 Open Power Tools and verify the filter lists only its sub-categories", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_category(powerToolsSlug);
    await categoryPage.assert_subcategory_filters_match_category(powerToolsSlug);
  });

  test("TC34 Filter Hand Tools by Hammer and verify only hammers are listed", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_category(handToolsSlug);
    await categoryPage.filter_products_by_subcategory(hammerSubcategory);
    const { products } = await categoryPage.get_products_from_all_pages();
    await categoryPage.assert_every_product_in_subcategory(products, hammerSubcategory);
  });

  test("TC35 Page through Hand Tools and verify every product is listed once", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_category(handToolsSlug);
    const { products, total } = await categoryPage.get_products_from_all_pages();
    await categoryPage.assert_every_product_listed_once(products, total);
  });

  test("TC36 Open the Categories menu and verify it has no UNDEFINED entry", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    await categoryPage.assert_menu_has_no_undefined_entry();
  });

  test("TC37 Open each Categories menu entry and verify none leads to a 404 page", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    await categoryPage.open_home_page();
    const statuses = await categoryPage.get_status_of_every_menu_entry();
    await categoryPage.assert_every_menu_entry_opens_a_page(statuses);
  });

  test("TC38 Open Hand Tools and verify brand filter labels render as plain text", async ({ page }) => {
    const categoryPage = new CategoryPage(page);

    categoryPage.start_recording_dialogs();
    await categoryPage.open_category(handToolsSlug);
    await categoryPage.assert_brand_filter_labels_render_as_text();
  });
});
