import { describe, expect, it } from 'vitest';
import { PERMISSIONS as P } from '@scms/shared';
import { ROUTES } from '@/constants';
import { hasAnyPermission } from '@/utils/permission';
import {
  buildDashboardShortcuts,
  extractWeekSessionsFromClasses,
  getRemainingMembershipDays,
  getUpcomingSessions,
  getNotificationPreview,
  resolveDashboardSchedule,
  resolveScheduleAction,
} from './dashboardData';

describe('Thông báo cần đọc', () => {
  const read = { title: 'Đã xem', readAt: '2026-12-15T03:00:00Z' };
  it('hiển thị mục chưa đọc mới nhất theo thứ tự của API', () => {
    const items = [read, { title: 'Mới' }, { title: 'Cũ' }];
    expect(getNotificationPreview(items, 2)).toEqual([{ title: 'Mới' }, { title: 'Cũ' }]);
    expect(items[0]).toBe(read);
  });
  it('giữ mục đã đọc khi còn chỗ và xử lý lúc chưa có dữ liệu', () => {
    expect(getNotificationPreview([read], 2)).toEqual([read]);
    expect(getNotificationPreview(undefined, 2)).toEqual([]);
  });
});

describe('Số ngày gói hiện tại theo hợp đồng object/null của API', () => {
  const now = Date.parse('2026-10-15T10:00:00Z');
  it.each([
    ['đang tải', undefined, 0],
    ['chưa có gói', null, 0],
    ['còn đúng hai ngày', { endDate: '2026-10-17T10:00:00Z', status: 'ACTIVE' }, 2],
    ['còn một phần ngày', { endDate: '2026-10-15T11:00:00Z', status: 'ACTIVE' }, 1],
    ['đúng hạn kết thúc', { endDate: '2026-10-15T10:00:00Z', status: 'EXPIRED' }, 0],
    ['đã hết hạn', { endDate: '2026-10-14T10:00:00Z', status: 'EXPIRED' }, 0],
    ['ngày không hợp lệ', { endDate: 'invalid-date' }, 0],
  ])('%s', (_name, membership, expected) => {
    expect(getRemainingMembershipDays(membership, now)).toBe(expected);
  });
});

const canWith =
  (...granted) =>
  (required) =>
    hasAnyPermission(granted, required);

