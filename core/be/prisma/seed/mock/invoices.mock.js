import { prisma } from '../../../src/config/db.js';
import { env } from '../../../src/config/env.js';
import { logger } from '../../../src/config/logger.js';
import { TIME } from '../../../src/constants/index.js';
import { SEED_MOCK_PLANS } from './plans.mock.js';

const MEMBER_EMAIL = 'member1@scms.local';
const INVOICE_PREFIX = 'DEMO-MEMBER1-';
const PLAN_BY_CODE = new Map(SEED_MOCK_PLANS.map((plan) => [plan.code, plan]));
const INVOICE_HISTORY = [
  { suffix: 'STARTER-PAID', planCode: 'STARTER_30', status: 'PAID', daysAgo: 12 },
  { suffix: 'ACTIVE-PAID', planCode: 'ACTIVE_90', status: 'PAID', daysAgo: 38 },
  { suffix: 'BASIC-FAILED', planCode: 'BASIC_60', status: 'FAILED', daysAgo: 56 },
];

function isLocalDevelopmentDatabase() {
  return (
    env.NODE_ENV === 'development' &&
    ['localhost', '127.0.0.1'].includes(new URL(env.DATABASE_URL).hostname)
  );
}

function createInvoiceData(entry, memberId, now) {
  const plan = PLAN_BY_CODE.get(entry.planCode);
  if (!plan) throw new Error(`Missing mock plan: ${entry.planCode}`);

  const code = INVOICE_PREFIX + entry.suffix;
  const createdAt = new Date(now.getTime() - entry.daysAgo * TIME.MS_PER_DAY);
  const paid = entry.status === 'PAID';

  return {
    code,
    userId: memberId,
    planName: `DEMO · ${plan.name}`,
    durationDays: plan.durationDays,
    amount: plan.price,
    status: entry.status,
    channel: 'ONLINE',
    kind: 'MEMBERSHIP',
    createdAt,
    expiresAt: new Date(createdAt.getTime() + TIME.MS_PER_HOUR),
    ...(paid && {
      paidAt: createdAt,
      payments: {
        create: {
          provider: 'SIMULATOR',
          requestedAmount: plan.price,
          receivedAmount: plan.price,
          reference: `${code}-PAY`,
          paidAt: createdAt,
          createdAt,
        },
      },
    }),
  };
}

/** Seed lịch sử hóa đơn mẫu cho tài khoản học viên demo trên DB development cục bộ. */
export async function seedMockInvoices() {
  if (!isLocalDevelopmentDatabase()) {
    logger.info('Bo qua hoa don mau ngoai DB development cuc bo');
    return;
  }

  const member = await prisma.user.findUnique({
    where: { email: MEMBER_EMAIL },
    select: { id: true },
  });
  if (!member) {
    logger.warn({ email: MEMBER_EMAIL }, 'Bo qua hoa don mau: chua co tai khoan hoc vien demo');
    return;
  }

  const created = await prisma.$transaction(async (tx) => {
    const codes = INVOICE_HISTORY.map(({ suffix }) => INVOICE_PREFIX + suffix);
    const existing = await tx.invoice.findMany({
      where: { code: { in: codes } },
      select: { code: true },
    });
    const existingCodes = new Set(existing.map(({ code }) => code));
    const pending = INVOICE_HISTORY.filter(
      ({ suffix }) => !existingCodes.has(INVOICE_PREFIX + suffix),
    );

    for (const entry of pending) {
      const data = createInvoiceData(entry, member.id, new Date());
      await tx.invoice.upsert({
        where: { code: data.code },
        create: data,
        update: {},
      });
    }
    return pending.length;
  });

  logger.info({ created, email: MEMBER_EMAIL }, 'Seed hoa don mau cho hoc vien xong');
}
