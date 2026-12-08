import { test } from "@playwright/test";
import { users } from "../../support/users";
import { Header } from "../../module_object/Header";
import { CatalogPage } from "../../module_object/CatalogPage";
import { ContactPage } from "../../module_object/ContactPage";

test.describe("Contact form", { tag: "@regression" }, () => {
  let sender;
  let subject;
  let validMessage;

  test.beforeAll("Test data preparation", () => {
    sender = users.contact_sender;
    subject = "status-of-order";
    validMessage = "This is a happy path contact form message sent by an automated feature test.";
  });

  test("TC27 Open Contact from the nav and verify the contact form is shown", async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const header = new Header(page);
    const contactPage = new ContactPage(page);

    await catalogPage.open_catalog();
    await header.open_contact_page();
    await contactPage.assert_contact_form_displayed();
  });

  test("TC28 Send a valid guest contact message and verify the thank-you message", async ({ page }) => {
    const contactPage = new ContactPage(page);

    await contactPage.open_contact_page();
    await contactPage.fill_contact_form(sender, subject, validMessage);
    await contactPage.send_contact_message();
    await contactPage.assert_message_sent();
  });
});
