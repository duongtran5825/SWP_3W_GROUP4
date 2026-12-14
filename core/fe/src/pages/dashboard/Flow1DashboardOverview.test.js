import { describe, expect, it } from 'vitest';
import { PERMISSIONS as P } from '@scms/shared';
import { resolveDashboardSchedule } from './dashboardData';
import { hasAnyPermission } from '@/utils/permission';

const canWith =
  (...granted) =>
  (required) =>
    hasAnyPermission(granted, required);

describe('Flow 1 UI Overview & Role-Based Course Registration (S3-47 UI Flow 1)', () => {
  it('resolves member overview scope for member role', () => {
    const scope = resolveDashboardSchedule(canWith(P.SCHEDULE_VIEW_OWN));
    expect(scope).toBe('own');
  });

  it('resolves coach teaching scope for coach role', () => {
    const scope = resolveDashboardSchedule(canWith(P.SCHEDULE_VIEW_TEACHING));
    expect(scope).toBe('teaching');
  });

  it('resolves management center schedule scope for center manager and receptionist roles', () => {
    const scope = resolveDashboardSchedule(canWith(P.CLASS_READ_ALL));
    expect(scope).toBe('management');
  });
});
