CREATE DATABASE IF NOT EXISTS whatsapp_dms
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS customers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_code VARCHAR(50) NOT NULL UNIQUE COMMENT 'Business Customer ID e.g. CUST-1001',
  name VARCHAR(150) NOT NULL,
  mobile_number VARCHAR(20) NOT NULL UNIQUE COMMENT 'Primary WhatsApp-registered mobile number',
  email VARCHAR(150) NULL,
  gst_number VARCHAR(20) NULL,
  pan_number VARCHAR(20) NULL,
  company_name VARCHAR(200) NULL,
  address TEXT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  last_chat_at DATETIME NULL,
  last_document_download_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_customers_mobile (mobile_number),
  INDEX idx_customers_status (status)
) ENGINE=InnoDB;
