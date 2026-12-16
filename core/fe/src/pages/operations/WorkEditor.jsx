import { DatePicker, Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { ExerciseBuilder } from './ExerciseBuilder';
import { kinds, useSave } from './operations';
import './workEditor.css';

const required = [{ required: true }];
const MODAL_WIDTH = 680;
const MODAL_STYLES = {
  body: {
    maxHeight: 'calc(100vh - 200px)',
    overflowY: 'auto',
    padding: '8px 24px 20px',
  },
};

function Audience({ classes }) {
  const form = Form.useFormInstance();
  const classId = Form.useWatch('classId', form);
  const members = classes.find((c) => c.id === classId)?.enrollments ?? [];
  return (
    <>
      <Form.Item name="kind" label="Loại nội dung" rules={required}>
        <Select options={Object.entries(kinds).map(([value, label]) => ({ value, label }))} />
      </Form.Item>
      <Form.Item name="classId" label="Lớp phụ trách" rules={required}>
        <Select
          placeholder="Chọn lớp"
          options={classes.map((c) => ({
            value: c.id,
            label: c.name + ' · ' + c.enrollments.length + ' học viên',
            disabled: !c.enrollments.length,
          }))}
          onChange={() => form.setFieldValue('memberId', undefined)}
        />
      </Form.Item>
      <Form.Item name="memberId" label="Người nhận" extra="Để trống để gửi cho cả lớp.">
        <Select
          disabled={!classId}
          allowClear
          placeholder="Cả lớp"
          options={members.map(({ member }) => ({ value: member.id, label: member.fullName }))}
        />
      </Form.Item>
    </>
  );
}

export function WorkEditor({ classes, item, close }) {
  const [form] = Form.useForm();
  const kind = Form.useWatch('kind', form) ?? item.kind;
  const save = useSave(close);
  function submit(values) {
    save.mutate({
      method: item.id ? 'put' : 'post',
      path: item.id ? '/training/work/' + item.id : '/training/work',
      values: {
        ...values,
        dueAt: kind === 'NOTICE' ? null : (values.dueAt?.toISOString() ?? null),
      },
    });
  }
  return (
    <Modal
      className="scms-work-editor-modal"
      open
      centered
      width={MODAL_WIDTH}
      styles={MODAL_STYLES}
      title={item.id ? 'Chỉnh sửa nội dung' : 'Giao bài và gửi thông báo'}
      onCancel={close}
      okText={item.id ? 'Cập nhật' : 'Gửi'}
      cancelText="Hủy"
      confirmLoading={save.isPending}
      onOk={form.submit}
    >
      <Form
        className="scms-work-editor-form"
        form={form}
        layout="vertical"
        onFinish={submit}
        initialValues={{ ...item, dueAt: item.dueAt ? dayjs(item.dueAt) : null }}
      >
        {!item.id && <Audience classes={classes} />}
        <Form.Item name="title" label="Tiêu đề" rules={required}>
          <Input maxLength={120} />
        </Form.Item>
        <Form.Item name="instructions" label="Nội dung" rules={required}>
          <Input.TextArea
            rows={5}
            maxLength={4000}
            showCount
            placeholder={
              kind === 'NOTICE'
                ? 'Nội dung gửi học viên'
                : 'Ghi rõ mục tiêu, bài tập từng ngày, số hiệp, số lần và thời gian nghỉ.'
            }
          />
        </Form.Item>
        {kind !== 'NOTICE' && <ExerciseBuilder parent={form} />}
        {kind !== 'NOTICE' && (
          <Form.Item name="dueAt" label="Hạn hoàn thành">
            <DatePicker showTime format="DD/MM/YYYY HH:mm" />
          </Form.Item>
        )}
      </Form>
    </Modal>
  );
}
