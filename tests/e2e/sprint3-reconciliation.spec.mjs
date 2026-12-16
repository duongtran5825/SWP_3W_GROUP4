import { expect, test as base } from '@playwright/test';
import { SETTING_KEYS as K } from '@scms/shared';
import { prisma } from '../../core/be/src/config/db.js';
import { env } from '../../core/be/src/config/env.js';
import { updateMany } from '../../core/be/src/modules/setting/setting.service.js';
import { authenticated, call, login } from './helpers/api-request.mjs';
import { cleanupPaymentFixture, createPaymentFixture } from './helpers/payment-reconciliation.mjs';

const test = base.extend({
  checkout: async ({ request }, use) => {
    const fixture = await createPaymentFixture();
    const adminUser = await prisma.user.findUniqueOrThrow({
      where: { email: env.SEED_ADMIN_EMAIL },
    });
    const bankSettings = await prisma.systemSetting.findMany({
      where: { key: { in: [K.PAYMENT_BANK_CODE, K.PAYMENT_ACCOUNT_NUMBER] } },
    });
    try {
      await updateMany(
        [
          { key: K.PAYMENT_BANK_CODE, value: 'ACB' },
          { key: K.PAYMENT_ACCOUNT_NUMBER, value: '0000000000' },
        ],
        adminUser,
      );
      const member = await login(request, fixture.member.email, fixture.password);
      const manager = await login(request, env.SEED_ADMIN_EMAIL, env.SEED_ADMIN_PASSWORD);
      const asMember = authenticated(request, member);
      const asManager = authenticated(request, manager);
      const invoice = await asMember('POST', `/classes/${fixture.course.id}/orders`, {}, 201);
      const send = (id, amount = invoice.amount, code = invoice.code) =>
        call(request, 'POST', '/payments/sepay/webhook', {
          data: {
            id: `${fixture.tag}:${id}`,
            transferType: 'in',
            transferAmount: amount,
            gateway: 'ACB',
            accountNumber: '0000000000',
            content: code,
          },
          headers: { Authorization: `Apikey ${env.SEPAY_WEBHOOK_API_KEY}` },
        });
      const getCase = async (id) => {
        const saved = await prisma.reconciliationCase.findFirstOrThrow({
          where: { webhookLog: { providerTransactionId: `${fixture.tag}:${id}` } },
          select: { id: true },
        });
        return asManager('GET', `/reconciliations/${saved.id}`);
      };
      const postCase = (caseId, action, data, status) =>
        asManager('POST', `/reconciliations/${caseId}/${action}`, data, status);
      const contact = (id) =>
        postCase(id, 'contacts', { channel: 'PHONE', content: 'Đã đối chiếu giao dịch demo' }, 201);
      const getInvoice = () => asMember('GET', `/invoices/${invoice.id}`);
      const enrollment = () =>
        prisma.classEnrollment.findUniqueOrThrow({
          where: { classId_memberId: { classId: fixture.course.id, memberId: fixture.member.id } },
        });

      await use({
        invoice,
        asMember,
        asManager,
        send,
        getCase,
        postCase,
        contact,
        getInvoice,
        enrollment,
      });
    } finally {
      await cleanupPaymentFixture(fixture);
      if (bankSettings.length)
        await updateMany(
          bankSettings.map(({ key, value }) => ({ key, value })),
          adminUser,
        );
    }
  },
});

test('S3-11 sai mã: giao dịch vào đối soát trước khi được gán vào hóa đơn', async ({
  checkout,
}) => {
  const { invoice, send, getCase, postCase, getInvoice, enrollment } = checkout;
  expect(await send('wrong-code', invoice.amount, 'Chuyen tien hoc phi')).toMatchObject({
    status: 'NEEDS_REVIEW',
    reason: 'NO_MATCH',
  });
  const item = await getCase('wrong-code');
  expect(item).toMatchObject({ status: 'OPEN', invoiceId: null, amount: invoice.amount });
  expect(await getInvoice()).toMatchObject({ status: 'PENDING', payments: [] });
  expect((await enrollment()).status).toBe('PENDING_PAYMENT');

  expect(await postCase(item.id, 'map', { invoiceId: invoice.id })).toMatchObject({
    status: 'MATCHED',
    outcome: 'PAID',
    invoiceId: invoice.id,
  });
  expect(await getInvoice()).toMatchObject({ status: 'PAID', paidAmount: invoice.amount });
  expect((await enrollment()).status).toBe('BOOKED');
});

test('S3-11 thiếu tiền: chuyển bù đúng phần thiếu mới xác nhận đăng ký', async ({ checkout }) => {
  const { invoice, send, getCase, getInvoice, enrollment } = checkout;
  const missing = 50_000;
  expect(await send('partial', invoice.amount - missing)).toMatchObject({ outcome: 'UNDERPAID' });
  expect(await getCase('partial')).toMatchObject({ reason: 'UNDERPAID', status: 'WAITING_TOPUP' });
  expect(await getInvoice()).toMatchObject({
    status: 'PENDING',
    paidAmount: invoice.amount - missing,
    paymentInstruction: { amount: missing, content: invoice.code },
  });
  expect((await enrollment()).status).toBe('PENDING_PAYMENT');

  expect(await send('topup', missing)).toMatchObject({ outcome: 'PAID' });
  const paid = await getInvoice();
  expect(paid).toMatchObject({ status: 'PAID', paidAmount: invoice.amount });
  expect(paid.payments).toHaveLength(2);
  expect((await enrollment()).status).toBe('BOOKED');
});

