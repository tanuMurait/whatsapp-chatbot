USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS conversations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id INT UNSIGNED NULL,
  whatsapp_number VARCHAR(20) NOT NULL,
  current_menu_state VARCHAR(50) NOT NULL DEFAULT 'MAIN_MENU',
  is_authenticated BOOLEAN NOT NULL DEFAULT FALSE,
  escalated_to_human BOOLEAN NOT NULL DEFAULT FALSE,
  satisfaction_rating TINYINT UNSIGNED NULL COMMENT '1 to 5 rating',
  last_message_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_conversations_customer
    FOREIGN KEY (customer_id) REFERENCES customers(id)
    ON DELETE SET NULL,
  INDEX idx_conversations_number (whatsapp_number),
  INDEX idx_conversations_customer (customer_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  conversation_id INT UNSIGNED NOT NULL,
  sender ENUM('customer', 'bot', 'admin') NOT NULL,
  message_text TEXT NOT NULL,
  intent VARCHAR(100) NULL,
  document_id INT UNSIGNED NULL,
  ai_confidence DECIMAL(4, 2) NULL COMMENT '0.00 to 1.00',
  response_time_ms INT UNSIGNED NULL,
  is_failed_request BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_messages_conversation
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_messages_document
    FOREIGN KEY (document_id) REFERENCES documents(id)
    ON DELETE SET NULL,
  INDEX idx_messages_conversation (conversation_id)
) ENGINE=InnoDB;
