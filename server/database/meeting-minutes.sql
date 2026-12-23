-- Apply once to the existing MySQL 8 database after follow-ups.sql.
-- This migration is additive: legacy follow_ups.decisions values are retained.

CREATE TABLE IF NOT EXISTS `meeting_minutes` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `meeting_id` INT UNSIGNED NOT NULL,
  `discussion` LONGTEXT NOT NULL,
  `status` ENUM('draft', 'finalized') NOT NULL DEFAULT 'draft',
  `created_by` INT UNSIGNED NOT NULL,
  `finalized_by` INT UNSIGNED NULL,
  `finalized_at` DATETIME NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_meeting_minutes_meeting` (`meeting_id`),
  KEY `idx_meeting_minutes_status` (`status`),
  CONSTRAINT `fk_meeting_minutes_meeting`
    FOREIGN KEY (`meeting_id`) REFERENCES `meetings` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT `fk_meeting_minutes_created_by`
    FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT `fk_meeting_minutes_finalized_by`
    FOREIGN KEY (`finalized_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `meeting_minute_decisions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `minute_id` INT UNSIGNED NOT NULL,
  `position` SMALLINT UNSIGNED NOT NULL,
  `decision` TEXT NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_minute_decisions_position` (`minute_id`, `position`),
  CONSTRAINT `fk_minute_decisions_minute`
    FOREIGN KEY (`minute_id`) REFERENCES `meeting_minutes` (`id`)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `follow_ups`
  ADD COLUMN `minute_decision_id` INT UNSIGNED NULL,
  ADD UNIQUE KEY `uq_follow_ups_minute_decision` (`minute_decision_id`),
  ADD CONSTRAINT `fk_follow_ups_minute_decision`
    FOREIGN KEY (`minute_decision_id`)
    REFERENCES `meeting_minute_decisions` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT;

CREATE TABLE IF NOT EXISTS `follow_up_evidence` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `follow_up_id` INT UNSIGNED NOT NULL,
  `uploaded_by` INT UNSIGNED NULL,
  `file_name` VARCHAR(255) NOT NULL,
  `mime_type` VARCHAR(64) NOT NULL,
  `file_size` INT UNSIGNED NOT NULL,
  `content` LONGBLOB NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_follow_up_evidence_follow_up` (`follow_up_id`, `id`),
  CONSTRAINT `fk_follow_up_evidence_follow_up`
    FOREIGN KEY (`follow_up_id`) REFERENCES `follow_ups` (`id`)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT `fk_follow_up_evidence_uploader`
    FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
