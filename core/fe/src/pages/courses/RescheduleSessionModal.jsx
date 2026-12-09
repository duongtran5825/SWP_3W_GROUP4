import {
  Alert,
  Button,
  Col,
  DatePicker,
  Descriptions,
  Form,
  Modal,
  Row,
  Space,
  TimePicker,
} from 'antd';
import dayjs from 'dayjs';
import { DATE_FORMATS, VIETNAM_TIME_ZONE } from '@/constants';
import { getSessionFormValues } from '@/utils/classSession';
import { formatDate, formatDateTime } from '@/utils/format';
import { useSessionReschedule } from './useSessionReschedule';

const FULL_WIDTH = { width: '100%' };
const FIELD_GUTTER = 12;

const validateEndAfterStart = (form) => ({
  validator: async (_, value) => {
    const start = form.getFieldValue('startTime');
    if (!start || !value) return;
    if (value.format(DATE_FORMATS.TIME) <= start.format(DATE_FORMATS.TIME)) {
      throw new Error('Giờ kết thúc phải sau giờ bắt đầu');
    }
  },
});

const disablePastDates = (current) =>
  Boolean(current) && current.isBefore(dayjs().tz(VIETNAM_TIME_ZONE).startOf('day'));

function RescheduleFeedback({ feedback }) {
  if (!feedback) return null;
  if (feedback.type === 'error') {
    const description = feedback.conflicts?.length ? (
      <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
        {feedback.conflicts.map((item, idx) => (
          <li key={`${item.memberId ?? idx}-${item.className ?? ''}`}>
            {item.fullName || `Hội viên #${item.memberId}`} — trùng với lớp{' '}
            <strong>{item.className || 'khác'}</strong>
          </li>
        ))}
      </ul>
    ) : undefined;
    return <Alert type="error" showIcon title={feedback.message} description={description} />;
  }

  return (
    <Alert
      type={feedback.type}
      showIcon
      title={feedback.message}
      description={feedback.description}
    />
  );
}

function RescheduleFormFields({ form }) {
  return (
    <>
      <Form.Item
        name="sessionDate"
        label="Ngày học mới"
        rules={[{ required: true, message: 'Vui lòng chọn ngày học mới' }]}
      >
        <DatePicker
          format={DATE_FORMATS.DATE}
          disabledDate={disablePastDates}
          placeholder="Chọn ngày"
          style={FULL_WIDTH}
        />
      </Form.Item>
      <Row gutter={FIELD_GUTTER}>
        <Col xs={24} sm={12}>
          <Form.Item
            name="startTime"
            label="Giờ bắt đầu mới"
            rules={[{ required: true, message: 'Chọn giờ bắt đầu' }]}
          >
            <TimePicker format={DATE_FORMATS.TIME} placeholder="Bắt đầu" style={FULL_WIDTH} />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12}>
          <Form.Item
            name="endTime"
            label="Giờ kết thúc mới"
            dependencies={['startTime']}
            rules={[{ required: true, message: 'Chọn giờ kết thúc' }, validateEndAfterStart(form)]}
          >
            <TimePicker format={DATE_FORMATS.TIME} placeholder="Kết thúc" style={FULL_WIDTH} />
          </Form.Item>
        </Col>
      </Row>
    </>
  );
}

/** Modal đổi giờ một buổi học có kiểm tra trùng lịch và chính sách trước khi lưu (S2-46). */
export function RescheduleSessionModal({ target, className, onClose }) {
  const [form] = Form.useForm();
  const session = target?.session;
  const actions = useSessionReschedule({ session, onClose });

  if (!session) return null;

  const busy = actions.previewMutation.isPending || actions.saveMutation.isPending;
  const currentRange = `${formatDateTime(session.startAt)} - ${formatDate(session.endAt, DATE_FORMATS.TIME)}`;
  const summaryItems = [
    ...(className ? [{ key: 'className', label: 'Lớp học', children: className }] : []),
    { key: 'sessionNo', label: 'Buổi học', children: `Buổi ${target.index}` },
    { key: 'current', label: 'Lịch hiện tại', children: currentRange },
  ];

  return (
    <Modal
      open
      centered
      title={`Đổi giờ buổi ${target.index}`}
      onCancel={busy ? undefined : onClose}
      destroyOnHidden
      footer={
        <Space>
          <Button onClick={onClose} disabled={busy}>
            Đóng
          </Button>
          <Button
            onClick={form.submit}
            loading={actions.previewMutation.isPending}
            disabled={actions.saveMutation.isPending}
          >
            Kiểm tra lịch
          </Button>
          <Button
            type="primary"
            disabled={!actions.verifiedPayload || actions.previewMutation.isPending}
            loading={actions.saveMutation.isPending}
            onClick={() => actions.saveMutation.mutate(actions.verifiedPayload)}
          >
            Xác nhận đổi giờ
          </Button>
        </Space>
      }
    >
      <Space orientation="vertical" size="middle" style={FULL_WIDTH}>
        <Descriptions column={1} size="small" bordered items={summaryItems} />
        <Form
          form={form}
          layout="vertical"
          disabled={busy}
          initialValues={getSessionFormValues(session)}
          onValuesChange={actions.resetPreview}
          onFinish={actions.handleCheck}
        >
          <RescheduleFormFields form={form} />
        </Form>
        <RescheduleFeedback feedback={actions.feedback} />
      </Space>
    </Modal>
  );
}
