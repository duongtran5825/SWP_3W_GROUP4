import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { DATE_FORMATS, VIETNAM_TIME_ZONE } from '@/constants';
import { CLASS_STATUS } from '@/constants/classes';

dayjs.extend(utc);
dayjs.extend(timezone);

const DATE_INPUT_FORMAT = 'YYYY-MM-DD';
const TIMESTAMP_INPUT_FORMAT = 'YYYY-MM-DDTHH:mm:ss';
const TIME_INPUT_DATE = '2000-01-01';
const SLOTS_PREVIEW_DAY_LIMIT = 366;

export const EDITABLE_CLASS_STATUSES = [CLASS_STATUS.OPEN, CLASS_STATUS.CLOSED];
export const CLASS_WEEKDAYS = [
  { value: 1, label: 'Thứ Hai' },
  { value: 2, label: 'Thứ Ba' },
  { value: 3, label: 'Thứ Tư' },
  { value: 4, label: 'Thứ Năm' },
  { value: 5, label: 'Thứ Sáu' },
  { value: 6, label: 'Thứ Bảy' },
  { value: 0, label: 'Chủ nhật' },
];

const localTimestamp = (value) =>
  dayjs.tz(value.format(TIMESTAMP_INPUT_FORMAT), VIETNAM_TIME_ZONE).format();
const timeInput = (value) => dayjs(`${TIME_INPUT_DATE}T${value}`);
const slotValues = ({ dayOfWeek, startTime, endTime }) => ({
  dayOfWeek,
  hours: [timeInput(startTime), timeInput(endTime)],
});

/** Chuyển cấu hình đã lưu thành giá trị nhập theo giờ Việt Nam. */
export function classEditorValues(item) {
  if (!item) return { price: 0, status: CLASS_STATUS.OPEN, weeklySchedule: [{}] };
  return {
    name: item.name,
    description: item.description,
    subjectId: item.subjectId,
    roomId: item.roomId,
    coachId: item.coachId,
    capacity: item.capacity,
    price: Number(item.price ?? 0),
    status: item.status,
    startsOn: dayjs(item.startsOn),
    endsOn: dayjs(item.endsOn),
    registrationStartAt: dayjs(item.registrationStartAt).tz(VIETNAM_TIME_ZONE),
    registrationEndAt: dayjs(item.registrationEndAt).tz(VIETNAM_TIME_ZONE),
    weeklySchedule: item.weeklySchedule.map(slotValues),
  };
}

/** Dùng mẫu giờ tuần, giữ biểu diễn ngày và giờ đúng hợp đồng tạo/sửa lớp. */
export function classEditorPayload(values) {
  return {
    name: values.name,
    ...(values.coverImage !== undefined && { coverImage: values.coverImage }),
    description: values.description?.trim() || null,
    subjectId: values.subjectId,
    roomId: values.roomId,
    coachId: values.coachId,
    capacity: values.capacity,
    price: values.price,
    status: values.status,
    startsOn: values.startsOn.format(DATE_INPUT_FORMAT),
    endsOn: values.endsOn.format(DATE_INPUT_FORMAT),
    registrationStartAt: localTimestamp(values.registrationStartAt),
    registrationEndAt: localTimestamp(values.registrationEndAt),
    weeklySchedule: values.weeklySchedule.map(({ dayOfWeek, hours: [start, end] }) => ({
      dayOfWeek,
      startTime: start.format(DATE_FORMATS.TIME),
      endTime: end.format(DATE_FORMATS.TIME),
    })),
  };
}

const toPreviewSlot = ({ dayOfWeek, hours }) => ({
  dayOfWeek,
  start: hours[0].format(DATE_FORMATS.TIME),
  end: hours[1].format(DATE_FORMATS.TIME),
});

function previewSlotsForDay(date, slots, now) {
  const day = date.format(DATE_INPUT_FORMAT);
  return slots
    .filter(({ dayOfWeek, start, end }) => date.day() === dayOfWeek && end > start)
    .map(({ start, end }) => {
      const startAt = dayjs.tz(`${day}T${start}`, VIETNAM_TIME_ZONE);
      const endAt = dayjs.tz(`${day}T${end}`, VIETNAM_TIME_ZONE);
      return { key: `${day}/${start}/${end}`, startAt, endAt };
    })
    .filter(({ startAt }) => startAt.valueOf() > now);
}

/** Xem trước các buổi chưa diễn ra. Máy chủ xác nhận lịch khi lưu. */
export function previewClassSessions(
  { startsOn, endsOn, weeklySchedule, limit },
  now = Date.now(),
) {
  const slots = (weeklySchedule ?? [])
    .filter(({ hours } = {}) => hours?.[0] && hours?.[1])
    .map(toPreviewSlot);
  if (!startsOn || !endsOn || !slots.length) return [];
  const begin = dayjs.tz(startsOn.format(DATE_INPUT_FORMAT), VIETNAM_TIME_ZONE);
  const end = dayjs.tz(endsOn.format(DATE_INPUT_FORMAT), VIETNAM_TIME_ZONE);
  if (end.diff(begin, 'day') > SLOTS_PREVIEW_DAY_LIMIT) return [];

  const result = new Map();
  for (let date = begin; !date.isAfter(end); date = date.add(1, 'day')) {
    for (const entry of previewSlotsForDay(date, slots, now)) {
      result.set(entry.key, entry);
    }
    if (result.size >= limit) break;
  }
  return [...result.values()]
    .sort((a, b) => a.startAt.valueOf() - b.startAt.valueOf())
    .map(({ key, startAt, endAt }) => ({ key, startAt: startAt.format(), endAt: endAt.format() }));
}

/** Chỉ sao chép cấu hình, yêu cầu nhập ngày mới trước khi tạo lớp. */
export function copyClassValues(item) {
  const { description, subjectId, roomId, coachId, capacity, price, weeklySchedule } =
    classEditorValues(item);
  return {
    name: item.name,
    description,
    subjectId,
    roomId,
    coachId,
    capacity,
    price,
    weeklySchedule,
    status: CLASS_STATUS.OPEN,
  };
}

/** Chốt theo ngày của buổi cuối vì API sinh tất cả khung giờ trong ngày đó. */
export function courseSchedulePlan({ startsOn, weeklySchedule, total }, now = Date.now()) {
  if (!startsOn || !Number.isInteger(total) || total < 1 || !weeklySchedule?.length) return null;
  const complete = weeklySchedule.every(
    (slot) => Number.isInteger(slot?.dayOfWeek) && slot.hours?.[0] && slot.hours?.[1],
  );
  if (!complete) return null;
  const sessions = previewClassSessions(
    {
      startsOn,
      weeklySchedule,
      endsOn: startsOn.add(SLOTS_PREVIEW_DAY_LIMIT, 'day'),
      limit: total,
    },
    now,
  );
  if (sessions.length < total)
    return {
      error: 'Không đủ buổi trong giới hạn lịch. Hãy tăng số buổi mỗi tuần hoặc đổi ngày bắt đầu.',
    };
  if (sessions.length > total)
    return {
      error:
        'Ngày cuối có nhiều khung giờ làm vượt số buổi của khóa. Hãy đổi ngày học hoặc ngày bắt đầu.',
    };
  const last = dayjs(sessions.at(-1).startAt).tz(VIETNAM_TIME_ZONE);
  return {
    endsOn: dayjs(last.format(DATE_INPUT_FORMAT)),
    weeks: Math.ceil(total / weeklySchedule.length),
  };
}
