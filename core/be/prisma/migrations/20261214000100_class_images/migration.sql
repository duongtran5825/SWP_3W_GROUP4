CREATE TABLE `class_images` (
  `class_id` INTEGER NOT NULL,
  `path` VARCHAR(100) NOT NULL,
  `bytes` MEDIUMBLOB NOT NULL,
  PRIMARY KEY (`class_id`),
  UNIQUE INDEX `class_images_path_key` (`path`),
  CONSTRAINT `class_images_class_id_fkey` FOREIGN KEY (`class_id`)
    REFERENCES `gym_classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
