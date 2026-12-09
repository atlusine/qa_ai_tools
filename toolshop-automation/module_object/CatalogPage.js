import { expect } from "@playwright/test";
import { SELECTORS } from "../support/selectors";
import { alertMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CatalogPage {
  sortValues = {
    nameAToZ: "name,asc",
    nameZToA: "name,desc",
    priceLowToHigh: "price,asc",
    priceHighToLow: "price,desc",
  };

  priceRangeKeyboard = {
    arrowStepLimit: 10,
  };

  priceRangeValueBounds = {
    minimum: "value",
    maximum: "high",
  };

  productList = null;

  constructor(page) {
    this.page = page;
  }

  compare_names(first, second) {
    return first.localeCompare(second, "en", { sensitivity: "base" });
  }

  find_first_out_of_order_pair(values, compare) {
    const index = values.findIndex((value, position) => position > 0 && compare(values[position - 1], value) > 0);
    return index === -1 ? undefined : [values[index - 1], values[index]];
  }

  get_product_card(productName) {
    const exactName = new RegExp(`^\\s*${productName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`);
    return PlaywrightMethods.get_element(this.page, SELECTORS.productCard).filter({
      has: PlaywrightMethods.get_element(this.page, SELECTORS.productCardName).filter({ hasText: exactName }),
    });
  }

  async read_product_card_names() {
    const names = await PlaywrightMethods.get_element(this.page, SELECTORS.productCardName).allInnerTexts();
    return names.map((name) => name.trim());
  }

  async wait_for_listed_products(apiCall) {
    const response = await PlaywrightMethods.wait_api_call_and_assert_success_status(apiCall);
    this.productList = await response.json();
    const expectedNames = this.productList.data.map((product) => product.name.trim());
    await expect
      .poll(() => this.read_product_card_names(), { message: "the product cards should show the products the API returned" })
      .toEqual(expectedNames);
  }

  async open_catalog() {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
    await PlaywrightMethods.open_url(this.page, "/");
    await this.wait_for_listed_products(productsCall);
    await PlaywrightMethods.assert_first_element_visible(this.page, SELECTORS.productCardName);
  }

  async open_product(productName) {
    const productCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/products/*");
    const card = this.get_product_card(productName);
    await expect(card).toHaveCount(1);
    await card.click();
    await PlaywrightMethods.wait_api_call_and_assert_success_status(productCall);
    await PlaywrightMethods.assert_page_url_includes_text(this.page, "/product/");
  }

  async search_for_product(term) {
    const searchCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products/search");
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.searchQueryInput, term);
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.searchSubmitButton);
    await this.wait_for_listed_products(searchCall);
  }

  async reset_search() {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.searchResetButton);
    await this.wait_for_listed_products(productsCall);
  }

  async select_sort_option(sortValue) {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.sortSelect, sortValue);
    await this.wait_for_listed_products(productsCall);
  }

  async sort_products_by_name_a_to_z() {
    await this.select_sort_option(this.sortValues.nameAToZ);
  }

  async sort_products_by_name_z_to_a() {
    await this.select_sort_option(this.sortValues.nameZToA);
  }

  async sort_products_by_price_low_to_high() {
    await this.select_sort_option(this.sortValues.priceLowToHigh);
  }

  async sort_products_by_price_high_to_low() {
    await this.select_sort_option(this.sortValues.priceHighToLow);
  }

  async filter_products_by_category(category) {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
    await PlaywrightMethods.check_checkbox(this.page, SELECTORS.categoryCheckbox, { CATEGORY: category });
    await this.wait_for_listed_products(productsCall);
  }

  async get_price_range_handle_attribute(handle, attribute) {
    return Number(await PlaywrightMethods.get_element_attribute(this.page, handle, attribute));
  }

  async choose_price_range_key(handle, current, target) {
    const distance = target - current;
    if (target === (await this.get_price_range_handle_attribute(handle, "aria-valuemin"))) return "Home";
    if (target === (await this.get_price_range_handle_attribute(handle, "aria-valuemax"))) return "End";
    if (Math.abs(distance) > this.priceRangeKeyboard.arrowStepLimit) return distance > 0 ? "PageUp" : "PageDown";
    return distance > 0 ? "ArrowRight" : "ArrowLeft";
  }

  async move_price_range_handle(handle, target) {
    let current = await this.get_price_range_handle_attribute(handle, "aria-valuenow");
    while (current !== target) {
      const key = await this.choose_price_range_key(handle, current, target);
      const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
      await PlaywrightMethods.press_key_on_element(this.page, handle, key);
      await this.wait_for_listed_products(productsCall);
      const next = await this.get_price_range_handle_attribute(handle, "aria-valuenow");
      expect(next, `the price range handle should move from ${current} towards ${target}`).not.toBe(current);
      current = next;
    }
  }

  async set_price_range_minimum(value) {
    await this.move_price_range_handle(SELECTORS.priceRangeMinimumHandle, value);
  }

  async set_price_range_maximum(value) {
    await this.move_price_range_handle(SELECTORS.priceRangeMaximumHandle, value);
  }

  async set_price_range(range) {
    await this.set_price_range_minimum(range.minimum);
    await this.set_price_range_maximum(range.maximum);
  }

  async open_next_page() {
    const productsCall = PlaywrightMethods.capture_api_call(this.page, "QUERY", "/products");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.paginationNextButton);
    await this.wait_for_listed_products(productsCall);
  }

  async get_listed_product_names() {
    return this.read_product_card_names();
  }

  async get_listed_products() {
    const names = await this.read_product_card_names();
    const prices = await PlaywrightMethods.get_all_element_prices(this.page, SELECTORS.productCardPrice);
    return this.productList.data.map((product, index) => ({
      id: product.id,
      name: names[index],
      price: prices[index],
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

  async get_first_product_card_details() {
    const name = (await PlaywrightMethods.get_all_element_texts(this.page, SELECTORS.productCardName))[0];
    const price = (await PlaywrightMethods.get_all_element_prices(this.page, SELECTORS.productCardPrice))[0];
    return { name, price };
  }

  async open_first_product() {
    const firstCard = PlaywrightMethods.get_element(this.page, SELECTORS.productCardName).first();
    await expect(firstCard).toBeVisible();
    await firstCard.click();
    await PlaywrightMethods.assert_page_url_includes_text(this.page, "/product/");
  }

  async assert_search_caption(term) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.searchCaption, alertMessages.search.caption(term));
  }

  async assert_every_product_name_contains(text) {
    const expected = text.toLowerCase();
    await expect
      .poll(async () => {
        const names = await PlaywrightMethods.get_all_element_texts(this.page, SELECTORS.productCardName);
        return names.length > 0 && names.every((name) => name.toLowerCase().includes(expected));
      }, { message: `every product name should contain "${text}"` })
      .toBe(true);
  }

  async assert_listed_product_names(expectedNames) {
    expect(expectedNames.length, "the expected product list should not be empty").toBeGreaterThan(0);
    await expect
      .poll(() => this.read_product_card_names(), { message: "the listed products should match the expected list" })
      .toEqual(expectedNames);
  }

  async assert_no_products_found() {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.searchNoResults, alertMessages.search.noResults);
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.productCardName)).toHaveCount(0);
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.paginationNextButton)).toHaveCount(0);
  }

  async assert_search_is_cleared() {
    await PlaywrightMethods.assert_first_element_visible(this.page, SELECTORS.productCardName);
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.searchQueryInput, "");
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.searchCaption)).toHaveCount(0);
    expect(this.productList.current_page, "the product list should restart from page 1").toBe(1);
  }

  async assert_product_prices_sorted_ascending() {
    await expect
      .poll(async () => {
        const prices = await PlaywrightMethods.get_all_element_prices(this.page, SELECTORS.productCardPrice);
        return prices.every((price, index) => index === 0 || prices[index - 1] <= price);
      }, { message: "product prices should be sorted from low to high" })
      .toBe(true);
  }

  async assert_product_prices_sorted_descending() {
    await expect
      .poll(async () => {
        const prices = await PlaywrightMethods.get_all_element_prices(this.page, SELECTORS.productCardPrice);
        return prices.every((price, index) => index === 0 || prices[index - 1] >= price);
      }, { message: "product prices should be sorted from high to low" })
      .toBe(true);
  }

  async assert_product_names_sorted_a_to_z(products) {
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const outOfOrder = this.find_first_out_of_order_pair(products, (first, second) => this.compare_names(first.name, second.name));
    expect(outOfOrder, "product names should be in A to Z order across all pages").toBeUndefined();
  }

  async assert_product_prices_ascending(products) {
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const outOfOrder = this.find_first_out_of_order_pair(products, (first, second) => first.price - second.price);
    expect(outOfOrder, "product prices should never go down across all pages").toBeUndefined();
  }

  async assert_price_range_values(range) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.priceRangeValueLabel, String(range.minimum), {
      BOUND: this.priceRangeValueBounds.minimum,
    });
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.priceRangeValueLabel, String(range.maximum), {
      BOUND: this.priceRangeValueBounds.maximum,
    });
    await PlaywrightMethods.assert_element_has_attribute(this.page, SELECTORS.priceRangeMinimumHandle, "aria-valuenow", range.minimum);
    await PlaywrightMethods.assert_element_has_attribute(this.page, SELECTORS.priceRangeMaximumHandle, "aria-valuenow", range.maximum);
  }

  async assert_price_range_slider(scale, range) {
    for (const handle of [SELECTORS.priceRangeMinimumHandle, SELECTORS.priceRangeMaximumHandle]) {
      await PlaywrightMethods.assert_element_has_attribute(this.page, handle, "aria-valuemin", scale.minimum);
      await PlaywrightMethods.assert_element_has_attribute(this.page, handle, "aria-valuemax", scale.maximum);
    }
    await this.assert_price_range_values(range);
  }

  async assert_price_range_applied(products, range) {
    await this.assert_price_range_values(range);
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const outsideRange = products.filter((product) => product.price < range.minimum || product.price > range.maximum);
    expect(outsideRange, `every product should cost between $${range.minimum} and $${range.maximum}`).toEqual([]);
  }

  async assert_some_product_priced_above(products, price) {
    const above = products.filter((product) => product.price > price);
    expect(above.length, `at least one product above $${price} should be listed`).toBeGreaterThan(0);
  }

  async assert_some_product_priced_below(products, price) {
    const below = products.filter((product) => product.price < price);
    expect(below.length, `at least one product below $${price} should be listed`).toBeGreaterThan(0);
  }

  async assert_name_a_to_z_sort_applied(products) {
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.sortSelect, this.sortValues.nameAToZ);
    await this.assert_product_names_sorted_a_to_z(products);
  }

  async assert_name_z_to_a_sort_applied(products) {
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.sortSelect, this.sortValues.nameZToA);
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const outOfOrder = this.find_first_out_of_order_pair(products, (first, second) => this.compare_names(second.name, first.name));
    expect(outOfOrder, "product names should be in Z to A order across all pages").toBeUndefined();
  }

  async assert_price_high_to_low_sort_applied(products) {
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.sortSelect, this.sortValues.priceHighToLow);
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const highestPrice = Math.max(...products.map((product) => product.price));
    expect(products[0].price, `the first product (${products[0].name}) should have the highest price, $${highestPrice}`).toBe(highestPrice);
    const outOfOrder = this.find_first_out_of_order_pair(products, (first, second) => second.price - first.price);
    expect(outOfOrder, "product prices should never go up across all pages").toBeUndefined();
  }

  async assert_every_product_in_categories(products, categories) {
    expect(products.length, "at least one product should be listed").toBeGreaterThan(0);
    const foreignProducts = products.filter((product) => !categories.includes(product.category));
    expect(foreignProducts, `only products from ${categories.join(", ")} should be listed`).toEqual([]);
    const listedCategories = [...new Set(products.map((product) => product.category))].sort();
    expect(listedCategories, "every selected category should have products listed").toEqual([...categories].sort());
  }

  async assert_every_product_listed_once(products, total) {
    const ids = products.map((product) => product.id);
    const repeated = products.filter((product, index) => ids.indexOf(product.id) !== index);
    expect(repeated, "no product should appear on more than one page").toEqual([]);
    expect(products.length, "the pages together should list as many products as the total").toBe(total);
  }

  async assert_product_is_out_of_stock(productName) {
    const card = this.get_product_card(productName);
    await expect(card).toHaveCount(1);
    await PlaywrightMethods.assert_element_has_text(card, SELECTORS.productCardOutOfStockLabel, alertMessages.catalog.outOfStock);
  }
}
