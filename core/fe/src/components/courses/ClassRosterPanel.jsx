import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Collapse,
  Flex,
  Input,
  Select,
  Skeleton,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import { useMemo, useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { ENROLLMENT_STATUS, ENROLLMENT_STATUS_META } from '@/constants/classes';
import { ClassStatusTag } from '@/pages/courses/ClassStatusTag';
import { getClassRoster } from '@/services/class.service';
import { getApiAvailabilityNotice } from '@/utils/apiAvailability';
import {
  filterClassRoster,
  formatRosterActionLabel,
  summarizeClassRoster,
} from '@/utils/classRoster';
import { formatDateTime } from '@/utils/format';

const STATUS_OPTIONS = Object.entries(ENROLLMENT_STATUS_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

const columns = [
  { title: 'Họ và tên', dataIndex: ['member', 'fullName'], render: (value) => value || '—' },
  { title: 'Email', dataIndex: ['member', 'email'], render: (value) => value || '—' },
  { title: 'Điện thoại', dataIndex: ['member', 'phone'], render: (value) => value || '—' },
  { title: 'Ngày đăng ký', dataIndex: 'enrolledAt', render: formatDateTime },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => <ClassStatusTag status={status} statuses={ENROLLMENT_STATUS_META} />,
  },
  {
    title: 'Ngày hủy',
    dataIndex: 'cancelledAt',
    render: (value) => (value ? formatDateTime(value) : '—'),
  },
];

function RosterSummary({ summary }) {
  return (
    <Flex gap="small" wrap>
      <Tag>Tổng lượt: {summary.total}</Tag>
      <Tag color={ENROLLMENT_STATUS_META[ENROLLMENT_STATUS.BOOKED].color}>
        Đã đăng ký: {summary.booked}
      </Tag>
      {summary.pendingPayment > 0 && (
        <Tag color={ENROLLMENT_STATUS_META[ENROLLMENT_STATUS.PENDING_PAYMENT].color}>
          Giữ chỗ: {summary.pendingPayment}
        </Tag>
      )}
      {summary.cancelled > 0 && (
        <Tag color={ENROLLMENT_STATUS_META[ENROLLMENT_STATUS.CANCELLED].color}>
          Đã hủy: {summary.cancelled}
        </Tag>
      )}
    </Flex>
  );
}

function RosterHistory({ history }) {
  if (!history.length) return null;
  const items = [
    {
      key: 'history',
      label: `Lịch sử đăng ký / hủy (${history.length})`,
      children: (
        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
          {history.map((entry) => (
            <Flex key={entry.id} justify="space-between" wrap gap="small">
              <Typography.Text>
                <strong>{formatRosterActionLabel(entry.action)}</strong>
                {entry.actor?.fullName ? ` · ${entry.actor.fullName}` : ''}
                {entry.actor?.role?.name ? ` (${entry.actor.role.name})` : ''}
              </Typography.Text>
              <Typography.Text type="secondary">{formatDateTime(entry.createdAt)}</Typography.Text>
            </Flex>
          ))}
        </Space>
      ),
    },
  ];
  return <Collapse size="small" items={items} />;
}

/** Danh sách học viên dùng chung cho màn lịch dạy (Màn 11) và chi tiết lớp (Màn S26). */
export function ClassRosterPanel({ classId, enabled = true }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(null);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'roster', classId],
    queryFn: () => getClassRoster(classId),
    enabled: Boolean(classId) && enabled,
  });

  const rosterItems = useMemo(() => query.data?.data?.items ?? [], [query.data]);
  const history = useMemo(() => query.data?.data?.history ?? [], [query.data]);
  const summary = useMemo(() => summarizeClassRoster(rosterItems), [rosterItems]);
  const filtered = useMemo(
    () => filterClassRoster(rosterItems, { search, status }),
    [rosterItems, search, status],
  );

  if (query.isPending) return <Skeleton active />;
  if (query.isError) {
    const notice = getApiAvailabilityNotice(query.error, 'Danh sách học viên');
    return (
      <Alert
        showIcon
        type={notice.type}
        title={notice.message}
        description={notice.description}
        action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );
  }

  const hasFilter = Boolean(search.trim() || status);

  return (
    <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
      <Flex gap="small" wrap align="center" justify="space-between">
        <RosterSummary summary={summary} />
        <Flex gap="small" wrap align="center">
          <Input
            allowClear
            prefix={<SearchOutlined />}
            placeholder="Tìm tên, email, SĐT..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={{ width: 220 }}
          />
          <Select
            allowClear
            placeholder="Lọc trạng thái"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => setStatus(value ?? null)}
            style={{ width: 190 }}
          />
          <Button
            icon={<ReloadOutlined />}
            loading={query.isFetching}
            onClick={() => query.refetch()}
          >
            Làm mới
          </Button>
        </Flex>
      </Flex>
      <Table
        rowKey="id"
        size="middle"
        columns={columns}
        dataSource={filtered}
        loading={query.isFetching}
        pagination={{ hideOnSinglePage: true }}
        locale={{
          emptyText: hasFilter
            ? 'Không có học viên khớp với bộ lọc'
            : 'Chưa có học viên đăng ký lớp này',
        }}
        scroll={{ x: 720 }}
      />
      <RosterHistory history={history} />
    </Space>
  );
}
