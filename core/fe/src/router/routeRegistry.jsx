/**
 * ROUTE REGISTRY - nơi duy nhất khai báo trang + quyền + menu.
 * Thêm trang mới = thêm 1 object ở đây. Sidebar tự sinh theo quyền của user (buildMenuItems).
 *  - permission: PERMISSIONS.* (một hoặc mảng: có ÍT NHẤT MỘT là vào được). Không có => ai đăng nhập cũng vào.
 *  - menu: bỏ qua nếu trang không hiện trên sidebar (vd: trang chi tiết /classes/:id).
 */
import {
  AppstoreOutlined,
  AuditOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  ReconciliationOutlined,
  SafetyOutlined,
  ScheduleOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { lazy } from 'react';
import { ROUTES } from '@/constants';

const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const SchedulePage = lazy(() => import('@/pages/schedule/SchedulePage'));
const OpenClassesPage = lazy(() => import('@/pages/courses/OpenClassesPage'));
const OpenClassDetailPage = lazy(() => import('@/pages/courses/OpenClassDetailPage'));
const ManageClassesPage = lazy(() => import('@/pages/courses/ManageClassesPage'));
const ManageClassDetailPage = lazy(() => import('@/pages/courses/ManageClassDetailPage'));
const ClassEditorPage = lazy(() => import('@/pages/courses/ClassEditorPage'));
const ResourceCatalogPage = lazy(() => import('@/pages/courses/ResourceCatalogPage'));
const InvoiceListPage = lazy(() => import('@/pages/payments/InvoiceListPage'));
const InvoiceDetailPage = lazy(() => import('@/pages/payments/InvoiceDetailPage'));
const ReconciliationPage = lazy(() => import('@/pages/reconciliation/ReconciliationPage'));
const MemberListPage = lazy(() => import('@/pages/members/MemberListPage'));
const UsersPage = lazy(() => import('@/pages/system/users/UsersPage'));
const RolesPage = lazy(() => import('@/pages/system/roles/RolesPage'));
const AuditLogsPage = lazy(() => import('@/pages/system/audit/AuditLogsPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));
const ProfilePage = lazy(() => import('@/pages/members/ProfilePage'));
const ChangePasswordPage = lazy(() => import('@/pages/member/ChangePasswordPage'));
const NotificationsPage = lazy(() => import('@/pages/member/NotificationsPage'));

const GROUP_SCHEDULE = 'Lịch tập';
const GROUP_MEMBER = 'Học viên';
const GROUP_FINANCE = 'Tài chính';
const GROUP_SYSTEM = 'Hệ thống';

const classRead = [P.CLASS_READ, P.CLASS_READ_ALL];
const invoiceRead = [P.INVOICE_READ_OWN, P.INVOICE_READ_ALL];

export const routeRegistry = [
  { path: ROUTES.PROFILE, element: <ProfilePage /> },
  { path: ROUTES.CHANGE_PASSWORD, element: <ChangePasswordPage /> },
  { path: ROUTES.NOTIFICATIONS, element: <NotificationsPage /> },
  {
    path: ROUTES.DASHBOARD,
    element: <DashboardPage />,
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  },
  {
    path: ROUTES.SCHEDULE,
    element: <SchedulePage />,
    permission: [P.SCHEDULE_VIEW_OWN, P.SCHEDULE_VIEW_TEACHING, P.CLASS_READ_ALL],
    menu: { label: 'Lịch học', icon: <ScheduleOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.OPEN_CLASSES,
    element: <OpenClassesPage />,
    permission: classRead,
    menu: { label: 'Lớp đang mở', icon: <CalendarOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.OPEN_CLASS_DETAIL,
    element: <OpenClassDetailPage />,
    permission: classRead,
  },
  {
    path: ROUTES.MANAGE_CLASSES,
    element: <ManageClassesPage />,
    permission: P.CLASS_READ_ALL,
    menu: { label: 'Quản lý lớp', icon: <ScheduleOutlined />, group: GROUP_SCHEDULE },
  },
  {
    path: ROUTES.MANAGE_CLASS_NEW,
    element: <ClassEditorPage key="new-class" />,
    permission: P.CLASS_CREATE,
  },
  {
    path: ROUTES.MANAGE_CLASS_DETAIL,
    element: <ManageClassDetailPage />,
    permission: P.CLASS_READ_ALL,
  },
  {
    path: ROUTES.MANAGE_CLASS_EDIT,
    element: <ClassEditorPage key="edit-class" />,
    permission: P.CLASS_UPDATE,
  },
  {
    path: ROUTES.MANAGE_RESOURCES,
    element: <ResourceCatalogPage />,
    permission: [P.SUBJECT_READ, P.ROOM_READ],
    menu: { label: 'Bộ môn và phòng tập', icon: <AppstoreOutlined />, group: GROUP_SCHEDULE },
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
  },
  {
    path: ROUTES.RECONCILIATION,
    element: <ReconciliationPage />,
    permission: P.PAYMENT_RECONCILE,
    menu: { label: 'Đối soát thanh toán', icon: <ReconciliationOutlined />, group: GROUP_FINANCE },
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
    path: ROUTES.SYSTEM_AUDIT,
    element: <AuditLogsPage />,
    permission: P.AUDIT_READ,
    menu: { label: 'Nhật ký thao tác', icon: <AuditOutlined />, group: GROUP_SYSTEM },
  },
  {
    path: ROUTES.SYSTEM_SETTINGS,
    element: <SettingsPage />,
    permission: P.SETTING_READ,
    menu: { label: 'Cấu hình', icon: <SettingOutlined />, group: GROUP_SYSTEM },
  },
];
