const by_test_id = (testId) => ({ kind: "testId", value: testId });
const by_role = (role, name) => ({ kind: "role", role, name });
const by_css_without_test_id = (value) => ({ kind: "css", value });

export const SELECTORS = {
  navLogoLink: by_role("link", "Practice Software Testing - Toolshop"),
  navSignIn: by_test_id("nav-sign-in"),
  navMenu: by_test_id("nav-menu"),
  navCart: by_test_id("nav-cart"),
  cartQuantityBadge: by_test_id("cart-quantity"),
  navCategoriesToggle: by_test_id("nav-categories"),
  navCategoriesMenuLink: by_css_without_test_id('[data-test="nav-categories"] ~ ul.dropdown-menu a.dropdown-item'),

  categoryFilterLabel: by_css_without_test_id('label:has(input[name="category_id"])'),
  brandFilterLabel: by_css_without_test_id('label:has(input[name="brand_id"])'),
  filterLabelImage: by_role("img"),
  categoryPaginationNextLink: by_css_without_test_id('nav[aria-label="Pagination"] li.pagination-next a'),
  rentalCardTitle: by_role("heading", "%PRODUCT_NAME%"),
  notFoundHeading: by_role("heading", "%TEXT%"),

  searchQueryInput: by_test_id("search-query"),
  searchSubmitButton: by_test_id("search-submit"),
  searchCaption: by_test_id("search-caption"),
  searchNoResults: by_test_id("no-results"),
  searchResetButton: by_test_id("search-reset"),
  sortSelect: by_test_id("sort"),
  categoryCheckbox: by_role("checkbox", "%CATEGORY%"),

  productCardName: by_test_id("product-name"),
  productCardPrice: by_test_id("product-price"),
  productCard: by_role("link"),
  productCardOutOfStockLabel: by_test_id("out-of-stock"),
  paginationNextButton: by_test_id("pagination-next"),

  productDetailsName: by_test_id("product-name"),
  productDetailsUnitPrice: by_test_id("unit-price"),
  productDetailsFigure: by_role("figure"),
  productDetailsImage: by_role("img", "%PRODUCT_NAME%"),
  productDetailsCategoryBadge: by_css_without_test_id('span.badge[aria-label="category"]'),
  productDetailsBrandBadge: by_css_without_test_id('span.badge[aria-label="brand"]'),
  productDetailsDescription: by_test_id("product-description"),
  productDetailsSpecsTitle: by_test_id("specs-title"),
  productDetailsSpecRow: by_test_id("spec-row"),
  productDetailsSpecName: by_test_id("spec-name"),
  productDetailsSpecValueText: by_test_id("spec-value-text"),
  productDetailsSpecUnit: by_test_id("spec-unit"),
  productDetailsQuantityInput: by_test_id("quantity"),
  productDetailsIncreaseQuantityButton: by_test_id("increase-quantity"),
  productDetailsAddToCartButton: by_test_id("add-to-cart"),

  cartRow: by_role("row"),
  cartRowProductTitle: by_test_id("product-title"),
  cartRowQuantityInput: by_test_id("product-quantity"),
  cartRowUnitPrice: by_test_id("product-price"),
  cartRowLinePrice: by_test_id("line-price"),
  cartRowRemoveButton: by_css_without_test_id("a.btn-danger"),
  cartTotal: by_test_id("cart-total"),
  cartProceedToCheckoutButton: by_test_id("proceed-1"),

  checkoutSignInTab: by_role("tab", "Sign in"),
  checkoutGuestTab: by_role("tab", "Continue as Guest"),

  loginEmailInput: by_test_id("email"),
  loginPasswordInput: by_test_id("password"),
  loginSubmitButton: by_test_id("login-submit"),
  loginError: by_test_id("login-error"),

  pageTitle: by_test_id("page-title"),

  registerSubmitButton: by_test_id("register-submit"),
  registerFieldError: by_test_id("%FIELD%-error"),

  toastMessage: by_role("alert"),
};
