export const TARGET_CAPACITY_RATIO = 0.6;
export const ROOM_TYPE_PREFIX = 'Demo bổ sung · ';
export const OPEN_CLASS_PREFIX = 'Demo lớp mở · ';

export const DEMO_COACHES = [
  { email: 'coach.yoga@scms.local', fullName: 'HLV Yoga (Demo)', subject: 'Yoga' },
  { email: 'coach.gym@scms.local', fullName: 'HLV Fitness (Demo)', subject: 'Gym & Fitness' },
  { email: 'coach.boxing@scms.local', fullName: 'HLV Boxing (Demo)', subject: 'Boxing' },
  {
    email: 'coach.pilates@scms.local',
    fullName: 'Hoàng Thu Hà (Demo)',
    subject: 'Pilates',
  },
  {
    email: 'coach.dance@scms.local',
    fullName: 'Phan Bảo Ngọc (Demo)',
    subject: 'Zumba & Dance',
  },
];

export const OPEN_CLASS_IMPORTS = [
  {
    key: 'yogaEveningBasics',
    subject: 'Yoga',
    room: 'Studio Yoga',
    coachEmail: 'coach.yoga@scms.local',
    slot: [1, '13:30', '14:30'],
  },
  {
    key: 'strengthWeekend',
    subject: 'Gym & Fitness',
    room: 'Phòng Gym',
    coachEmail: 'coach.gym@scms.local',
    slot: [3, '13:30', '14:30'],
  },
  {
    key: 'boxingWeekend',
    subject: 'Boxing',
    room: 'Sàn Boxing',
    coachEmail: 'coach.boxing@scms.local',
    slot: [6, '14:00', '15:00'],
  },
  {
    key: 'pilatesBasics',
    subject: 'Pilates',
    room: 'Phòng Pilates demo',
    coachEmail: 'coach.pilates@scms.local',
    slot: [4, '13:30', '14:30'],
  },
  {
    key: 'zumbaWeekend',
    subject: 'Zumba & Dance',
    room: 'Phòng Dance demo',
    coachEmail: 'coach.dance@scms.local',
    slot: [0, '13:30', '14:30'],
  },
];
