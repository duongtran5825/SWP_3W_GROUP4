import { PERMISSIONS } from '@scms/shared';
import { MS_PER_DAY, ROUTES } from '@/constants';
import { ENROLLMENT_STATUS, SESSION_STATUS } from '@/constants/schedule';
import { canAccessRoute } from '@/router/canAccessRoute';

/** Ưu tiên mục chưa đọc trong trang mới nhất, giữ thứ tự API trong từng nhóm. */
export const getNotificationPreview = (items = [], limit) =>
  [...items.filter((item) => !item.readAt), ...items.filter((item) => item.readAt)].slice(0, limit);

/** API gói hiện tại trả một object hoặc null; gói hết hạn có số ngày còn lại bằng 0. */
export const getRemainingMembershipDays = (membership, now = Date.now()) => {
  const endDate = new Date(membership?.endDate).getTime();
  if (!Number.isFinite(endDate)) return 0;
  return Math.max(0, Math.ceil((endDate - now) / MS_PER_DAY));
};

const SHORTCUT_ORDER = [
  ROUTES.SCHEDULE,
  ROUTES.TRAINING,
  ROUTES.SUPPORT,
  ROUTES.AUDIT,
  ROUTES.OPEN_CLASSES,
  ROUTES.MANAGE_CLASSES,
  ROUTES.MANAGE_RESOURCES,
  ROUTES.MEMBERS,
  ROUTES.MEMBERSHIP_PLANS,
  ROUTES.PAYMENTS,
  ROUTES.NOTIFICATIONS,
  ROUTES.PROFILE,
  ROUTES.SYSTEM_USERS,
  ROUTES.SYSTEM_ROLES,
  ROUTES.SYSTEM_SETTINGS,
];

const SHORTCUT_DESCRIPTIONS = Object.freeze({
  [ROUTES.TRAINING]: 'Theo dõi giáo án, bài tập và kết quả theo buổi.',
  [ROUTES.SUPPORT]: 'Tiếp nhận và xử lý yêu cầu của hội viên.',
  [ROUTES.AUDIT]: 'Xem hoạt động của tài khoản trên hệ thống.',
  [ROUTES.SCHEDULE]: 'Khám phá lớp học, xem lịch và theo dõi các buổi tập.',
  [ROUTES.OPEN_CLASSES]: 'Xem lịch học, học phí và đăng ký vào lớp còn chỗ.',
  [ROUTES.MANAGE_CLASSES]: 'Tạo lớp, đổi lịch và theo dõi danh sách học viên.',
  [ROUTES.MANAGE_RESOURCES]: 'Quản lý bộ môn, phòng tập và sức chứa.',
  [ROUTES.MEMBERS]: 'Tra cứu hồ sơ và đăng ký khóa học của hội viên.',
  [ROUTES.MEMBERSHIP_PLANS]: 'Tìm hiểu thời hạn, quyền lợi và giá của từng gói tập.',
  [ROUTES.PAYMENTS]: 'Xem hóa đơn, trạng thái thanh toán và lịch sử giao dịch.',
  [ROUTES.NOTIFICATIONS]: 'Theo dõi thay đổi lớp học và cập nhật từ trung tâm.',
  [ROUTES.PROFILE]: 'Xem thông tin cá nhân và khóa học của bạn.',
  [ROUTES.SYSTEM_USERS]: 'Tra cứu tài khoản và thông tin truy cập hệ thống.',
  [ROUTES.SYSTEM_ROLES]: 'Xem vai trò và phạm vi quyền trong hệ thống.',
  [ROUTES.SYSTEM_SETTINGS]: 'Xem thông tin trung tâm và các thiết lập vận hành.',
});

const getShortcutRank = (path) => {
  const index = SHORTCUT_ORDER.indexOf(path);
  return index < 0 ? SHORTCUT_ORDER.length : index;
};

/** Dùng cùng registry với điều hướng để quyền thay đổi không làm lối tắt bị lệch. */
export const buildDashboardShortcuts = (routes, can) =>
  routes
    .filter(
      (route) =>
        route.menu &&
        ![ROUTES.DASHBOARD, ROUTES.CHANGE_PASSWORD].includes(route.path) &&
        canAccessRoute(route, can),
    )
    .map((route) => ({
      path: route.path,
      title: route.menu.label,
      icon: route.menu.icon,
      description: SHORTCUT_DESCRIPTIONS[route.path] || `Mở ${route.menu.label.toLowerCase()}.`,
    }))
    .sort((a, b) => getShortcutRank(a.path) - getShortcutRank(b.path));

/** Chỉ chọn API lịch có quyền tương ứng; quyền xem lớp không cho phép đọc lịch trung tâm. */
export const resolveDashboardSchedule = (can) => {
  if (can(PERMISSIONS.CLASS_READ_ALL)) return 'management';
  if (can(PERMISSIONS.SCHEDULE_VIEW_TEACHING)) return 'teaching';
  if (can(PERMISSIONS.SCHEDULE_VIEW_OWN)) return 'own';
  return null;
};

/** Buổi còn lại của dữ liệu tuần, gồm buổi đang diễn ra và loại đăng ký đã hủy. */
export const getUpcomingSessions = (events = [], now, kind) =>
  events
    .filter(
      (event) =>
        event.status === SESSION_STATUS.SCHEDULED &&
        new Date(event.endAt) > now &&
        (kind !== 'own' || event.enrollmentStatus === ENROLLMENT_STATUS.BOOKED),
    )
    .sort((a, b) => new Date(a.startAt) - new Date(b.startAt));

/** Trích xuất các buổi học trong tuần từ danh sách lớp khi endpoint /schedule chưa bật. */
export const extractWeekSessionsFromClasses = (classes = [], weekStart, weekEnd) => {
  const startMs = new Date(weekStart).getTime();
  const endMs = new Date(weekEnd).getTime();
  return classes.flatMap((gymClass) =>
    (gymClass.sessions ?? [])
      .filter((session) => {
        const sessionStart = new Date(session.startAt).getTime();
        return sessionStart >= startMs && sessionStart < endMs;
      })
      .map((session) => ({
        id: session.id,
        className: gymClass.name,
        startAt: session.startAt,
        endAt: session.endAt,
        room: session.room?.name || gymClass.room?.name || 'Chưa phân phòng',
        status: session.status,
        enrollmentStatus: null,
      })),
  );
};

/** Kiểm tra một đường dẫn đã được đăng ký trong routeRegistry hay chưa. */
export const hasRegisteredRoute = (routes, path) => routes.some((route) => route.path === path);

/** Chọn đích điều hướng hợp lệ cho thẻ lịch để không dẫn tới trang 404. */
export const resolveScheduleAction = (routes, can, kind) => {
  const candidates = [
    { path: ROUTES.SCHEDULE, label: 'Mở lớp học và lịch tập' },
    ...(kind === 'management'
      ? [{ path: ROUTES.MANAGE_CLASSES, label: 'Mở quản lý lớp học' }]
      : []),
    { path: ROUTES.OPEN_CLASSES, label: 'Xem các lớp đang mở' },
  ];
  return (
    candidates.find(({ path }) => {
      const route = routes.find((item) => item.path === path);
      return route && canAccessRoute(route, can);
    }) ?? null
  );
};
