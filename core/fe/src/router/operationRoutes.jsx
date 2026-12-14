import {
  CalendarOutlined,
  CreditCardOutlined,
  TeamOutlined,
  SafetyOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { lazy } from 'react';
import { ROUTES } from '@/constants';
const TrainingPage = lazy(() => import('@/pages/operations/TrainingPage'));
const AuditPage = lazy(() => import('@/pages/operations/AuditPage'));
const SupportPage = lazy(() => import('@/pages/operations/SupportPage'));
const PlansPage = lazy(() => import('@/pages/operations/PlansPage'));
export const operationRoutes = [
  {
    path: ROUTES.TRAINING,
    element: <TrainingPage />,
    permission: [P.TRAINING_MANAGE_ASSIGNED, P.TRAINING_READ_OWN],
    menu: { label: 'Kế hoạch và tiến độ', icon: <CalendarOutlined />, group: 'Lịch tập' },
  },
  {
    path: ROUTES.MEMBERSHIP_PLANS,
    element: <PlansPage />,
    permission: P.MEMBERSHIP_PLAN_READ,
    menu: { label: 'Gói thành viên', icon: <CreditCardOutlined />, group: 'Tài chính' },
  },
  {
    path: ROUTES.SUPPORT,
    element: <SupportPage />,
    permission: [P.SUPPORT_RECORD, P.SUPPORT_RESOLVE],
    menu: { label: 'Hỗ trợ hội viên', icon: <TeamOutlined />, group: 'Học viên' },
  },
  {
    path: ROUTES.AUDIT,
    element: <AuditPage />,
    permission: P.AUDIT_READ,
    menu: { label: 'Nhật ký hoạt động', icon: <SafetyOutlined />, group: 'Hệ thống' },
  },
];
