/**
 * ROUTE REGISTRY - nơi duy nhất khai báo trang + quyền + menu.
 * Thêm trang mới = thêm 1 object ở đây. Sidebar tự sinh theo quyền của user (buildMenuItems).
 *  - permission: PERMISSIONS.* (một hoặc mảng: có ÍT NHẤT MỘT là vào được). Không có => ai đăng nhập cũng vào.
 *  - menu: bỏ qua nếu trang không hiện trên sidebar (vd: trang chi tiết /classes/:id).
 */
import { DashboardOutlined } from '@ant-design/icons';
import { lazy } from 'react';
import { ROUTES } from '@/constants';

const StarterHomePage = lazy(() => import('@/pages/dashboard/StarterHomePage'));

export const routeRegistry = [
  {
    path: ROUTES.DASHBOARD,
    element: <StarterHomePage />,
    menu: { label: 'Tổng quan', icon: <DashboardOutlined /> },
  },
];
