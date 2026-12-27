const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const initializeSqlite = require('sql.js');

const sqlitePath = path.join(
  __dirname,
  '..',
  'test-data',
  'login-credentials.sqlite',
);
const mysqlConnectionErrorCodes = new Set([
  'EAI_AGAIN',
  'ECONNREFUSED',
  'ECONNRESET',
  'EHOSTDOWN',
  'EHOSTUNREACH',
  'ENETDOWN',
  'ENETUNREACH',
  'ENOTFOUND',
  'ETIMEDOUT',
  'PROTOCOL_CONNECTION_LOST',
  'PROTOCOL_ENQUEUE_AFTER_FATAL_ERROR',
  'PROTOCOL_SEQUENCE_TIMEOUT',
]);

let loginCasesPromise;

function getMysqlConfig() {
  const requiredVariables = ['MYSQL_HOST', 'MYSQL_USER', 'MYSQL_DATABASE'];
  const isConfigured =
    requiredVariables.some((name) => Boolean(process.env[name])) ||
    Boolean(process.env.MYSQL_PASSWORD);
  if (!isConfigured) {
    return null;
  }

  const missingVariables = requiredVariables.filter(
    (name) => !process.env[name],
  );
  if (missingVariables.length > 0) {
    throw new Error(
      `Incomplete MySQL configuration. Set ${missingVariables.join(', ')} or clear all MYSQL_* variables to use SQLite.`,
    );
  }

  const port = Number(process.env.MYSQL_PORT || '3306');
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('MYSQL_PORT must be an integer between 1 and 65535.');
  }

  const connectTimeout = Number(process.env.MYSQL_CONNECT_TIMEOUT || '10000');
  if (!Number.isInteger(connectTimeout) || connectTimeout < 1) {
    throw new Error('MYSQL_CONNECT_TIMEOUT must be a positive integer.');
  }

  const config = {
    host: process.env.MYSQL_HOST,
    port,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE,
    connectTimeout,
  };
  if (process.env.MYSQL_SSL === 'true') {
    config.ssl = {};
  }
  return config;
}

function normalizeRows(rows, source) {
  const cases = new Map();
  for (const row of rows) {
    const scenario = String(row.scenario ?? '').trim();
    const username = String(row.username ?? '');
    const password = String(row.password ?? '');
    const expectedError = String(
      row.expectedError ?? row.expected_error ?? '',
    );
    const expectedUrl = String(row.expectedUrl ?? row.expected_url ?? '');

    if (!scenario) {
      throw new Error(`${source} credential data contains a row without a scenario.`);
    }
    if (cases.has(scenario)) {
      throw new Error(`${source} credential data has duplicate scenario "${scenario}".`);
    }
    if (Boolean(expectedError) === Boolean(expectedUrl)) {
      throw new Error(
        `${source} scenario "${scenario}" must have exactly one of expectedError or expectedUrl.`,
      );
    }

    cases.set(scenario, { username, password, expectedError, expectedUrl });
  }

  if (cases.size === 0) {
    throw new Error(`${source} credential data contains no scenarios.`);
  }
  return cases;
}

async function loadFromMysql(config) {
  const connection = await mysql.createConnection(config);
  try {
    const [rows] = await connection.execute(
      'SELECT scenario, username, `password`, expected_error AS expectedError, expected_url AS expectedUrl FROM login_credentials ORDER BY scenario',
    );
    return normalizeRows(rows, 'MySQL');
  } finally {
    await connection.end();
  }
}

async function loadFromSqlite() {
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(
      `Local SQLite credentials were not found at "${sqlitePath}". Run "npm run db:seed:sqlite" to create the offline fallback.`,
    );
  }

  const sqlJsDirectory = path.dirname(require.resolve('sql.js'));
  const SQL = await initializeSqlite({
    locateFile: (fileName) => path.join(sqlJsDirectory, fileName),
  });
  const database = new SQL.Database(new Uint8Array(fs.readFileSync(sqlitePath)));

  try {
    const result = database.exec(
      'SELECT scenario, username, password, expected_error AS expectedError, expected_url AS expectedUrl FROM login_credentials ORDER BY scenario',
    )[0];
    if (!result) {
      return normalizeRows([], 'SQLite');
    }

    const rows = result.values.map((values) =>
      Object.fromEntries(
        result.columns.map((column, index) => [column, values[index]]),
      ),
    );
    return normalizeRows(rows, 'SQLite');
  } finally {
    database.close();
  }
}

function isMysqlConnectionError(error) {
  return error && mysqlConnectionErrorCodes.has(error.code);
}

async function loadLoginCases() {
  const config = getMysqlConfig();
  if (!config) {
    console.info('MySQL is not configured; loading credentials from local SQLite.');
    return loadFromSqlite();
  }

  try {
    return await loadFromMysql(config);
  } catch (error) {
    if (!isMysqlConnectionError(error)) {
      throw new Error('Could not load login credentials from MySQL.', {
        cause: error,
      });
    }

    console.warn(
      `MySQL is unreachable (${error.code}); falling back to local SQLite credentials.`,
    );
    return loadFromSqlite();
  }
}

function getLoginCases() {
  if (!loginCasesPromise) {
    loginCasesPromise = loadLoginCases().catch((error) => {
      loginCasesPromise = undefined;
      throw error;
    });
  }
  return loginCasesPromise;
}

async function getLoginCase(scenario) {
  const cases = await getLoginCases();
  const loginCase = cases.get(scenario);
  if (!loginCase) {
    throw new Error(`Credential scenario "${scenario}" was not found.`);
  }
  return loginCase;
}

module.exports = { getLoginCase, getLoginCases };
