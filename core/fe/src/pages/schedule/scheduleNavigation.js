import { PERMISSIONS as P } from '@scms/shared';

export const CLASS_READ_PERMISSIONS = [P.CLASS_READ, P.CLASS_READ_ALL];
export const RESOURCE_READ_PERMISSIONS = [P.SUBJECT_READ, P.ROOM_READ];

export const SCHEDULE_TABS = [
  { value: 'manage', label: 'Quản lý lớp', any: [P.CLASS_READ_ALL] },
  {
    value: 'staff',
    label: 'Đăng ký / hủy hộ',
    any: CLASS_READ_PERMISSIONS,
    all: [P.CLASS_ENROLL_FOR_MEMBER, P.MEMBER_READ],
  },
  { value: 'teaching', label: 'Lịch dạy', any: [P.SCHEDULE_VIEW_TEACHING] },
  { value: 'open', label: 'Lớp đang mở', any: CLASS_READ_PERMISSIONS },
  { value: 'own', label: 'Lịch tập của tôi', any: [P.SCHEDULE_VIEW_OWN] },
  { value: 'management', label: 'Lịch trung tâm', any: [P.CLASS_READ_ALL] },
  { value: 'subjects', label: 'Bộ môn', any: [P.SUBJECT_READ] },
  { value: 'rooms', label: 'Phòng tập', any: [P.ROOM_READ] },
  { value: 'room-types', label: 'Loại phòng', any: [P.ROOM_READ] },
  {
    value: 'frames',
    label: 'Khung giờ',
    any: [P.ROOM_READ, P.SETTING_READ, P.CLASS_CREATE, P.CLASS_UPDATE],
  },
];

export const SCHEDULE_PERMISSIONS = [...new Set(SCHEDULE_TABS.flatMap(({ any }) => any))];
