import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  cancelClassSession,
  previewSessionReschedule,
  rescheduleClassSession,
} from './class.service';
import { http } from './http';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('class.service session actions (S2-46 & S2-47)', () => {
  it('previews session reschedule via POST /classes/sessions/:id/reschedule-preview', () => {
    const payload = {
      startAt: '2026-05-10T09:00:00+07:00',
      endAt: '2026-05-10T10:30:00+07:00',
    };
    previewSessionReschedule(15, payload);
    expect(http.post).toHaveBeenCalledWith('/classes/sessions/15/reschedule-preview', payload);
  });

  it('reschedules a session via PATCH /classes/sessions/:id', () => {
    const payload = {
      startAt: '2026-05-10T09:00:00+07:00',
      endAt: '2026-05-10T10:30:00+07:00',
    };
    rescheduleClassSession(15, payload);
    expect(http.patch).toHaveBeenCalledWith('/classes/sessions/15', payload);
  });

  it('cancels a session via POST /classes/sessions/:id/cancellation', () => {
    const payload = { reason: 'Bảo trì phòng tập đột xuất' };
    cancelClassSession(15, payload);
    expect(http.post).toHaveBeenCalledWith('/classes/sessions/15/cancellation', payload);
  });
});
