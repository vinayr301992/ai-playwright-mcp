const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');
const { LOCATORS } = require('../utils/Locators');
const { parseCurrency } = require('../utils/currency');

class CartPage extends BasePage {
  constructor(page) {
    super(page);
    this.cartItems = this.element(LOCATORS.cart.items);
    this.cartBadge = this.element(LOCATORS.inventory.cartBadge);
    this.title = this.element(LOCATORS.cart.title);
    this.continueShoppingButton = this.element(LOCATORS.cart.continueShoppingButton);
    this.checkoutButton = this.element(LOCATORS.cart.checkoutButton);
  }

  cartItem(productName) {
    return this.cartItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async getItemNames() {
    return this.cartItems
      .locator(LOCATORS.cart.itemName.selector)
      .allTextContents();
  }

  async getItemQuantity(productName) {
    const quantity = Number(
      await this.getText(
        this.cartItem(productName).locator(LOCATORS.cart.itemQuantity.selector),
      ),
    );
    if (!Number.isInteger(quantity) || quantity < 1) {
      throw new Error(`Cart quantity for "${productName}" is invalid.`);
    }
    return quantity;
  }

  async getItems() {
    const badgeCount = await this.cartBadge.count();
    const expectedItemCount =
      badgeCount === 0 ? 0 : Number(await this.getText(this.cartBadge));
    if (!Number.isInteger(expectedItemCount) || expectedItemCount < 0) {
      throw new Error('The shopping cart badge did not contain a valid item count.');
    }

    await expect(this.cartItems).toHaveCount(expectedItemCount);
    const items = await this.cartItems.all();
    const details = [];
    for (const item of items) {
      details.push({
        name: await item.locator(LOCATORS.cart.itemName.selector).innerText(),
        price: parseCurrency(
          await item.locator(LOCATORS.cart.itemPrice.selector).innerText(),
        ),
      });
    }
    return details;
  }

  async removeProduct(productName) {
    const button = LOCATORS.cart.removeButton;
    await this.click(
      this.cartItem(productName).getByRole(button.selector, button.options),
    );
  }

  async continueShopping() {
    await this.click(this.continueShoppingButton);
  }

  async checkout() {
    await this.click(this.checkoutButton);
  }
}

module.exports = { CartPage };
