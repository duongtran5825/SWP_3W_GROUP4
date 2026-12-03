/**
 * ROUTE REGISTRY - nơi duy nhất khai báo trang + quyền + menu.
 * Thêm trang mới = thêm 1 object ở đây. Sidebar tự sinh theo quyền của user (buildMenuItems).
 *  - permission: PERMISSIONS.* (một hoặc mảng: có ÍT NHẤT MỘT là vào được). Không có => ai đăng nhập cũng vào.
 *  - menu: bỏ qua nếu trang không hiện trên sidebar (vd: trang chi tiết /classes/:id).
 */
import { CalendarOutlined, DashboardOutlined } from '@ant-design/icons';
import { lazy } from 'react';
import { PERMISSIONS } from '@scms/shared';
import { ROUTES } from '@/constants';

const StarterHomePage = lazy(() => import('@/pages/dashboard/StarterHomePage'));
const CoachSchedulePage = lazy(() => import('@/pages/coach/CoachSchedulePage'));

export const routeRegistry = [
  {
    path: ROUTES.DASHBOARD,
    element: <StarterHomePage />,
    permission: PERMISSIONS.DASHBOARD_VIEW,
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  },
  {
    path: ROUTES.COACH_SCHEDULE,
    element: <CoachSchedulePage />,
    permission: PERMISSIONS.SCHEDULE_VIEW_TEACHING,
    menu: { label: 'Lịch dạy & học viên', icon: <CalendarOutlined /> },
  },
];
