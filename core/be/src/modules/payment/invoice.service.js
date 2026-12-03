import { SETTING_KEYS } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import { Enums, prisma } from '../../config/db.js';
import { settingService } from '../setting/setting.service.js';

const RECEIPT_INCLUDE = {
  user: { select: { id: true, fullName: true } },
  plan: { select: { name: true, durationDays: true } },
  membership: { select: { plan: { select: { name: true, durationDays: true } } } },
  courseClass: { select: { name: true } },
  payments: {
    orderBy: { paidAt: 'desc' },
    select: {
      id: true,
      provider: true,
      receivedAmount: true,
      reference: true,
      paidAt: true,
      actorId: true,
    },
  },
};

/**
 * Tên sản phẩm lưu trên hóa đơn, có dự phòng cho dữ liệu cũ và hóa đơn khóa học.
 * @param {object} invoice
 * @returns {string}
 */
export const purchaseLabel = (invoice) =>
  invoice.planName ??
  invoice.plan?.name ??
  invoice.membership?.plan?.name ??
  invoice.courseClass?.name ??
  'Hóa đơn';

/**
 * Thời hạn gói hoặc số buổi khóa học được chụp trên hóa đơn.
 * @param {object} invoice
 * @returns {string}
 */
export const purchaseTerm = (invoice) => {
  if (invoice.sessionCount) return `${invoice.sessionCount} buổi`;
  const days =
    invoice.durationDays ?? invoice.plan?.durationDays ?? invoice.membership?.plan?.durationDays;
  return days ? `${days} ngày` : '—';
};

const loadInvoiceForReceipt = async (id, actor, canExportAll) => {
  const invoice = await prisma.invoice.findFirst({
    where: { id, ...(!canExportAll && { userId: actor.id }) },
    include: RECEIPT_INCLUDE,
  });
  if (!invoice) throw ApiError.notFound('Không tìm thấy hóa đơn trong phạm vi truy cập');
  if (invoice.status !== Enums.InvoiceStatus.PAID)
    throw ApiError.businessRule('Chỉ xuất biên lai cho hóa đơn đã thanh toán');
  return invoice;
};

const loadCenterSettings = async () => {
  const [name, address, phone, currency] = await Promise.all([
    settingService.getValue(SETTING_KEYS.CENTER_NAME),
    settingService.getValue(SETTING_KEYS.CENTER_ADDRESS),
    settingService.getValue(SETTING_KEYS.CENTER_PHONE),
    settingService.getValue(SETTING_KEYS.CURRENCY),
  ]);
  return { center: { name, address, phone }, currency };
};

const loadPaymentCollectors = async (payments) => {
  const actorIds = [...new Set(payments.map((payment) => payment.actorId).filter(Boolean))];
  const collectors = await prisma.user.findMany({
    where: { id: { in: actorIds } },
    select: { id: true, fullName: true },
  });
  return payments.map((payment) => ({
    ...payment,
    actor: collectors.find((collector) => collector.id === payment.actorId) ?? null,
  }));
};

/**
 * Lấy dữ liệu biên lai từ hóa đơn đã thanh toán trong phạm vi quyền của người gọi.
 * @param {number} id
 * @param {{ id: number }} actor
 * @param {boolean} canExportAll
 * @returns {Promise<{ invoice: object, center: object, currency: string }>}
 */
export const getReceipt = async (id, actor, canExportAll) => {
  const invoice = await loadInvoiceForReceipt(id, actor, canExportAll);
  const [payments, { center, currency }] = await Promise.all([
    loadPaymentCollectors(invoice.payments),
    loadCenterSettings(),
  ]);
  return {
    invoice: { ...invoice, planName: purchaseLabel(invoice), payments },
    center,
    currency,
  };
};
