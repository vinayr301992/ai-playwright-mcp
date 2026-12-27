CREATE TABLE IF NOT EXISTS login_credentials (
  scenario VARCHAR(64) NOT NULL PRIMARY KEY,
  username VARCHAR(128) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  expected_error VARCHAR(255) NULL,
  expected_url VARCHAR(255) NULL
);

INSERT INTO login_credentials
  (scenario, username, `password`, expected_error, expected_url)
VALUES
  ('validLogin', 'standard_user', 'secret_sauce', NULL, '/inventory.html'),
  ('invalidCredentials', 'invalid_user', 'invalid_password',
    'Epic sadface: Username and password do not match any user in this service', NULL),
  ('lockedOutUser', 'locked_out_user', 'secret_sauce',
    'Epic sadface: Sorry, this user has been locked out.', NULL),
  ('emptyUsername', '', 'secret_sauce',
    'Epic sadface: Username is required', NULL),
  ('emptyPassword', 'standard_user', '',
    'Epic sadface: Password is required', NULL)
ON DUPLICATE KEY UPDATE
  username = VALUES(username),
  `password` = VALUES(`password`),
  expected_error = VALUES(expected_error),
  expected_url = VALUES(expected_url);
