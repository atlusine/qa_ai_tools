import { expect } from "@playwright/test";
import { SELECTORS } from "../support/selectors";
import { alertMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class ContactPage {
  formFields = [
    SELECTORS.contactFirstNameInput,
    SELECTORS.contactLastNameInput,
    SELECTORS.contactEmailInput,
    SELECTORS.contactSubjectSelect,
    SELECTORS.contactMessageTextarea,
    SELECTORS.contactSubmitButton,
  ];

  constructor(page) {
    this.page = page;
  }

  async open_contact_page() {
    await PlaywrightMethods.open_url(this.page, "/contact");
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.contactSubmitButton);
  }

  async fill_contact_form(sender, subject, message) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactFirstNameInput, sender.firstName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactLastNameInput, sender.lastName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactEmailInput, sender.email);
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.contactSubjectSelect, subject);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactMessageTextarea, message);
  }

  async send_contact_message() {
    const sendCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/messages");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.contactSubmitButton);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(sendCall);
  }

  async assert_contact_form_displayed() {
    await PlaywrightMethods.assert_page_url_includes_text(this.page, "/contact");
    for (const field of this.formFields) {
      await PlaywrightMethods.assert_element_visible(this.page, field);
    }
  }

  async assert_message_sent() {
    await PlaywrightMethods.assert_text_visible(this.page, alertMessages.contact.messageSent);
    await expect(PlaywrightMethods.get_element(this.page, SELECTORS.contactSubmitButton)).toHaveCount(0);
  }
}
