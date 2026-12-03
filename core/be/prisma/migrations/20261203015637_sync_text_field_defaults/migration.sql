-- AlterTable
ALTER TABLE `coach_profiles` MODIFY `bio` TEXT NOT NULL DEFAULT ('');

-- AlterTable
ALTER TABLE `course_ratings` MODIFY `comment` TEXT NOT NULL DEFAULT ('');

-- AlterTable
ALTER TABLE `course_summary_items` MODIFY `comment` TEXT NOT NULL DEFAULT (''),
    MODIFY `next_course` TEXT NOT NULL DEFAULT ('');

-- AlterTable
ALTER TABLE `member_profiles` MODIFY `goals` TEXT NOT NULL DEFAULT (''),
    MODIFY `health_notes` TEXT NOT NULL DEFAULT ('');

