const { BasePage } = require('./BasePage');
const { LOCATORS } = require('../utils/Locators');
const { parseCurrency } = require('../utils/currency');

class InventoryPage extends BasePage {
  constructor(page) {
    super(page);
    this.productCards = this.element(LOCATORS.inventory.productCards);
    this.sortDropdown = this.element(LOCATORS.inventory.sortDropdown);
    this.cartLink = this.element(LOCATORS.inventory.cartLink);
    this.cartBadge = this.element(LOCATORS.inventory.cartBadge);
    this.menuButton = this.element(LOCATORS.inventory.menuButton);
    this.closeMenuButton = this.element(LOCATORS.inventory.closeMenuButton);
    this.inventoryMenuItem = this.element(LOCATORS.inventory.inventoryMenuItem);
    this.aboutMenuItem = this.element(LOCATORS.inventory.aboutMenuItem);
    this.logoutMenuItem = this.element(LOCATORS.inventory.logoutMenuItem);
    this.resetMenuItem = this.element(LOCATORS.inventory.resetMenuItem);
    this.title = this.element(LOCATORS.inventory.title);
  }

  productCard(productName) {
    return this.productCards.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  async getProductNames() {
    return this.element(LOCATORS.inventory.productNames).allTextContents();
  }

  async getProductPrices() {
    const prices = await this.element(LOCATORS.inventory.productPrices).allTextContents();
    return prices.map(parseCurrency);
  }

  async getProductDetails(productName) {
    const card = this.productCard(productName);
    return {
      name: await card.locator(LOCATORS.inventory.productName.selector).innerText(),
      description: await card
        .locator(LOCATORS.inventory.productDescription.selector)
        .innerText(),
      price: parseCurrency(
        await card.locator(LOCATORS.inventory.productPrice.selector).innerText(),
      ),
    };
  }

  async addProductToCart(productName) {
    const button = LOCATORS.inventory.addToCartButton;
    await this.click(
      this.productCard(productName).getByRole(button.selector, button.options),
    );
  }

  async removeProductFromCart(productName) {
    const button = LOCATORS.inventory.removeButton;
    await this.click(
      this.productCard(productName).getByRole(button.selector, button.options),
    );
  }

  async sortProducts(optionValue) {
    await this.selectOption(this.sortDropdown, optionValue);
  }

  async openProductDetails(productName) {
    await this.click(
      this.productCard(productName).locator(LOCATORS.inventory.productName.selector),
    );
  }

  async openCart() {
    await this.click(this.cartLink);
  }

  async getCartItemCount() {
    if ((await this.cartBadge.count()) === 0) {
      return 0;
    }

    const count = Number(await this.getText(this.cartBadge));
    if (!Number.isInteger(count)) {
      throw new Error('The shopping cart badge did not contain a valid item count.');
    }
    return count;
  }

  async openMenu() {
    await this.click(this.menuButton);
    await this.waitFor(this.logoutMenuItem);
  }

  async closeMenu() {
    await this.click(this.closeMenuButton);
    await this.waitFor(this.logoutMenuItem, { state: 'hidden' });
  }

  async logout() {
    await this.openMenu();
    await this.click(this.logoutMenuItem);
  }
}

module.exports = { InventoryPage };
