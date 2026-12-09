import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Descriptions, Form, Input, Modal, Space } from 'antd';
import { DATE_FORMATS, QUERY_KEYS, VALIDATION } from '@/constants';
import { cancelClassSession } from '@/services/class.service';
import { formatDate, formatDateTime } from '@/utils/format';

const REASON_ROWS = 3;

const REASON_RULES = [
  { required: true, whitespace: true, message: 'Vui lòng nhập lý do hủy buổi học' },
  {
    max: VALIDATION.DESCRIPTION_MAX_LENGTH,
    message: `Lý do tối đa ${VALIDATION.DESCRIPTION_MAX_LENGTH} ký tự`,
  },
];

function buildCancelSummaryItems(target, className) {
  const { session, index } = target;
  const timeRange = `${formatDateTime(session.startAt)} - ${formatDate(session.endAt, DATE_FORMATS.TIME)}`;
  return [
    ...(className ? [{ key: 'className', label: 'Lớp học', children: className }] : []),
    { key: 'sessionNo', label: 'Buổi học', children: `Buổi ${index}` },
    { key: 'time', label: 'Thời gian', children: timeRange },
  ];
}

/** Modal hủy một buổi học kèm lý do bắt buộc và thông báo cho học viên (S2-47). */
export function CancelSessionModal({ target, className, onClose }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const session = target?.session;

  const cancelMutation = useMutation({
    mutationFn: ({ reason }) => cancelClassSession(session.id, { reason: reason.trim() }),
    onSuccess: async ({ message: confirmation }) => {
      message.success(confirmation || 'Đã hủy buổi học và thông báo hội viên');
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SCHEDULE });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
      onClose();
    },
    onError: (error) => {
      form.setFields(error.toFormFields?.() ?? []);
      message.error(error.message || 'Không thể hủy buổi học');
    },
  });

  if (!session) return null;

  return (
    <Modal
      open
      centered
      title={`Hủy buổi ${target.index}`}
      okText="Xác nhận hủy buổi"
      cancelText="Giữ buổi học"
      okButtonProps={{ danger: true }}
      confirmLoading={cancelMutation.isPending}
      cancelButtonProps={{ disabled: cancelMutation.isPending }}
      onOk={form.submit}
      onCancel={cancelMutation.isPending ? undefined : onClose}
      destroyOnHidden
    >
      <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
        <Alert
          type="warning"
          showIcon
          title="Hủy buổi học sẽ thông báo cho toàn bộ học viên đã đăng ký"
          description="Buổi học sẽ chuyển sang trạng thái Đã hủy và hệ thống tự động xử lý chính sách đền bù (nếu áp dụng)."
        />
        <Descriptions
          column={1}
          size="small"
          bordered
          items={buildCancelSummaryItems(target, className)}
        />
        <Form
          form={form}
          layout="vertical"
          disabled={cancelMutation.isPending}
          onFinish={cancelMutation.mutate}
        >
          <Form.Item name="reason" label="Lý do hủy buổi" rules={REASON_RULES}>
            <Input.TextArea
              rows={REASON_ROWS}
              showCount
              maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
              placeholder="Nhập lý do hủy buổi học (ví dụ: Bảo trì phòng tập, thay đổi lịch đột xuất...)"
            />
          </Form.Item>
        </Form>
      </Space>
    </Modal>
  );
}
