import { Flex, Form, Input, InputNumber, Modal, Switch } from 'antd';
import { useSave } from './operations';
const path = '/membership-plans';
const required = [{ required: true }];
export function PlanEditor({ item, close }) {
  const [form] = Form.useForm();
  const save = useSave(close);
  return (
    <Modal
      open
      title={item.id ? 'Sửa gói tập' : 'Tạo gói tập'}
      onCancel={close}
      onOk={form.submit}
      confirmLoading={save.isPending}
      okText="Lưu"
      cancelText="Hủy"
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={item}
        onFinish={(values) =>
          save.mutate({
            method: item.id ? 'put' : 'post',
            path: item.id ? path + '/' + item.id : path,
            values,
          })
        }
      >
        <Form.Item name="code" label="Mã gói" rules={required}>
          <Input maxLength={50} />
        </Form.Item>
        <Form.Item name="name" label="Tên gói" rules={required}>
          <Input maxLength={100} />
        </Form.Item>
        <Form.Item name="description" label="Quyền lợi">
          <Input.TextArea maxLength={500} />
        </Form.Item>
        <Flex gap="middle" wrap>
          <Form.Item name="price" label="Giá (đồng)" rules={required}>
            <InputNumber style={{ width: 180 }} min={1} max={2147483647} precision={0} />
          </Form.Item>
          <Form.Item name="durationDays" label="Thời hạn (ngày)" rules={required}>
            <InputNumber min={1} max={3650} precision={0} />
          </Form.Item>
        </Flex>
        <Form.Item name="isActive" label="Đang bán" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}
