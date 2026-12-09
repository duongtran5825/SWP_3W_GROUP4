import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';
import {
  buildAuditDateFilters,
  cleanAuditQueryParams,
  formatAuditActor,
  formatAuditEntity,
  formatAuditMetaPretty,
  formatAuditMetaSummary,
  getAuditActionMeta,
} from './auditLog';

describe('auditLog helpers', () => {
  it('maps known audit actions and falls back gracefully for unknown actions', () => {
    expect(getAuditActionMeta('ASSIGN_ROLE')).toEqual({ color: 'purple', label: 'Đổi vai trò' });
    expect(getAuditActionMeta('CUSTOM_EVENT')).toEqual({
      color: 'default',
      label: 'CUSTOM_EVENT',
    });
    expect(getAuditActionMeta('')).toEqual({ color: 'default', label: '—' });
  });

  it('formats known entities in Vietnamese and preserves unknown ones', () => {
    expect(formatAuditEntity('ClassSession')).toBe('Buổi học');
    expect(formatAuditEntity('CustomEntity')).toBe('CustomEntity');
    expect(formatAuditEntity(null)).toBe('—');
  });

  it('extracts actor display info from user relation, userId fallback, or system default', () => {
    expect(formatAuditActor({ user: { fullName: 'Nguyễn Văn A', email: 'a@scms.local' } })).toEqual(
      { name: 'Nguyễn Văn A', email: 'a@scms.local' },
    );
    expect(formatAuditActor({ userId: 42 })).toEqual({ name: 'Tài khoản #42', email: '' });
    expect(formatAuditActor({})).toEqual({ name: 'Hệ thống', email: '' });
  });

  it('formats metadata summaries and pretty JSON', () => {
    expect(formatAuditMetaSummary(null)).toBe('—');
    expect(formatAuditMetaSummary({ reason: 'Bảo trì phòng', sessionId: 9, extra: 1 })).toBe(
      'reason: Bảo trì phòng, sessionId: 9',
    );
    expect(formatAuditMetaPretty({})).toBeNull();
    expect(formatAuditMetaPretty({ reason: 'Bảo trì' })).toContain('"reason": "Bảo trì"');
  });

  it('builds date range query filters and strips empty params', () => {
    expect(buildAuditDateFilters([dayjs('2026-04-01'), dayjs('2026-04-15')])).toEqual({
      from: '2026-04-01',
      to: '2026-04-15',
    });
    expect(buildAuditDateFilters(null)).toEqual({ from: undefined, to: undefined });
    expect(
      cleanAuditQueryParams({ page: 1, search: '', action: 'UPDATE', from: undefined }),
    ).toEqual({ page: 1, action: 'UPDATE' });
  });
});
