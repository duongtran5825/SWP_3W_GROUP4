import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './http';
import { createUser, listUsers, updateUserRole, updateUserStatus } from './user.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('user.service', () => {
  it('lists users with server pagination and filters', () => {
    const params = { page: 1, pageSize: 10, search: 'lan', roleId: 2, status: 'ACTIVE' };
    listUsers(params);
    expect(http.get).toHaveBeenCalledWith('/users', { params });
  });

  it('creates a staff account with POST /users', () => {
    const payload = {
      email: 'staff@scms.vn',
      password: 'Password123',
      fullName: 'Le Van B',
      roleId: 3,
    };
    createUser(payload);
    expect(http.post).toHaveBeenCalledWith('/users', payload);
  });

  it('updates role and status via dedicated PATCH endpoints', () => {
    updateUserRole(12, 4);
    updateUserStatus(12, 'INACTIVE');
    expect(http.patch).toHaveBeenNthCalledWith(1, '/users/12/role', { roleId: 4 });
    expect(http.patch).toHaveBeenNthCalledWith(2, '/users/12/status', { status: 'INACTIVE' });
  });
});
