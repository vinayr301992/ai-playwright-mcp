const fs = require('node:fs/promises');
const path = require('node:path');
const ExcelJS = require('exceljs');
const initializeSqlite = require('sql.js');

const projectRoot = path.join(__dirname, '..');
const workbookPath = path.join(
  projectRoot,
  'test-data',
  'login-credentials.xlsx',
);
const sqlitePath = path.join(
  projectRoot,
  'test-data',
  'login-credentials.sqlite',
);
const requiredHeaders = [
  'scenario',
  'username',
  'password',
  'expectedError',
  'expectedUrl',
];

async function readWorkbookRows() {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.readFile(workbookPath);
  const worksheet = workbook.getWorksheet('LoginData');
  if (!worksheet) {
    throw new Error('The Excel workbook must contain a "LoginData" worksheet.');
  }

  const headers = worksheet
    .getRow(1)
    .values.slice(1)
    .map((value) => String(value ?? '').trim());
  if (
    headers.length !== requiredHeaders.length ||
    requiredHeaders.some((header, index) => headers[index] !== header)
  ) {
    throw new Error(
      `The "LoginData" worksheet must have these columns in order: ${requiredHeaders.join(', ')}.`,
    );
  }

  const rows = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) {
      return;
    }
    const values = requiredHeaders.map((_, index) => row.getCell(index + 1).text);
    if (values.every((value) => value === '')) {
      return;
    }
    const [scenario, username, password, expectedError, expectedUrl] = values;
    if (!scenario || Boolean(expectedError) === Boolean(expectedUrl)) {
      throw new Error(`Excel row ${rowNumber} has invalid scenario data.`);
    }
    rows.push({ scenario, username, password, expectedError, expectedUrl });
  });

  if (rows.length === 0) {
    throw new Error('The "LoginData" worksheet contains no scenarios to seed.');
  }
  return rows;
}

async function seedSqlite(rows) {
  const sqlJsDirectory = path.dirname(require.resolve('sql.js'));
  const SQL = await initializeSqlite({
    locateFile: (fileName) => path.join(sqlJsDirectory, fileName),
  });
  const database = new SQL.Database();

  try {
    database.run(
      'CREATE TABLE login_credentials (scenario TEXT PRIMARY KEY, username TEXT NOT NULL, password TEXT NOT NULL, expected_error TEXT, expected_url TEXT)',
    );
    const insert = database.prepare(
      'INSERT INTO login_credentials (scenario, username, password, expected_error, expected_url) VALUES (?, ?, ?, ?, ?)',
    );
    try {
      for (const row of rows) {
        insert.run([
          row.scenario,
          row.username,
          row.password,
          row.expectedError || null,
          row.expectedUrl || null,
        ]);
      }
    } finally {
      insert.free();
    }

    await fs.writeFile(sqlitePath, Buffer.from(database.export()));
  } finally {
    database.close();
  }
}

async function main() {
  const rows = await readWorkbookRows();
  await seedSqlite(rows);
  console.log(`Seeded ${rows.length} credential scenarios into ${sqlitePath}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
