import { TeamOutlined } from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { Alert, Button, Card, Flex, Segmented, Space, Table } from 'antd';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS } from '@/constants';
import { SESSION_STATUS_META } from '@/constants/classes';
import { SCHEDULE_UI } from '@/constants/schedule';
import { useLiveScheduleQuery } from '@/hooks/useLiveScheduleQuery';
import { usePermission } from '@/hooks/usePermission';
import { getSchedule } from '@/services/dashboard.service';
import { buildRosterTarget } from '@/utils/classRoster';
import { formatDateTime } from '@/utils/format';
import { vietnamInput, vietnamWeekStart } from '@/utils/schedule';
import { ClassRosterDrawer } from './ClassRosterDrawer';
import { TeachingClassesCard } from './TeachingClassesCard';

const baseColumns = [
  { title: 'Lớp học', dataIndex: 'className' },
  { title: 'Bộ môn', dataIndex: 'subject' },
  { title: 'Bắt đầu', dataIndex: 'startAt', render: formatDateTime },
  { title: 'Kết thúc', dataIndex: 'endAt', render: formatDateTime },
  { title: 'Phòng', dataIndex: 'room' },
  { title: 'Huấn luyện viên', render: (_, item) => item.coach },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => SESSION_STATUS_META[status]?.label ?? status,
  },
];

function buildScheduleColumns(showRoster, onOpenRoster) {
  if (!showRoster) return baseColumns;
  return [
    ...baseColumns,
    {
      title: 'Sĩ số',
      key: 'capacity',
      width: 90,
      render: (_, item) =>
        item.gymClass ? `${item.gymClass.enrolledCount}/${item.gymClass.capacity}` : '—',
    },
    {
      title: 'Học viên',
      key: 'roster',
      width: 150,
      render: (_, item) => (
        <Button
          size="small"
          icon={<TeamOutlined />}
          onClick={() => onOpenRoster(buildRosterTarget(item))}
        >
          Xem học viên
        </Button>
      ),
    },
  ];
}

function resolveScheduleAccess(can, selected) {
  const options = [
    ...(can(P.SCHEDULE_VIEW_OWN) ? [{ label: 'Lịch tập', value: 'own' }] : []),
    ...(can(P.SCHEDULE_VIEW_TEACHING) ? [{ label: 'Lịch dạy', value: 'teaching' }] : []),
    ...(can(P.CLASS_READ_ALL) ? [{ label: 'Lịch trung tâm', value: 'management' }] : []),
  ];
  const kind = options.some((option) => option.value === selected) ? selected : options[0]?.value;
  const canViewRoster = can(P.CLASS_VIEW_ROSTER, P.CLASS_READ_ALL, P.SCHEDULE_VIEW_TEACHING);
  return {
    options,
    kind,
    showRosterAction: Boolean(kind && kind !== 'own' && canViewRoster),
    showAssignedClasses:
      kind === 'teaching' && canViewRoster && can(P.CLASS_READ, P.CLASS_READ_ALL),
  };
}

function ScheduleToolbar({ options, kind, onSelectKind, week, onChangeWeek }) {
  return (
    <Flex gap="middle" wrap align="center" justify="space-between" style={{ marginBottom: 20 }}>
      {options.length > 1 && <Segmented options={options} value={kind} onChange={onSelectKind} />}
      <Flex gap="small" wrap align="center">
        <Button onClick={() => onChangeWeek(week.subtract(1, 'week'))}>Tuần trước</Button>
        <Button onClick={() => onChangeWeek(vietnamWeekStart(vietnamInput(new Date())))}>
          Tuần này
        </Button>
        <Button onClick={() => onChangeWeek(week.add(1, 'week'))}>Tuần sau</Button>
        <span>
          {week.format('DD/MM/YYYY')} – {week.add(6, 'day').format('DD/MM/YYYY')}
        </span>
      </Flex>
    </Flex>
  );
}

/** Lịch theo tuần và danh sách học viên của lớp (Màn 11 - S2-42). */
export default function SchedulePage() {
  const { can } = usePermission();
  const [selected, setSelected] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);
  const [week, setWeek] = useState(() => vietnamWeekStart(vietnamInput(new Date())));
  const { options, kind, showRosterAction, showAssignedClasses } = resolveScheduleAccess(
    can,
    selected,
  );
  const weekStart = week.format(SCHEDULE_UI.DATE_PATTERN);

  const query = useLiveScheduleQuery({
    queryKey: [...QUERY_KEYS.SCHEDULE, 'week', kind, weekStart],
    queryFn: () => getSchedule(kind, { weekStart }),
    enabled: Boolean(kind),
  });
  const columns = buildScheduleColumns(showRosterAction, setSelectedClass);

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <PageHeader
        title="Lịch học và giảng dạy"
        subtitle="Theo dõi các buổi học theo tuần và danh sách học viên của từng lớp."
      />
      <Card>
        <ScheduleToolbar
          options={options}
          kind={kind}
          onSelectKind={setSelected}
          week={week}
          onChangeWeek={setWeek}
        />
        {query.isError ? (
          <Alert
            showIcon
            type="error"
            title="Không tải được lịch"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        ) : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={query.data?.data ?? []}
            loading={query.isFetching}
            pagination={false}
            scroll={{ x: 900 }}
            locale={{ emptyText: 'Không có buổi học trong tuần này' }}
          />
        )}
      </Card>
      {showAssignedClasses && <TeachingClassesCard onOpenRoster={setSelectedClass} />}
      <ClassRosterDrawer selectedClass={selectedClass} onClose={() => setSelectedClass(null)} />
    </Space>
  );
}
