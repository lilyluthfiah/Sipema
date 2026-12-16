-- Apply after the existing users and meetings tables have been created.

CREATE TABLE IF NOT EXISTS `follow_ups` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` INT UNSIGNED NULL,
  `title` VARCHAR(500) NOT NULL,
  `assignee_id` INT UNSIGNED NULL,
  `due_date` DATE NOT NULL,
  `status` ENUM('belum_dimulai', 'proses', 'selesai')
    NOT NULL DEFAULT 'belum_dimulai',
  `decisions` JSON NULL,
  `created_by` INT UNSIGNED NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_follow_ups_status` (`status`),
  KEY `idx_follow_ups_assignee_status` (`assignee_id`, `status`),
  KEY `idx_follow_ups_meeting` (`meeting_id`),
  CONSTRAINT `fk_follow_ups_meeting`
    FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT `fk_follow_ups_assignee`
    FOREIGN KEY (`assignee_id`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL,
  CONSTRAINT `fk_follow_ups_created_by`
    FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
