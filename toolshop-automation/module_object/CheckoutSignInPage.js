import { SELECTORS } from "../support/selectors";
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
}
