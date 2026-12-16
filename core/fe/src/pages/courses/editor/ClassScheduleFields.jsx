import { Button, DatePicker, Flex, Form, Select, TimePicker, Typography } from 'antd';
import { DATE_FORMATS } from '@/constants';
import { CourseDuration } from './CourseDuration';
import { CLASS_WEEKDAYS } from './classEditorValues';

const REQUIRED = [{ required: true, message: 'Vui lòng chọn thời gian' }];
const FULL_WIDTH = { width: '100%' };

function afterField(form, startField, exclusive = false) {
  return {
    validator: async (_, value) => {
      const start = form.getFieldValue(startField);
      if (!start || !value) return;
      if (value.isBefore(start) || (exclusive && value.isSame(start))) {
        throw new Error('Thời điểm kết thúc phải sau thời điểm bắt đầu');
      }
    },
  };
}

function validateEndTime(form, startField, frames) {
  return async (_, value) => {
    const startValue = form.getFieldValue(startField);
    if (!value || !startValue) return;
    const start = startValue.format(DATE_FORMATS.TIME);
    const end = value.format(DATE_FORMATS.TIME);
    if (start >= end) throw new Error('Giờ kết thúc phải sau giờ bắt đầu');
    if (!frames.some((frame) => frame.startTime <= start && frame.endTime >= end)) {
      throw new Error('Giờ học phải nằm trọn trong một khung giờ hoạt động');
    }
  };
}

async function validateWeeklySchedule(_, slots) {
  if (!slots?.length) throw new Error('Thêm ít nhất một buổi học trong tuần');
  const complete = slots.filter((slot) => slot?.hours?.every(Boolean));
  const overlaps = complete.some(({ dayOfWeek, hours: [start, end] }, index) =>
    complete
      .slice(index + 1)
      .some(
        ({ dayOfWeek: nextDay, hours: [nextStart, nextEnd] }) =>
          dayOfWeek === nextDay &&
          start.format(DATE_FORMATS.TIME) < nextEnd.format(DATE_FORMATS.TIME) &&
          nextStart.format(DATE_FORMATS.TIME) < end.format(DATE_FORMATS.TIME),
      ),
  );
  if (overlaps) throw new Error('Các buổi cùng ngày không được trùng giờ');
}

function WeeklyHoursFields({ name, frames }) {
  const form = Form.useFormInstance();
  const startField = ['weeklySchedule', name, 'hours', 0];

  return (
    <div className="scms-weekly-hours">
      <Form.Item name={[name, 'hours', 0]} label="Giờ bắt đầu" rules={REQUIRED}>
        <TimePicker format={DATE_FORMATS.TIME} placeholder="Bắt đầu" style={FULL_WIDTH} />
      </Form.Item>
      <Form.Item
        name={[name, 'hours', 1]}
        label="Giờ kết thúc"
        dependencies={[startField]}
        rules={[...REQUIRED, { validator: validateEndTime(form, startField, frames) }]}
      >
        <TimePicker format={DATE_FORMATS.TIME} placeholder="Kết thúc" style={FULL_WIDTH} />
      </Form.Item>
    </div>
  );
}

function ClassWeeklySchedule({ frames }) {
  return (
    <Form.List name="weeklySchedule" rules={[{ validator: validateWeeklySchedule }]}>
      {(fields, { add, remove }, { errors }) => (
        <Flex vertical gap="middle">
          {fields.map(({ key, name }, index) => (
            <section className="scms-weekly-slot" key={key}>
              <Flex align="center" justify="space-between" wrap>
                <Typography.Text strong>Buổi {index + 1} trong tuần</Typography.Text>
                <Button type="text" danger onClick={() => remove(name)}>
                  Xóa buổi
                </Button>
              </Flex>
              <div className="scms-weekly-slot__fields">
                <Form.Item
                  name={[name, 'dayOfWeek']}
                  label="Ngày học trong tuần"
                  rules={REQUIRED}
                >
                  <Select options={CLASS_WEEKDAYS} placeholder="Chọn ngày học" />
                </Form.Item>
                <WeeklyHoursFields name={name} frames={frames} />
              </div>
            </section>
          ))}
          <Form.ErrorList errors={errors} />
          <Button
            type="dashed"
            onClick={() => add()}
            disabled={fields.length >= CLASS_WEEKDAYS.length}
          >
            Thêm buổi trong tuần
          </Button>
        </Flex>
      )}
    </Form.List>
  );
}

/** Ngày khóa, cửa sổ đăng ký và mẫu giờ học hằng tuần theo giờ Việt Nam. */
export function ClassScheduleFields({ frames, subjects, editing }) {
  const form = Form.useFormInstance();
  return (
    <>
      <Typography.Paragraph type="secondary">
        Giờ Việt Nam. Khung giờ hoạt động:{' '}
        {frames.map(({ startTime, endTime }) => `${startTime}–${endTime}`).join(', ') ||
          'chưa được cấu hình'}
        .
      </Typography.Paragraph>
      <Form.Item name="startsOn" label="Ngày bắt đầu khóa" rules={REQUIRED}>
        <DatePicker format={DATE_FORMATS.DATE} style={FULL_WIDTH} />
      </Form.Item>
      {editing ? (
        <Form.Item
          name="endsOn"
          label="Ngày kết thúc khóa"
          dependencies={['startsOn']}
          rules={[...REQUIRED, afterField(form, 'startsOn')]}
        >
          <DatePicker format={DATE_FORMATS.DATE} style={FULL_WIDTH} />
        </Form.Item>
      ) : (
        <CourseDuration subjects={subjects} />
      )}
      <Form.Item name="registrationStartAt" label="Mở đăng ký lúc" rules={REQUIRED}>
        <DatePicker showTime format={DATE_FORMATS.DATE_TIME} style={FULL_WIDTH} />
      </Form.Item>
      <Form.Item
        name="registrationEndAt"
        label="Đóng đăng ký lúc"
        dependencies={['registrationStartAt']}
        rules={[...REQUIRED, afterField(form, 'registrationStartAt', true)]}
      >
        <DatePicker showTime format={DATE_FORMATS.DATE_TIME} style={FULL_WIDTH} />
      </Form.Item>
      <ClassWeeklySchedule frames={frames} />
    </>
  );
}