test('S3-11 chuyển thừa: liên hệ, chấp nhận rồi hoàn đúng phần dư', async ({ checkout }) => {
  const { invoice, send, getCase, postCase, contact, asManager, asMember, getInvoice, enrollment } =
    checkout;
  const excess = 50_000;
  expect(await send('overpaid', invoice.amount + excess)).toMatchObject({ outcome: 'OVERPAID' });
  const item = await getCase('overpaid');
  expect(item).toMatchObject({ reason: 'OVERPAID', excessAmount: excess });
  expect((await getInvoice()).status).toBe('PENDING');
  await postCase(item.id, 'accept', {}, 422);
  await contact(item.id);
  await postCase(item.id, 'accept');
  expect((await getInvoice()).status).toBe('PAID');

  const refund = await postCase(item.id, 'refund', { reason: 'Hoàn phần dư E2E' }, 201);
  expect(refund).toMatchObject({ amount: excess, status: 'PENDING', invoiceId: invoice.id });
  const reference = `RETURN-S311-${refund.id}`;
  await asManager('POST', `/refunds/${refund.id}/complete`, { reference });
  expect(await asMember('GET', '/refunds/me?status=DONE')).toEqual(
    expect.arrayContaining([expect.objectContaining({ id: refund.id, amount: excess, reference })]),
  );
  expect(await getInvoice()).toMatchObject({ status: 'PAID', refundedAmount: excess });
  expect((await enrollment()).status).toBe('BOOKED');
});

test('S3-11 chuyển lặp: gửi lại cùng ID khác với giao dịch thứ hai', async ({ checkout }) => {
  const { invoice, send, getCase, getInvoice } = checkout;
  expect(await send('first')).toMatchObject({ outcome: 'PAID' });
  expect(await send('first')).toEqual({ status: 'DUPLICATE' });
  expect(await send('second')).toMatchObject({
    status: 'NEEDS_REVIEW',
    reason: 'DUPLICATE_TRANSFER',
  });
  expect(await getCase('second')).toMatchObject({ invoiceId: invoice.id, amount: invoice.amount });
  const paid = await getInvoice();
  expect(paid).toMatchObject({ status: 'PAID', paidAmount: invoice.amount });
  expect(paid.payments).toHaveLength(1);
  expect(
    await prisma.reconciliationCase.count({
      where: { invoiceId: invoice.id, reason: 'DUPLICATE_TRANSFER' },
    }),
  ).toBe(1);
});

test('S3-11 khai báo chuyển khoản: một phiếu, hóa đơn chờ đến khi quản lý duyệt', async ({
  checkout,
}) => {
  const { invoice, asMember, postCase, contact, getInvoice, enrollment } = checkout;
  const path = `/invoices/${invoice.id}/claims`;
  const data = {
    transferredAt: new Date().toISOString(),
    amount: invoice.amount,
    bankName: 'ACB',
    reference: `CLAIM-S311-${invoice.id}`,
  };
  const claim = await asMember('POST', path, data, 201);
  expect(claim).toMatchObject({ reason: 'MEMBER_CLAIM', status: 'OPEN' });
  await asMember('POST', path, data, 409);
  expect(await getInvoice()).toMatchObject({ status: 'PENDING', payments: [] });
  expect((await enrollment()).status).toBe('PENDING_PAYMENT');

  const confirmation = { amount: invoice.amount, reference: data.reference };
  await postCase(claim.id, 'confirm', confirmation, 422);
  await contact(claim.id);
  expect(await postCase(claim.id, 'confirm', confirmation)).toMatchObject({ status: 'MATCHED' });
  expect((await getInvoice()).status).toBe('PAID');
  expect((await enrollment()).status).toBe('BOOKED');
});

test('S3-11 hoàn toàn bộ: thu hồi đăng ký và xác nhận trả tiền một lần', async ({ checkout }) => {
  const { invoice, send, asManager, getInvoice, enrollment } = checkout;
  expect(await send('paid')).toMatchObject({ outcome: 'PAID' });
  const refund = await asManager(
    'POST',
    `/invoices/${invoice.id}/refund`,
    { reason: 'Hoàn toàn bộ E2E' },
    201,
  );
  expect(refund).toMatchObject({ amount: invoice.amount, status: 'PENDING' });
  expect((await getInvoice()).status).toBe('REFUNDED');
  expect((await enrollment()).status).toBe('CANCELLED');

  const path = `/refunds/${refund.id}/complete`;
  const data = { reference: `RETURN-S311-${refund.id}` };
  expect(await asManager('POST', path, data)).toMatchObject({ status: 'DONE', ...data });
  await asManager('POST', path, data, 409);
  expect(await getInvoice()).toMatchObject({ status: 'REFUNDED', refundedAmount: invoice.amount });
});
