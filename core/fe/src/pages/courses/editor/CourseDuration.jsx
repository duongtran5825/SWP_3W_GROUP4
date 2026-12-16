import { useEffect } from 'react';
import { Alert, DatePicker, Form } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { SetSubjectDuration } from './SetSubjectDuration';
import { courseSchedulePlan } from './classEditorValues';
import './courseDuration.css';

/** Tính ngày kết thúc từ mẫu tuần, không cho sửa riêng số buổi của bộ môn. */
export function CourseDuration({ subjects }) {
  const form = Form.useFormInstance();
  const subjectId = Form.useWatch('subjectId', form);
  const startsOn = Form.useWatch('startsOn', form);
  const weeklySchedule = Form.useWatch('weeklySchedule', form);
  const subject = subjects.find((item) => item.id === subjectId);
  const total = subject?.sessionCount;
  const plan = courseSchedulePlan({ startsOn, weeklySchedule, total });
  const { endsOn: end, error } = plan ?? {};

  useEffect(() => {
    form.setFieldValue('endsOn', end);
  }, [form, end]);

  const missing = subject && !total;
  const message = missing ? 'Bộ môn chưa có số buổi mỗi khóa' : error;
  return (
    <>
      <CourseDurationAlert
        noticeClass={durationNoticeClass(missing, message)}
        missing={missing}
        message={message}
        plan={plan}
        subject={subject}
        total={total}
        weeklySchedule={weeklySchedule}
      />
      <Form.Item
        name="endsOn"
        label="Ngày kết thúc khóa"
        rules={[{ required: true, message: message || 'Hoàn tất lịch tuần để tính ngày kết thúc' }]}
      >
        <DatePicker
          disabled
          format={DATE_FORMATS.DATE}
          placeholder="Tự tính theo buổi cuối"
          style={{ width: '100%' }}
        />
      </Form.Item>
    </>
  );
}

function CourseDurationAlert({
  noticeClass,
  missing,
  message,
  plan,
  subject,
  total,
  weeklySchedule,
}) {
  return (
    <Alert
      className={`scms-course-duration-alert ${noticeClass}`}
      showIcon
      type={message ? 'warning' : 'info'}
      title={message || durationTitle(total)}
      description={missing ? undefined : scheduleHint(plan, weeklySchedule)}
      action={missing ? <SetSubjectDuration key={subject.id} subject={subject} /> : undefined}
    />
  );
}

function durationNoticeClass(missing, message) {
  if (missing) return 'scms-course-duration-alert--missing';
  return message ? '' : 'scms-course-duration-alert--info';
}

function durationTitle(total) {
  return total ? `${total} buổi / khóa` : 'Chọn bộ môn để xác định số buổi';
}

function scheduleHint(plan, weeklySchedule) {
  if (plan?.weeks) return `${weeklySchedule.length} buổi/tuần · ${plan.weeks} tuần học`;
  return 'Chọn ngày bắt đầu và điền đủ thứ, giờ học cho từng buổi trong tuần.';
}
