import { SELECTORS } from "../support/selectors";
import { alertMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  async continue_as_guest(guest) {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestTab);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestEmailInput, guest.email);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestFirstNameInput, guest.firstName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestLastNameInput, guest.lastName);
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestSubmitButton);
    await PlaywrightMethods.assert_text_visible(this.page, alertMessages.checkout.guestContinuing(guest.firstName, guest.lastName, guest.email));
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestProceedButton);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutBillingCountrySelect);
  }

  async fill_billing_address_with_postcode_lookup(address) {
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.checkoutBillingCountrySelect, address.countryCode);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutBillingPostalCodeInput, address.postalCode);
    const postcodeLookupCall = PlaywrightMethods.capture_api_call(this.page, "GET", "/postcode-lookup");
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutBillingHouseNumberInput, address.houseNumber);
    const response = await PlaywrightMethods.wait_api_call_and_assert_success_status(postcodeLookupCall);
    const lookedUpAddress = await response.json();
    await this.assert_billing_address_autofilled(lookedUpAddress);
  }

  async assert_billing_address_autofilled(lookedUpAddress) {
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.checkoutBillingStreetInput, lookedUpAddress.street);
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.checkoutBillingCityInput, lookedUpAddress.city);
    await PlaywrightMethods.assert_element_has_value(this.page, SELECTORS.checkoutBillingStateInput, lookedUpAddress.state);
  }

  async proceed_to_payment() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutBillingProceedButton);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutPaymentMethodSelect);
  }

  async check_payment(paymentMethod) {
    const paymentCheckCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/payment/check");
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.checkoutPaymentMethodSelect, paymentMethod);
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutPaymentFinishButton);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(paymentCheckCall);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutPaymentSuccessMessage, alertMessages.checkout.paymentSuccessful);
  }

  async confirm_order() {
    const invoiceCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/invoices/guest");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutPaymentFinishButton);
    const response = await PlaywrightMethods.wait_api_call_and_assert_success_status(invoiceCall);
    const invoice = await response.json();
    return invoice.invoice_number;
  }

  async assert_order_confirmed(invoiceNumber) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutOrderConfirmation, alertMessages.checkout.orderConfirmed(invoiceNumber));
  }
}
