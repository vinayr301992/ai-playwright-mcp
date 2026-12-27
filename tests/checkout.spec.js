const { test, expect } = require('../fixtures/test');
const { CartPage } = require('../pages/CartPage');
const { CheckoutPage } = require('../pages/CheckoutPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { loginAsStandardUser } = require('../utils/testSetup');

async function fillValidCustomerInformation(checkoutPage) {
  await checkoutPage.fillCustomerInformation('Test', 'User', '12345');
}

async function submitOrder(checkoutPage) {
  await fillValidCustomerInformation(checkoutPage);
  await checkoutPage.continueToOverview();
  await checkoutPage.finishOrder();
}

test.describe('Checkout', () => {
  let checkoutPage;

  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);

    const inventoryPage = new InventoryPage(page);
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    await inventoryPage.openCart();
    await new CartPage(page).checkout();

    checkoutPage = new CheckoutPage(page);
  });

  test('completes checkout successfully', async ({ page }) => {
    await submitOrder(checkoutPage);

    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
  });

  test('requires a first name', async () => {
    await checkoutPage.fillCustomerInformation('', 'User', '12345');
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.errorMessage).toHaveText(
      'Error: First Name is required',
    );
  });

  test('requires a last name', async () => {
    await checkoutPage.fillCustomerInformation('Test', '', '12345');
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.errorMessage).toHaveText(
      'Error: Last Name is required',
    );
  });

  test('requires a postal code', async () => {
    await checkoutPage.fillCustomerInformation('Test', 'User', '');
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.errorMessage).toHaveText(
      'Error: Postal Code is required',
    );
  });

  test('shows the checkout overview and selected products', async () => {
    await fillValidCustomerInformation(checkoutPage);
    await checkoutPage.continueToOverview();

    await expect(checkoutPage.title).toHaveText('Checkout: Overview');
    expect(await checkoutPage.getOverviewItemNames()).toEqual([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
    ]);
  });

  test('calculates the total from subtotal and tax', async () => {
    await fillValidCustomerInformation(checkoutPage);
    await checkoutPage.continueToOverview();

    const subtotal = await checkoutPage.getSubtotal();
    const tax = await checkoutPage.getTax();
    const total = await checkoutPage.getTotal();
    const expectedTotal = Math.round((subtotal + tax + Number.EPSILON) * 100) / 100;

    expect(total).toBe(expectedTotal);
  });

  test('shows order completion confirmation', async ({ page }) => {
    await submitOrder(checkoutPage);

    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(checkoutPage.completeHeader).toHaveText(
      'Thank you for your order!',
    );
    await expect(checkoutPage.completeText).toContainText(
      'Your order has been dispatched',
    );
  });
});
