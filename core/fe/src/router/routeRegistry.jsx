/**
 * ROUTE REGISTRY - nơi duy nhất khai báo trang + quyền + menu.
 * Thêm trang mới = thêm 1 object ở đây. Sidebar tự sinh theo quyền của user (buildMenuItems).
 *  - permission: PERMISSIONS.* (một hoặc mảng: có ÍT NHẤT MỘT là vào được). Không có => ai đăng nhập cũng vào.
 *  - menu: bỏ qua nếu trang không hiện trên sidebar (vd: trang chi tiết /classes/:id).
 */
import {
  AppstoreOutlined,
  CalendarOutlined,
  CreditCardOutlined,
  DashboardOutlined,
  ScheduleOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { lazy } from 'react';
import { ROUTES } from '@/constants';

const StarterHomePage = lazy(() => import('@/pages/dashboard/StarterHomePage'));
const OpenClassesPage = lazy(() => import('@/pages/courses/OpenClassesPage'));
const OpenClassDetailPage = lazy(() => import('@/pages/courses/OpenClassDetailPage'));
const ManageClassesPage = lazy(() => import('@/pages/courses/ManageClassesPage'));
const ManageClassDetailPage = lazy(() => import('@/pages/courses/ManageClassDetailPage'));
const ClassEditorPage = lazy(() => import('@/pages/courses/ClassEditorPage'));
const ResourceCatalogPage = lazy(() => import('@/pages/courses/ResourceCatalogPage'));
const InvoiceListPage = lazy(() => import('@/pages/payments/InvoiceListPage'));
const InvoiceDetailPage = lazy(() => import('@/pages/payments/InvoiceDetailPage'));
const MemberListPage = lazy(() => import('@/pages/members/MemberListPage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));
const ProfilePage = lazy(() => import('@/pages/members/ProfilePage'));

const classRead = [P.CLASS_READ, P.CLASS_READ_ALL];
const invoiceRead = [P.INVOICE_READ_OWN, P.INVOICE_READ_ALL];

export const routeRegistry = [
  { path: ROUTES.PROFILE, element: <ProfilePage /> },
  {
    path: ROUTES.DASHBOARD,
    element: <StarterHomePage />,
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  },
  {
    path: ROUTES.OPEN_CLASSES,
    element: <OpenClassesPage />,
    permission: classRead,
    menu: { label: 'Lớp đang mở', icon: <CalendarOutlined /> },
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
    menu: { label: 'Quản lý lớp', icon: <ScheduleOutlined /> },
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
    menu: { label: 'Bộ môn và phòng tập', icon: <AppstoreOutlined /> },
  },
  {
    path: ROUTES.MEMBERS,
    element: <MemberListPage />,
    permission: P.MEMBER_READ,
    menu: { label: 'Hội viên', icon: <TeamOutlined /> },
  },
  {
    path: ROUTES.SYSTEM_SETTINGS,
    element: <SettingsPage />,
    permission: P.SETTING_READ,
    menu: { label: 'Cấu hình hệ thống', icon: <SettingOutlined /> },
  },
  {
    path: ROUTES.PAYMENTS,
    element: <InvoiceListPage />,
    permission: invoiceRead,
    menu: { label: 'Hóa đơn', icon: <CreditCardOutlined /> },
  },
  {
    path: ROUTES.INVOICE_DETAIL,
    element: <InvoiceDetailPage />,
    permission: invoiceRead,
  },
];
