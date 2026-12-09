export const member = { id: 3, roleId: 1, fullName: 'Hội viên', status: 'ACTIVE', tokenVersion: 0 };
export const staff = { id: 4, roleId: 2, fullName: 'Nhân viên', status: 'ACTIVE', tokenVersion: 0 };
export const other = { ...member, id: 5 };
export const now = new Date('2030-01-01T00:00:00Z');
export const reason = 'Hội viên yêu cầu hủy tại quầy';

export const gymClass = {
  id: 6,
  name: 'Yoga',
  coachId: 7,
  status: 'CLOSED',
  sessions: [{ status: 'SCHEDULED', startAt: new Date('2030-01-02T12:00:00Z') }],
};

export const invoice = {
  id: 8,
  userId: member.id,
  classId: gymClass.id,
  kind: 'COURSE',
  status: 'PAID',
  planName: gymClass.name,
  code: 'HD000008',
  amount: 200000,
  sessionCount: 1,
};

export const enrollment = {
  id: 9,
  memberId: member.id,
  classId: gymClass.id,
  invoiceId: invoice.id,
  gymClass,
  status: 'BOOKED',
  enrolledAt: new Date('2029-12-31T12:00:00Z'),
};
