import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, DatePicker, Form, Input, InputNumber, Modal } from 'antd';
import { useState } from 'react';
import { PERMISSIONS } from '@scms/shared';
import { INVOICE_CHANNEL, INVOICE_STATUS, QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { claimInvoiceTransfer } from '@/services/payment.service';

/** Gửi thông tin chuyển khoản để trung tâm kiểm tra, không tự cập nhật thanh toán. */
export function InvoiceTransferClaim({ invoice, viewerId }) {
  const { can } = usePermission();
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const client = useQueryClient();
  const claim = useMutation({
    mutationFn: (values) =>
      claimInvoiceTransfer(invoice.id, {
        ...values,
        transferredAt: values.transferredAt.toISOString(),
      }),
    onSuccess: () => {
      setOpen(false);
      form.resetFields();
      void message.success('Đã gửi thông tin chuyển khoản');
      void client.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
    },
  });
  if (
    invoice.userId !== viewerId ||
    invoice.channel !== INVOICE_CHANNEL.ONLINE ||
    invoice.status !== INVOICE_STATUS.PENDING ||
    !can(PERMISSIONS.PAYMENT_CHECKOUT)
  )
    return null;
  return (
    <>
      <Button
        onClick={() => {
          claim.reset();
          setOpen(true);
        }}
      >
        Tôi đã chuyển khoản
      </Button>
      <Modal
        open={open}
        title="Báo đã chuyển khoản"
        okText="Gửi thông tin"
        cancelText="Hủy"
        confirmLoading={claim.isPending}
        onOk={() => form.submit()}
        onCancel={() => !claim.isPending && setOpen(false)}
      >
        <ClaimForm form={form} claim={claim} />
      </Modal>
    </>
  );
}

function ClaimForm({ form, claim }) {
  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={(values) => claim.mutate(values)}
      disabled={claim.isPending}
    >
      <Form.Item
        name="transferredAt"
        label="Thời điểm chuyển"
        rules={[{ required: true, message: 'Chọn thời điểm chuyển' }]}
      >
        <DatePicker showTime style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item
        name="amount"
        label="Số tiền đã chuyển"
        rules={[{ required: true, type: 'integer', min: 1, message: 'Nhập số tiền nguyên dương' }]}
      >
        <InputNumber min={1} precision={0} style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item
        name="bankName"
        label="Ngân hàng chuyển"
        rules={[{ required: true, whitespace: true, message: 'Nhập tên ngân hàng' }]}
      >
        <Input />
      </Form.Item>
      <Form.Item name="reference" label="Mã giao dịch">
        <Input />
      </Form.Item>
      <Form.Item name="note" label="Ghi chú">
        <Input.TextArea />
      </Form.Item>
      {claim.isError && <Alert showIcon type="error" title={claim.error.message} />}
    </Form>
  );
}
