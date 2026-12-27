const { test, expect } = require('../fixtures/test');
const { InventoryPage } = require('../pages/InventoryPage');
const { loginAsStandardUser } = require('../utils/testSetup');

test.describe('Application navigation', () => {
  let inventoryPage;

  test.beforeEach(async ({ page }) => {
    await loginAsStandardUser(page);
    inventoryPage = new InventoryPage(page);
  });

  test('logs out from the menu', async ({ page }) => {
    await inventoryPage.logout();

    await expect(page).toHaveURL(/\/(?:index\.html)?\/?$/);
    await expect(page.getByPlaceholder('Username')).toBeVisible();
  });

  test('opens and closes the navigation menu', async () => {
    await inventoryPage.openMenu();
    await expect(inventoryPage.inventoryMenuItem).toBeVisible();
    await expect(inventoryPage.aboutMenuItem).toBeVisible();
    await expect(inventoryPage.logoutMenuItem).toBeVisible();
    await expect(inventoryPage.resetMenuItem).toBeVisible();

    await inventoryPage.closeMenu();
    await expect(inventoryPage.logoutMenuItem).toBeHidden();
  });

  test('redirects to login when a protected page is opened after logout', async ({
    page,
  }) => {
    await inventoryPage.logout();
    await page.goto('/inventory.html');

    await expect(page).toHaveURL(/\/(?:index\.html)?\/?$/);
    await expect(page.getByPlaceholder('Username')).toBeVisible();
  });

  test('navigates to the cart from inventory', async ({ page }) => {
    await inventoryPage.openCart();

    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.locator('.title')).toHaveText('Your Cart');
  });
});
