import { describe, expect, it, vi } from 'vitest';
import { previewRoomMaintenance, saveRoomMaintenance } from '@/services/catalog.service';
import { http } from '@/services/http';

vi.mock('@/services/http', () => ({ http: { get: vi.fn(), post: vi.fn() } }));

describe('Room maintenance API', () => {
  const range = { startAt: '2099-01-10T12:00:00.000Z', endAt: '2099-01-10T13:00:00.000Z' };

  it('returns conflicting sessions for the selected room and interval', async () => {
    const sessions = [{ id: 42, gymClass: { name: 'Boxing' } }];
    http.get.mockResolvedValue({ data: sessions });
    await expect(previewRoomMaintenance(5, range)).resolves.toEqual({ data: sessions });
    expect(http.get).toHaveBeenCalledWith('/rooms/5/maintenance-preview', { params: range });
  });

  it('submits the maintenance interval and reason without session assignments', async () => {
    const reason = 'Bảo trì máy lạnh';
    await saveRoomMaintenance(5, { ...range, reason });
    expect(http.post).toHaveBeenCalledWith('/rooms/5/maintenance', { ...range, reason });
  });
});
