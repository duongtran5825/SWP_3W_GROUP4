import { PERMISSIONS as P } from '@scms/shared';
import { Alert, Button, Card, Flex, Segmented, Space, Table } from 'antd';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import { SESSION_STATUS_META } from '@/constants/classes';
import { useLiveScheduleQuery } from '@/hooks/useLiveScheduleQuery';
import { usePermission } from '@/hooks/usePermission';
import { getSchedule } from '@/services/dashboard.service';
import { formatDateTime } from '@/utils/format';
import { vietnamInput, vietnamWeekStart } from '@/utils/schedule';

const columns = [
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

/** Lịch theo tuần, với phạm vi lấy từ quyền của tài khoản. */
export default function SchedulePage() {
  const { can } = usePermission();
  const options = [
    ...(can(P.SCHEDULE_VIEW_OWN) ? [{ label: 'Lịch tập', value: 'own' }] : []),
    ...(can(P.SCHEDULE_VIEW_TEACHING) ? [{ label: 'Lịch dạy', value: 'teaching' }] : []),
    ...(can(P.CLASS_READ_ALL) ? [{ label: 'Lịch trung tâm', value: 'management' }] : []),
  ];
  const [selected, setSelected] = useState(null);
  const [week, setWeek] = useState(() => vietnamWeekStart(vietnamInput(new Date())));
  const kind = options.some((option) => option.value === selected) ? selected : options[0]?.value;
  const weekStart = week.format(SCHEDULE_UI.DATE_PATTERN);
  const query = useLiveScheduleQuery({
    queryKey: [...QUERY_KEYS.SCHEDULE, 'week', kind, weekStart],
    queryFn: () => getSchedule(kind, { weekStart }),
    enabled: Boolean(kind),
  });
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <PageHeader title="Lịch học và giảng dạy" subtitle="Theo dõi các buổi học theo tuần." />
      <Card>
        <Flex gap="middle" wrap align="center" justify="space-between" style={{ marginBottom: 20 }}>
          {options.length > 1 && (
            <Segmented options={options} value={kind} onChange={setSelected} />
          )}
          <Flex gap="small" wrap align="center">
            <Button onClick={() => setWeek(week.subtract(1, 'week'))}>Tuần trước</Button>
            <Button onClick={() => setWeek(vietnamWeekStart(vietnamInput(new Date())))}>
              Tuần này
            </Button>
            <Button onClick={() => setWeek(week.add(1, 'week'))}>Tuần sau</Button>
            <span>
              {week.format('DD/MM/YYYY')} – {week.add(6, 'day').format('DD/MM/YYYY')}
            </span>
          </Flex>
        </Flex>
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
            scroll={{ x: 800 }}
            locale={{ emptyText: 'Không có buổi học trong tuần này' }}
          />
        )}
      </Card>
    </Space>
  );
}
