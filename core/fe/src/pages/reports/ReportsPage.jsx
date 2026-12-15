import { useState } from 'react';
import { PERMISSIONS as P } from '@scms/shared';
import { useQuery, useMutation } from '@tanstack/react-query';
import { App, Button, Card, Flex } from 'antd';
import {
  FileExcelOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  LineChartOutlined,
  TeamOutlined,
  ReadOutlined,
  HistoryOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import { Link } from 'react-router';
import { ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { COURSE_KEYS } from '@/constants/courses';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { getReportData, exportData } from '@/services/reports.service';
import { downloadFile } from '@/utils/downloadFile';
import { Courses } from './Courses';
import { Members } from './ReportTables';
import { ReportFilters } from './ReportFilters';
import { RevenuePanel, RevenueStats } from './RevenuePanel';
import { CaseReport } from './CaseReport';
import { reportParams, reportToday, presetRange, defaultGrouping } from './reportValues';
import './reports.css';

const views = { courses: Courses, members: Members, revenue: RevenuePanel };
const sections = [
  ['revenue', 'Doanh thu', P.REPORT_VIEW, LineChartOutlined],
  ['members', 'Hội viên', P.REPORT_VIEW, TeamOutlined],
  ['courses', 'Hiệu suất lớp', P.COURSE_SUMMARY_VIEW_ALL, ReadOutlined],
  ['cases', 'Đối soát thanh toán', P.PAYMENT_RECONCILE, AuditOutlined],
];

function Actions({ tab, params, query }) {
  const { message } = App.useApp();
  const download = useMutation({
    mutationFn: async (format) => {
      const blob = await exportData(tab, params, format);
      downloadFile(blob, [tab, params.from, params.to].join('-') + '.' + format);
    },
    onError: (e) => message.error(e.message),
  });
  return (
    <Flex gap="small" wrap>
      {tab !== 'courses' && (
        <Button
          icon={<FilePdfOutlined />}
          disabled={!query.isSuccess}
          loading={download.isPending && download.variables === 'pdf'}
          onClick={() => download.mutate('pdf')}
        >
          Xuất PDF
        </Button>
      )}
      <Button
        icon={<FileExcelOutlined />}
        disabled={!query.isSuccess}
        loading={download.isPending && download.variables === 'xlsx'}
        onClick={() => download.mutate('xlsx')}
      >
        Xuất Excel
      </Button>
      {tab !== 'courses' && (
        <Button
          disabled={!query.isSuccess}
          loading={download.isPending && download.variables === 'csv'}
          onClick={() => download.mutate('csv')}
        >
          CSV
        </Button>
      )}
      <Button
        type="primary"
        icon={<ReloadOutlined />}
        loading={query.isFetching}
        onClick={() => query.refetch()}
      >
        Làm mới số liệu
      </Button>
    </Flex>
  );
}

function ReportBody({ tab, range, setRange, nav }) {
  const [filters, setFilters] = useState({ groupBy: defaultGrouping(range), compare: true });
  const params = reportParams(tab, range, filters);
  const query = useQuery({
    queryKey: [...COURSE_KEYS.REPORT, tab, params],
    queryFn: () => getReportData(tab, params),
    enabled: tab !== 'cases',
  });
  const View = views[tab];
  const data = query.data?.data;
  return (
    <>
      <header className="report-header">
        <div>
          <span>Báo cáo & phân tích · {reportToday().format('DD/MM/YYYY')}</span>
          <h1>Báo cáo & nhật ký hệ thống</h1>
          <p>Theo dõi hoạt động của trung tâm theo giờ Việt Nam.</p>
        </div>
        {View && <Actions tab={tab} params={params} query={query} />}
      </header>
      {tab === 'revenue' && data && <RevenueStats data={data} />}
      {nav}
      {View ? (
        <>
          <ReportFilters
            tab={tab}
            range={range}
            setRange={setRange}
            filters={filters}
            update={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
          />
          <ClassQueryState query={query}>
            {data &&
              (tab === 'revenue' ? (
                <View data={data} />
              ) : (
                <Card>
                  <View data={data} />
                </Card>
              ))}
          </ClassQueryState>
        </>
      ) : (
        <CaseReport />
      )}
    </>
  );
}

/** Các báo cáo và lối tắt được hiển thị theo quyền truy cập. */
export default function ReportsPage() {
  const { can } = usePermission();
  const tabs = sections.filter(([, , permission]) => can(permission));
  const [selected, select] = useState(null);
  const tab = tabs.find(([key]) => key === selected)?.[0] ?? tabs[0]?.[0];
  const [range, setRange] = useState(() => presetRange('30'));
  const nav = (
    <nav className="report-tabs" aria-label="Danh mục báo cáo">
      {tabs.map(([key, label, Icon]) => (
        <Button
          key={key}
          icon={<Icon />}
          type={key === tab ? 'primary' : 'text'}
          aria-pressed={key === tab}
          onClick={() => select(key)}
        >
          {label}
        </Button>
      ))}
      {can(P.AUDIT_READ) && (
        <Link to={ROUTES.AUDIT}>
          <HistoryOutlined /> Nhật ký hệ thống
        </Link>
      )}
    </nav>
  );
  return (
    <div className="report-page">
      <ReportBody key={tab} tab={tab} range={range} setRange={setRange} nav={nav} />
    </div>
  );
}
