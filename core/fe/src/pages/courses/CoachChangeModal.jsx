import { useQuery } from '@tanstack/react-query';
import { Alert, App, DatePicker, Form, Modal, Select } from 'antd';
import { DATE_FORMATS, QUERY_KEYS } from '@/constants';
import { useScheduleMutation } from '@/hooks/useScheduleMutation';
import { listClassCoaches } from '@/services/classEditor.service';
import { changeCoach } from '@/services/sprint3.service';

/** Đổi HLV cho các buổi tương lai; để trống ngày áp dụng cho toàn bộ buổi còn lại (S3-44 UC-CB-03). */
export function CoachChangeModal({ item, onClose }) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const coaches = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'coaches'],
    queryFn: listClassCoaches,
  });

  const save = useScheduleMutation(
    ({ coachId, from }) =>
      changeCoach(item.id, {
        coachId,
        ...(from && { from: from.format('YYYY-MM-DD') }),
      }),
    () => {
      message.success('Đã đổi HLV phụ trách lớp');
      onClose();
    },
  );

  return (
    <Modal
      open
      title={`Đổi HLV phụ trách · ${item.name}`}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={save.isPending}
      okText="Đổi HLV"
      cancelText="Đóng"
    >
      <Alert
        type="info"
        showIcon
        title="Buổi đã qua giữ HLV cũ. Hội viên, HLV cũ và mới sẽ nhận thông báo."
        style={{ marginBottom: 16 }}
      />
      {(save.isError || coaches.isError) && (
        <Alert
          type="error"
          showIcon
          title={(save.error || coaches.error)?.message || 'Có lỗi xảy ra'}
          style={{ marginBottom: 16 }}
        />
      )}
      <Form form={form} layout="vertical" disabled={save.isPending} onFinish={save.mutate}>
        <Form.Item
          name="coachId"
          label="HLV thay thế"
          rules={[{ required: true, message: 'Vui lòng chọn HLV thay thế' }]}
        >
          <Select
            loading={coaches.isPending}
            placeholder="Chọn HLV có chuyên môn phù hợp"
            options={(coaches.data?.data || [])
              .filter(
                (c) =>
                  (c.subjectIds?.includes(item.subjectId) ||
                    c.subjects?.some((s) => s.id === item.subjectId) ||
                    !item.subjectId) &&
                  c.id !== item.coachId,
              )
              .map((c) => ({
                value: c.id,
                label: `${c.fullName}${c.phone ? ` (${c.phone})` : ''}`,
              }))}
          />
        </Form.Item>
        <Form.Item name="from" label="Từ ngày (để trống: áp dụng cho tất cả buổi tương lai)">
          <DatePicker format={DATE_FORMATS.DATE} style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  );
}
