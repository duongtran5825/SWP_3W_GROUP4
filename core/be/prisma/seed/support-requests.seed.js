import { Enums, prisma } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';
import { logger } from '../../src/config/logger.js';

/** Create demo enrollments for the configured admin account. */
export async function seedAdminEnrollments() {
  const admin = await prisma.user.findFirst({ where: { email: env.SEED_ADMIN_EMAIL } });
  if (!admin) return;
  const classes = await prisma.gymClass.findMany({
    where: { status: Enums.ClassStatus.OPEN },
    take: 3,
    select: { id: true },
    orderBy: { id: 'asc' },
  });
  for (const gymClass of classes) {
    const existing = await prisma.classEnrollment.findFirst({
      where: { classId: gymClass.id, memberId: admin.id },
    });
    if (existing) continue;
    try {
      await prisma.classEnrollment.create({
        data: {
          status: Enums.EnrollmentStatus.BOOKED,
          gymClass: { connect: { id: gymClass.id } },
          member: { connect: { id: admin.id } },
          enrolledByUser: { connect: { id: admin.id } },
        },
      });
    } catch (err) {
      logger.debug({ err: err.message }, 'Bỏ qua enroll admin');
    }
  }
  logger.info('Seed admin enrollments xong');
}

/** Seed sample member support requests once. */
export async function seedSupportRequests() {
  const count = await prisma.supportRequest.count();
  if (count > 0) return;
  const member = await prisma.user.findFirst({
    where: { role: { isDefault: true } },
    select: { id: true },
  });
  const admin = await prisma.user.findFirst({
    where: { email: env.SEED_ADMIN_EMAIL },
    select: { id: true },
  });
  if (!member || !admin) return;
  const sampleRequests = [
    {
      subject: 'Hỏi về lịch đổi ca tập Yoga tối thứ 4',
      category: 'Lịch học',
      status: Enums.SupportStatus.NEW,
      note: 'Học viên muốn đổi giờ tập sang khung 19:00 vì kẹt lịch làm việc.',
    },
    {
      subject: 'Yêu cầu hỗ trợ xác nhận thanh toán chuyển khoản',
      category: 'Thanh toán',
      status: Enums.SupportStatus.PROCESSING,
      note: 'Đã gửi biên lai chuyển khoản qua ngân hàng, nhờ trung tâm kiểm tra giúp.',
    },
    {
      subject: 'Tư vấn gia hạn gói tập Fitness nâng cao',
      category: 'Gói tập',
      status: Enums.SupportStatus.RESOLVED,
      note: 'Đã tư vấn các gói ưu đãi gia hạn 6 tháng và học viên đã đồng ý.',
    },
  ];
  for (const item of sampleRequests) {
    await prisma.supportRequest.create({
      data: {
        memberId: member.id,
        subject: item.subject,
        category: item.category,
        status: item.status,
        history: { create: { actorId: admin.id, note: item.note, status: item.status } },
      },
    });
  }
  logger.info('Seed support requests xong');
}
