const { LoginPage } = require('../pages/LoginPage');
const { getLoginCase } = require('./credentialRepository');

async function loginAsStandardUser(page) {
  const credentials = await getLoginCase('validLogin');
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(credentials.username, credentials.password);
  await loginPage.waitForURL(/\/inventory\.html$/);
}

module.exports = { loginAsStandardUser };
