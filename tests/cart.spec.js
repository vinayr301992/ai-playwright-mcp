const { test, expect } = require('../fixtures/test');
const { CartPage } = require('../pages/CartPage');
const { InventoryPage } = require('../pages/InventoryPage');
const { loginAsStandardUser } = require('../utils/testSetup');

test.describe('Shopping cart', () => {
  let inventoryPage;
  let cartPage;

  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);
    inventoryPage = new InventoryPage(page);
    cartPage = new CartPage(page);
  });

  test('adds a single product to the cart', async () => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();

    expect(await cartPage.getItemNames()).toEqual(['Sauce Labs Backpack']);
  });

  test('adds multiple products to the cart', async () => {
    const expectedNames = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];
    for (const productName of expectedNames) {
      await inventoryPage.addProductToCart(productName);
    }
    await inventoryPage.openCart();

    expect(await cartPage.getItemNames()).toEqual(expectedNames);
  });

  test('shows the number of products added to the cart', async () => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');

    expect(await inventoryPage.getCartItemCount()).toBe(2);
  });

  test('removes a product from the cart', async () => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.removeProduct('Sauce Labs Backpack');

    await expect(cartPage.cartItems).toHaveCount(0);
  });

  test('shows the expected products and prices in the cart', async () => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.addProductToCart('Sauce Labs Bike Light');
    await inventoryPage.openCart();

    expect(await cartPage.getItems()).toEqual([
      { name: 'Sauce Labs Backpack', price: 29.99 },
      { name: 'Sauce Labs Bike Light', price: 9.99 },
    ]);
  });

  test('continues shopping from the cart', async ({ page }) => {
    await inventoryPage.addProductToCart('Sauce Labs Backpack');
    await inventoryPage.openCart();
    await cartPage.continueShopping();

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.title).toHaveText('Products');
  });
});
