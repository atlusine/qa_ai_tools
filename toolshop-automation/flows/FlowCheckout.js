import { FlowShopping } from "./FlowShopping";
import { Header } from "../module_object/Header";
import { CartPage } from "../module_object/CartPage";
import { CheckoutSignInPage } from "../module_object/CheckoutSignInPage";
import { CheckoutBillingPage } from "../module_object/CheckoutBillingPage";

export class FlowCheckout {
  constructor(page) {
    this.page = page;
    this.flowShopping = new FlowShopping(page);
    this.header = new Header(page);
    this.cartPage = new CartPage(page);
    this.checkoutSignInPage = new CheckoutSignInPage(page);
    this.checkoutBillingPage = new CheckoutBillingPage(page);
  }

  async open_guest_checkout(product) {
    await this.flowShopping.add_product_to_cart(product, 1);
    await this.header.open_cart();
    await this.cartPage.proceed_to_checkout();
    await this.checkoutSignInPage.open_guest_tab();
  }

  async open_billing_address_as_guest(product, guest) {
    await this.open_guest_checkout(product);
    await this.checkoutSignInPage.fill_guest_details(guest);
    await this.checkoutSignInPage.click_continue_as_guest();
    await this.checkoutSignInPage.proceed_to_billing_address();
  }

  async open_payment_as_guest(product, guest, address) {
    await this.open_billing_address_as_guest(product, guest);
    await this.checkoutBillingPage.fill_billing_address(address);
    await this.checkoutBillingPage.proceed_to_payment();
  }
}
