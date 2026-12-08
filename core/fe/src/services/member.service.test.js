import { beforeEach, expect, it, vi } from 'vitest';
import { http } from './http';
import { getMember, listMembers } from './member.service';

vi.mock('./http', () => ({ http: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

it('gọi đúng endpoint lấy danh sách hội viên', () => {
  const params = { page: 1, pageSize: 10 };
  listMembers(params);
  expect(http.get).toHaveBeenCalledExactlyOnceWith('/members', { params });
});

it('gọi đúng endpoint lấy chi tiết hội viên và các đăng ký khóa học', () => {
  getMember(15);
  expect(http.get).toHaveBeenCalledExactlyOnceWith('/members/15');
});
