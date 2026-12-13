import { withScheduleTransaction } from '../../common/utils/schedule-transaction.js';
import { prisma } from '../../config/db.js';
import { logger } from '../../config/logger.js';
import { SPRINT3, TIME } from '../../constants/index.js';
import { loadNoShowPolicy, noShowAttendanceWhere, refreshNoShowBlock } from './no-show.service.js';

const BATCH_SIZE = 50;

/** Xét lại buổi vừa kết thúc và các hạn chặn đã lưu, kể cả sau khi server khởi động lại. */
export const runNoShowJob = async (at) => {
  const now = at ?? new Date();
  const policy = await loadNoShowPolicy();
  const horizonDays = Math.min(policy.windowDays, policy.blockDays);
  const lower = new Date(now.getTime() - horizonDays * TIME.MS_PER_DAY);
  let afterId = 0;
  for (;;) {
    const members = await prisma.user.findMany({
      where: {
        id: { gt: afterId },
        role: { isDefault: true },
        OR: [
          { bookingBlockedUntil: { not: null } },
          { attendance: { some: noShowAttendanceWhere(lower, now) } },
        ],
      },
      orderBy: { id: 'asc' },
      select: { id: true },
      take: BATCH_SIZE,
    });
    for (const { id } of members)
      await withScheduleTransaction((db) => refreshNoShowBlock(db, id, at ?? new Date(), policy));
    if (members.length < BATCH_SIZE) return;
    afterId = members.at(-1).id;
  }
};

/** Chạy xét vắng định kỳ và không để hai lượt trùng nhau trong cùng tiến trình. */
export const startNoShowWorker = () => {
  let running = false;
  const tick = async () => {
    if (running) return;
    running = true;
    try {
      await runNoShowJob();
    } catch (err) {
      logger.error({ err }, 'Job xét vắng mặt lỗi');
    } finally {
      running = false;
    }
  };
  const timer = setInterval(tick, SPRINT3.JOB_INTERVAL_MS);
  timer.unref();
  tick();
  return () => clearInterval(timer);
};
