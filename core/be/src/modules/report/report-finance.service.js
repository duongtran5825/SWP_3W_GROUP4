import { Enums } from '../../config/db.js';
import { reportRange } from './report-periods.js';

/** Bộ lọc hóa đơn dùng chung cho sự kiện thu/hoàn và số giao dịch. */
export const invoiceScope = ({ memberId, planId, classId }) => ({
  ...(memberId && { userId: memberId }),
  ...(planId && { planId }),
  ...(classId && { classId }),
});

const invoiceDetails = {
  payments: { where: { provider: Enums.PaymentProvider.CREDIT }, select: { receivedAmount: true } },
  plan: { select: { id: true, name: true } },
  courseClass: { select: { id: true, name: true, subject: { select: { id: true, name: true } } } },
};
const cashValue = (invoice) =>
  Math.max(0, invoice.amount - invoice.payments.reduce((sum, row) => sum + row.receivedAmount, 0));
const completedRefund = { status: Enums.RefundStatus.DONE, caseId: null };

function refundEvent(refund) {
  const earlier = refund.invoice.refunds
    .filter(
      (row) =>
        row.completedAt < refund.completedAt ||
        (row.completedAt.getTime() === refund.completedAt.getTime() && row.id < refund.id),
    )
    .reduce((sum, row) => sum + row.amount, 0);
  const remaining = Math.max(0, cashValue(refund.invoice) - earlier);
  return {
    invoice: refund.invoice,
    date: refund.completedAt,
    revenue: 0,
    refunded: Math.min(refund.amount, remaining),
    isRefund: true,
  };
}

/** BR-34: ghi thu theo ngày hóa đơn đã trả, ghi hoàn theo ngày chuyển trả hoàn tất. */
export const loadFinanceEvents = async (db, query) => {
  const range = reportRange(query);
  const scope = invoiceScope(query);
  const [invoices, refunds] = await Promise.all([
    db.invoice.findMany({
      where: {
        ...scope,
        status: { in: [Enums.InvoiceStatus.PAID, Enums.InvoiceStatus.REFUNDED] },
        paidAt: range,
      },
      include: invoiceDetails,
    }),
    db.refund.findMany({
      where: {
        ...completedRefund,
        completedAt: range,
        invoice: { ...scope, paidAt: { not: null } },
      },
      include: {
        invoice: {
          include: {
            ...invoiceDetails,
            refunds: {
              where: { ...completedRefund, completedAt: { lt: range.lt } },
              select: { id: true, completedAt: true, amount: true },
            },
          },
        },
      },
    }),
  ]);
  const revenue = invoices.map((invoice) => ({
    invoice,
    date: invoice.paidAt,
    revenue: cashValue(invoice),
    refunded: 0,
    isRefund: false,
  }));
  return [...revenue, ...refunds.map(refundEvent)];
};
