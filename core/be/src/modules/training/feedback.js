import { sendSuccess } from '../../common/utils/api-response.js';
import { ApiError } from '../../common/errors/api-error.js';
import { Enums } from '../../config/db.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { AUDIT_ACTIONS } from '../../constants/index.js';
import { loadStaffSession } from '../../common/utils/session-access.js';
import { createForUsers } from '../notification/notification.service.js';
/** Ghi nhận xét cho học viên đã có mặt sau giờ kết thúc. */
export const saveFeedback = async (req, res) => {
  const sessionId = req.validated.params.id;
  const { memberId, version, ...fields } = req.validated.body;
  const data = await withScheduleTransaction(async (db) => {
    const session = await loadStaffSession(db, sessionId, req);
    if (
      session.endAt > new Date() ||
      session.status === Enums.SessionStatus.CANCELLED ||
      session.gymClass.status === Enums.ClassStatus.CANCELLED
    )
      throw ApiError.businessRule('Chỉ nhận xét buổi đã kết thúc và không bị hủy');
    const key = { sessionId_memberId: { sessionId, memberId } };
    const attendance = await db.attendance.findUnique({ where: key });
    if (attendance?.status !== Enums.AttendanceStatus.PRESENT)
      throw ApiError.businessRule('Hãy lưu điểm danh có mặt trước');
    const old = await db.sessionFeedback.findUnique({ where: key });
    if ((old?.version ?? 0) !== version)
      throw ApiError.conflict('Đánh giá đã thay đổi. Hãy tải lại.');
    const values = { ...fields, authorId: req.user.id };
    const saved = await db.sessionFeedback.upsert({
      where: key,
      create: { ...values, sessionId, memberId },
      update: { ...values, version: { increment: 1 } },
    });
    await createForUsers({
      db,
      userIds: [memberId],
      kind: Enums.NotificationKind.TRAINING_RESULT_CREATED,
      title: session.gymClass.name,
      message: 'HLV đã cập nhật kết quả buổi học. Xem trong Điểm danh & nhận xét.',
      eventKey: 'feedback:' + saved.id + ':' + saved.version,
    });
    await writeScheduleAudit(db, req.user, {
      action: old ? AUDIT_ACTIONS.UPDATE : AUDIT_ACTIONS.CREATE,
      entity: 'SessionFeedback',
      entityId: saved.id,
    });
    return saved;
  });
  sendSuccess(res, { data });
};
