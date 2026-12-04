import { test } from "@playwright/test";
import { CatalogPage } from "../../module_object/CatalogPage";
import { ProductPage } from "../../module_object/ProductPage";
import { Header } from "../../module_object/Header";
import { CartPage } from "../../module_object/CartPage";
import { CheckoutSignInPage } from "../../module_object/CheckoutSignInPage";
import { productDetails } from "../../support/messages";

test.describe("Guest checkout", { tag: "@regression" }, () => {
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

  test("TC22 Add two products to the cart and verify the cart before sign-in", async ({ page }) => {
    const catalogPage = new CatalogPage(page);
    const productPage = new ProductPage(page);
    const header = new Header(page);
    const cartPage = new CartPage(page);
    const checkoutSignInPage = new CheckoutSignInPage(page);

    await catalogPage.open_catalog();
    await catalogPage.open_product(firstProduct.name);
    await productPage.assert_product_overview(firstProduct);
    await productPage.assert_product_image_loaded(firstProduct.name);
    await productPage.add_product_to_cart();
    await header.assert_cart_quantity_badge(firstProductQuantity);

    await header.assert_logo_displayed();
    await catalogPage.open_catalog();
    await catalogPage.filter_products_by_category(secondProduct.category);
    await catalogPage.open_product(secondProduct.name);
    await productPage.assert_product_overview(secondProduct);
    await productPage.assert_product_specifications(secondProduct.specificationsTitle, secondProduct.specifications);
    await productPage.increase_quantity_to(secondProductQuantity);
    await productPage.add_product_to_cart();
    await header.assert_cart_quantity_badge(firstProductQuantity + secondProductQuantity);

    await header.open_cart();
    await cartPage.assert_cart_line(firstProduct.name, firstProductQuantity, firstProduct.price);
    await cartPage.assert_cart_line(secondProduct.name, secondProductQuantity, secondProduct.price);
    await cartPage.assert_cart_total(cartLines);
    await cartPage.proceed_to_checkout();
    await checkoutSignInPage.assert_sign_in_step_opened();
  });
});
