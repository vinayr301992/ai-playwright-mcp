class ElementFactory {
  constructor(page) {
    this.page = page;
  }

  create(strategy, selector, options = {}) {
    if (typeof strategy === 'object' && strategy !== null) {
      const definition = strategy;
      if (selector !== undefined) {
        throw new TypeError('Pass either a locator definition or separate locator arguments.');
      }
      return this.create(
        definition.strategy,
        definition.selector,
        definition.options,
      );
    }

    if (typeof selector !== 'string' || selector.length === 0) {
      throw new TypeError('A non-empty selector is required.');
    }

    switch (strategy) {
      case 'css':
        return this.page.locator(selector, options);
      case 'xpath':
        return this.page.locator(
          selector.startsWith('xpath=') ? selector : `xpath=${selector}`,
          options,
        );
      case 'role':
        return this.page.getByRole(selector, options);
      case 'text':
        return this.page.getByText(selector, options);
      case 'label':
        return this.page.getByLabel(selector, options);
      case 'placeholder':
        return this.page.getByPlaceholder(selector, options);
      case 'testId':
        return this.page.getByTestId(selector);
      default:
        throw new TypeError(
          `Unsupported locator strategy "${strategy}". Use css, xpath, role, text, label, placeholder, or testId.`,
        );
    }
  }
}

module.exports = { ElementFactory };
