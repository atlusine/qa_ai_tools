import { SELECTORS } from "../support/selectors";
import { alertMessages, validationMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class ContactPage {
  constructor(page) {
    this.page = page;
  }

  async open_contact_page() {
    await PlaywrightMethods.open_url(this.page, "/contact");
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.contactSubmitButton);
  }

  async fill_contact_form(contactMessage) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactFirstNameInput, contactMessage.firstName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactLastNameInput, contactMessage.lastName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactEmailInput, contactMessage.email);
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.contactSubjectSelect, contactMessage.subject);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactMessageInput, contactMessage.message);
  }

  async type_name(firstName, lastName) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactFirstNameInput, firstName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactLastNameInput, lastName);
  }

  async type_email(email) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactEmailInput, email);
  }

  async type_message(message) {
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.contactMessageInput, message);
  }

  async attach_file(filePath) {
    await PlaywrightMethods.upload_file(this.page, SELECTORS.contactAttachmentInput, filePath);
  }

  async click_send() {
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.contactSubmitButton);
  }

  async send_message_rejected_by_server() {
    const messageCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/messages");
    await this.click_send();
    await PlaywrightMethods.wait_api_call_and_assert_status(messageCall, 422);
  }

  async send_message() {
    const messageCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/messages");
    await this.click_send();
    await PlaywrightMethods.wait_api_call_and_assert_success_status(messageCall);
  }

  async assert_message_sent() {
    await PlaywrightMethods.assert_toast_message(this.page, SELECTORS.toastMessage, alertMessages.contact.messageSent);
  }

  async assert_attachment_error(expectedError) {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, expectedError, { FIELD: "attachment" });
  }

  async assert_message_length_accepted() {
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.contactFieldError, { FIELD: "first-name" });
    await PlaywrightMethods.assert_element_hidden(this.page, SELECTORS.contactFieldError, { FIELD: "message" });
  }

  async assert_name_required_errors() {
    const errors = validationMessages.contact;
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, errors.firstNameRequired, { FIELD: "first-name" });
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, errors.lastNameRequired, { FIELD: "last-name" });
  }

  async assert_required_field_errors() {
    const errors = validationMessages.contact;
    await this.assert_name_required_errors();
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, errors.emailRequired, { FIELD: "email" });
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, errors.subjectRequired, { FIELD: "subject" });
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, errors.messageRequired, { FIELD: "message" });
  }

  async assert_email_format_error() {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, validationMessages.contact.emailInvalid, { FIELD: "email" });
  }

  async assert_message_too_short_error() {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.contactFieldError, validationMessages.contact.messageTooShort, { FIELD: "message" });
  }

  async assert_message_too_long_error() {
    await PlaywrightMethods.assert_text_visible(this.page, validationMessages.contact.messageTooLong);
  }
}
