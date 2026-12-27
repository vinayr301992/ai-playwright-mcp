const { defineConfig } = require('@playwright/test');
const os = require('node:os');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: 2,
  reporter: [
    ['list'],
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        suiteTitle: true,
        environmentInfo: {
          project: 'SauceDemo E-commerce Automation Framework',
          baseUrl: 'https://www.saucedemo.com',
          osPlatform: os.platform(),
          osRelease: os.release(),
          nodeVersion: process.version,
          release: process.env.ALLURE_RELEASE || 'local',
        },
        globalLabels: {
          feature: process.env.ALLURE_FEATURE || 'SauceDemo E-commerce',
          release: process.env.ALLURE_RELEASE || 'local',
        },
      },
    ],
  ],
  use: {
    baseURL: 'https://www.saucedemo.com',
    headless: true,
    screenshot: 'off',
    trace: 'retain-on-failure',
  },
});
