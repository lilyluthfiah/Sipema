-- Apply once after meetings.sql using a MySQL 8 account with EVENT and
-- SYSTEM_VARIABLES_ADMIN privileges.

ALTER TABLE `meetings`
  ADD COLUMN `cancellation_reason` TEXT NULL,
  ADD COLUMN `cancelled_at` DATETIME NULL COMMENT 'UTC',
  ADD COLUMN `cancelled_by` INT UNSIGNED NULL,
  ADD KEY `idx_meetings_cancelled_by` (`cancelled_by`),
  ADD CONSTRAINT `fk_meetings_cancelled_by`
    FOREIGN KEY (`cancelled_by`) REFERENCES `users` (`id`)
    ON UPDATE CASCADE
    ON DELETE SET NULL;

SET PERSIST event_scheduler = ON;

CREATE EVENT IF NOT EXISTS `update_meeting_statuses`
  ON SCHEDULE EVERY 1 MINUTE
  STARTS CURRENT_TIMESTAMP + INTERVAL 1 MINUTE
  ON COMPLETION PRESERVE
  ENABLE
  DO
    UPDATE `meetings`
    SET `status` = CASE
      WHEN TIMESTAMP(`meeting_date`, `end_time`) <=
           DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)
        THEN 'selesai'
      WHEN TIMESTAMP(`meeting_date`, `start_time`) <=
           DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)
        THEN 'berlangsung'
      ELSE 'terjadwal'
    END
    WHERE `status` <> 'dibatalkan'
      AND `status` <> CASE
        WHEN TIMESTAMP(`meeting_date`, `end_time`) <=
             DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)
          THEN 'selesai'
        WHEN TIMESTAMP(`meeting_date`, `start_time`) <=
             DATE_ADD(UTC_TIMESTAMP(), INTERVAL 7 HOUR)
          THEN 'berlangsung'
        ELSE 'terjadwal'
      END;
