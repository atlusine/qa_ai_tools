import { expect } from "@playwright/test";
import { SELECTORS } from "../support/selectors";
import { alertMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class ProductPage {
  constructor(page) {
    this.page = page;
  }

  async increase_quantity_to(quantity) {
    const input = PlaywrightMethods.get_element(this.page, SELECTORS.productDetailsQuantityInput);
    while (Number(await input.inputValue()) < quantity) {
      await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.productDetailsIncreaseQuantityButton);
    }
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.productDetailsQuantityInput, quantity);
  }

  async add_product_to_cart() {
    const addToCartCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/carts/*");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.productDetailsAddToCartButton);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(addToCartCall);
    await PlaywrightMethods.assert_toast_message(this.page, SELECTORS.toastMessage, alertMessages.cart.productAdded);
  }

  get_specification_row(specificationName) {
    return PlaywrightMethods.get_element(this.page, SELECTORS.productDetailsSpecRow).filter({
      has: PlaywrightMethods.get_element(this.page, SELECTORS.productDetailsSpecName).filter({ hasText: new RegExp(`^\\s*${specificationName}\\s*$`) }),
    });
  }

  async get_product_unit_price() {
    return PlaywrightMethods.get_element_price(this.page, SELECTORS.productDetailsUnitPrice);
  }

  async assert_product_overview(product) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsName, product.name);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsCategoryBadge, product.category);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsBrandBadge, product.brand);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsUnitPrice, product.price.toFixed(2));
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsDescription, product.description);
  }

  async assert_product_image_loaded(productName) {
    const figure = PlaywrightMethods.get_element(this.page, SELECTORS.productDetailsFigure);
    await PlaywrightMethods.assert_image_loaded(figure, SELECTORS.productDetailsImage, { PRODUCT_NAME: productName });
  }

  async assert_product_specifications(title, specifications) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsSpecsTitle, title);
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.productDetailsSpecRow)).toHaveCount(specifications.length);
    for (const specification of specifications) {
      const row = this.get_specification_row(specification.name);
      await PlaywrightMethods.assert_element_has_text(row, SELECTORS.productDetailsSpecValueText, specification.value);
      if (specification.unit) {
        await PlaywrightMethods.assert_element_has_text(row, SELECTORS.productDetailsSpecUnit, specification.unit);
      }
    }
  }

  async assert_product_details(name, price) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.productDetailsName, name);
    PlaywrightMethods.assert_amount_equals(await this.get_product_unit_price(), price, "unit price on the product page");
  }
}
