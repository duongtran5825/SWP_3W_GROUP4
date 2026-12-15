/**
 * ROUTE REGISTRY - nơi duy nhất khai báo trang + quyền + menu.
 * Thêm trang mới = thêm 1 object ở đây. Sidebar tự sinh theo quyền của user (buildMenuItems).
 *  - permission: PERMISSIONS.* (một hoặc mảng: có ÍT NHẤT MỘT là vào được). Không có => ai đăng nhập cũng vào.
 *  - menu: bỏ qua nếu trang không hiện trên sidebar (vd: trang chi tiết /classes/:id).
 */
import {
  BarChartOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  SafetyOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { lazy } from 'react';
import { Navigate } from 'react-router';
import { ROUTES } from '@/constants';
import {
  CLASS_READ_PERMISSIONS as classRead,
  RESOURCE_READ_PERMISSIONS,
  SCHEDULE_PERMISSIONS,
} from '@/pages/schedule/scheduleNavigation';

import { operationRoutes } from './operationRoutes';
const ReportsPage = lazy(() => import('@/pages/reports/ReportsPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const SchedulePage = lazy(() => import('@/pages/schedule/SchedulePage'));
const TeachingClassDetailPage = lazy(() => import('@/pages/schedule/TeachingClassDetailPage'));
const AttendanceHistoryPage = lazy(() => import('@/pages/attendance/AttendanceHistoryPage'));
const CourseAttendancePage = lazy(() => import('@/pages/course-history/CourseAttendancePage'));
const CourseRatingsPage = lazy(() => import('@/pages/courses/CourseRatingsPage'));
const CourseSummariesPage = lazy(() => import('@/pages/courses/CourseSummariesPage'));
const CourseSummaryPage = lazy(() => import('@/pages/courses/CourseSummaryPage'));
const CoachesPage = lazy(() => import('@/pages/courses/CoachesPage'));
const OpenClassDetailPage = lazy(() => import('@/pages/courses/OpenClassDetailPage'));
const ManageClassDetailPage = lazy(() => import('@/pages/courses/ManageClassDetailPage'));
const ClassEditorPage = lazy(() => import('@/pages/courses/ClassEditorPage'));
const InvoiceListPage = lazy(() => import('@/pages/payments/InvoiceListPage'));
const InvoiceDetailPage = lazy(() => import('@/pages/payments/InvoiceDetailPage'));
const MemberListPage = lazy(() => import('@/pages/members/MemberListPage'));
const UsersPage = lazy(() => import('@/pages/system/users/UsersPage'));
const RolesPage = lazy(() => import('@/pages/system/roles/RolesPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));
const ProfilePage = lazy(() => import('@/pages/members/ProfilePage'));
const ChangePasswordPage = lazy(() => import('@/pages/member/ChangePasswordPage'));
const NotificationsPage = lazy(() => import('@/pages/member/NotificationsPage'));

const GROUP_SCHEDULE = 'Lịch tập';
const GROUP_MEMBER = 'Học viên';
const GROUP_FINANCE = 'Tài chính';
const GROUP_SYSTEM = 'Hệ thống';

const summaryRead = [P.COURSE_SUMMARY_MANAGE_ASSIGNED, P.COURSE_SUMMARY_VIEW_ALL];
const invoiceRead = [P.INVOICE_READ_OWN, P.INVOICE_READ_ALL];

export const routeRegistry = [
  ...operationRoutes,
  { path: `${ROUTES.REPORTS}/revenue`, element: <ReportsPage />, permission: P.REPORT_VIEW },
  {
    path: ROUTES.REPORTS,
    element: <ReportsPage />,
    permission: [P.REPORT_VIEW, P.COURSE_SUMMARY_VIEW_ALL],
    menu: { label: 'Báo cáo', icon: <BarChartOutlined />, group: GROUP_FINANCE },
  },
  { path: ROUTES.PROFILE, element: <ProfilePage /> },
  { path: ROUTES.CHANGE_PASSWORD, element: <ChangePasswordPage /> },
  { path: ROUTES.NOTIFICATIONS, element: <NotificationsPage /> },
  {
    path: ROUTES.COURSE_RATINGS,
    element: <CourseRatingsPage />,
    permission: [P.COURSE_RATING_MODERATE, P.COURSE_SUMMARY_MANAGE_ASSIGNED],
    menu: { label: 'Đánh giá khóa học', icon: <SafetyOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.COURSE_SUMMARIES,
    element: <CourseSummariesPage />,
    permission: summaryRead,
    menu: { label: 'Tổng kết khóa học', icon: <CalendarOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.COURSE_SUMMARY,
    element: <CourseSummaryPage />,
    permission: summaryRead,
    menuParent: ROUTES.COURSE_SUMMARIES,
  },
  {
    path: ROUTES.COACHES,
    element: <CoachesPage />,
    permission: P.COACH_PROFILE_READ,
    menu: { label: 'Huấn luyện viên', icon: <TeamOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.SCHEDULE,
    element: <SchedulePage />,
    permission: SCHEDULE_PERMISSIONS,
    menu: { label: 'Lớp học và lịch tập', icon: <CalendarOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.ATTENDANCE,
    element: <CourseAttendancePage />,
    permission: P.SCHEDULE_VIEW_OWN,
    menu: { label: 'Điểm danh & nhận xét', icon: <CalendarOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.DASHBOARD,
    element: <DashboardPage />,
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  },
  {
    path: ROUTES.TEACHING_CLASS_DETAIL,
    element: <TeachingClassDetailPage />,
    permission: P.SCHEDULE_VIEW_TEACHING,
    menuParent: ROUTES.SCHEDULE,
  },
  {
    path: ROUTES.ATTENDANCE_HISTORY,
    element: <AttendanceHistoryPage />,
    permission: P.SCHEDULE_VIEW_OWN,
    menuParent: ROUTES.ATTENDANCE,
  },
  {
    path: ROUTES.OPEN_CLASSES,
    element: <Navigate replace to={`${ROUTES.SCHEDULE}?tab=open`} />,
    permission: classRead,
  },
  {
    path: ROUTES.OPEN_CLASS_DETAIL,
    element: <OpenClassDetailPage />,
    permission: [...classRead, P.SCHEDULE_VIEW_OWN],
    menuParent: ROUTES.SCHEDULE,
  },
  {
    path: ROUTES.MANAGE_CLASSES,
    element: <Navigate replace to={`${ROUTES.SCHEDULE}?tab=manage`} />,
    permission: P.CLASS_READ_ALL,
  },
  {
    path: ROUTES.MANAGE_CLASS_NEW,
    element: <ClassEditorPage key="new-class" />,
    permission: P.CLASS_CREATE,
    menuParent: ROUTES.SCHEDULE,
  },
  {
    path: ROUTES.MANAGE_CLASS_DETAIL,
    element: <ManageClassDetailPage />,
    permission: P.CLASS_READ_ALL,
    menuParent: ROUTES.SCHEDULE,
  },
  {
    path: ROUTES.MANAGE_CLASS_EDIT,
    element: <ClassEditorPage key="edit-class" />,
    permission: P.CLASS_UPDATE,
    menuParent: ROUTES.SCHEDULE,
  },
  {
    path: ROUTES.MANAGE_RESOURCES,
    element: <Navigate replace to={`${ROUTES.SCHEDULE}?tab=catalog`} />,
    permission: RESOURCE_READ_PERMISSIONS,
  },
  {
    path: ROUTES.MEMBERS,
    element: <MemberListPage />,
    permission: P.MEMBER_READ,
    menu: { label: 'Quản lý hội viên', icon: <TeamOutlined />, group: GROUP_MEMBER },
  },
  {
    path: ROUTES.PAYMENTS,
    element: <InvoiceListPage />,
    permission: invoiceRead,
    menu: { label: 'Hóa đơn', icon: <CreditCardOutlined />, group: GROUP_FINANCE },
  },
  {
    path: ROUTES.INVOICE_DETAIL,
    element: <InvoiceDetailPage />,
    permission: invoiceRead,
    menuParent: ROUTES.PAYMENTS,
  },
  {
    path: ROUTES.SYSTEM_USERS,
    element: <UsersPage />,
    permission: P.USER_READ,
    menu: { label: 'Tài khoản', icon: <TeamOutlined />, group: GROUP_SYSTEM },
  },
  {
    path: ROUTES.SYSTEM_ROLES,
    element: <RolesPage />,
    permission: P.ROLE_READ,
    menu: { label: 'Vai trò & quyền', icon: <SafetyOutlined />, group: GROUP_SYSTEM },
  },
  {
    path: ROUTES.SYSTEM_SETTINGS,
    element: <SettingsPage />,
    permission: P.SETTING_READ,
    menu: { label: 'Cấu hình', icon: <SettingOutlined />, group: GROUP_SYSTEM },
  },
];
