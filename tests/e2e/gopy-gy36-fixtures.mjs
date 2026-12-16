import { fileURLToPath } from 'node:url';

export const NOW = '2026-12-21T03:00:00.000Z';
const initialContext = () => ({
  membership: {
    id: 11,
    userId: 1,
    planId: 31,
    plan: { id: 31 },
    invoiceId: 101,
    status: 'ACTIVE',
    startDate: NOW,
    endDate: '2027-03-01T00:00:00.000Z',
    freezeMinDays: 7,
    freezeDaysUsed: 20,
    freezeDaysLeft: 40,
    freezes: [],
  },
  course: {
    id: 21,
    name: 'Yoga đã mua',
    enrollment: { id: 41, memberId: 1, status: 'BOOKED', invoiceId: 201 },
  },
  invoice: {
    id: 101,
    userId: 1,
    amount: 290000,
    status: 'PENDING',
    paymentInstruction: { amount: 290000 },
  },
  session: {
    id: 51,
    status: 'SCHEDULED',
    startAt: '2026-12-23T11:00:00.000Z',
    excuseDeadline: '2026-12-22T23:00:00.000Z',
    canExcuse: true,
  },
});

const envelope = (data) => ({ success: true, data });
const preview = {
  paidAmount: 1200000,
  remainingValue: 800000,
  fee: 80000,
  refundAmount: 720000,
  beforeStart: false,
};

/** Dữ liệu theo hợp đồng, không khẳng định server thật đã có các API này. */
export async function openFixture(page, options = {}) {
  const context = { ...initialContext(), ...options };
  if (options.noPolicy) delete context.membership.freezeMinDays;
  if (options.expired)
    context.session = { ...context.session, excuseDeadline: '2026-12-20T00:00:00Z' };
  if (options.noDeadline) context.session = { ...context.session, excuseDeadline: undefined };
  const state = {
    context,
    balance: options.balance ?? 0,
    entries: [],
    requests: [],
    posts: [],
    puts: [],
    errors: [],
  };

  await page.route('**/api/v1/auth/me', (route) =>
    route.fulfill({ json: envelope({ id: 1, email: 'member@scms.test', fullName: 'Hội viên' }) }),
  );
  await page.route('**/api/v1/members/me/membership', (route) =>
    route.fulfill({ json: envelope(state.context.membership) }),
  );
  await page.route('**/api/v1/members/me/freezes', (route) => {
    if (route.request().method() === 'POST') {
      const data = JSON.parse(route.request().postData());
      state.requests.push({ method: 'POST', path: '/freezes', data });
      state.context.membership.freezes.push({ id: Date.now(), ...data });
      state.context.membership.status = 'FROZEN';
      return route.fulfill({ json: envelope(state.context.membership) });
    }
    return route.fulfill({ json: envelope(state.context.membership.freezes) });
  });
  await page.route('**/api/v1/members/me/freezes/*', (route) => {
    if (route.request().method() === 'DELETE') {
      state.context.membership.freezes = [];
      state.context.membership.status = 'ACTIVE';
      return route.fulfill({ json: envelope(state.context.membership) });
    }
    return route.fulfill({ json: envelope(state.context.membership) });
  });
  await page.route('**/api/v1/members/me/membership/cancel', (route) => {
    if (route.request().method() === 'POST') {
      state.context.membership.status = 'CANCELLED';
      return route.fulfill({ json: envelope(state.context.membership) });
    }
    return route.fulfill({ json: envelope({}) });
  });
  await page.route('**/api/v1/members/me/courses', (route) =>
    route.fulfill({ json: envelope([state.context.course]) }),
  );
  await page.route('**/api/v1/members/me/courses/*/sessions', (route) =>
    route.fulfill({ json: envelope([state.context.session]) }),
  );
  await page.route('**/api/v1/members/me/courses/*/excuses', (route) => {
    if (route.request().method() === 'POST') {
      const data = JSON.parse(route.request().postData());
      state.requests.push({ method: 'POST', path: '/excuses', data });
      state.session.excused = true;
      return route.fulfill({ json: envelope(state.session) });
    }
    return route.fulfill({ json: envelope([]) });
  });
  await page.route('**/api/v1/members/me/courses/*/refund-preview', (route) =>
    route.fulfill({ json: envelope(preview) }),
  );
  await page.route('**/api/v1/members/me/courses/*/refund', (route) => {
    if (route.request().method() === 'POST') {
      const data = JSON.parse(route.request().postData());
      state.requests.push({ method: 'POST', path: '/refund', data });
      state.course.enrollment.status = 'CANCELLED';
      return route.fulfill({ json: envelope({ ...state.course, refundedAmount: 720000 }) });
    }
    return route.fulfill({ json: envelope({}) });
  });
  await page.route('**/api/v1/members/me/invoices/*', (route) => {
    if (route.request().method() === 'POST') {
      state.requests.push({ method: 'POST', path: '/invoices/pay' });
      state.invoice.status = 'PAID';
      return route.fulfill({ json: envelope(state.invoice) });
    }
    return route.fulfill({ json: envelope(state.invoice) });
  });
  await page.route('**/api/v1/balance', (route) =>
    route.fulfill({ json: envelope({ balance: state.balance }) }),
  );

  page.on('console', (msg) => {
    if (msg.type() === 'error') state.errors.push(msg.text());
  });

  await page.goto('/welcome');
  return state;
}

export function posts(state, path) {
  return state.requests.filter((r) => r.path === path);
}

export async function shot(page, info, name) {
  await page.screenshot({ path: info.outputPath(`${name}.png`), fullPage: true });
}
