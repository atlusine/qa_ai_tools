import { test } from "@playwright/test";
import { FlowShopping } from "../../flows/FlowShopping";
import { CatalogPage } from "../../module_object/CatalogPage";
import { ProductPage } from "../../module_object/ProductPage";
import { Header } from "../../module_object/Header";
import { CartPage } from "../../module_object/CartPage";
import { CheckoutSignInPage } from "../../module_object/CheckoutSignInPage";
import { productDetails } from "../../support/messages";

test.describe("Guest checkout flow", { tag: "@regression" }, () => {
  let firstProduct;
  let secondProduct;
  let firstProductQuantity;
  let secondProductQuantity;
  let cartLines;

  test.beforeAll("Test data preparation", () => {
    firstProduct = productDetails.combinationPliers;
    secondProduct = productDetails.boltCutters;
    firstProductQuantity = 1;
    secondProductQuantity = 3;
    cartLines = [
      { unitPrice: firstProduct.price, quantity: firstProductQuantity },
      { unitPrice: secondProduct.price, quantity: secondProductQuantity },
    ];
  });

  test("TC22 Open a product and verify its name, badges, price, description and image", async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const productPage = new ProductPage(page);

    await catalogPage.open_catalog();
    await catalogPage.open_product(firstProduct.name);
    await productPage.assert_product_overview(firstProduct);
    await productPage.assert_product_image_loaded(firstProduct.name);
  });

  test("TC23 Filter by category, open a product and verify its details and specs", async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const productPage = new ProductPage(page);
    const header = new Header(page);

    await catalogPage.open_catalog();
    await header.assert_logo_displayed();
    await catalogPage.filter_products_by_category(secondProduct.category);
    await catalogPage.open_product(secondProduct.name);
    await productPage.assert_product_overview(secondProduct);
    await productPage.assert_product_specifications(secondProduct.specificationsTitle, secondProduct.specifications);
  });

  test("TC24 Add two products and verify the cart badge counts every item", async ({ page }) => {
    const flowShopping = new FlowShopping(page);
    const header = new Header(page);

    await flowShopping.add_product_to_cart(firstProduct, firstProductQuantity);
    await header.assert_cart_quantity_badge(firstProductQuantity);
    await flowShopping.add_product_to_cart(secondProduct, secondProductQuantity);
    await header.assert_cart_quantity_badge(firstProductQuantity + secondProductQuantity);
  });

  test("TC25 Open the cart and verify each line price and the cart total", async ({ page }) => {
    const flowShopping = new FlowShopping(page);
    const header = new Header(page);
    const cartPage = new CartPage(page);

    await flowShopping.add_product_to_cart(firstProduct, firstProductQuantity);
    await flowShopping.add_product_to_cart(secondProduct, secondProductQuantity);
    await header.open_cart();
    await cartPage.assert_cart_line(firstProduct.name, firstProductQuantity, firstProduct.price);
    await cartPage.assert_cart_line(secondProduct.name, secondProductQuantity, secondProduct.price);
    await cartPage.assert_cart_total(cartLines);
  });

  test("TC26 Proceed to checkout from the cart and verify the sign-in step opens", async ({ page }) => {
    const flowShopping = new FlowShopping(page);
    const header = new Header(page);
    const cartPage = new CartPage(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await flowShopping.add_product_to_cart(firstProduct, firstProductQuantity);
    await header.open_cart();
    await cartPage.proceed_to_checkout();
    await checkoutSignInPage.assert_sign_in_step_opened();
  });
});
