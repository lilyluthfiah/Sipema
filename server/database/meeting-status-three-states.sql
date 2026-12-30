-- Run once on existing databases before deploying the three-status API.
-- Legacy cancelled meetings are retained as scheduled so records and links remain intact.

UPDATE `meetings`
SET `status` = 'terjadwal'
WHERE `status` = 'dibatalkan';

ALTER TABLE `meetings`
  MODIFY COLUMN `status`
    ENUM('terjadwal', 'berlangsung', 'selesai')
    NOT NULL DEFAULT 'terjadwal';
