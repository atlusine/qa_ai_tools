import { test } from "@playwright/test";
import { ContactPage } from "../../module_object/ContactPage";
import { validationMessages } from "../../support/messages";
import { attachments } from "../../support/testFiles";

test.describe("Guest contact form", { tag: "@regression" }, () => {
  let invalidEmail;
  let shortMessage;
  let tooLongMessage;
  let validMessage;
  let emailWithoutDomainEnding;
  let messageOneBelowMinimum;
  let messageAtMinimum;
  let spacesOnlyName;

  test.beforeAll("Test data preparation", () => {
    invalidEmail = "abc";
    shortMessage = "Too short";
    tooLongMessage = {
      firstName: "Demo",
      lastName: "Student",
      email: "demo.student@example.com",
      subject: "customer-service",
      message: "a".repeat(251),
    };
    validMessage = { ...tooLongMessage, message: "Automated course test message, please ignore. " + "x".repeat(10) };
    emailWithoutDomainEnding = "1@3";
    messageOneBelowMinimum = "a".repeat(49);
    messageAtMinimum = "a".repeat(50);
    spacesOnlyName = "  ";
  });

  test("TC27 Send an empty contact form and verify every required-field error", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.click_send();
    await contactPage.assert_required_field_errors();
  });

  test("TC28 Send an invalid email and verify the email format error", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.type_email(invalidEmail);
    await contactPage.click_send();
    await contactPage.assert_email_format_error();
  });

  test("TC29 Send a short message and verify the 50-character minimum error", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.type_message(shortMessage);
    await contactPage.click_send();
    await contactPage.assert_message_too_short_error();
  });

  test("TC30 Send a 251-character message and verify the server rejects it", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.fill_contact_form(tooLongMessage);
    await contactPage.send_message_rejected_by_server();
    await contactPage.assert_message_too_long_error();
  });

  test("TC40 Attach a non-txt file and verify the txt-extension error", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.attach_file(attachments.notTxt);
    await contactPage.click_send();
    await contactPage.assert_attachment_error(validationMessages.contact.attachmentNotTxt);
  });

  test("TC41 Attach a non-empty txt file and verify the empty-file error", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.attach_file(attachments.notEmptyTxt);
    await contactPage.click_send();
    await contactPage.assert_attachment_error(validationMessages.contact.attachmentNotEmpty);
  });

  test("TC42 Type 49 then 50 characters and verify the message minimum boundary", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.type_message(messageOneBelowMinimum);
    await contactPage.click_send();
    await contactPage.assert_message_too_short_error();
    await contactPage.type_message(messageAtMinimum);
    await contactPage.click_send();
    await contactPage.assert_message_length_accepted();
  });

  // Contact email "1@3" is accepted — https://atlusine.atlassian.net/browse/SCRUM-56
  test.fixme("TC43 Send an email without a domain ending and verify it is rejected", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.type_email(emailWithoutDomainEnding);
    await contactPage.click_send();
    await contactPage.assert_email_format_error();
  });

  test("TC44 Send a valid message with an empty txt file and verify it is sent", { tag: "@creates-data" }, async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.fill_contact_form(validMessage);
    await contactPage.attach_file(attachments.emptyTxt);
    await contactPage.send_message();
    await contactPage.assert_message_sent();
  });

  // Spaces-only name passes validation — https://atlusine.atlassian.net/browse/SCRUM-59
  test.fixme("TC54 Send a name made of spaces and verify the name-required errors", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.type_name(spacesOnlyName, spacesOnlyName);
    await contactPage.click_send();
    await contactPage.assert_name_required_errors();
  });
});
