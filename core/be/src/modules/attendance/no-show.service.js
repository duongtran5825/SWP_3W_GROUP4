import { SETTING_KEYS as K } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { Enums } from '../../config/db.js';
import { AUDIT_ACTIONS, TIME } from '../../constants/index.js';
import { createForUsers } from '../notification/notification.service.js';
import * as settings from '../setting/setting.service.js';
import { vietnamDateTime } from '../../common/utils/vietnam-date.js';

/** Hạn chặn tính từ buổi vắng gần nhất; chưa đủ số buổi hoặc đã qua hạn thì không chặn. */
const blockEnd = (rows, { limit, blockDays, now }) => {
  if (rows.length < limit) return null;
  const until = new Date(rows[0].session.endAt.getTime() + blockDays * TIME.MS_PER_DAY);
  return until > now ? until : null;
};

/** Đọc một bộ cấu hình dùng chung cho mỗi lượt kiểm tra. */
export const loadNoShowPolicy = async () => {
  const [limit, windowDays, blockDays] = await Promise.all(
    [K.CLASS_NO_SHOW_LIMIT, K.CLASS_NO_SHOW_WINDOW_DAYS, K.CLASS_NO_SHOW_BLOCK_DAYS].map(
      settings.getValue,
    ),
  );
  return { limit, windowDays, blockDays };
};

/** BR-27: chỉ tính ABSENT của buổi đã kết thúc, chưa huỷ và chưa đổi lịch. */
export const noShowAttendanceWhere = (lower, now) => ({
  status: Enums.AttendanceStatus.ABSENT,
  session: {
    status: { not: Enums.SessionStatus.CANCELLED },
    rescheduledAt: null,
    endAt: { gt: lower, lte: now },
  },
});

/** Tính hạn chặn theo dữ liệu hiện tại, không ghi dữ liệu khi chỉ kiểm tra điều kiện đặt lớp. */
export const computeNoShowBlock = async (db, member, now, policy) => {
  if (!member) return null;
  const { limit, windowDays, blockDays } = policy ?? (await loadNoShowPolicy());
  const waivedAt = member.noShowWaivedAt ? member.noShowWaivedAt.getTime() : 0;
  const lower = new Date(Math.max(now.getTime() - windowDays * TIME.MS_PER_DAY, waivedAt));
  const rows = await db.attendance.findMany({
    where: { memberId: member.id, ...noShowAttendanceWhere(lower, now) },
    select: { session: { select: { endAt: true } } },
    orderBy: { session: { endAt: 'desc' } },
    take: limit,
  });
  return blockEnd(rows, { limit, blockDays, now });
};

/** Lưu hạn chặn và chỉ thông báo khi bắt đầu hoặc kéo dài thời gian chặn. */
export const refreshNoShowBlock = async (db, memberId, now = new Date(), policy) => {
  const member = await db.user.findUnique({ where: { id: memberId } });
  if (!member) return null;
  const until = await computeNoShowBlock(db, member, now, policy);
  const current = member.bookingBlockedUntil;
  if (current?.getTime() === until?.getTime()) return until;
  await db.user.update({ where: { id: memberId }, data: { bookingBlockedUntil: until } });
  if (!until || until <= current) return until;
  await createForUsers({
    db,
    userIds: [memberId],
    kind: Enums.NotificationKind.BOOKING_BLOCKED,
    title: 'Tạm chặn đăng ký lớp',
    message: `Bạn vắng nhiều buổi; được đăng ký lại từ ${vietnamDateTime(until)}.`,
    eventKey: `no-show:${memberId}:${until.toISOString()}`,
  });
  return until;
};

/** Nhân viên có quyền gỡ chặn phải để lại lý do; không tính lại các buổi đã được miễn. */
export const unblock = (memberId, reason, actor) =>
  withScheduleTransaction(async (db) => {
    const member = await db.user.findFirst({ where: { id: memberId, role: { isDefault: true } } });
    if (!member) throw ApiError.notFound('Không tìm thấy hội viên');
    await db.user.update({
      where: { id: memberId },
      data: { bookingBlockedUntil: null, noShowWaivedAt: new Date() },
    });
    await writeScheduleAudit(db, actor, {
      action: AUDIT_ACTIONS.UPDATE,
      entity: 'User',
      entityId: memberId,
      meta: { unblocked: true, reason },
    });
    return { bookingBlockedUntil: null };
  });
