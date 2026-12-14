import { beforeEach, describe, expect, it, vi } from 'vitest';
import { sendMail } from '../../common/mail/mailer.js';
import { Enums, prisma } from '../../config/db.js';
import { drainClassEvents } from '../class/class-event.service.js';
import { createForUsers } from '../notification/notification.service.js';
import { COURSE_EVENTS } from './course.constants.js';

vi.mock('../../config/db.js', async (importOriginal) => ({
  ...(await importOriginal()),
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    classEvent: { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    user: { findMany: vi.fn() },
  },
}));
vi.mock('../../common/mail/mailer.js', () => ({ sendMail: vi.fn() }));
vi.mock('../notification/notification.service.js', () => ({ createForUsers: vi.fn() }));

const event = {
  id: 14,
  classId: 11,
  sentAt: null,
  kind: Enums.NotificationKind.TRAINING_RESULT_CREATED,
  recipientIds: [4],
  title: 'Đã có tổng kết',
  message: 'Xem tổng kết của bạn',
  changes: { summaryId: 5, revision: 1, type: COURSE_EVENTS.PUBLISHED, emailDeliveredTo: [] },
};
const current = { status: Enums.CourseSummaryStatus.PUBLISHED, revision: 1 };

const useVersions = (...versions) => {
  prisma.$queryRaw.mockImplementation(async (parts) =>
    parts.join('').includes('course_summaries') ? [versions.shift()] : [{ id: event.id }],
  );
};

beforeEach(() => {
  vi.resetAllMocks();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.classEvent.findMany.mockResolvedValue([{ id: event.id }]);
  prisma.classEvent.findUnique.mockResolvedValue(event);
  prisma.user.findMany.mockResolvedValue([{ id: 4, email: 'student@example.test' }]);
  sendMail.mockResolvedValue({ delivered: true });
});

describe('Thông báo tổng kết theo phiên bản công bố', () => {
  it.each([
    { ...current, status: Enums.CourseSummaryStatus.DRAFT },
    { ...current, revision: 2 },
  ])('bỏ qua thông báo bản đã mở lại hoặc đã được thay bằng bản mới', async (version) => {
    useVersions(version);
    await drainClassEvents();
    expect(createForUsers).not.toHaveBeenCalled();
    expect(sendMail).not.toHaveBeenCalled();
    expect(prisma.classEvent.update).toHaveBeenCalledExactlyOnceWith({
      where: { id: event.id },
      data: {
        sentAt: expect.any(Date),
        lastError: null,
        changes: { ...event.changes, supersededAt: expect.any(String) },
      },
    });
  });

  it('kiểm tra lại revision trước email nếu tổng kết được mở lại sau thông báo trong ứng dụng', async () => {
    useVersions(current, { ...current, status: Enums.CourseSummaryStatus.DRAFT });
    await drainClassEvents();
    expect(createForUsers).toHaveBeenCalledOnce();
    expect(sendMail).not.toHaveBeenCalled();
    expect(prisma.classEvent.update).toHaveBeenCalledOnce();
  });

  it('gửi thông báo và email cho revision đang công bố', async () => {
    useVersions(current, current);
    await drainClassEvents();
    expect(createForUsers).toHaveBeenCalledOnce();
    expect(sendMail).toHaveBeenCalledExactlyOnceWith({
      to: 'student@example.test',
      subject: event.title,
      text: event.message,
    });
    expect(prisma.classEvent.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          sentAt: expect.any(Date),
          changes: { ...event.changes, emailDeliveredTo: [4] },
        }),
      }),
    );
  });
});
