import { prisma } from '../../src/config/db.js';
import { env } from '../../src/config/env.js';
import { logger } from '../../src/config/logger.js';
import { TIME } from '../../src/constants/index.js';
import { vietnamDay, vietnamDate } from '../../src/common/utils/vietnam-date.js';

// Chỉ tạo lịch sử tài chính mẫu. Không cấp quyền tập hoặc gửi yêu cầu thanh toán.
const PREFIX = 'DEMO-RPT-';
const DAY = TIME.MS_PER_DAY;
const HOUR = TIME.MS_PER_HOUR;
const today = vietnamDay().getTime();
const catalog = [
  ['DAY', 'Vé ngày', 1, 85000],
  ['FLEX', 'Linh hoạt 3 ngày', 3, 190000],
  ['WEEK', 'Năng động 7 ngày', 7, 320000],
  ['PLUS', 'Fitness Plus 14 ngày', 14, 480000],
  ['MONTH', 'Toàn diện 30 ngày', 30, 750000],
];
const demoMember = {
  role: { isDefault: true },
  email: { endsWith: '@scms.local' },
  fullName: { startsWith: 'Hội Viên Demo ' },
};

async function createPlans(db) {
  const plans = [];
  for (const [key, label, durationDays, price] of catalog) {
    const code = PREFIX + key;
    plans.push(
      await db.membershipPlan.upsert({
        where: { code },
        update: {},
        create: {
          code,
          name: 'DEMO · ' + label,
          durationDays,
          price,
          isActive: false,
          status: 'STOPPED',
          createdAt: new Date(today - 181 * DAY),
          description: 'Dữ liệu mẫu cho báo cáo doanh thu',
        },
      }),
    );
  }
  return plans;
}

function planSales(plans, members) {
  const sales = [];
  // Dùng ngày làm khóa để chạy lại không nhân đôi hóa đơn, kể cả qua ngày mới.
  for (let age = 1; age <= 180; age++) {
    const day = today - age * DAY;
    const key = vietnamDate(new Date(day));
    const seed = Number(key.replaceAll('-', ''));
    const count = 1 + ((seed * 13 + Math.floor(seed / 5) + Math.floor(seed / 7)) % 4);
    for (let i = 0; i < count; i++) {
      const n = seed + i * 17;
      const plan = plans[(n + Math.floor(seed / 7)) % plans.length];
      sales.push({
        code: PREFIX + key + '-' + i,
        kind: 'MEMBERSHIP',
        planId: plan.id,
        durationDays: plan.durationDays,
        planName: plan.name,
        amount: plan.price,
        userId: members[n % members.length].id,
        paidAt: new Date(day + (7 + i * 3) * HOUR + (n % 55) * 60000),
        channel: n % 5 < 3 ? 'ONLINE' : 'COUNTER',
        refund: n % 23 === 0,
      });
    }
  }
  return sales;
}

async function courseSales(db) {
  const rows = await db.classEnrollment.findMany({
    where: {
      member: demoMember,
      invoiceId: null,
      status: 'BOOKED',
      gymClass: {
        name: { startsWith: 'DEMO' },
        status: 'COMPLETED',
        endsOn: { lt: new Date(today) },
      },
    },
    include: { gymClass: { include: { _count: { select: { sessions: true } } } } },
  });
  return rows.map(({ id, memberId, gymClass: c }) => {
    const count = c._count.sessions;
    const start = vietnamDay(c.startsOn).getTime();
    const days = Math.floor((c.endsOn - c.startsOn) / DAY) + 1;
    return {
      code: PREFIX + 'CLASS-' + c.id + '-' + memberId,
      kind: 'COURSE',
      classId: c.id,
      userId: memberId,
      planName: c.name.slice(0, 100),
      totalSessions: count,
      sessionCount: count,
      // Giá mô phỏng trên chứng từ, giữ nguyên giá niêm yết của lớp mẫu.
      amount: c.price || 550000 + (c.id % 5) * 85000,
      paidAt: new Date(start + ((id * 7 + c.id) % days) * DAY + (9 + (id % 10)) * HOUR),
      channel: id % 3 ? 'ONLINE' : 'COUNTER',
      refund: id % 11 === 0,
    };
  });
}

async function save(db, sales, actorId) {
  const stored = await db.invoice.findMany({
    where: { code: { startsWith: PREFIX } },
    select: { code: true },
  });
  const codes = new Set(stored.map((row) => row.code));
  const pending = sales.filter((row) => !codes.has(row.code));
  if (!pending.length) return 0;
  await db.invoice.createMany({
    data: pending.map(({ refund, ...row }) => ({
      ...row,
      status: refund ? 'REFUNDED' : 'PAID',
      createdAt: new Date(row.paidAt.getTime() - 120000),
      expiresAt: new Date(row.paidAt.getTime() + 600000),
    })),
  });
  const rows = await db.invoice.findMany({
    where: { code: { in: pending.map((row) => row.code) } },
  });
  await db.payment.createMany({
    data: rows.map((row) => ({
      invoiceId: row.id,
      requestedAmount: row.amount,
      receivedAmount: row.amount,
      provider: row.channel === 'ONLINE' ? 'SIMULATOR' : 'COUNTER',
      reference: row.code + '-PAY',
      actorId: row.channel === 'ONLINE' ? null : actorId,
      paidAt: row.paidAt,
      createdAt: row.paidAt,
    })),
  });
  const refunds = rows
    .filter((row) => row.status === 'REFUNDED')
    .map((row) => ({
      invoiceId: row.id,
      amount: row.amount,
      reason: '[DEMO] Hoàn học phí theo yêu cầu',
      status: 'DONE',
      reference: row.code + '-REF',
      requestedById: actorId,
      completedById: actorId,
      createdAt: new Date(row.paidAt.getTime() + HOUR),
      completedAt: new Date(row.paidAt.getTime() + 2 * HOUR),
    }));
  if (refunds.length) await db.refund.createMany({ data: refunds });
  return rows.length;
}

async function seed(db) {
  const members = await db.user.findMany({
    where: demoMember,
    select: { id: true },
    orderBy: { id: 'asc' },
  });
  const actor = await db.user.findUniqueOrThrow({
    where: { email: 'letan@scms.local' },
    select: { id: true },
  });
  if (!members.length) throw new Error('Chưa có hội viên demo');
  const plans = await createPlans(db);
  const sales = [...planSales(plans, members), ...(await courseSales(db))];
  return save(db, sales, actor.id);
}

try {
  if (
    env.NODE_ENV !== 'development' ||
    !['localhost', '127.0.0.1'].includes(new URL(env.DATABASE_URL).hostname)
  ) {
    throw new Error('Chỉ chạy trên database phát triển cục bộ');
  }
  const created = await prisma.$transaction(seed, { timeout: 30000 });
  logger.info({ created }, 'Hóa đơn demo mới');
} finally {
  await prisma.$disconnect();
}
