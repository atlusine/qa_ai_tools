import { SELECTORS } from "../support/selectors";
import { alertMessages, validationMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CheckoutSignInPage {
  constructor(page) {
    this.page = page;
  }

  async assert_sign_in_step_opened() {
    await PlaywrightMethods.assert_page_url_includes_text(this.page, "/checkout");
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutSignInTab);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutGuestTab);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.loginEmailInput);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.loginPasswordInput);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.loginSubmitButton);
  }

  async open_guest_tab() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestTab);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutGuestSubmitButton);
  }

  async fill_guest_details(guest) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestEmailInput, guest.email);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestFirstNameInput, guest.firstName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestLastNameInput, guest.lastName);
  }

  async type_guest_email(email) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.checkoutGuestEmailInput, email);
  }

  async click_continue_as_guest() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestSubmitButton);
  }

  async proceed_to_billing_address() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.checkoutGuestProceedButton);
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.billingCountrySelect);
  }

  async assert_required_field_errors() {
    const errors = validationMessages.guestCheckout;
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutGuestFieldError, errors.emailRequired, { FIELD: "email" });
    await this.assert_name_required_errors();
  }

  async assert_name_required_errors() {
    const errors = validationMessages.guestCheckout;
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutGuestFieldError, errors.firstNameRequired, { FIELD: "first-name" });
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutGuestFieldError, errors.lastNameRequired, { FIELD: "last-name" });
  }

  async assert_email_format_error() {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.checkoutGuestFieldError, validationMessages.guestCheckout.emailInvalid, { FIELD: "email" });
  }

  async assert_continuing_as_guest(guest) {
    await PlaywrightMethods.assert_text_visible(this.page, alertMessages.checkout.continuingAsGuest(guest));
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.checkoutGuestProceedButton);
  }
}
