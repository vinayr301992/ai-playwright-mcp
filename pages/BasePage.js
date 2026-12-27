const { ElementFactory } = require('../utils/ElementFactory');

class BasePage {
  constructor(page) {
    this.page = page;
    this.elements = new ElementFactory(page);
  }

  element(strategy, selector, options) {
    return this.elements.create(strategy, selector, options);
  }

  async navigate(url) {
    await this.page.goto(url);
  }

  async click(locator, options = {}) {
    const attempts = [
      {
        method: options.force ? 'forced Playwright click' : 'Playwright click',
        run: () => locator.click(options),
      },
    ];

    if (!options.force) {
      attempts.push({
        method: 'forced Playwright click',
        run: () => locator.click({ ...options, force: true }),
      });
    }

    attempts.push({
      method: 'JavaScript click',
      run: () => this.jsClick(locator),
    });

    const failures = [];
    for (const attempt of attempts) {
      try {
        await attempt.run();
        if (failures.length > 0) {
          console.warn(
            `${attempt.method} succeeded after earlier click attempt(s) failed: ${failures
              .map((failure) => failure.message)
              .join(' | ')}`,
          );
        }
        return;
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        failures.push(
          new Error(`${attempt.method} failed: ${detail}`, { cause: error }),
        );
      }
    }

    throw new AggregateError(failures, 'All click strategies failed.');
  }

  async jsClick(locator) {
    await locator.evaluate((element) => element.click());
  }

  async doubleClick(locator, options) {
    await locator.dblclick(options);
  }

  async fill(locator, value, options) {
    await locator.fill(value, options);
  }

  async type(locator, value, options) {
    await locator.pressSequentially(value, options);
  }

  async clear(locator, options) {
    await locator.clear(options);
  }

  async press(locator, key, options) {
    await locator.press(key, options);
  }

  async selectOption(locator, values, options) {
    await locator.selectOption(values, options);
  }

  async check(locator, options) {
    await locator.check(options);
  }

  async uncheck(locator, options) {
    await locator.uncheck(options);
  }

  async hover(locator, options) {
    await locator.hover(options);
  }

  async waitFor(locator, options = {}) {
    await locator.waitFor({ state: 'visible', ...options });
  }

  async waitForURL(url, options) {
    await this.page.waitForURL(url, options);
  }

  async waitForLoadState(state, options) {
    await this.page.waitForLoadState(state, options);
  }

  async getText(locator, options) {
    return locator.innerText(options);
  }

  async isVisible(locator) {
    return locator.isVisible();
  }
}

module.exports = { BasePage };
