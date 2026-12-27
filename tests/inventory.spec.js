const { test, expect } = require('../fixtures/test');
const { InventoryPage } = require('../pages/InventoryPage');
const { ProductPage } = require('../pages/ProductPage');
const { loginAsStandardUser } = require('../utils/testSetup');

test.describe('Inventory', () => {
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);
    inventoryPage = new InventoryPage(page);
  });

  test('lists all available products', async () => {
    await expect(inventoryPage.productCards).toHaveCount(6);
  });

  test('shows the expected product names and prices', async () => {
    expect(await inventoryPage.getProductNames()).toEqual([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);
    expect(await inventoryPage.getProductPrices()).toEqual([
      29.99, 9.99, 15.99, 49.99, 7.99, 15.99,
    ]);
  });

  test('sorts products by name A-Z', async () => {
    await inventoryPage.sortProducts('az');
    const names = await inventoryPage.getProductNames();

    expect(names).toEqual([...names].sort((first, second) => first.localeCompare(second)));
  });

  test('sorts products by name Z-A', async () => {
    await inventoryPage.sortProducts('za');
    const names = await inventoryPage.getProductNames();

    expect(names).toEqual(
      [...names].sort((first, second) => second.localeCompare(first)),
    );
  });

  test('sorts products by price low-to-high', async () => {
    await inventoryPage.sortProducts('lohi');
    const prices = await inventoryPage.getProductPrices();

    expect(prices).toEqual([...prices].sort((first, second) => first - second));
  });

  test('sorts products by price high-to-low', async () => {
    await inventoryPage.sortProducts('hilo');
    const prices = await inventoryPage.getProductPrices();

    expect(prices).toEqual([...prices].sort((first, second) => second - first));
  });

  test('shows matching details after opening a product', async ({ page }) => {
    const expectedProduct = await inventoryPage.getProductDetails(
      'Sauce Labs Backpack',
    );
    await inventoryPage.openProductDetails(expectedProduct.name);

    const productPage = new ProductPage(page);
    await expect(productPage.productName).toHaveText(expectedProduct.name);
    await expect(productPage.productDescription).toHaveText(
      expectedProduct.description,
    );
    expect(await productPage.getPrice()).toBe(expectedProduct.price);
  });
});
