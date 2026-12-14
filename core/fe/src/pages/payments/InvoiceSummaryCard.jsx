import { ClockCircleOutlined } from '@ant-design/icons';
import { Card, Descriptions, Flex, Typography } from 'antd';
import { INVOICE_CHANNEL_LABELS } from '@/constants';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { invoiceDeadline, invoiceLabel } from './invoiceDetails';

function renderAmountHeader(invoice, deadline) {
  return (
    <div
      style={{
        background: 'var(--scms-surface-soft)',
        border: '1px solid var(--scms-border-soft)',
        borderRadius: 12,
        padding: '14px 16px',
        marginBottom: 16,
      }}
    >
      <Flex justify="space-between" align="center">
        <Flex vertical>
          <Typography.Text
            style={{
              fontSize: 11,
              fontWeight: 750,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--scms-subtle)',
              marginBottom: 2,
            }}
          >
            Tổng tiền hóa đơn
          </Typography.Text>
          <Typography.Text
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: 'var(--scms-blue)',
              lineHeight: 1.2,
            }}
          >
            {formatCurrency(invoice.amount, invoice.currency)}
          </Typography.Text>
        </Flex>
        {deadline && (
          <Flex
            align="center"
            gap={6}
            style={{
              background: 'var(--scms-surface)',
              padding: '6px 10px',
              borderRadius: 8,
              border: '1px solid var(--scms-border-soft)',
            }}
          >
            <ClockCircleOutlined style={{ color: 'var(--scms-blue)', fontSize: 14 }} aria-hidden />
            <div>
              <Typography.Text
                style={{ fontSize: 11, color: 'var(--scms-subtle)', display: 'block' }}
              >
                Hạn thanh toán
              </Typography.Text>
              <Typography.Text strong style={{ fontSize: 12, color: 'var(--scms-text)' }}>
                {deadline}
              </Typography.Text>
            </div>
          </Flex>
        )}
      </Flex>
    </div>
  );
}

export function InvoiceSummaryCard({ invoice }) {
  const deadline = formatDateTime(invoiceDeadline(invoice));
  return (
    <Card
      title="Thông tin hóa đơn"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      {renderAmountHeader(invoice, deadline)}
      <Descriptions
        column={1}
        items={[
          { key: 'code', label: 'Mã hóa đơn', children: invoice.code ?? '—' },
          { key: 'member', label: 'Hội viên', children: invoice.user?.fullName ?? '—' },
          { key: 'item', label: 'Nội dung', children: invoiceLabel(invoice) },
          ...(invoice.durationDays
            ? [{ key: 'duration', label: 'Thời hạn gói', children: invoice.durationDays + ' ngày' }]
            : []),
          {
            key: 'channel',
            label: 'Kênh thanh toán',
            children: INVOICE_CHANNEL_LABELS[invoice.channel] ?? invoice.channel,
          },
          {
            key: 'createdAt',
            label: 'Ngày tạo',
            children: formatDateTime(invoice.createdAt) || '—',
          },
          {
            key: 'paidAt',
            label: 'Ngày thanh toán',
            children: formatDateTime(invoice.paidAt) || '—',
          },
        ]}
      />
    </Card>
  );
}
