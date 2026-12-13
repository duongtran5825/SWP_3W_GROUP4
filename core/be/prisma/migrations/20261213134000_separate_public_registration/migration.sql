ALTER TABLE `roles` ADD COLUMN `registration_enabled` BOOLEAN NOT NULL DEFAULT false;

-- Preserve self-registration only when the existing default was the system Member role.
UPDATE `roles`
SET `registration_enabled` = true
WHERE `code` = 'MEMBER' AND `is_system` = true AND `is_default` = true;

-- Other booking and reporting flows use this flag to classify existing members.
UPDATE `roles` SET `is_default` = (`code` = 'MEMBER' AND `is_system` = true);
