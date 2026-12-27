const { test, expect } = require('../fixtures/test');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { LoginPage } = require('../pages/LoginPage');

test('completes a successful SauceDemo purchase journey', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);
  let cartPage;
  let checkoutPage;
  let productPrice;

  await test.step('Navigate to SauceDemo', async () => {
    await loginPage.goto();
  });

  await test.step('Log in with the standard user', async () => {
    await loginPage.login('standard_user', 'secret_sauce');
  });

  await test.step('Verify the inventory page and product listing', async () => {
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.productCards).toHaveCount(6);
  });

  await test.step('Select the backpack and validate its price', async () => {
    const backpack = await inventoryPage.getProductDetails('Sauce Labs Backpack');
    productPrice = backpack.price;

    expect(backpack.name).toBe('Sauce Labs Backpack');
    expect(productPrice).toBe(29.99);
  });

  await test.step('Add the backpack and verify the cart badge', async () => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    expect(await inventoryPage.getCartItemCount()).toBe(1);
  });

  await test.step('Open the cart and verify item details and quantity', async () => {
    await inventoryPage.openCart();
    cartPage = new CartPage(page);

    expect(await cartPage.getItems()).toEqual([
      { name: 'Sauce Labs Backpack', price: productPrice },
    ]);
    expect(await cartPage.getItemQuantity('Sauce Labs Backpack')).toBe(1);
  });

  await test.step('Proceed to checkout', async () => {
    await cartPage.checkout();
    checkoutPage = new CheckoutPage(page);
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
  });

  await test.step('Enter customer information', async () => {
    await checkoutPage.fillCustomerInformation('Vinay', 'Kumar', '570001');
    await checkoutPage.continueToOverview();
  });

  await test.step('Verify the checkout overview and item total', async () => {
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');
    expect(await checkoutPage.getOverviewItemNames()).toEqual([
      'Sauce Labs Backpack',
    ]);
    expect(await checkoutPage.getSubtotal()).toBe(productPrice);
  });

  await test.step('Validate tax and calculated order total', async () => {
    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();
    const expectedTax = Math.round((subtotal * 0.08 + Number.EPSILON) * 100) / 100;
    const expectedTotal = Math.round((subtotal + tax + Number.EPSILON) * 100) / 100;

    expect(tax).toBe(expectedTax);
    expect(total).toBe(expectedTotal);
  });

  await test.step('Finish the order', async () => {
    await checkoutPage.finishOrder();
  });

  await test.step('Verify the order confirmation', async () => {
    await expect(checkoutPage.completeHeader).toHaveText(
      'Thank you for your order!',
    );
  });

  await test.step('Return to the inventory with Back Home', async () => {
    await checkoutPage.backHome();
    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  await test.step('Open the menu and log out', async () => {
    await inventoryPage.logout();
  });

  await test.step('Verify return to the login page', async () => {
    await expect(page).toHaveURL(/\/(?:index\.html)?\/?$/);
    await expect(loginPage.usernameInput).toBeVisible();
  });
});
