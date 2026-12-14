import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import {
  copyClassValues,
  classEditorPayload,
  classEditorValues,
  previewClassSessions,
} from './classEditorValues';

const CLASS = {
  id: 42,
  name: 'Lớp Yoga',
  description: '  Tập thở  ',
  subjectId: 1,
  roomId: 3,
  coachId: 5,
  capacity: 20,
  price: '240000',
  status: 'OPEN',
  startsOn: '2026-12-07',
  endsOn: '2026-12-14',
  registrationStartAt: '2026-12-06T18:00:00.000Z',
  registrationEndAt: '2026-12-07T21:00:00.000Z',
  weeklySchedule: [{ dayOfWeek: 1, startTime: '09:00', endTime: '10:15' }],
  sessions: [{ id: 81 }],
};

describe('class editor data', () => {
  it('copies configuration and weekly slots without reusing dates or registrations', () => {
    const values = copyClassValues({
      ...CLASS,
      status: 'COMPLETED',
      enrollments: [{ memberId: 7 }],
    });
    expect(values).toMatchObject({
      name: CLASS.name,
      coachId: 5,
      roomId: 3,
      price: 240000,
      status: 'OPEN',
    });
    expect(values.weeklySchedule[0].hours[0].format('HH:mm')).toBe('09:00');
    for (const field of [
      'id',
      'startsOn',
      'endsOn',
      'registrationStartAt',
      'registrationEndAt',
      'sessions',
      'enrollments',
    ])
      expect(values).not.toHaveProperty(field);
  });
  it('distinguishes keeping, replacing and removing the saved image', () => {
    const values = classEditorValues({ ...CLASS, image: { path: '/classes/images/old.webp' } });
    expect(classEditorPayload(values)).not.toHaveProperty('coverImage');
    const coverImage = 'data:image/jpeg;base64,YWJj';
    expect(classEditorPayload({ ...values, coverImage }).coverImage).toBe(coverImage);
    expect(classEditorPayload({ ...values, coverImage: null }).coverImage).toBeNull();
  });

  it('preserves Vietnam wall time and sends only supported fields when editing', () => {
    const payload = classEditorPayload(classEditorValues(CLASS));
    expect(payload).toEqual({
      name: CLASS.name,
      description: 'Tập thở',
      subjectId: 1,
      roomId: 3,
      coachId: 5,
      capacity: 20,
      price: 240000,
      status: 'OPEN',
      startsOn: '2026-12-07',
      endsOn: '2026-12-14',
      registrationStartAt: '2026-12-07T01:00:00+07:00',
      registrationEndAt: '2026-12-08T04:00:00+07:00',
      weeklySchedule: [{ dayOfWeek: 1, startTime: '09:00', endTime: '10:15' }],
    });
  });

  it('lists future sessions through the inclusive final date from the weekly template', () => {
    const values = classEditorValues(CLASS);
    const sessions = previewClassSessions(values, dayjs('2026-12-07T02:00:00Z').valueOf());
    expect(sessions).toEqual([
      {
        key: '2026-12-14/09:00/10:15',
        startAt: '2026-12-14T09:00:00+07:00',
        endAt: '2026-12-14T10:15:00+07:00',
      },
    ]);
  });
});
