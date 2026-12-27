function parseCurrency(value) {
  const normalized = String(value).replace(/,/g, '');
  const match = normalized.match(/-?\d+(?:\.\d{1,2})?/);
  if (!match) {
    throw new Error(`Could not parse a currency amount from "${value}".`);
  }
  return Number(match[0]);
}

module.exports = { parseCurrency };
