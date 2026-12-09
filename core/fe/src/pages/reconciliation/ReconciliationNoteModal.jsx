import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Form, Input, Modal } from 'antd';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import {
  ignoreReconciliationCase,
  rejectReconciliationClaim,
} from '@/services/reconciliation.service';

const NOTE_ROWS = 3;

const ACTION_CONFIG = {
  reject: {
    title: 'Từ chối phiếu báo đã chuyển khoản',
    okText: 'Xác nhận từ chối',
    label: 'Lý do từ chối (sẽ gửi thông báo cho hội viên)',
    placeholder: 'Ví dụ: Đã kiểm tra sao kê nhưng chưa ghi nhận giao dịch khớp thông tin...',
    mutate: rejectReconciliationClaim,
    successFallback: 'Đã từ chối phiếu và gửi thông báo cho hội viên',
  },
  ignore: {
    title: 'Bỏ qua giao dịch không khớp',
    okText: 'Xác nhận bỏ qua',
    label: 'Ghi chú lý do bỏ qua',
    placeholder: 'Ví dụ: Giao dịch kiểm thử hoặc không thuộc trung tâm...',
    mutate: ignoreReconciliationCase,
    successFallback: 'Đã bỏ qua giao dịch',
  },
};

const NOTE_RULES = [
  { required: true, whitespace: true, message: 'Vui lòng nhập ghi chú / lý do' },
  {
    max: VALIDATION.DESCRIPTION_MAX_LENGTH,
    message: `Tối đa ${VALIDATION.DESCRIPTION_MAX_LENGTH} ký tự`,
  },
];

/** Modal nhập ghi chú bắt buộc cho thao tác từ chối báo chuyển khoản hoặc bỏ qua giao dịch. */
export function ReconciliationNoteModal({ action, record, onClose, onCompleted }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const config = ACTION_CONFIG[action];

  const mutation = useMutation({
    mutationFn: ({ note }) => config.mutate(record.id, { note: note.trim() }),
    onSuccess: async ({ message: serverMsg }) => {
      message.success(serverMsg || config.successFallback);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RECONCILIATIONS });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RECONCILIATION_SUMMARY });
      onCompleted?.();
      onClose();
    },
    onError: (error) => {
      form.setFields(error.toFormFields?.() ?? []);
      message.error(error.message || 'Không thể xử lý phiếu đối soát');
    },
  });

  if (!record || !config) return null;

  return (
    <Modal
      open
      centered
      title={`${config.title} #${record.id}`}
      okText={config.okText}
      cancelText="Hủy"
      okButtonProps={{ danger: action === 'reject' }}
      confirmLoading={mutation.isPending}
      cancelButtonProps={{ disabled: mutation.isPending }}
      onOk={form.submit}
      onCancel={mutation.isPending ? undefined : onClose}
      destroyOnHidden
    >
      <Form form={form} layout="vertical" disabled={mutation.isPending} onFinish={mutation.mutate}>
        <Form.Item name="note" label={config.label} rules={NOTE_RULES}>
          <Input.TextArea
            rows={NOTE_ROWS}
            showCount
            maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
            placeholder={config.placeholder}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
