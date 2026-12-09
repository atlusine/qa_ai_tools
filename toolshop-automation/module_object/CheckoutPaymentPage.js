import { SELECTORS } from "../support/selectors";
import { alertMessages, validationMessages } from "../support/messages";
import { PlaywrightMethods } from "../support/PlaywrightMethods";

export class CheckoutPaymentPage {
  constructor(page) {
    this.page = page;
  }

  async choose_payment_method(method) {
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.paymentMethodSelect, method);
  }

  async choose_cash_on_delivery() {
    await this.choose_payment_method("cash-on-delivery");
  }

  async fill_bank_transfer(bankTransfer) {
    await this.choose_payment_method("bank-transfer");
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentBankNameInput, bankTransfer.bankName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentAccountNameInput, bankTransfer.accountName);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentAccountNumberInput, bankTransfer.accountNumber);
  }

  async fill_credit_card(card) {
    await this.choose_payment_method("credit-card");
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentCardNumberInput, card.number);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentExpirationDateInput, card.expirationDate);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentCvvInput, card.cvv);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentCardHolderNameInput, card.holderName);
  }

  async choose_buy_now_pay_later(installments) {
    await this.choose_payment_method("buy-now-pay-later");
    await PlaywrightMethods.select_option_by_value(this.page, SELECTORS.paymentInstallmentsSelect, installments);
  }

  async fill_gift_card(giftCard) {
    await this.choose_payment_method("gift-card");
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentGiftCardNumberInput, giftCard.number);
    await PlaywrightMethods.type_text_into_element_when_visible(this.page, SELECTORS.paymentGiftCardCodeInput, giftCard.code);
  }

  async choose_buy_now_pay_later_without_installments() {
    await this.choose_payment_method("buy-now-pay-later");
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.paymentInstallmentsSelect);
  }

  async confirm_order() {
    const orderCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/invoices/guest");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.paymentCheckButton);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(orderCall);
  }

  async check_payment_once() {
    const paymentCall = PlaywrightMethods.capture_api_call(this.page, "POST", "/payment/check");
    await PlaywrightMethods.click_on_element_when_visible(this.page, SELECTORS.paymentCheckButton);
    await PlaywrightMethods.wait_api_call_and_assert_success_status(paymentCall);
  }

  async assert_payment_successful() {
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.paymentSuccessMessage, alertMessages.checkout.paymentSuccessful);
  }

  async assert_order_confirmed_with_invoice_number() {
    await PlaywrightMethods.assert_text_matches_visible(this.page, alertMessages.checkout.orderConfirmed);
  }

  async assert_payment_check_disabled() {
    await PlaywrightMethods.assert_element_disabled(this.page, SELECTORS.paymentCheckButton);
  }

  async assert_new_method_needs_payment_check() {
    await PlaywrightMethods.assert_element_visible(this.page, SELECTORS.paymentCardNumberInput);
    await PlaywrightMethods.assert_element_hidden(this.page, SELECTORS.paymentSuccessMessage);
    await PlaywrightMethods.assert_element_has_text(this.page, SELECTORS.paymentCheckButton, alertMessages.checkout.checkPaymentButton);
  }

  async assert_validation_errors(expectedErrors) {
    for (const expectedError of expectedErrors) {
      await PlaywrightMethods.assert_text_visible(this.page, expectedError);
    }
    await PlaywrightMethods.assert_element_disabled(this.page, SELECTORS.paymentCheckButton);
  }

  async assert_account_number_error() {
    await PlaywrightMethods.assert_text_visible(this.page, validationMessages.payment.accountNumberNotNumeric);
    await PlaywrightMethods.assert_element_disabled(this.page, SELECTORS.paymentCheckButton);
  }

  async assert_credit_card_errors() {
    await PlaywrightMethods.assert_text_visible(this.page, validationMessages.payment.cardNumberInvalid);
    await PlaywrightMethods.assert_text_visible(this.page, validationMessages.payment.expirationDateInvalid);
    await PlaywrightMethods.assert_text_visible(this.page, validationMessages.payment.cvvInvalid);
    await PlaywrightMethods.assert_element_disabled(this.page, SELECTORS.paymentCheckButton);
  }
}
