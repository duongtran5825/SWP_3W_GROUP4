import { ReportLookup } from './ReportLookup';
import { useState } from 'react';
import { PERMISSIONS as P } from '@scms/shared';
import { useQuery, useMutation } from '@tanstack/react-query';
import { App, Button, Card, Checkbox, DatePicker, Flex, Select, Tabs } from 'antd';
import dayjs from 'dayjs';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermission } from '@/hooks/usePermission';
import { COURSE_KEYS } from '@/constants/courses';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { getReportData, exportData, courseFilters } from '@/services/reports.service';
import { downloadFile } from '@/utils/downloadFile';
import { Courses } from './Courses';
import { Revenue, Members } from './ReportTables';
import { reportParams } from './reportValues';

const views = { courses: Courses, members: Members, revenue: Revenue };
const groups = Object.entries({
  day: 'Ngày',
  week: 'Tuần',
  month: 'Tháng',
  quarter: 'Quý',
  year: 'Năm',
}).map(([value, label]) => ({ value, label }));
function Filters({ tab, filters, update }) {
  const choices = useQuery({
    queryKey: ['course-report-filters'],
    queryFn: courseFilters,
    enabled: tab === 'courses',
  });
  if (tab === 'courses')
    return (
      <ClassQueryState query={choices}>
        {[
          ['coachId', 'Huấn luyện viên', 'coaches', 'fullName'],
          ['subjectId', 'Bộ môn', 'subjects', 'name'],
        ].map(([key, label, source, field]) => (
          <Select
            key={key}
            allowClear
            style={{ minWidth: 190 }}
            aria-label={label}
            placeholder={label}
            fieldNames={{ label: field, value: 'id' }}
            options={choices.data?.data[source]}
            value={filters[key]}
            onChange={(value) => update({ [key]: value })}
          />
        ))}
      </ClassQueryState>
    );
  return (
    <>
      <Select
        aria-label="Nhóm theo"
        value={filters.groupBy}
        options={groups}
        onChange={(groupBy) => update({ groupBy })}
      />
      <ReportLookup update={update} />
      {tab === 'revenue' && (
        <Checkbox checked={filters.compare} onChange={(e) => update({ compare: e.target.checked })}>
          So với kỳ trước
        </Checkbox>
      )}
    </>
  );
}
function ReportPanel({ tab, range, onRange }) {
  const { message } = App.useApp();
  const [filters, setFilters] = useState({ groupBy: 'day', compare: true });
  const [format, setFormat] = useState('xlsx');
  const params = reportParams(tab, range, filters);
  const query = useQuery({
    queryKey: [...COURSE_KEYS.REPORT, tab, params],
    queryFn: () => getReportData(tab, params),
  });
  const download = useMutation({
    mutationFn: async () => {
      const blob = await exportData(tab, params, format);
      downloadFile(blob, [tab, params.from, params.to].join('-') + '.' + format);
    },
    onError: (e) => message.error(e.message),
  });
  const View = views[tab];
  return (
    <Flex vertical gap="large">
      <Flex wrap align="center" gap="small">
        <DatePicker.RangePicker
          allowClear={false}
          format="DD/MM/YYYY"
          value={range}
          onChange={onRange}
        />
        <Filters
          tab={tab}
          filters={filters}
          update={(patch) => setFilters({ ...filters, ...patch })}
        />
        <Flex gap="small" style={{ marginInlineStart: 'auto' }}>
          {tab !== 'courses' && (
            <Select
              aria-label="Định dạng xuất"
              value={format}
              onChange={setFormat}
              options={['xlsx', 'csv', 'pdf'].map((value) => ({
                value,
                label: value.toUpperCase(),
              }))}
            />
          )}
          <Button
            type="primary"
            disabled={!query.isSuccess}
            loading={download.isPending}
            onClick={() => download.mutate()}
          >
            {tab === 'courses' ? 'Xuất Excel' : 'Xuất báo cáo'}
          </Button>
        </Flex>
      </Flex>
      <ClassQueryState query={query}>
        {query.data && <View data={query.data.data} />}
      </ClassQueryState>
    </Flex>
  );
}
export default function ReportsPage() {
  const { can } = usePermission();
  const [range, setRange] = useState(() => {
    const today = dayjs(new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }));
    return [today.startOf('month'), today];
  });
  const items = [
    ['revenue', 'Doanh thu', P.REPORT_VIEW],
    ['members', 'Hội viên', P.REPORT_VIEW],
    ['courses', 'Tổng kết khóa học', P.COURSE_SUMMARY_VIEW_ALL],
  ]
    .filter(([, , permission]) => can(permission))
    .map(([key, label]) => ({
      key,
      label,
      children: <ReportPanel tab={key} range={range} onRange={setRange} />,
    }));
  return (
    <>
      <PageHeader title="Báo cáo" subtitle="Số liệu theo giờ Việt Nam" />
      <Card>
        <Tabs destroyOnHidden items={items} />
      </Card>
    </>
  );
}
