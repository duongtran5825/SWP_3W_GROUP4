import {
  AppstoreOutlined,
  AuditOutlined,
  ReadOutlined,
  TeamOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';

function buildClassItems(state, can) {
  return [
    {
      key: 'teaching-classes',
      visible: state.teachingOnly,
      title: 'Lớp đang phụ trách',
      heading: true,
      Icon: AppstoreOutlined,
      tone: 'blue',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
    {
      key: 'all-classes',
      visible: can(P.CLASS_READ_ALL),
      title: 'Tổng số lớp quản lý',
      Icon: AppstoreOutlined,
      tone: 'blue',
      query: state.managedClasses,
      value: (r) => r?.meta?.total ?? 0,
    },
  ];
}

function buildMemberItems(state, can) {
  return [
    {
      key: 'active-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên hoạt động',
      Icon: TeamOutlined,
      tone: 'green',
      query: state.members,
      value: (r) => r?.data?.active ?? 0,
    },
    {
      key: 'enrolled-members',
      visible: can(P.MEMBER_READ),
      title: 'Hội viên đã đăng ký khóa',
      Icon: ReadOutlined,
      tone: 'purple',
      query: state.members,
      value: (r) => r?.data?.enrolled ?? 0,
    },
  ];
}

function buildCounterInvoiceItem(state, can) {
  return {
    key: 'counter-invoices',
    visible: can(P.INVOICE_READ_ALL),
    title: 'Hóa đơn chờ thu tại quầy',
    Icon: WalletOutlined,
    tone: 'orange',
    query: state.invoices,
    value: (r) => r?.meta?.total ?? 0,
  };
}

function buildReportItems(state, can) {
  return [
    {
      key: 'monthly-net',
      visible: can(P.REPORT_VIEW),
      title: 'Thực thu tháng này',
      Icon: WalletOutlined,
      tone: 'green',
      query: state.report,
      value: (r) => r?.data?.net ?? 0,
      currency: true,
    },
    {
      key: 'open-reconciliations',
      visible: can(P.PAYMENT_RECONCILE),
      title: 'Phiếu đối soát đang mở',
      Icon: AuditOutlined,
      tone: 'blue',
      query: state.cases,
      value: (r) => r?.data?.open ?? 0,
    },
  ];
}

export function buildDashboardKpiItems(state, can) {
  return [
    ...buildClassItems(state, can),
    buildCounterInvoiceItem(state, can),
    ...buildMemberItems(state, can),
    ...buildReportItems(state, can),
  ];
}
