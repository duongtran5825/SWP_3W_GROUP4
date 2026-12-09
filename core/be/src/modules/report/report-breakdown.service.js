import { Enums } from '../../config/db.js';

const { InvoiceKind: KIND, InvoiceChannel: CHANNEL } = Enums;
const kindNames = {
  [KIND.MEMBERSHIP]: 'Giao dịch lịch sử',
  [KIND.COURSE]: 'Khóa học',
  [KIND.ADJUSTMENT]: 'Chênh lệch đổi',
};
const channelNames = { [CHANNEL.COUNTER]: 'Tại quầy', [CHANNEL.ONLINE]: 'Online' };
const group = (record, fallback) => [String(record?.id ?? 'unknown'), record?.name ?? fallback];
const other = ({ kind }) => [`other:${kind}`, kindNames[kind] ?? 'Khác'];
const dimensions = {
  byKind: ({ kind }) => [kind, kindNames[kind] ?? 'Khác'],
  byChannel: ({ channel }) => [channel, channelNames[channel] ?? 'Khác'],
  byPlan: (invoice) =>
    invoice.kind === KIND.MEMBERSHIP ? group(invoice.plan, 'Gói không xác định') : other(invoice),
  byClass: (invoice) =>
    invoice.kind === KIND.COURSE
      ? group(invoice.courseClass, 'Lớp không xác định')
      : other(invoice),
  bySubject: (invoice) =>
    invoice.kind === KIND.COURSE
      ? group(invoice.courseClass?.subject, 'Bộ môn không xác định')
      : other(invoice),
};

/** Mỗi sự kiện nằm trong đúng một nhóm trên mỗi chiều để tổng khớp thực thu. */
export const buildBreakdown = (events) =>
  Object.fromEntries(
    Object.entries(dimensions).map(([key, dimension]) => {
      const buckets = new Map();
      for (const event of events) {
        const [id, label] = dimension(event.invoice);
        const row = buckets.get(id) ?? { id, label, revenue: 0, refunded: 0, net: 0 };
        row.revenue += event.revenue;
        row.refunded += event.refunded;
        row.net = row.revenue - row.refunded;
        buckets.set(id, row);
      }
      return [key, [...buckets.values()].sort((a, b) => b.net - a.net || a.id.localeCompare(b.id))];
    }),
  );
