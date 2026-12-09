import { test } from "@playwright/test";
import { FlowCheckout } from "../../flows/FlowCheckout";
import { CheckoutSignInPage } from "../../module_object/CheckoutSignInPage";
import { CheckoutBillingPage } from "../../module_object/CheckoutBillingPage";
import { CheckoutPaymentPage } from "../../module_object/CheckoutPaymentPage";
import { productDetails, validationMessages } from "../../support/messages";

test.describe("Guest checkout to payment", { tag: "@regression" }, () => {
  let product;
  let guest;
  let invalidEmail;
  let address;
  let bankTransfer;
  let textAccountNumber;
  let creditCard;
  let invalidCreditCard;
  let installments;
  let emailWithoutDomainEnding;
  let bankTransferWithSymbols;
  let expiredCreditCard;
  let giftCard;
  let invalidGiftCard;
  let spacesOnlyName;

  test.beforeAll("Test data preparation", () => {
    product = productDetails.boltCutters;
    guest = { email: "demo.student@example.com", firstName: "Demo", lastName: "Student" };
    invalidEmail = "abc";
    address = { country: "DE", postalCode: "10115", houseNumber: "42", street: "Demo Street", city: "Berlin", state: "Berlin" };
    bankTransfer = { bankName: "Demo Bank", accountName: "Demo Student", accountNumber: "12345678" };
    textAccountNumber = "abc";
    creditCard = { number: "1234-5678-9012-3456", expirationDate: "11/2029", cvv: "123", holderName: "Demo Student" };
    invalidCreditCard = { number: "1234567890123456", expirationDate: "12.10.2029", cvv: "12", holderName: "Demo Student" };
    installments = "3";
    emailWithoutDomainEnding = "1@3";
    bankTransferWithSymbols = { bankName: "Bank 1!", accountName: "Demo@Student", accountNumber: "12345678" };
    expiredCreditCard = { ...creditCard, expirationDate: "01/2020" };
    giftCard = { number: "ABCD1234EFGH5678", code: "A1B2" };
    invalidGiftCard = { number: "ab", code: "ab" };
    spacesOnlyName = "  ";
  });

  test("TC31 Continue as guest with empty fields and verify the required errors", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowCheckout.open_guest_checkout(product);
    await checkoutSignInPage.click_continue_as_guest();
    await checkoutSignInPage.assert_required_field_errors();
  });

  test("TC32 Continue as guest with an invalid email and verify the format error", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowCheckout.open_guest_checkout(product);
    await checkoutSignInPage.type_guest_email(invalidEmail);
    await checkoutSignInPage.click_continue_as_guest();
    await checkoutSignInPage.assert_email_format_error();
  });

  test("TC33 Continue as guest and verify the guest name and email are confirmed", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowCheckout.open_guest_checkout(product);
    await checkoutSignInPage.fill_guest_details(guest);
    await checkoutSignInPage.click_continue_as_guest();
    await checkoutSignInPage.assert_continuing_as_guest(guest);
  });

  test("TC34 Look up a postcode and verify the billing address is filled in", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutBillingPage = new CheckoutBillingPage(page);

    await flowCheckout.open_billing_address_as_guest(product, guest);
    await checkoutBillingPage.assert_proceed_disabled();
    await checkoutBillingPage.look_up_address(address);
    await checkoutBillingPage.assert_address_filled_in_and_proceed_enabled();
  });

  test("TC35 Enter a text bank account number and verify the numeric error", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_bank_transfer({ ...bankTransfer, accountNumber: textAccountNumber });
    await checkoutPaymentPage.assert_account_number_error();
  });

  test("TC36 Pay by bank transfer and verify the payment is accepted", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_bank_transfer(bankTransfer);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.assert_payment_successful();
  });

  test("TC37 Enter invalid card details and verify the card, date and CVV errors", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_credit_card(invalidCreditCard);
    await checkoutPaymentPage.assert_credit_card_errors();
  });

  test("TC38 Pay by credit card and verify the payment is accepted", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_credit_card(creditCard);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.assert_payment_successful();
  });

  test("TC39 Pay later in 3 installments and verify the payment is accepted", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.choose_buy_now_pay_later(installments);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.assert_payment_successful();
  });

  // Guest email "1@3" is accepted — https://atlusine.atlassian.net/browse/SCRUM-55
  test.fixme("TC45 Continue as guest with email 1@3 and verify it is rejected", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowCheckout.open_guest_checkout(product);
    await checkoutSignInPage.fill_guest_details({ ...guest, email: emailWithoutDomainEnding });
    await checkoutSignInPage.click_continue_as_guest();
    await checkoutSignInPage.assert_email_format_error();
  });

  test("TC46 Enter symbols in bank and account name and verify both format errors", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_bank_transfer(bankTransferWithSymbols);
    await checkoutPaymentPage.assert_validation_errors([validationMessages.payment.bankNameInvalid, validationMessages.payment.accountNameInvalid]);
  });

  test("TC47 Enter an expired card date and verify the future-date error", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_credit_card(expiredCreditCard);
    await checkoutPaymentPage.assert_validation_errors([validationMessages.payment.expirationDateInPast]);
  });

  test("TC48 Choose pay later without installments and verify payment can't be checked", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.choose_buy_now_pay_later_without_installments();
    await checkoutPaymentPage.assert_payment_check_disabled();
  });

  test("TC49 Enter an invalid gift card and verify the number and code errors", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_gift_card(invalidGiftCard);
    await checkoutPaymentPage.assert_validation_errors([validationMessages.payment.giftCardNumberInvalid, validationMessages.payment.giftCardCodeInvalid]);
  });

  test("TC50 Pay by gift card and verify the payment is accepted", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_gift_card(giftCard);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.assert_payment_successful();
  });

  test("TC51 Pay cash on delivery and verify the payment is accepted", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.choose_payment_method("cash-on-delivery");
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.assert_payment_successful();
  });

  // New payment method is not re-checked — https://atlusine.atlassian.net/browse/SCRUM-57
  test.fixme("TC52 Switch method after a checked payment and verify it must be checked again", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_bank_transfer(bankTransfer);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.fill_credit_card(creditCard);
    await checkoutPaymentPage.assert_new_method_needs_payment_check();
  });

  test("TC53 Confirm a checked payment and verify the order gets an invoice number", { tag: "@creates-data" }, async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutPaymentPage = new CheckoutPaymentPage(page);

    await flowCheckout.open_payment_as_guest(product, guest, address);
    await checkoutPaymentPage.fill_bank_transfer(bankTransfer);
    await checkoutPaymentPage.check_payment_once();
    await checkoutPaymentPage.confirm_order();
    await checkoutPaymentPage.assert_order_confirmed_with_invoice_number();
  });

  // Spaces-only guest name is accepted — https://atlusine.atlassian.net/browse/SCRUM-58
  test.fixme("TC55 Continue as guest with names made of spaces and verify they are required", async ({ page }) => {
    const flowCheckout = new FlowCheckout(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowCheckout.open_guest_checkout(product);
    await checkoutSignInPage.fill_guest_details({ ...guest, firstName: spacesOnlyName, lastName: spacesOnlyName });
    await checkoutSignInPage.click_continue_as_guest();
    await checkoutSignInPage.assert_name_required_errors();
  });
});
