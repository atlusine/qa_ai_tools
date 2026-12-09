import { SELECTORS } from "../support/selectors";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CheckoutBillingPage {
  constructor(page) {
    this.page = page;
  }

  async look_up_address(address) {
    const lookupCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/postcode-lookup");
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.billingCountrySelect, address.country);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.billingPostalCodeInput, address.postalCode);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.billingHouseNumberInput, address.houseNumber);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(lookupCall);
  }

  async fill_billing_address(address) {
    await this.look_up_address(address);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.billingStreetInput, address.street);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.billingCityInput, address.city);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.billingStateInput, address.state);
  }

  async proceed_to_payment() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.billingProceedButton);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.paymentMethodSelect);
  }

  async assert_proceed_disabled() {
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.billingCountrySelect);
    await PlaywrightMethods.assert_element_disabled(this.page, SELECTORS.billingProceedButton);
  }

  async assert_address_filled_in_and_proceed_enabled() {
    await PlaywrightMethods.assert_element_not_empty(this.page, SELECTORS.billingStreetInput);
    await PlaywrightMethods.assert_element_not_empty(this.page, SELECTORS.billingCityInput);
    await PlaywrightMethods.assert_element_not_empty(this.page, SELECTORS.billingStateInput);
    await PlaywrightMethods.assert_element_enabled(this.page, SELECTORS.billingProceedButton);
  }
}
