import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './http';
import { listPermissions } from './permission.service';
import {
  createRole,
  deleteRole,
  getRole,
  listRoles,
  setDefaultRole,
  updateRole,
} from './role.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('role & permission services', () => {
  it('loads roles and grouped permissions', () => {
    listRoles();
    getRole(5);
    listPermissions();
    expect(http.get).toHaveBeenNthCalledWith(1, '/roles');
    expect(http.get).toHaveBeenNthCalledWith(2, '/roles/5');
    expect(http.get).toHaveBeenNthCalledWith(3, '/permissions');
  });

  it('creates and updates roles with permission codes', () => {
    const createPayload = { code: 'SALES_STAFF', name: 'Kinh doanh', permissionCodes: ['a'] };
    const updatePayload = { name: 'Kinh doanh 2', permissionCodes: ['a', 'b'] };
    createRole(createPayload);
    updateRole(5, updatePayload);
    expect(http.post).toHaveBeenCalledWith('/roles', createPayload);
    expect(http.put).toHaveBeenCalledWith('/roles/5', updatePayload);
  });

  it('deletes roles and sends both public registration switch states', () => {
    deleteRole(5);
    setDefaultRole(5, true);
    setDefaultRole(5, false);
    expect(http.delete).toHaveBeenCalledWith('/roles/5');
    expect(http.patch).toHaveBeenNthCalledWith(1, '/roles/5/default', { enabled: true });
    expect(http.patch).toHaveBeenNthCalledWith(2, '/roles/5/default', { enabled: false });
  });
});
