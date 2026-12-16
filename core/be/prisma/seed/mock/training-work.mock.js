import { Enums, prisma } from '../../../src/config/db.js';
import { logger } from '../../../src/config/logger.js';
import { TIME } from '../../../src/constants/index.js';

const DEMO_WORKS = [
  {
    className: 'DEMO · Sức mạnh cơ bản',
    kind: Enums.WorkKind.PLAN,
    title: 'Kế hoạch phát triển sức bền & Thể lực nền tảng',
    instructions:
      '3 hiệp Hít đất (Push-up) x 12-15 lần · 3 hiệp Squat x 15-20 lần · 3 hiệp Plank giữ 45 giây. Nghỉ 60 giây giữa các hiệp.',
    daysAhead: 3,
  },
  {
    className: 'DEMO · Sức mạnh cơ bản',
    kind: Enums.WorkKind.HOMEWORK,
    title: 'Bài tập cá nhân: Chống đẩy & Cardio buổi sáng',
    instructions:
      'Thực hiện 3 hiệp Push-up (10-12 lần) kết hợp 50 lần Jumping Jacks ngay sau khi ngủ dậy để kích hoạt trao đổi chất.',
    daysAhead: 5,
  },
  {
    className: 'DEMO · Sức mạnh cơ bản',
    kind: Enums.WorkKind.NOTICE,
    title: 'Bổ sung nước và đạm phục hồi sau buổi tập',
    instructions:
      'Lưu ý uống đủ 500ml nước trong vòng 30 phút sau khi tập luyện và bổ sung thực phẩm giàu đạm để hỗ trợ phát triển cơ bắp.',
    daysAhead: null,
  },
  {
    className: 'DEMO · Yoga thư giãn',
    kind: Enums.WorkKind.PLAN,
    title: 'Chuỗi bài tập Surya Namaskar & Dẻo cột sống',
    instructions:
      'Thực hiện 5 vòng Chào mặt trời (Surya Namaskar) · Giữ tư thế Chiến sĩ (Virabhadrasana) 45 giây mỗi bên · 10 phút Savasana thả lỏng toàn thân.',
    daysAhead: 4,
  },
  {
    className: 'DEMO · Yoga thư giãn',
    kind: Enums.WorkKind.HOMEWORK,
    title: 'Bài tập thở sâu bằng bụng trước khi ngủ',
    instructions:
      'Thực hiện 10-15 phút hít thở sâu bằng bụng (Diaphragmatic Breathing) mỗi tối. Hít vào 4s, giữ 2s, thở ra 6s giúp thư giãn giấc ngủ.',
    daysAhead: 6,
  },
  {
    className: 'DEMO · Yoga thư giãn',
    kind: Enums.WorkKind.NOTICE,
    title: 'Chuẩn bị thảm tập cá nhân & trang phục thoải mái',
    instructions:
      'Học viên lưu ý mang theo thảm tập cá nhân, khăn lau mồ hôi và có mặt trước giờ học 10 phút để chuẩn bị tinh thần thư thái nhất.',
    daysAhead: null,
  },
];

/** Seed work demo cho các lớp mẫu; bỏ qua work đã tồn tại. */
export async function seedMockTrainingWork() {
  const now = new Date();
  let createdCount = 0;
  for (const item of DEMO_WORKS) {
    const gymClass = await prisma.gymClass.findFirst({
      where: { name: item.className },
      include: {
        enrollments: {
          where: { status: Enums.EnrollmentStatus.BOOKED },
          select: { memberId: true },
        },
      },
    });
    if (!gymClass || !gymClass.coachId) continue;
    const existingWork = await prisma.trainingWork.findFirst({
      where: { classId: gymClass.id, title: item.title },
    });
    if (existingWork) continue;
    const dueAt = item.daysAhead
      ? new Date(now.getTime() + item.daysAhead * TIME.MS_PER_DAY)
      : null;
    const memberIds = gymClass.enrollments.map(({ memberId }) => memberId);
    const work = await prisma.trainingWork.create({
      data: {
        authorId: gymClass.coachId,
        classId: gymClass.id,
        kind: item.kind,
        title: item.title,
        instructions: item.instructions,
        dueAt,
        recipients: { create: memberIds.map((memberId) => ({ memberId })) },
      },
    });
    if (item.kind !== Enums.WorkKind.NOTICE && memberIds.length > 0) {
      await prisma.trainingRecipient.updateMany({
        where: { workId: work.id, memberId: memberIds[0] },
        data: { completedAt: new Date(now.getTime() - TIME.MS_PER_HOUR) },
      });
    }
    createdCount++;
  }
  logger.info({ created: createdCount }, 'Seed mock training work xong');
}
