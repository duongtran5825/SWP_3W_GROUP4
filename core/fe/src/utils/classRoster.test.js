import { describe, expect, it } from 'vitest';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import {
  buildRosterTarget,
  filterClassRoster,
  formatRosterActionLabel,
  summarizeClassRoster,
} from './classRoster';

describe('classRoster utilities', () => {
  it('builds a roster target from a weekly teaching session payload', () => {
    const session = {
      id: 101,
      classId: 12,
      className: 'Yoga cơ bản sáng',
      subject: 'Yoga',
      room: 'Phòng A1',
      coach: 'HLV Minh',
      gymClass: {
        id: 12,
        name: 'Yoga cơ bản sáng',
        subject: { name: 'Yoga' },
        room: { name: 'Phòng A1' },
        coach: { fullName: 'HLV Minh' },
        capacity: 15,
        enrolledCount: 8,
        heldSeats: 2,
        status: 'OPEN',
        startsOn: '2026-12-01',
        endsOn: '2026-12-30',
      },
    };

    expect(buildRosterTarget(session)).toEqual({
      id: 12,
      name: 'Yoga cơ bản sáng',
      subjectName: 'Yoga',
      roomName: 'Phòng A1',
      instructorName: 'HLV Minh',
      capacity: 15,
      enrolledCount: 8,
      heldSeats: 2,
      status: 'OPEN',
      startsOn: '2026-12-01',
      endsOn: '2026-12-30',
    });
  });

  it('builds a roster target directly from a class record', () => {
    const target = buildRosterTarget({
      id: 5,
      name: 'HIIT tối',
      subject: { name: 'Fitness' },
      room: { name: 'Studio 2' },
      coach: { fullName: 'HLV Lan' },
      capacity: 20,
      enrolledCount: 12,
      status: 'OPEN',
    });

    expect(target).toMatchObject({
      id: 5,
      name: 'HIIT tối',
      subjectName: 'Fitness',
      roomName: 'Studio 2',
      instructorName: 'HLV Lan',
      capacity: 20,
      enrolledCount: 12,
    });
  });

  it('summarizes enrollment counts by status', () => {
    const items = [
      { id: 1, status: ENROLLMENT_STATUS.BOOKED },
      { id: 2, status: ENROLLMENT_STATUS.BOOKED },
      { id: 3, status: ENROLLMENT_STATUS.PENDING_PAYMENT },
      { id: 4, status: ENROLLMENT_STATUS.CANCELLED },
    ];

    expect(summarizeClassRoster(items)).toEqual({
      total: 4,
      booked: 2,
      pendingPayment: 1,
      cancelled: 1,
    });
  });

  it('filters roster entries by search keyword across name, email, phone and status', () => {
    const items = [
      {
        id: 1,
        status: ENROLLMENT_STATUS.BOOKED,
        member: { fullName: 'Nguyễn Văn An', email: 'an@scms.local', phone: '0901000011' },
      },
      {
        id: 2,
        status: ENROLLMENT_STATUS.PENDING_PAYMENT,
        member: { fullName: 'Trần Thị Bình', email: 'binh@scms.local', phone: '0901000012' },
      },
      {
        id: 3,
        status: ENROLLMENT_STATUS.CANCELLED,
        member: { fullName: 'Lê Minh Châu', email: 'chau@scms.local', phone: '0901000013' },
      },
    ];

    expect(filterClassRoster(items, { search: '0901000012' }).map((i) => i.id)).toEqual([2]);
    expect(filterClassRoster(items, { search: 'văn an' }).map((i) => i.id)).toEqual([1]);
    expect(
      filterClassRoster(items, { status: ENROLLMENT_STATUS.CANCELLED }).map((i) => i.id),
    ).toEqual([3]);
    expect(
      filterClassRoster(items, { search: 'scms.local', status: ENROLLMENT_STATUS.BOOKED }).map(
        (i) => i.id,
      ),
    ).toEqual([1]);
  });

  it('formats known audit action labels and falls back gracefully', () => {
    expect(formatRosterActionLabel('CREATE')).toBe('Đăng ký lớp');
    expect(formatRosterActionLabel('DELETE')).toBe('Hủy đăng ký');
    expect(formatRosterActionLabel('CUSTOM_ACTION')).toBe('CUSTOM_ACTION');
  });
});
