-- ============================================
-- SIPEMA - Schema autentikasi (MySQL)
-- Database : sipema
-- Catatan  : File ini HANYA rancangan. Jangan dijalankan tanpa konfirmasi,
--            karena bisa memengaruhi database yang sudah ada.
-- ============================================

CREATE DATABASE IF NOT EXISTS `sipema`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `sipema`;

-- --------------------------------------------
-- Tabel: roles
-- Menyimpan peran pengguna (referensi statis).
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS `roles` (
  `id`          TINYINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_role`   VARCHAR(30)      NOT NULL COMMENT 'Admin | Sekretaris | Karyawan',
  `deskripsi`   VARCHAR(150)     NULL,
  `created_at`  TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_roles_nama_role` (`nama_role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `roles` (`nama_role`, `deskripsi`) VALUES
  ('Admin',      'Administrator sistem, akses penuh pengelolaan'),
  ('Sekretaris', 'Mengelola meeting dan tindak lanjut'),
  ('Karyawan',   'Melihat meeting dan mengerjakan tindak lanjut')
ON DUPLICATE KEY UPDATE `deskripsi` = VALUES(`deskripsi`);

-- --------------------------------------------
-- Tabel: users
-- Menyimpan akun pengguna untuk autentikasi.
-- Password disimpan sebagai hash (bukan plaintext).
-- --------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id`            INT UNSIGNED     NOT NULL AUTO_INCREMENT,
  `role_id`       TINYINT UNSIGNED NOT NULL,
  `nama`          VARCHAR(100)     NOT NULL COMMENT 'Nama lengkap pengguna',
  `username`      VARCHAR(50)      NOT NULL COMMENT 'Dipakai untuk login',
  `email`         VARCHAR(150)     NULL,
  `password_hash` VARCHAR(255)     NOT NULL COMMENT 'Hash password (mis. bcrypt/argon2), bukan plaintext',
  `status`        ENUM('aktif', 'nonaktif') NOT NULL DEFAULT 'aktif' COMMENT 'Status akun pengguna',
  `last_login_at` DATETIME         NULL COMMENT 'Waktu login terakhir',
  `created_at`    TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    TIMESTAMP        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_id` (`role_id`),
  KEY `idx_users_status` (`status`),
  CONSTRAINT `fk_users_role`
    FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------
-- Contoh INSERT user (TEMPLATE SAJA, jangan dijalankan apa adanya).
-- Ganti <HASH_BCRYPT_ATAU_ARGON2> dengan hash asli yang dihasilkan aplikasi.
-- Contoh pembuatan hash (Node.js, bcrypt):
--   const hash = await bcrypt.hash('password-rahasia', 10);
-- --------------------------------------------
-- INSERT INTO `users` (`role_id`, `nama`, `username`, `email`, `password_hash`, `status`)
-- SELECT r.id, 'Rina Admin', 'rina', 'rina@example.com', '<HASH_BCRYPT_ATAU_ARGON2>', 'aktif'
-- FROM `roles` r WHERE r.nama_role = 'Admin';
