const { test, expect } = require('../fixtures/test');
const { LoginPage } = require('../pages/LoginPage');
const { getLoginCases } = require('../utils/credentialRepository');

test.describe('SauceDemo login', () => {
  let loginPage;
  let loginCases;

  test.beforeAll(async () => {
    loginCases = await getLoginCases();
  });

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('logs in with valid credentials', async ({ page }) => {
    const loginCase = loginCases.get('validLogin');
    if (!loginCase) {
      throw new Error('Credential scenario "validLogin" was not found.');
    }

    await loginPage.login(loginCase.username, loginCase.password);

    await expect(page).toHaveURL(
      new URL(loginCase.expectedUrl, page.url()).toString(),
    );
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('shows an error for invalid username and password', async () => {
    const loginCase = loginCases.get('invalidCredentials');
    if (!loginCase) {
      throw new Error('Credential scenario "invalidCredentials" was not found.');
    }

    await loginPage.login(loginCase.username, loginCase.password);

    await expect(loginPage.errorMessage).toContainText(loginCase.expectedError);
  });

  test('shows an error for a locked-out user', async () => {
    const loginCase = loginCases.get('lockedOutUser');
    if (!loginCase) {
      throw new Error('Credential scenario "lockedOutUser" was not found.');
    }

    await loginPage.login(loginCase.username, loginCase.password);

    await expect(loginPage.errorMessage).toContainText(loginCase.expectedError);
  });

  test('requires a username when the username field is empty', async () => {
    const loginCase = loginCases.get('emptyUsername');
    if (!loginCase) {
      throw new Error('Credential scenario "emptyUsername" was not found.');
    }

    await loginPage.login(loginCase.username, loginCase.password);

    await expect(loginPage.errorMessage).toContainText(loginCase.expectedError);
  });

  test('requires a password when the password field is empty', async () => {
    const loginCase = loginCases.get('emptyPassword');
    if (!loginCase) {
      throw new Error('Credential scenario "emptyPassword" was not found.');
    }

    await loginPage.login(loginCase.username, loginCase.password);

    await expect(loginPage.errorMessage).toContainText(loginCase.expectedError);
  });
});
