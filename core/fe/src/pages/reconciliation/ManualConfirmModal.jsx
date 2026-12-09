/* eslint-disable complexity */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Descriptions, Form, Input, InputNumber, Modal, Space } from 'antd';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import { confirmReconciliationPayment } from '@/services/reconciliation.service';
import { formatCurrency } from '@/utils/format';
import {
  formatConfirmOutcomeMessage,
  getSuggestedConfirmAmount,
  RECONCILIATION_REASON_META,
} from '@/utils/reconciliation';

const FULL_WIDTH = { width: '100%' };
const formatVndInput = (value) => (value ? `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : '');
const parseVndInput = (value) => value?.replace(/,/g, '') ?? '';

const AMOUNT_RULES = [
  { required: true, type: 'integer', min: 1, message: 'Nhập số tiền thực nhận nguyên dương' },
];

const REFERENCE_RULES = [
  { required: true, whitespace: true, message: 'Nhập mã tham chiếu sao kê ngân hàng' },
  {
    max: VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH,
    message: `Mã tham chiếu tối đa ${VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH} ký tự`,
  },
];

function buildSummaryItems(record) {
  const reasonLabel = RECONCILIATION_REASON_META[record.reason]?.label ?? record.reason;
  const currency = record.invoice?.currency;
  return [
    { key: 'case', label: 'Phiếu đối soát', children: `#${record.id} — ${reasonLabel}` },
    { key: 'member', label: 'Hội viên', children: record.member?.fullName ?? '—' },
    {
      key: 'invoice',
      label: 'Hóa đơn',
      children: record.invoice?.code ?? (record.invoiceId ? `#${record.invoiceId}` : '—'),
    },
    ...(record.invoice?.amount !== null && record.invoice?.amount !== undefined
      ? [
          {
            key: 'invoiceAmount',
            label: 'Tổng tiền hóa đơn',
            children: formatCurrency(record.invoice.amount, currency),
          },
        ]
      : []),
    ...(record.invoiceReceived !== null && record.invoiceReceived !== undefined
      ? [
          {
            key: 'received',
            label: 'Đã ghi nhận / Còn thiếu',
            children: `${formatCurrency(record.invoiceReceived, currency)} / ${formatCurrency(record.invoiceMissing ?? 0, currency)}`,
          },
        ]
      : []),
    {
      key: 'claimed',
      label: 'Số tiền trên phiếu',
      children: formatCurrency(record.amount, currency),
    },
  ];
}

/** Modal xác nhận thanh toán thủ công kèm mã tham chiếu sao kê (UC-PAY-05, S2-49). */
export function ManualConfirmModal({ record, onClose, onConfirmed }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();

  const confirmMutation = useMutation({
    mutationFn: ({ amount, reference }) =>
      confirmReconciliationPayment(record.id, { amount, reference: reference.trim() }),
    onSuccess: async ({ data, message: serverMsg }) => {
      message.success(formatConfirmOutcomeMessage(data, serverMsg));
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RECONCILIATIONS });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RECONCILIATION_SUMMARY });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
      onConfirmed?.();
      onClose();
    },
    onError: (error) => {
      form.setFields(error.toFormFields?.() ?? []);
      message.error(error.message || 'Không thể xác nhận thanh toán thủ công');
    },
  });

  if (!record) return null;

  return (
    <Modal
      open
      centered
      title={`Xác nhận thanh toán thủ công — Phiếu #${record.id}`}
      okText="Xác nhận khoản tiền"
      cancelText="Hủy"
      confirmLoading={confirmMutation.isPending}
      cancelButtonProps={{ disabled: confirmMutation.isPending }}
      onOk={form.submit}
      onCancel={confirmMutation.isPending ? undefined : onClose}
      destroyOnHidden
    >
      <Space orientation="vertical" size="middle" style={FULL_WIDTH}>
        <Alert
          type="info"
          showIcon
          title="Đối chiếu sao kê ngân hàng trước khi xác nhận"
          description="Số tiền xác nhận sẽ được ghi trực tiếp vào hóa đơn tương tự webhook SePay và lưu mã tham chiếu để kiểm tra về sau."
        />
        <Descriptions column={1} size="small" bordered items={buildSummaryItems(record)} />
        <Form
          form={form}
          layout="vertical"
          disabled={confirmMutation.isPending}
          initialValues={{ amount: getSuggestedConfirmAmount(record) }}
          onFinish={confirmMutation.mutate}
        >
          <Form.Item name="amount" label="Số tiền thực nhận trên sao kê (VND)" rules={AMOUNT_RULES}>
            <InputNumber
              min={1}
              precision={0}
              formatter={formatVndInput}
              parser={parseVndInput}
              placeholder="Nhập số tiền thực nhận"
              style={FULL_WIDTH}
            />
          </Form.Item>
          <Form.Item
            name="reference"
            label="Mã tham chiếu giao dịch / sao kê"
            rules={REFERENCE_RULES}
          >
            <Input
              maxLength={VALIDATION.PAYMENT_REFERENCE_MAX_LENGTH}
              placeholder="Ví dụ: FT261209123456 hoặc mã giao dịch ngân hàng"
            />
          </Form.Item>
        </Form>
      </Space>
    </Modal>
  );
}
