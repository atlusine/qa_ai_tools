import { expect } from "@playwright/test";
import { SELECTORS } from "../support/selectors";
import { navigationLabels, pageTitles } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CategoryPage {
  categoryTree = null;

  productList = null;

  dialogMessages = [];

  constructor(page) {
    this.page = page;
  }

  start_recording_dialogs() {
    this.page.on("dialog", async (dialog) => {
      this.dialogMessages.push(dialog.message());
      await dialog.dismiss();
    });
  }

  get_menu_link(entryName) {
    const exactName = new RegExp(`^\\s*${entryName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`);
    return PlaywrightMethods.get_element(this.page, SELECTORS.navCategoriesMenuLink).filter({ hasText: exactName });
  }

  async get_category_tree() {
    if (!this.categoryTree) this.categoryTree = await PlaywrightMethods.get_api_json(this.page, "/categories/tree");
    return this.categoryTree;
  }

  async get_category(categorySlug) {
    const category = (await this.get_category_tree()).find((item) => item.slug === categorySlug);
    expect(category, `category "${categorySlug}" should exist in the API category tree`).toBeDefined();
    return category;
  }

  async get_expected_menu_entries() {
    const categoryNames = (await this.get_category_tree()).map((category) => category.name);
    return [...categoryNames, navigationLabels.rentals];
  }

  async read_product_card_names() {
    const names = await PlaywrightMethods.get_element(this.page, SELECTORS.productCardName).allInnerTexts();
    return names.map((name) => name.trim());
  }

  async read_menu_entries() {
    const entries = await PlaywrightMethods.get_element(this.page, SELECTORS.navCategoriesMenuLink).allTextContents();
    return entries.map((entry) => entry.trim());
  }

  async wait_for_listed_products(apiCall) {
    const response = await PlaywrightMethods.wait_api_call_and_assert_success_status(apiCall);
    this.productList = await response.json();
    const expectedNames = this.productList.data.map((product) => product.name.trim());
    await expect
      .poll(() => this.read_product_card_names(), { message: "the product cards should show the products the API returned" })
      .toEqual(expectedNames);
  }

  async open_home_page() {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await PlaywrightMethods.open_url(this.page, "/#/");
    await this.wait_for_listed_products(productsCall);
  }

  async open_category(categorySlug) {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await PlaywrightMethods.open_url(this.page, `/#/category/${categorySlug}`);
    await this.wait_for_listed_products(productsCall);
  }

  async open_categories_menu() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.navCategoriesToggle);
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.navCategoriesMenuLink).first()).toBeVisible();
  }

  async click_menu_entry(entryName) {
    await this.open_categories_menu();
    const link = this.get_menu_link(entryName);
    await expect(link, `the Categories menu should contain "${entryName}"`).toHaveCount(1);
    await link.click();
  }

  async open_category_from_menu(entryName) {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await this.click_menu_entry(entryName);
    await this.wait_for_listed_products(productsCall);
  }

  async open_rentals_from_menu() {
    const rentalsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await this.click_menu_entry(navigationLabels.rentals);
    const response = await PlaywrightMethods.wait_api_call_and_assert_success_status(rentalsCall);
    this.productList = await response.json();
  }

  async filter_products_by_subcategory(subcategoryName) {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await PlaywrightMethods.check_checkbox(this.page, SELECTORS.categoryCheckbox, { CATEGORY: subcategoryName });
    await this.wait_for_listed_products(productsCall);
  }

  async open_next_page() {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.categoryPaginationNextLink);
    await this.wait_for_listed_products(productsCall);
  }

  async get_listed_products() {
    return this.productList.data.map((product) => ({
      id: product.id,
      name: product.name.trim(),
      category: product.category?.name,
      page: this.productList.current_page,
    }));
  }

  async get_products_from_all_pages() {
    const products = await this.get_listed_products();
    while (this.productList.current_page < this.productList.last_page) {
      await this.open_next_page();
      products.push(...(await this.get_listed_products()));
    }
    return { products, total: this.productList.total };
  }

  async get_menu_entry_status(entryName) {
    const target = (await this.get_menu_link(entryName).getAttribute("href")).replace(/^#/, "");
    await this.click_menu_entry(entryName);
    await PlaywrightMethods.assert_page_url_includes_text(this.page, target);
    const pageTitle = PlaywrightMethods.get_element(this.page, SELECTORS.pageTitle);
    const notFound = PlaywrightMethods.get_element(this.page, SELECTORS.notFoundHeading, { TEXT: pageTitles.notFound });
    await expect(pageTitle.or(notFound).first(), `"${entryName}" should open a page`).toBeVisible();
    return { entryName, url: this.page.url(), isNotFound: await notFound.isVisible() };
  }

  async get_status_of_every_menu_entry() {
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.navCategoriesMenuLink).first()).toBeAttached();
    const entries = await this.read_menu_entries();
    const statuses = [];
    for (const entryName of entries) {
      statuses.push(await this.get_menu_entry_status(entryName));
    }
    return statuses;
  }

  async assert_menu_lists_every_category(expectedEntries) {
    await this.open_categories_menu();
    await expect
      .poll(() => this.read_menu_entries(), { message: "the Categories menu should list every API category plus Rentals" })
      .toEqual(expectedEntries);
  }

  async assert_menu_has_no_undefined_entry() {
    await this.open_categories_menu();
    const entries = await this.read_menu_entries();
    expect(entries.length, "the Categories menu should list at least one entry").toBeGreaterThan(0);
    const undefinedEntries = entries.filter((entry) => /undefined/i.test(entry));
    expect(undefinedEntries, "the Categories menu should not contain an UNDEFINED entry").toEqual([]);
  }

  async assert_category_page_opened(categorySlug) {
    const category = await this.get_category(categorySlug);
    await PlaywrightMethods.assert_page_url_includes_text(this.page, `/category/${categorySlug}`);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.pageTitle, pageTitles.category(category.name));
    expect(this.productList.data.length, `the ${category.name} page should list products`).toBeGreaterThan(0);
    await PlaywrightMethods.assert_first_element_visible(this.page, SELECTORS.productCardName);
  }

  async assert_rentals_page_opened() {
    await PlaywrightMethods.assert_page_url_includes_text(this.page, "/rentals");
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.pageTitle, pageTitles.rentals);
    expect(this.productList.data.length, "the Rentals page should list rental products").toBeGreaterThan(0);
    for (const product of this.productList.data) {
      await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.rentalCardTitle, { PRODUCT_NAME: product.name.trim() });
    }
  }

  async assert_subcategory_filters_match_category(categorySlug) {
    const category = await this.get_category(categorySlug);
    const expectedNames = category.sub_categories.map((subcategory) => subcategory.name);
    expect(expectedNames.length, `${category.name} should have sub-categories in the API`).toBeGreaterThan(0);
    await expect
      .poll(async () => (await PlaywrightMethods.get_all_element_texts(this.page, SELECTORS.categoryFilterLabel)), {
        message: `the By category filter should list exactly the sub-categories of ${category.name}`,
      })
      .toEqual(expectedNames);
  }

  async assert_every_product_in_subcategory(products, subcategoryName) {
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const foreignProducts = products.filter((product) => product.category !== subcategoryName);
    expect(foreignProducts, `only ${subcategoryName} products should be listed`).toEqual([]);
  }

  async assert_every_product_listed_once(products, total) {
    expect(this.productList.last_page, "the category should span more than one page").toBeGreaterThan(1);
    const ids = products.map((product) => product.id);
    const repeated = products.filter((product, index) => ids.indexOf(product.id) !== index);
    expect(repeated, "no product should appear on more than one page").toEqual([]);
    expect(products.length, "the pages together should list as many products as the total").toBe(total);
  }

  async assert_every_menu_entry_opens_a_page(statuses) {
    expect(statuses.length, "the Categories menu should list at least one entry").toBeGreaterThan(0);
    const brokenEntries = statuses.filter((status) => status.isNotFound);
    expect(brokenEntries, "no Categories menu entry should lead to a 404 page").toEqual([]);
  }

  async assert_brand_filter_labels_render_as_text() {
    const labels = PlaywrightMethods.get_element(this.page, SELECTORS.brandFilterLabel);
    await expect(labels.first()).toBeVisible();
    await expect(PlaywrightMethods.get_element(labels, SELECTORS.filterLabelImage), "brand labels should not render HTML images").toHaveCount(0);
    expect(this.dialogMessages, "no JavaScript dialog should open from a brand label").toEqual([]);
  }
}
