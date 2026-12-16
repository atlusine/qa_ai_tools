import { test } from "@playwright/test";
import { FlowShopping } from "../../flows/FlowShopping";
import { Header } from "../../module_object/Header";
import { CartPage } from "../../module_object/CartPage";
import { CheckoutPage } from "../../module_object/CheckoutPage";

test.describe("Guest checkout", { tag: "@smoke" }, () => {
  let guest;
  let billingAddress;
  let paymentMethod;

  test.beforeAll("Test data preparation", () => {
    guest = { email: "guest.checkout@example.com", firstName: "Guest", lastName: "Buyer" };
    billingAddress = { countryCode: "DE", postalCode: "10115", houseNumber: "12" };
    paymentMethod = "cash-on-delivery";
  });

  test("TC27 Check out as a guest with cash on delivery and verify the order invoice", async ({ page }) => {
    const flowShopping = new FlowShopping(page);
    const header = new Header(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    const product = await flowShopping.add_first_catalog_product_to_cart(1);
    await header.open_cart();
    await cartPage.assert_line_price_and_total(product.name, product.price, 1);
    await cartPage.proceed_to_checkout();
    await checkoutPage.continue_as_guest(guest);
    await checkoutPage.fill_billing_address_with_postcode_lookup(billingAddress);
    await checkoutPage.proceed_to_payment();
    await checkoutPage.check_payment(paymentMethod);
    const invoiceNumber = await checkoutPage.confirm_order();
    await checkoutPage.assert_order_confirmed(invoiceNumber);
  });
});
