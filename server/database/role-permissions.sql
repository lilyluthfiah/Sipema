-- Store the configurable Sekretaris and Karyawan feature settings.
-- Reapplying this migration keeps already-saved values unchanged.

CREATE TABLE IF NOT EXISTS `role_feature_permissions` (
  `role_id` TINYINT UNSIGNED NOT NULL,
  `feature_key` VARCHAR(60) NOT NULL,
  `enabled` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`role_id`, `feature_key`),
  CONSTRAINT `fk_role_feature_permissions_role`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `role_feature_permissions` (`role_id`, `feature_key`, `enabled`)
SELECT r.`id`, catalog.`feature_key`, catalog.`enabled`
FROM `roles` r
JOIN (
  SELECT 'meeting_schedule_manage' AS `feature_key`, 1 AS `enabled`
  UNION ALL SELECT 'meeting_participants_manage', 1
  UNION ALL SELECT 'meeting_view', 1
  UNION ALL SELECT 'meeting_notes_manage', 1
  UNION ALL SELECT 'meeting_documentation_manage', 1
  UNION ALL SELECT 'meeting_results_view', 1
  UNION ALL SELECT 'followup_create_assign', 1
  UNION ALL SELECT 'followup_manage_as_pic', 0
) AS catalog
WHERE r.`nama_role` = 'Sekretaris'
ON DUPLICATE KEY UPDATE `enabled` = `role_feature_permissions`.`enabled`;

INSERT INTO `role_feature_permissions` (`role_id`, `feature_key`, `enabled`)
SELECT r.`id`, catalog.`feature_key`, catalog.`enabled`
FROM `roles` r
JOIN (
  SELECT 'meeting_schedule_manage' AS `feature_key`, 0 AS `enabled`
  UNION ALL SELECT 'meeting_participants_manage', 0
  UNION ALL SELECT 'meeting_view', 1
  UNION ALL SELECT 'meeting_notes_manage', 0
  UNION ALL SELECT 'meeting_documentation_manage', 0
  UNION ALL SELECT 'meeting_results_view', 1
  UNION ALL SELECT 'followup_create_assign', 0
  UNION ALL SELECT 'followup_manage_as_pic', 1
) AS catalog
WHERE r.`nama_role` = 'Karyawan'
ON DUPLICATE KEY UPDATE `enabled` = `role_feature_permissions`.`enabled`;
