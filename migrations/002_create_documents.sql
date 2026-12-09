USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS documents (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NOT NULL,
  document_name VARCHAR(200) NOT NULL,
  category ENUM('Tax Documents', 'Audit Documents', 'Compliance', 'Financial', 'Others') NOT NULL DEFAULT 'Others',
  sub_type VARCHAR(100) NULL COMMENT 'e.g. GST Certificate, GSTR-1, Balance Sheet, ITR, PAN',
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_size INT UNSIGNED NOT NULL DEFAULT 0,
  upload_date DATE NOT NULL,
  expiry_date DATE NULL,
  version VARCHAR(30) NOT NULL DEFAULT '1.0',
  remarks TEXT NULL,
  uploaded_by VARCHAR(100) NOT NULL DEFAULT 'Admin',
  ai_index_status ENUM('Pending', 'Indexed', 'Failed') NOT NULL DEFAULT 'Indexed',
  status ENUM('Available', 'Pending', 'Expired') NOT NULL DEFAULT 'Available',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_documents_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON DELETE CASCADE,
  INDEX idx_documents_customer_cat (customer_id, category),
  INDEX idx_documents_expiry (expiry_date),
  INDEX idx_documents_subtype (sub_type)
) ENGINE=InnoDB;
