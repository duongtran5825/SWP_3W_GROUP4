import { Enums } from '../../config/db.js';

/** Ngừng gửi bản đã mở lại hoặc thay thế; khóa cùng hàng tổng kết mà thao tác mở lại cập nhật. */
export const skipSupersededPublication = async (db, event) => {
  const { summaryId, revision } = event.changes;
  const [summary] = Number.isInteger(summaryId)
    ? await db.$queryRaw`SELECT status, revision FROM course_summaries
        WHERE id = ${summaryId} AND class_id = ${event.classId} FOR UPDATE`
    : [];
  if (summary?.status === Enums.CourseSummaryStatus.PUBLISHED && summary.revision === revision)
    return false;

  const now = new Date();
  await db.classEvent.update({
    where: { id: event.id },
    data: {
      sentAt: now,
      lastError: null,
      changes: { ...event.changes, supersededAt: now.toISOString() },
    },
  });
  return true;
};
