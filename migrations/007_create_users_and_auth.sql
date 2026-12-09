USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  firm_name VARCHAR(200) NOT NULL DEFAULT 'ABC Consultants',
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('Admin', 'Executive') NOT NULL DEFAULT 'Admin',
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  last_login_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- Default Admin Account (Email: ananya@abcconsultants.in | Password: Admin@123)
INSERT INTO users (full_name, firm_name, email, password_hash, role, status)
VALUES (
  'CA Ananya Verma',
  'ABC Consultants',
  'ananya@abcconsultants.in',
  'abc_consultants_salt_2026:71837e30090cd0e4f8debf70e469572c50fa06601d13567900367d655e4a3f52ebc2929f86f8624e99601b49641280a6ed28a4adc47c9e770a73d4867e515aba',
  'Admin',
  'Active'
)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
