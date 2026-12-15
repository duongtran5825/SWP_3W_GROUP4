import { FilterOutlined } from '@ant-design/icons';
import { Button, Card, Checkbox, DatePicker, Flex, Select } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { useResource } from '@/pages/operations/operations';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { courseFilters } from '@/services/reports.service';
import { ReportLookup } from './ReportLookup';
import { presetRange, reportToday, defaultGrouping } from './reportValues';

const presets = [
  ['7', '7 ngày'],
  ['30', '30 ngày'],
  ['90', '90 ngày'],
  ['month', 'Tháng này'],
  ['year', 'Năm nay'],
];
const groups = Object.entries({
  day: 'Ngày',
  week: 'Tuần',
  month: 'Tháng',
  quarter: 'Quý',
  year: 'Năm',
}).map(([value, label]) => ({ value, label: 'Theo ' + label.toLowerCase() }));

function CourseFilters({ filters, update }) {
  const query = useQuery({ queryKey: ['course-report-filters'], queryFn: courseFilters });
  return (
    <ClassQueryState query={query}>
      {[
        ['coachId', 'Huấn luyện viên', 'coaches', 'fullName'],
        ['subjectId', 'Bộ môn', 'subjects', 'name'],
      ].map(([key, label, source, field]) => (
        <div key={key}>
          <span>{label}</span>
          <Select
            allowClear
            aria-label={label}
            placeholder="Tất cả"
            fieldNames={{ label: field, value: 'id' }}
            options={query.data?.data[source]}
            value={filters[key]}
            onChange={(value) => update({ [key]: value })}
          />
        </div>
      ))}
    </ClassQueryState>
  );
}
function Plans({ filters, update }) {
  const plans = useResource('/membership-plans');
  return (
    <div>
      <span>Gói tập</span>
      <Select
        aria-label="Gói tập"
        allowClear
        placeholder="Tất cả gói"
        loading={plans.isFetching}
        disabled={!!filters.classId}
        fieldNames={{ label: 'name', value: 'id' }}
        options={plans.data?.data}
        value={filters.planId}
        onChange={(planId) => update({ planId })}
      />
    </div>
  );
}
function Fields({ tab, filters, update }) {
  const { can } = usePermission();
  if (tab === 'courses') return <CourseFilters filters={filters} update={update} />;
  return (
    <>
      <div>
        <span>Nhóm theo</span>
        <Select
          aria-label="Nhóm theo"
          value={filters.groupBy}
          options={groups}
          onChange={(groupBy) => update({ groupBy })}
        />
      </div>
      {tab === 'revenue' && can(P.MEMBERSHIP_PLAN_READ) && (
        <Plans filters={filters} update={update} />
      )}
      <ReportLookup
        update={(patch) => update(patch.classId ? { ...patch, planId: undefined } : patch)}
      />
    </>
  );
}

/** Dùng chung bộ lọc cho biểu đồ, bảng và tệp xuất. */
export function ReportFilters({ tab, range, setRange, filters, update }) {
  const today = reportToday();
  const active = presets.find(([key]) =>
    presetRange(key, today).every((d, i) => d.isSame(range[i], 'day')),
  )?.[0];
  function change(next) {
    setRange(next);
    if (filters.groupBy === 'day' && defaultGrouping(next) === 'month')
      update({ groupBy: 'month' });
  }
  return (
    <Card className="report-filters">
      <div className="report-row">
        <strong>
          <FilterOutlined /> Bộ lọc báo cáo
        </strong>
        <Flex wrap gap={6}>
          {presets.map(([key, label]) => (
            <Button
              key={key}
              size="small"
              type={key === active ? 'primary' : 'default'}
              aria-pressed={key === active}
              onClick={() => {
                const next = presetRange(key, today);
                setRange(next);
                update({ groupBy: defaultGrouping(next) });
              }}
            >
              {label}
            </Button>
          ))}
        </Flex>
      </div>
      <div className="report-fields">
        {['Từ ngày', 'Đến ngày'].map((label, i) => (
          <div key={label}>
            <span>{label}</span>
            <DatePicker
              aria-label={label}
              format="DD/MM/YYYY"
              allowClear={false}
              value={range[i]}
              disabledDate={(date) =>
                i ? date.isBefore(range[0], 'day') : date.isAfter(range[1], 'day')
              }
              onChange={(date) => change(i ? [range[0], date] : [date, range[1]])}
            />
          </div>
        ))}
        <Fields tab={tab} filters={filters} update={update} />
      </div>
      {tab === 'revenue' && (
        <Checkbox checked={filters.compare} onChange={(e) => update({ compare: e.target.checked })}>
          So với kỳ trước
        </Checkbox>
      )}
    </Card>
  );
}
