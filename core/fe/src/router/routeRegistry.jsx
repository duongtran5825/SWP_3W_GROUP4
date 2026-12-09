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
import { PERMISSIONS } from '@scms/shared';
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

const GROUP_SYSTEM = 'Hệ thống';
const GROUP_ACCOUNT = 'Tài khoản cá nhân';
const GROUP_FINANCE = 'Tài chính';
const GROUP_SCHEDULE = 'Lịch tập';
const GROUP_MEMBER = 'Học viên';

export const routeRegistry = [
  { path: ROUTES.COURSE_RATINGS, element: <CourseRatingsPage />, permission: [PERMISSIONS.COURSE_SUMMARY_MANAGE_ASSIGNED, PERMISSIONS.COURSE_RATING_MODERATE], menu: { label: 'Đánh giá khóa học', icon: <SafetyOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.COURSE_SUMMARIES, element: <CourseSummariesPage />, permission: [PERMISSIONS.COURSE_SUMMARY_MANAGE_ASSIGNED, PERMISSIONS.COURSE_SUMMARY_VIEW_ALL], menu: { label: 'Tổng kết khóa học', icon: <CalendarOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.COURSE_SUMMARY, element: <CourseSummaryPage />, permission: [PERMISSIONS.COURSE_SUMMARY_MANAGE_ASSIGNED, PERMISSIONS.COURSE_SUMMARY_VIEW_ALL] },
  { path: ROUTES.COACHES, element: <CoachesPage />, permission: PERMISSIONS.COACH_PROFILE_READ, menu: { label: 'Huấn luyện viên', icon: <TeamOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.COACH_DETAIL, element: <CoachDetailPage />, permission: PERMISSIONS.COACH_PROFILE_READ },
  { path: ROUTES.COACH_MEMBERS, element: <StudentsPage />, permission: PERMISSIONS.MEMBER_PROFILE_VIEW_ASSIGNED, excludePermission: PERMISSIONS.CLASS_READ_ALL, menu: { label: 'Học viên của tôi', icon: <TeamOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.DASHBOARD, element: <DashboardPage />, permission: PERMISSIONS.DASHBOARD_VIEW, menu: { label: 'Tổng quan', icon: <DashboardOutlined /> } },
  { path: ROUTES.SCHEDULE, element: <SchedulePage />, permission: [PERMISSIONS.CLASS_READ, PERMISSIONS.CLASS_READ_ALL, PERMISSIONS.SCHEDULE_VIEW_OWN, PERMISSIONS.SCHEDULE_VIEW_TEACHING], menu: { label: 'Lớp học và lịch tập', icon: <CalendarOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.ATTENDANCE_HISTORY, element: <AttendanceHistoryPage />, permission: PERMISSIONS.SCHEDULE_VIEW_OWN, menu: { label: 'Lịch sử điểm danh', icon: <CalendarOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.OPEN_CLASSES, element: <OpenClassesPage />, permission: PERMISSIONS.CLASS_READ, menu: { label: 'Lớp đang mở', icon: <CalendarOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.OPEN_CLASS_DETAIL, element: <OpenClassDetailPage />, permission: PERMISSIONS.CLASS_READ },
  { path: ROUTES.MANAGE_CLASSES, element: <ManageClassesPage />, permission: PERMISSIONS.CLASS_READ_ALL, menu: { label: 'Quản lý lớp', icon: <ScheduleOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.MANAGE_CLASS_NEW, element: <ClassEditorPage key="new-class" />, permission: PERMISSIONS.CLASS_CREATE },
  { path: ROUTES.MANAGE_CLASS_DETAIL, element: <ManageClassDetailPage />, permission: PERMISSIONS.CLASS_READ_ALL },
  { path: ROUTES.MANAGE_CLASS_EDIT, element: <ClassEditorPage key="edit-class" />, permission: PERMISSIONS.CLASS_UPDATE },
  { path: ROUTES.MANAGE_RESOURCES, element: <ResourceCatalogPage />, permission: [PERMISSIONS.SUBJECT_READ, PERMISSIONS.ROOM_READ], menu: { label: 'Bộ môn và phòng tập', icon: <AppstoreOutlined />, group: GROUP_SCHEDULE } },
  { path: ROUTES.MEMBERS, element: <MembersPage />, permission: PERMISSIONS.MEMBER_READ, menu: { label: 'Quản lý hội viên', icon: <TeamOutlined />, group: GROUP_MEMBER } },
  { path: ROUTES.PAYMENTS, element: <PaymentsPage />, permission: [PERMISSIONS.INVOICE_READ_OWN, PERMISSIONS.INVOICE_READ_ALL, PERMISSIONS.PAYMENT_REFUND], menu: { label: 'Hóa đơn', icon: <CreditCardOutlined />, group: GROUP_FINANCE } },
  { path: ROUTES.RECONCILIATION, element: <ReconciliationPage />, permission: PERMISSIONS.PAYMENT_RECONCILE, menu: { label: 'Hàng chờ đối soát', icon: <CreditCardOutlined />, group: GROUP_FINANCE } },
  { path: ROUTES.REPORTS, element: <ReportsPage />, permission: [PERMISSIONS.REPORT_VIEW, PERMISSIONS.COURSE_SUMMARY_VIEW_ALL], menu: { label: 'Báo cáo', icon: <DashboardOutlined />, group: GROUP_FINANCE } },
  { path: ROUTES.SYSTEM_USERS, element: <UsersPage />, permission: PERMISSIONS.USER_READ, menu: { label: 'Tài khoản', icon: <TeamOutlined />, group: GROUP_SYSTEM } },
  { path: ROUTES.SYSTEM_ROLES, element: <RolesPage />, permission: PERMISSIONS.ROLE_READ, menu: { label: 'Vai trò & quyền', icon: <SafetyOutlined />, group: GROUP_SYSTEM } },
  { path: ROUTES.SYSTEM_SETTINGS, element: <SettingsPage />, permission: PERMISSIONS.SETTING_READ, menu: { label: 'Cấu hình', icon: <SettingOutlined />, group: GROUP_SYSTEM } },
  { path: ROUTES.SYSTEM_AUDIT, element: <AuditPage />, permission: PERMISSIONS.AUDIT_READ, menu: { label: 'Nhật ký thao tác', icon: <SafetyOutlined />, group: GROUP_SYSTEM } },
  { path: ROUTES.PROFILE, element: <ProfilePage />, menu: { label: 'Hồ sơ cá nhân', icon: <UserOutlined />, group: GROUP_ACCOUNT } },
  { path: ROUTES.NOTIFICATIONS, element: <NotificationsPage />, menu: { label: 'Thông báo', icon: <BellOutlined />, group: GROUP_ACCOUNT } },
  { path: ROUTES.CHANGE_PASSWORD, element: <ChangePasswordPage />, menu: { label: 'Đổi mật khẩu', icon: <LockOutlined />, group: GROUP_ACCOUNT } },
];
