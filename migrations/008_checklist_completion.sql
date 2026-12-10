USE whatsapp_dms;

CREATE TABLE IF NOT EXISTS password_resets (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  email VARCHAR(150) NOT NULL,
  reset_token VARCHAR(20) NOT NULL,
  expires_at DATETIME NOT NULL,
  is_used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_password_resets_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_password_resets_email (email, is_used)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS auth_logs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  actor_type ENUM('admin', 'customer') NOT NULL,
  actor_identifier VARCHAR(150) NOT NULL,
  user_id INT UNSIGNED NULL,
  customer_id INT UNSIGNED NULL,
  action VARCHAR(100) NOT NULL,
  status ENUM('success', 'failed', 'blocked') NOT NULL DEFAULT 'success',
  ip_address VARCHAR(64) NULL,
  details VARCHAR(500) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_auth_logs_created (created_at),
  INDEX idx_auth_logs_actor (actor_type, status)
) ENGINE=InnoDB;

DROP PROCEDURE IF EXISTS sp_add_column_if_missing;

CREATE PROCEDURE sp_add_column_if_missing(
  IN tbl VARCHAR(64),
  IN col VARCHAR(64),
  IN col_def TEXT
)
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = tbl
      AND COLUMN_NAME = col
  ) THEN
    SET @ddl = CONCAT('ALTER TABLE `', tbl, '` ADD COLUMN `', col, '` ', col_def);
    PREPARE stmt FROM @ddl;
    EXECUTE stmt;
    DEALLOCATE PREPARE stmt;
  END IF;
END;

CALL sp_add_column_if_missing('documents', 'extracted_text', 'LONGTEXT NULL AFTER remarks');
CALL sp_add_column_if_missing('documents', 'indexed_at', 'DATETIME NULL AFTER ai_index_status');
CALL sp_add_column_if_missing('messages', 'whatsapp_message_id', 'VARCHAR(120) NULL AFTER is_failed_request');
CALL sp_add_column_if_missing('messages', 'delivery_status', "ENUM('queued', 'sent', 'delivered', 'read', 'failed') NOT NULL DEFAULT 'sent' AFTER whatsapp_message_id");
CALL sp_add_column_if_missing('notifications', 'delivery_status', "ENUM('pending', 'sent', 'delivered', 'failed') NOT NULL DEFAULT 'sent' AFTER is_read");

DROP PROCEDURE IF EXISTS sp_add_column_if_missing;
