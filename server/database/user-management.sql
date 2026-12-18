-- Add division metadata to the existing users table.
-- Existing accounts remain without a division until an Admin sets one.

ALTER TABLE `users`
  ADD COLUMN IF NOT EXISTS `divisi` VARCHAR(100) NULL AFTER `nama`;
