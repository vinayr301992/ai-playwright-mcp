function defineLocator(strategy, selector, options) {
  const definition = { strategy, selector };
  if (options) {
    definition.options = Object.freeze({ ...options });
  }
  return Object.freeze(definition);
}

const LOCATORS = Object.freeze({
  login: Object.freeze({
    username: defineLocator('placeholder', 'Username'),
    password: defineLocator('placeholder', 'Password'),
    loginButton: defineLocator('role', 'button', { name: 'Login' }),
    errorMessage: defineLocator('css', '[data-test="error"]'),
  }),
  inventory: Object.freeze({
    productCards: defineLocator('css', '.inventory_item'),
    productNames: defineLocator('css', '.inventory_item_name'),
    productPrices: defineLocator('css', '.inventory_item_price'),
    productName: defineLocator('css', '.inventory_item_name'),
    productDescription: defineLocator('css', '.inventory_item_desc'),
    productPrice: defineLocator('css', '.inventory_item_price'),
    sortDropdown: defineLocator('css', '[data-test="product-sort-container"]'),
    cartLink: defineLocator('css', '.shopping_cart_link'),
    cartBadge: defineLocator('css', '.shopping_cart_badge'),
    menuButton: defineLocator('css', '#react-burger-menu-btn'),
    closeMenuButton: defineLocator('css', '#react-burger-cross-btn'),
    inventoryMenuItem: defineLocator('css', '#inventory_sidebar_link'),
    aboutMenuItem: defineLocator('css', '#about_sidebar_link'),
    logoutMenuItem: defineLocator('css', '#logout_sidebar_link'),
    resetMenuItem: defineLocator('css', '#reset_sidebar_link'),
    title: defineLocator('css', '.title'),
    addToCartButton: defineLocator('role', 'button', { name: 'Add to cart' }),
    removeButton: defineLocator('role', 'button', { name: 'Remove' }),
  }),
  cart: Object.freeze({
    items: defineLocator('css', '.cart_item'),
    itemName: defineLocator('css', '.inventory_item_name'),
    itemPrice: defineLocator('css', '.inventory_item_price'),
    itemQuantity: defineLocator('css', '.cart_quantity'),
    title: defineLocator('css', '.title'),
    continueShoppingButton: defineLocator('role', 'button', {
      name: 'Continue Shopping',
    }),
    checkoutButton: defineLocator('role', 'button', { name: 'Checkout' }),
    removeButton: defineLocator('role', 'button', { name: 'Remove' }),
  }),
  checkout: Object.freeze({
    firstName: defineLocator('css', '[data-test="firstName"]'),
    lastName: defineLocator('css', '[data-test="lastName"]'),
    postalCode: defineLocator('css', '[data-test="postalCode"]'),
    continueButton: defineLocator('role', 'button', { name: 'Continue' }),
    cancelButton: defineLocator('role', 'button', { name: 'Cancel' }),
    finishButton: defineLocator('role', 'button', { name: 'Finish' }),
    backHomeButton: defineLocator('role', 'button', { name: 'Back Home' }),
    errorMessage: defineLocator('css', '[data-test="error"]'),
    title: defineLocator('css', '.title'),
    summaryItems: defineLocator('css', '.cart_item'),
    summaryItemName: defineLocator('css', '.inventory_item_name'),
    subtotalLabel: defineLocator('css', '.summary_subtotal_label'),
    taxLabel: defineLocator('css', '.summary_tax_label'),
    totalLabel: defineLocator('css', '.summary_total_label'),
    completeHeader: defineLocator('css', '.complete-header'),
    completeText: defineLocator('css', '.complete-text'),
  }),
  product: Object.freeze({
    name: defineLocator('css', '.inventory_details_name'),
    description: defineLocator('css', '.inventory_details_desc'),
    price: defineLocator('css', '.inventory_details_price'),
    addToCartButton: defineLocator('role', 'button', { name: 'Add to cart' }),
    removeButton: defineLocator('role', 'button', { name: 'Remove' }),
    backToProductsButton: defineLocator('role', 'button', {
      name: 'Back to products',
    }),
  }),
});

module.exports = { LOCATORS };
