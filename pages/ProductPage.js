const { BasePage } = require('./BasePage');
const { LOCATORS } = require('../utils/Locators');
const { parseCurrency } = require('../utils/currency');

class ProductPage extends BasePage {
  constructor(page) {
    super(page);
    this.productName = this.element(LOCATORS.product.name);
    this.productDescription = this.element(LOCATORS.product.description);
    this.productPrice = this.element(LOCATORS.product.price);
    this.addToCartButton = this.element(LOCATORS.product.addToCartButton);
    this.removeButton = this.element(LOCATORS.product.removeButton);
    this.backToProductsButton = this.element(LOCATORS.product.backToProductsButton);
  }

  async getName() {
    return this.getText(this.productName);
  }

  async getDescription() {
    return this.getText(this.productDescription);
  }

  async getPrice() {
    return parseCurrency(await this.getText(this.productPrice));
  }

  async addToCart() {
    await this.click(this.addToCartButton);
  }

  async removeFromCart() {
    await this.click(this.removeButton);
  }

  async backToProducts() {
    await this.click(this.backToProductsButton);
  }
}

module.exports = { ProductPage };
