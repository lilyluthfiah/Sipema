-- SIPEMA meeting management schema.
-- Apply after the existing roles and users tables have been created.

CREATE TABLE IF NOT EXISTS `meetings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(200) NOT NULL,
  `meeting_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `meeting_type` ENUM('offline', 'online') NOT NULL,
  `location` VARCHAR(255) NULL,
  `meeting_link` VARCHAR(2048) NULL,
  `agenda` TEXT NULL,
  `created_by` INT UNSIGNED NOT NULL,
  `status` ENUM('terjadwal', 'berlangsung', 'selesai', 'dibatalkan')
    NOT NULL DEFAULT 'terjadwal',
  `notes` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_meetings_date` (`meeting_date`),
  KEY `idx_meetings_status_date` (`status`, `meeting_date`),
  KEY `idx_meetings_type_date` (`meeting_type`, `meeting_date`),
  KEY `idx_meetings_created_by` (`created_by`),
  CONSTRAINT `fk_meetings_created_by`
    FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `meeting_participants` (
  `meeting_id` INT UNSIGNED NOT NULL,
  `user_id` INT UNSIGNED NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`meeting_id`, `user_id`),
  KEY `idx_meeting_participants_user` (`user_id`, `meeting_id`),
  CONSTRAINT `fk_meeting_participants_meeting`
    FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT `fk_meeting_participants_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
