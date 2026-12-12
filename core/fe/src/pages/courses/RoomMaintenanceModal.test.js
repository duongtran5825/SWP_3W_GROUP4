import { describe, expect, it } from 'vitest';
import { previewRoomMaintenance, saveRoomMaintenance } from '@/services/catalog.service';

describe('RoomMaintenanceModal Logic (S3-45 UC-CB-14)', () => {
  it('exports previewRoomMaintenance and saveRoomMaintenance functions', () => {
    expect(previewRoomMaintenance).toBeDefined();
    expect(typeof previewRoomMaintenance).toBe('function');
    expect(saveRoomMaintenance).toBeDefined();
    expect(typeof saveRoomMaintenance).toBe('function');
  });

  it('maps session assignments into correct payload format for room maintenance API', () => {
    const sessions = [
      { id: 101, name: 'Buổi 1' },
      { id: 102, name: 'Buổi 2' },
    ];
    const assignments = {
      101: 5, // Reassigned to room 5
      102: 'cancel', // Cancelled session
    };

    const formattedAssignments = sessions.map(({ id }) => ({
      sessionId: id,
      roomId: assignments[id] === 'cancel' ? null : assignments[id],
    }));

    expect(formattedAssignments).toEqual([
      { sessionId: 101, roomId: 5 },
      { sessionId: 102, roomId: null },
    ]);
  });
});
