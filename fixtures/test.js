const { test: baseTest, expect } = require('@playwright/test');
const { TestListener } = require('../utils/TestListener');

const test = baseTest.extend({
  captureTestScreenshot: [
    async ({ page }, use, testInfo) => {
      await use();
      await new TestListener().onTestEnd(page, testInfo);
    },
    { auto: true },
  ],
});

module.exports = { test, expect };
