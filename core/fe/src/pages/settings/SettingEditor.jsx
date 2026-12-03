import { getSettingValidationError } from '@scms/shared';
import { Alert, Form, Input, Modal, Select } from 'antd';

/** Kiểm tra metadata của cấu hình trước khi gửi lên máy chủ. */
export function SettingEditor({ item, mutation, onClose }) {
  const [form] = Form.useForm();
  return (
    <Modal
      open
      title={`Sửa ${item.label}`}
      okText="Lưu thay đổi"
      cancelText="Hủy"
      confirmLoading={mutation.isPending}
      onOk={() => form.submit()}
      onCancel={() => !mutation.isPending && onClose()}
      closable={!mutation.isPending}
      mask={{ closable: !mutation.isPending }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{ value: item.value }}
        disabled={mutation.isPending}
        onFinish={({ value }) => mutation.mutate([{ key: item.key, value: String(value) }])}
      >
        <Form.Item
          name="value"
          label={item.label}
          extra={item.description}
          rules={[
            {
              validator: (_, value) => {
                const error = getSettingValidationError(item, value);
                return error ? Promise.reject(new Error(error)) : Promise.resolve();
              },
            },
          ]}
        >
          {item.type === 'BOOLEAN' ? (
            <Select
              options={[
                { value: 'true', label: 'Bật' },
                { value: 'false', label: 'Tắt' },
              ]}
            />
          ) : (
            <Input inputMode={item.type === 'NUMBER' ? 'decimal' : undefined} />
          )}
        </Form.Item>
        {mutation.error && <Alert type="error" showIcon title={mutation.error.message} />}
      </Form>
    </Modal>
  );
}
