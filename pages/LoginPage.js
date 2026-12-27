const { BasePage } = require('./BasePage');
const { LOCATORS } = require('../utils/Locators');

class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.usernameInput = this.element(LOCATORS.login.username);
    this.passwordInput = this.element(LOCATORS.login.password);
    this.loginButton = this.element(LOCATORS.login.loginButton);
    this.errorMessage = this.element(LOCATORS.login.errorMessage);
  }

  async goto() {
    await this.navigate('/');
  }

  async login(username, password) {
    await this.fill(this.usernameInput, username);
    await this.fill(this.passwordInput, password);
    await this.click(this.loginButton);
  }
}

module.exports = { LoginPage };
