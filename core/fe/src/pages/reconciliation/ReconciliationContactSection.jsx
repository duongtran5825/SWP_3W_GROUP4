import { PhoneOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App, Button, Card, Empty, Form, Input, Select, Space, Tag, Typography } from 'antd';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import { addReconciliationContact } from '@/services/reconciliation.service';
import { formatDateTime } from '@/utils/format';
import {
  CONTACT_CHANNEL,
  CONTACT_CHANNEL_META,
  CONTACT_CHANNEL_OPTIONS,
  isActiveReconciliationCase,
} from '@/utils/reconciliation';

const RESULT_MAX_LENGTH = 255;

function ContactHistoryList({ contacts }) {
  if (!contacts.length) {
    return (
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description="Chưa có ghi nhận liên hệ hội viên nào"
      />
    );
  }

  return (
    <Space orientation="vertical" size="small" style={{ width: '100%' }}>
      {contacts.map((item) => (
        <Card key={item.id} size="small">
          <Space orientation="vertical" size={2} style={{ width: '100%' }}>
            <Space wrap>
              <Tag color="blue">{CONTACT_CHANNEL_META[item.channel] ?? item.channel}</Tag>
              <Typography.Text strong>{item.actor?.fullName ?? 'Nhân viên'}</Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {formatDateTime(item.createdAt)}
              </Typography.Text>
            </Space>
            <Typography.Text>{item.content}</Typography.Text>
            {item.result && (
              <Typography.Text type="secondary">Kết quả: {item.result}</Typography.Text>
            )}
          </Space>
        </Card>
      ))}
    </Space>
  );
}

/** Hiển thị và ghi nhanh lần liên hệ hội viên để đáp ứng BR-PAY-19 trước khi xác nhận/từ chối. */
export function ReconciliationContactSection({ record }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const active = isActiveReconciliationCase(record);

  const contactMutation = useMutation({
    mutationFn: ({ channel, content, result }) =>
      addReconciliationContact(record.id, {
        channel,
        content: content.trim(),
        ...(result?.trim() ? { result: result.trim() } : {}),
      }),
    onSuccess: async ({ message: serverMsg }) => {
      message.success(serverMsg || 'Đã ghi nhận lần liên hệ hội viên');
      form.resetFields();
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.RECONCILIATIONS });
    },
    onError: (error) => {
      form.setFields(error.toFormFields?.() ?? []);
      message.error(error.message || 'Không thể lưu lần liên hệ');
    },
  });

  return (
    <Card size="small" title={`Nhật ký liên hệ hội viên (${record.contacts?.length ?? 0})`}>
      <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
        <ContactHistoryList contacts={record.contacts ?? []} />
        {active && (
          <Form
            form={form}
            layout="vertical"
            initialValues={{ channel: CONTACT_CHANNEL.PHONE }}
            disabled={contactMutation.isPending}
            onFinish={contactMutation.mutate}
          >
            <Form.Item
              name="channel"
              label="Kênh liên hệ"
              rules={[{ required: true, message: 'Chọn kênh liên hệ' }]}
            >
              <Select options={CONTACT_CHANNEL_OPTIONS} />
            </Form.Item>
            <Form.Item
              name="content"
              label="Nội dung trao đổi"
              rules={[
                { required: true, whitespace: true, message: 'Nhập nội dung đã liên hệ hội viên' },
                {
                  max: VALIDATION.DESCRIPTION_MAX_LENGTH,
                  message: `Tối đa ${VALIDATION.DESCRIPTION_MAX_LENGTH} ký tự`,
                },
              ]}
            >
              <Input.TextArea
                rows={2}
                maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
                placeholder="Ví dụ: Đã gọi xác minh ảnh chụp biên lai chuyển khoản với hội viên..."
              />
            </Form.Item>
            <Form.Item
              name="result"
              label="Kết quả trao đổi (không bắt buộc)"
              rules={[{ max: RESULT_MAX_LENGTH, message: `Tối đa ${RESULT_MAX_LENGTH} ký tự` }]}
            >
              <Input maxLength={RESULT_MAX_LENGTH} placeholder="Ví dụ: Hội viên đã gửi mã sao kê" />
            </Form.Item>
            <Button htmlType="submit" icon={<PhoneOutlined />} loading={contactMutation.isPending}>
              Ghi nhận lần liên hệ
            </Button>
          </Form>
        )}
      </Space>
    </Card>
  );
}
