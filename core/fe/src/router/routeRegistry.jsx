import {
  CreditCardOutlined,
  DashboardOutlined,
  SafetyOutlined,
  SettingOutlined,
  TeamOutlined,
  UserOutlined,
  LockOutlined,
  BellOutlined,
  CalendarOutlined,
  ScheduleOutlined,
  AppstoreOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { lazy } from 'react';
import { ROUTES } from '@/constants';

const CourseRatingsPage = lazy(() => import('@/pages/courses/CourseRatingsPage'));
const CourseSummariesPage = lazy(() => import('@/pages/courses/CourseSummariesPage'));
const CourseSummaryPage = lazy(() => import('@/pages/courses/CourseSummaryPage'));
const ReconciliationPage = lazy(() => import('@/pages/reconciliation/ReconciliationPage'));
const AuditPage = lazy(() => import('@/pages/system/audit/AuditPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const SchedulePage = lazy(() => import('@/pages/schedule/SchedulePage'));
const AttendanceHistoryPage = lazy(() => import('@/pages/member/AttendanceHistoryPage'));
const OpenClassesPage = lazy(() => import('@/pages/courses/OpenClassesPage'));
const OpenClassDetailPage = lazy(() => import('@/pages/courses/OpenClassDetailPage'));
const ManageClassesPage = lazy(() => import('@/pages/courses/ManageClassesPage'));
const ManageClassDetailPage = lazy(() => import('@/pages/courses/ManageClassDetailPage'));
const ClassEditorPage = lazy(() => import('@/pages/courses/ClassEditorPage'));
const ResourceCatalogPage = lazy(() => import('@/pages/courses/ResourceCatalogPage'));
const UsersPage = lazy(() => import('@/pages/system/users/UsersPage'));
const RolesPage = lazy(() => import('@/pages/system/roles/RolesPage'));
const SettingsPage = lazy(() => import('@/pages/system/settings/SettingsPage'));
const ProfilePage = lazy(() => import('@/pages/member/ProfilePage'));
const ChangePasswordPage = lazy(() => import('@/pages/member/ChangePasswordPage'));
const NotificationsPage = lazy(() => import('@/pages/member/NotificationsPage'));
const PaymentsPage = lazy(() => import('@/pages/payments/PaymentsPage'));
const MembersPage = lazy(() => import('@/pages/members/MembersPage'));
const ReportsPage = lazy(() => import('@/pages/reports/ReportsPage'));
const CoachesPage = lazy(() => import('@/pages/profiles/CoachesPage'));
const CoachDetailPage = lazy(() => import('@/pages/profiles/CoachDetailPage'));
const StudentsPage = lazy(() => import('@/pages/profiles/StudentsPage'));

const G_SYS = 'Hệ thống';
const G_ACC = 'Tài khoản cá nhân';
const G_FIN = 'Tài chính';
const G_SCH = 'Lịch tập';
const G_MEM = 'Học viên';

const makeRoute = (path, element, permission, options) => ({
  path,
  element,
  ...(permission ? { permission } : {}),
  ...(options?.menu ? { menu: options.menu } : {}),
  ...(options?.excludePermission ? { excludePermission: options.excludePermission } : {}),
});

export const routeRegistry = [
  makeRoute(
    ROUTES.COURSE_RATINGS,
    <CourseRatingsPage />,
    [P.COURSE_SUMMARY_MANAGE_ASSIGNED, P.COURSE_RATING_MODERATE],
    { menu: { label: 'Đánh giá khóa học', icon: <SafetyOutlined />, group: G_SCH } },
  ),
  makeRoute(
    ROUTES.COURSE_SUMMARIES,
    <CourseSummariesPage />,
    [P.COURSE_SUMMARY_MANAGE_ASSIGNED, P.COURSE_SUMMARY_VIEW_ALL],
    { menu: { label: 'Tổng kết khóa học', icon: <CalendarOutlined />, group: G_SCH } },
  ),
  makeRoute(ROUTES.COURSE_SUMMARY, <CourseSummaryPage />, [
    P.COURSE_SUMMARY_MANAGE_ASSIGNED,
    P.COURSE_SUMMARY_VIEW_ALL,
  ]),
  makeRoute(ROUTES.COACHES, <CoachesPage />, P.COACH_PROFILE_READ, {
    menu: { label: 'Huấn luyện viên', icon: <TeamOutlined />, group: G_SCH },
  }),
  makeRoute(ROUTES.COACH_DETAIL, <CoachDetailPage />, P.COACH_PROFILE_READ),
  makeRoute(ROUTES.COACH_MEMBERS, <StudentsPage />, P.MEMBER_PROFILE_VIEW_ASSIGNED, {
    menu: { label: 'Học viên của tôi', icon: <TeamOutlined />, group: G_SCH },
    excludePermission: P.CLASS_READ_ALL,
  }),
  makeRoute(ROUTES.DASHBOARD, <DashboardPage />, P.DASHBOARD_VIEW, {
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  }),
  makeRoute(
    ROUTES.SCHEDULE,
    <SchedulePage />,
    [P.CLASS_READ, P.CLASS_READ_ALL, P.SCHEDULE_VIEW_OWN, P.SCHEDULE_VIEW_TEACHING],
    { menu: { label: 'Lớp học và lịch tập', icon: <CalendarOutlined />, group: G_SCH } },
  ),
  makeRoute(ROUTES.ATTENDANCE_HISTORY, <AttendanceHistoryPage />, P.SCHEDULE_VIEW_OWN, {
    menu: { label: 'Lịch sử điểm danh', icon: <CalendarOutlined />, group: G_SCH },
  }),
  makeRoute(ROUTES.OPEN_CLASSES, <OpenClassesPage />, P.CLASS_READ, {
    menu: { label: 'Lớp đang mở', icon: <CalendarOutlined />, group: G_SCH },
  }),
  makeRoute(ROUTES.OPEN_CLASS_DETAIL, <OpenClassDetailPage />, P.CLASS_READ),
  makeRoute(ROUTES.MANAGE_CLASSES, <ManageClassesPage />, P.CLASS_READ_ALL, {
    menu: { label: 'Quản lý lớp', icon: <ScheduleOutlined />, group: G_SCH },
  }),
  makeRoute(ROUTES.MANAGE_CLASS_NEW, <ClassEditorPage key="new-class" />, P.CLASS_CREATE),
  makeRoute(ROUTES.MANAGE_CLASS_DETAIL, <ManageClassDetailPage />, P.CLASS_READ_ALL),
  makeRoute(ROUTES.MANAGE_CLASS_EDIT, <ClassEditorPage key="edit-class" />, P.CLASS_UPDATE),
  makeRoute(ROUTES.MANAGE_RESOURCES, <ResourceCatalogPage />, [P.SUBJECT_READ, P.ROOM_READ], {
    menu: { label: 'Bộ môn và phòng tập', icon: <AppstoreOutlined />, group: G_SCH },
  }),
  makeRoute(ROUTES.MEMBERS, <MembersPage />, P.MEMBER_READ, {
    menu: { label: 'Quản lý hội viên', icon: <TeamOutlined />, group: G_MEM },
  }),
  makeRoute(
    ROUTES.PAYMENTS,
    <PaymentsPage />,
    [P.INVOICE_READ_OWN, P.INVOICE_READ_ALL, P.PAYMENT_REFUND],
    { menu: { label: 'Hóa đơn', icon: <CreditCardOutlined />, group: G_FIN } },
  ),
  makeRoute(ROUTES.RECONCILIATION, <ReconciliationPage />, P.PAYMENT_RECONCILE, {
    menu: { label: 'Hàng chờ đối soát', icon: <CreditCardOutlined />, group: G_FIN },
  }),
  makeRoute(ROUTES.REPORTS, <ReportsPage />, [P.REPORT_VIEW, P.COURSE_SUMMARY_VIEW_ALL], {
    menu: { label: 'Báo cáo', icon: <DashboardOutlined />, group: G_FIN },
  }),
  makeRoute(ROUTES.SYSTEM_USERS, <UsersPage />, P.USER_READ, {
    menu: { label: 'Tài khoản', icon: <TeamOutlined />, group: G_SYS },
  }),
  makeRoute(ROUTES.SYSTEM_ROLES, <RolesPage />, P.ROLE_READ, {
    menu: { label: 'Vai trò & quyền', icon: <SafetyOutlined />, group: G_SYS },
  }),
  makeRoute(ROUTES.SYSTEM_SETTINGS, <SettingsPage />, P.SETTING_READ, {
    menu: { label: 'Cấu hình', icon: <SettingOutlined />, group: G_SYS },
  }),
  makeRoute(ROUTES.SYSTEM_AUDIT, <AuditPage />, P.AUDIT_READ, {
    menu: { label: 'Nhật ký thao tác', icon: <SafetyOutlined />, group: G_SYS },
  }),
  makeRoute(ROUTES.PROFILE, <ProfilePage />, null, {
    menu: { label: 'Hồ sơ cá nhân', icon: <UserOutlined />, group: G_ACC },
  }),
  makeRoute(ROUTES.NOTIFICATIONS, <NotificationsPage />, null, {
    menu: { label: 'Thông báo', icon: <BellOutlined />, group: G_ACC },
  }),
  makeRoute(ROUTES.CHANGE_PASSWORD, <ChangePasswordPage />, null, {
    menu: { label: 'Đổi mật khẩu', icon: <LockOutlined />, group: G_ACC },
  }),
];
