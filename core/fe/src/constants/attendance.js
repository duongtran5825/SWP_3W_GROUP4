export const ATTENDANCE_STATUS = Object.freeze({
  PRESENT: 'PRESENT',
  ABSENT: 'ABSENT',
  EXCUSED: 'EXCUSED',
});

export const ATTENDANCE_STATUS_META = Object.freeze({
  [ATTENDANCE_STATUS.PRESENT]: { label: 'Có mặt', color: 'green' },
  [ATTENDANCE_STATUS.ABSENT]: { label: 'Vắng mặt', color: 'red' },
  [ATTENDANCE_STATUS.EXCUSED]: { label: 'Đã xin nghỉ', color: 'blue' },
});
