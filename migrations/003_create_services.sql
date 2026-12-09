USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS services (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  service_name VARCHAR(150) NOT NULL UNIQUE,
  description TEXT NOT NULL,
  faqs JSON NULL COMMENT 'Array of {question, answer}',
  required_documents JSON NULL COMMENT 'Array of document names',
  processing_time VARCHAR(100) NULL,
  charges VARCHAR(100) NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_services_status (status)
) ENGINE=InnoDB;
