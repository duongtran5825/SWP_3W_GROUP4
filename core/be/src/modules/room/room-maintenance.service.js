import { ApiError } from '../../common/errors/api-error.js';
import {
  withScheduleTransaction,
  writeScheduleAudit,
} from '../../common/utils/schedule-transaction.js';
import { Enums, prisma } from '../../config/db.js';
import { AUDIT_ACTIONS } from '../../constants/index.js';

const rangeFor = (data) => ({ startAt: new Date(data.startAt), endAt: new Date(data.endAt) });

async function findConflicts(db, roomId, range) {
  if (!(await db.room.findUnique({ where: { id: roomId } })))
    throw ApiError.notFound('Không tìm thấy phòng');
  if (range.startAt <= new Date()) throw ApiError.businessRule('Bảo trì phải bắt đầu ở tương lai');

  return db.classSession.findMany({
    where: {
      status: Enums.SessionStatus.SCHEDULED,
      gymClass: { status: { in: [Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED] } },
      startAt: { lt: range.endAt },
      endAt: { gt: range.startAt },
      // Buổi đã đổi phòng dùng phòng thực tế. Buổi cũ chưa lưu phòng dùng phòng của lớp.
      OR: [{ roomId }, { roomId: null, gymClass: { roomId } }],
    },
    include: {
      gymClass: {
        include: {
          _count: { select: { enrollments: { where: { status: Enums.EnrollmentStatus.BOOKED } } } },
        },
      },
    },
    orderBy: { startAt: 'asc' },
  });
}

/** Xem tất cả buổi trùng giờ. Giữ mảng suggestions rỗng cho các phiên bản giao diện cũ. */
export const preview = async (roomId, data) => {
  const sessions = await findConflicts(prisma, roomId, rangeFor(data));
  return sessions.map((session) => ({ ...session, suggestions: [] }));
};

/** Kiểm tra lại lịch dưới khóa xếp lớp trước khi ghi bảo trì. */
export const create = (roomId, data, actor) =>
  withScheduleTransaction(async (db) => {
    const range = rangeFor(data);
    const sessions = await findConflicts(db, roomId, range);
    if (sessions.length) {
      throw ApiError.conflict('Bảo trì trùng lịch học. Vui lòng chọn khung giờ khác.', {
        sessionIds: sessions.map(({ id }) => id),
      });
    }
    if (data.assignments?.length)
      throw ApiError.conflict('Lịch phòng đã thay đổi. Vui lòng kiểm tra lại.');

    const item = await db.roomMaintenance.create({
      data: { roomId, ...range, reason: data.reason, actorId: actor.id },
    });
    await writeScheduleAudit(db, actor, {
      action: AUDIT_ACTIONS.CREATE,
      entity: 'RoomMaintenance',
      entityId: item.id,
      meta: data,
    });
    return item;
  });
