-- AlterTable
ALTER TABLE `session_feedback` ADD COLUMN `result` VARCHAR(500) NULL;

-- CreateTable
CREATE TABLE `training_work` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `authorId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `kind` ENUM('PLAN', 'HOMEWORK', 'NOTICE') NOT NULL,
    `title` VARCHAR(120) NOT NULL,
    `instructions` TEXT NOT NULL,
    `dueAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `training_work_authorId_classId_idx`(`authorId`, `classId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `training_recipients` (
    `workId` INTEGER NOT NULL,
    `memberId` INTEGER NOT NULL,
    `completedAt` DATETIME(3) NULL,

    INDEX `training_recipients_memberId_idx`(`memberId`),
    PRIMARY KEY (`workId`, `memberId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `support_requests` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `memberId` INTEGER NOT NULL,
    `category` VARCHAR(60) NOT NULL,
    `subject` VARCHAR(160) NOT NULL,
    `status` ENUM('NEW', 'PROCESSING', 'ESCALATED', 'RESOLVED') NOT NULL DEFAULT 'NEW',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `support_requests_status_updatedAt_idx`(`status`, `updatedAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `support_updates` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `requestId` INTEGER NOT NULL,
    `actorId` INTEGER NOT NULL,
    `status` ENUM('NEW', 'PROCESSING', 'ESCALATED', 'RESOLVED') NOT NULL,
    `note` TEXT NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `training_work` ADD CONSTRAINT `training_work_authorId_fkey` FOREIGN KEY (`authorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `training_work` ADD CONSTRAINT `training_work_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `gym_classes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `training_recipients` ADD CONSTRAINT `training_recipients_workId_fkey` FOREIGN KEY (`workId`) REFERENCES `training_work`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `training_recipients` ADD CONSTRAINT `training_recipients_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_requests` ADD CONSTRAINT `support_requests_memberId_fkey` FOREIGN KEY (`memberId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_updates` ADD CONSTRAINT `support_updates_requestId_fkey` FOREIGN KEY (`requestId`) REFERENCES `support_requests`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `support_updates` ADD CONSTRAINT `support_updates_actorId_fkey` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

INSERT INTO permissions (code,module,module_label,action,label) VALUES
('training.manage_assigned','training','Huấn luyện','manage_assigned','Giao bài và nhận xét lớp phụ trách'),
('training.read_own','training','Huấn luyện','read_own','Xem tiến độ và hoàn thành bài tập cá nhân'),
('support.record','support','Hỗ trợ hội viên','record','Tiếp nhận và xử lý yêu cầu'),
('support.resolve','support','Hỗ trợ hội viên','resolve','Xử lý yêu cầu chuyển quản lý');

INSERT INTO role_permissions (role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE ((r.code='CENTER_MANAGER' AND p.module IN ('training','support'))
 OR (r.code='COACH' AND p.code='training.manage_assigned')
 OR (r.code='MEMBER' AND p.code IN ('training.read_own','membership.purchase'))
 OR (r.code='RECEPTIONIST' AND p.code='support.record'))
AND NOT EXISTS (SELECT 1 FROM role_permissions rp WHERE rp.role_id=r.id AND rp.permission_id=p.id);
