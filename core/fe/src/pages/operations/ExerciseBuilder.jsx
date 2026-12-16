import { Button, DatePicker, Flex, Form, Input, InputNumber, Modal } from 'antd';
import { useState } from 'react';
const required = [{ required: true }];

export function ExerciseBuilder({ parent }) {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  function append({ date, name, sets, reps, duration }) {
    const line = [
      date.format('DD/MM/YYYY'),
      name,
      sets + ' hiệp',
      reps + ' lần',
      duration && duration + ' phút',
    ]
      .filter(Boolean)
      .join(' · ');
    const value = [parent.getFieldValue('instructions'), line].filter(Boolean).join('\n');
    if (value.length > 4000) {
      form.setFields([{ name: 'name', errors: ['Nội dung vượt quá 4.000 ký tự'] }]);
      return;
    }
    parent.setFieldValue('instructions', value);
    form.resetFields();
    setOpen(false);
  }
  return (
    <>
      <Button className="scms-exercise-builder-trigger" onClick={() => setOpen(true)}>
        + Thêm bài tập theo ngày
      </Button>
      {open && (
        <Modal
          title="Bài tập theo ngày"
          open
          onOk={form.submit}
          okText="Thêm vào nội dung"
          cancelText="Hủy"
          onCancel={() => setOpen(false)}
        >
          <Form form={form} layout="vertical" onFinish={append} component={false}>
            <Form.Item label="Ngày tập" name="date" rules={required}>
              <DatePicker format="DD/MM/YYYY" />
            </Form.Item>
            <Form.Item label="Bài tập" name="name" rules={required}>
              <Input maxLength={120} />
            </Form.Item>
            <Flex wrap gap="small">
              <Form.Item label="Số hiệp" name="sets" rules={required}>
                <InputNumber min={1} precision={0} />
              </Form.Item>
              <Form.Item label="Số lần" name="reps" rules={required}>
                <InputNumber min={1} precision={0} />
              </Form.Item>
              <Form.Item label="Số phút" name="duration">
                <InputNumber min={1} />
              </Form.Item>
            </Flex>
          </Form>
        </Modal>
      )}
    </>
  );
}