describe('Tổng quan đúng phạm vi quyền cho bốn vai trò và dữ liệu thật', () => {
  it('quyền đọc lớp không cho phép dashboard gọi lịch trung tâm', () => {
    expect(resolveDashboardSchedule(canWith(P.CLASS_READ))).toBeNull();
    expect(resolveDashboardSchedule(canWith(P.SCHEDULE_VIEW_OWN))).toBe('own');
  });

  it('quyền quản lý rộng ưu tiên lịch trung tâm; HLV ưu tiên lịch được phân công', () => {
    expect(resolveDashboardSchedule(canWith(P.CLASS_READ_ALL, P.SCHEDULE_VIEW_OWN))).toBe(
      'management',
    );
    expect(resolveDashboardSchedule(canWith(P.SCHEDULE_VIEW_TEACHING, P.SCHEDULE_VIEW_OWN))).toBe(
      'teaching',
    );
  });

  it('lối tắt giữ quyền OR của registry và trả đúng khu vực cho từng nhóm quyền', () => {
    const routes = [
      { path: ROUTES.SYSTEM_SETTINGS, permission: P.SETTING_READ, menu: { label: 'Cấu hình' } },
      { path: ROUTES.MEMBERS, permission: P.MEMBER_READ, menu: { label: 'Hội viên' } },
      {
        path: ROUTES.MANAGE_CLASSES,
        permission: P.CLASS_READ_ALL,
        menu: { label: 'Quản lý lớp' },
      },
      {
        path: ROUTES.OPEN_CLASSES,
        permission: [P.CLASS_READ, P.CLASS_READ_ALL],
        menu: { label: 'Lớp đang mở' },
      },
      {
        path: ROUTES.PAYMENTS,
        permission: [P.INVOICE_READ_OWN, P.INVOICE_READ_ALL],
        menu: { label: 'Hóa đơn' },
      },
    ];

    expect(
      buildDashboardShortcuts(routes, canWith(P.CLASS_READ, P.INVOICE_READ_OWN)).map((l) => l.path),
    ).toEqual([ROUTES.OPEN_CLASSES, ROUTES.PAYMENTS]);

    expect(
      buildDashboardShortcuts(routes, canWith(P.CLASS_READ, P.MEMBER_READ, P.INVOICE_READ_ALL)).map(
        (l) => l.path,
      ),
    ).toEqual([ROUTES.OPEN_CLASSES, ROUTES.MEMBERS, ROUTES.PAYMENTS]);

    expect(
      buildDashboardShortcuts(routes, canWith(P.CLASS_READ, P.SCHEDULE_VIEW_TEACHING)).map(
        (l) => l.path,
      ),
    ).toEqual([ROUTES.OPEN_CLASSES]);

    expect(
      buildDashboardShortcuts(
        routes,
        canWith(P.CLASS_READ_ALL, P.MEMBER_READ, P.INVOICE_READ_ALL, P.SETTING_READ),
      ).map((l) => l.path),
    ).toEqual([
      ROUTES.OPEN_CLASSES,
      ROUTES.MANAGE_CLASSES,
      ROUTES.MEMBERS,
      ROUTES.PAYMENTS,
      ROUTES.SYSTEM_SETTINGS,
    ]);
  });

  it('lịch cá nhân loại buổi quá khứ và đăng ký hủy, giữ buổi đang diễn ra và không sửa cache', () => {
    const now = new Date('2026-10-08T12:00:00Z');
    const event = (id, startAt, endAt, enrollmentStatus = 'BOOKED') => ({
      id,
      startAt,
      endAt,
      enrollmentStatus,
      status: 'SCHEDULED',
    });
    const data = [
      event('next', '2026-10-08T14:00:00Z', '2026-10-08T15:00:00Z'),
      event('ongoing', '2026-10-08T11:30:00Z', '2026-10-08T12:30:00Z'),
      event('past', '2026-10-08T10:00:00Z', '2026-10-08T11:00:00Z'),
      event('cancelled', '2026-10-08T14:00:00Z', '2026-10-08T15:00:00Z', 'CANCELLED'),
    ];
    expect(getUpcomingSessions(data, now, 'own').map((item) => item.id)).toEqual([
      'ongoing',
      'next',
    ]);
    expect(data.map((item) => item.id)).toEqual(['next', 'ongoing', 'past', 'cancelled']);
  });

  it('HLV và quản lý xem buổi được phép kể cả không có đăng ký cá nhân, bỏ buổi bị hủy', () => {
    const event = {
      id: 1,
      startAt: '2026-10-08T14:00:00Z',
      endAt: '2026-10-08T15:00:00Z',
      status: 'SCHEDULED',
      enrollmentStatus: null,
    };
    const now = new Date('2026-10-08T12:00:00Z');
    expect(getUpcomingSessions([event], now, 'teaching')).toEqual([event]);
    expect(getUpcomingSessions([{ ...event, status: 'CANCELLED' }], now, 'management')).toEqual([]);
    expect(getUpcomingSessions(undefined, now, 'own')).toEqual([]);
  });

  it('trích xuất đúng buổi học trong tuần từ danh sách lớp khi fallback', () => {
    const weekStart = new Date('2026-12-07T00:00:00+07:00');
    const weekEnd = new Date('2026-12-14T00:00:00+07:00');
    const classes = [
      {
        name: 'Yoga Sáng',
        room: { name: 'Studio A' },
        sessions: [
          {
            id: 10,
            startAt: '2026-12-08T08:00:00+07:00',
            endAt: '2026-12-08T09:00:00+07:00',
            status: 'SCHEDULED',
          },
          {
            id: 11,
            startAt: '2026-12-15T08:00:00+07:00',
            endAt: '2026-12-15T09:00:00+07:00',
            status: 'SCHEDULED',
          },
        ],
      },
    ];
    expect(extractWeekSessionsFromClasses(classes, weekStart, weekEnd)).toEqual([
      {
        id: 10,
        className: 'Yoga Sáng',
        startAt: '2026-12-08T08:00:00+07:00',
        endAt: '2026-12-08T09:00:00+07:00',
        room: 'Studio A',
        status: 'SCHEDULED',
        enrollmentStatus: null,
      },
    ]);
  });

  it('chọn đúng đường dẫn đã đăng ký cho thẻ lịch theo phạm vi quyền', () => {
    const routes = [
      { path: ROUTES.OPEN_CLASSES, permission: [P.CLASS_READ, P.CLASS_READ_ALL] },
      { path: ROUTES.MANAGE_CLASSES, permission: P.CLASS_READ_ALL },
    ];
    expect(resolveScheduleAction(routes, canWith(P.CLASS_READ_ALL), 'management')?.path).toBe(
      ROUTES.MANAGE_CLASSES,
    );
    expect(resolveScheduleAction(routes, canWith(P.CLASS_READ), 'own')?.path).toBe(
      ROUTES.OPEN_CLASSES,
    );
  });
});
