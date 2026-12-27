const { BasePage } = require('./BasePage');
const { LOCATORS } = require('../utils/Locators');
const { parseCurrency } = require('../utils/currency');

class CheckoutPage extends BasePage {
  constructor(page) {
    super(page);
    this.firstNameInput = this.element(LOCATORS.checkout.firstName);
    this.lastNameInput = this.element(LOCATORS.checkout.lastName);
    this.postalCodeInput = this.element(LOCATORS.checkout.postalCode);
    this.continueButton = this.element(LOCATORS.checkout.continueButton);
    this.cancelButton = this.element(LOCATORS.checkout.cancelButton);
    this.finishButton = this.element(LOCATORS.checkout.finishButton);
    this.backHomeButton = this.element(LOCATORS.checkout.backHomeButton);
    this.errorMessage = this.element(LOCATORS.checkout.errorMessage);
    this.title = this.element(LOCATORS.checkout.title);
    this.summaryItems = this.element(LOCATORS.checkout.summaryItems);
    this.subtotalLabel = this.element(LOCATORS.checkout.subtotalLabel);
    this.taxLabel = this.element(LOCATORS.checkout.taxLabel);
    this.totalLabel = this.element(LOCATORS.checkout.totalLabel);
    this.completeHeader = this.element(LOCATORS.checkout.completeHeader);
    this.completeText = this.element(LOCATORS.checkout.completeText);
  }

  async fillCustomerInformation(firstName, lastName, postalCode) {
    await this.fill(this.firstNameInput, firstName);
    await this.fill(this.lastNameInput, lastName);
    await this.fill(this.postalCodeInput, postalCode);
  }

  async continueToOverview() {
    await this.click(this.continueButton);
  }

  async getOverviewItemNames() {
    return this.summaryItems
      .locator(LOCATORS.checkout.summaryItemName.selector)
      .allTextContents();
  }

  async getSubtotal() {
    return parseCurrency(await this.getText(this.subtotalLabel));
  }

  async getTax() {
    return parseCurrency(await this.getText(this.taxLabel));
  }

  async getTotal() {
    return parseCurrency(await this.getText(this.totalLabel));
  }

  async finishOrder() {
    await this.click(this.finishButton);
  }

  async backHome() {
    await this.click(this.backHomeButton);
  }
}

module.exports = { CheckoutPage };
