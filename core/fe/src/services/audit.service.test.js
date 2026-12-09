import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listAuditLogs } from './audit.service';
import { http } from './http';

vi.mock('./http', () => ({
  http: { get: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('audit.service', () => {
  it('requests audit logs with pagination and filter params via GET /audit-logs', () => {
    const params = {
      page: 1,
      pageSize: 20,
      action: 'UPDATE',
      entity: 'ClassSession',
      from: '2026-04-01',
      to: '2026-04-30',
    };
    listAuditLogs(params);
    expect(http.get).toHaveBeenCalledWith('/audit-logs', { params });
  });
});
