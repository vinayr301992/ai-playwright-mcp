class TestListener {
  async onTestEnd(page, testInfo) {
    if (!['passed', 'failed', 'timedOut'].includes(testInfo.status)) {
      return;
    }

    const outcome =
      testInfo.status === testInfo.expectedStatus ? 'passed' : 'failed';
    const screenshotPath = testInfo.outputPath(`screenshot-${outcome}.png`);

    await page.screenshot({ path: screenshotPath, fullPage: true });
    await testInfo.attach(`${outcome}-screenshot`, {
      path: screenshotPath,
      contentType: 'image/png',
    });
  }
}

module.exports = { TestListener };
