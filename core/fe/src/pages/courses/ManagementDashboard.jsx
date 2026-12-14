import {
  AppstoreOutlined,
  TableOutlined,
  ReadOutlined,
  CheckCircleOutlined,
  TeamOutlined,
  FireOutlined,
  EyeOutlined,
} from '@ant-design/icons';
import { Button, Flex, Segmented, Select, Table, Tooltip } from 'antd';
import { formatCurrency, formatDate } from '@/utils/format';
import { CoachAvatar } from '../members/Portrait';
import { CoachName } from './ClassCardSummary';
import { ClassCover } from './ClassCover';
import { ClassStatusTag } from './ClassStatusTag';
import { ManageClassActions } from './ManageClassActions';
import { ClassSeatProgress } from './ClassSeatProgress';
import './managementDashboard.css';

export function ManagementStats({ meta }) {
  const stats = meta?.stats;
  const tiles = [
    ['Tổng số lớp', meta?.total, ReadOutlined, 'blue', 'Tất cả lớp khớp với bộ lọc'],
    ['Đang mở', stats?.open, CheckCircleOutlined, 'green', 'Lớp có trạng thái đang mở'],
    [
      'Học viên',
      stats?.members,
      TeamOutlined,
      'purple',
      'Mỗi học viên đã đăng ký chỉ được tính một lần',
    ],
    ['Đã đầy', stats?.full, FireOutlined, 'orange', 'Lớp đang mở đã hết chỗ, kể cả chỗ đang giữ'],
  ];
  return (
    <div className="scms-management-stats">
      {tiles.map(([label, value, Icon, tone, hint]) => (
        <Tooltip key={label} title={hint}>
          <div data-tone={tone}>
            <Icon aria-hidden />
            <div>
              {label}
              <strong>{value ?? '—'}</strong>
            </div>
          </div>
        </Tooltip>
      ))}
    </div>
  );
}

const sortOptions = [
  ['', 'Mới tạo nhất'],
  ['startsOn:asc', 'Khai giảng sớm nhất'],
  ['startsOn:desc', 'Khai giảng muộn nhất'],
  ['price:asc', 'Học phí tăng dần'],
  ['price:desc', 'Học phí giảm dần'],
  ['enrolledCount:desc', 'Sĩ số cao nhất'],
  ['enrolledCount:asc', 'Sĩ số thấp nhất'],
  ['status:asc', 'Trạng thái ↑'],
  ['status:desc', 'Trạng thái ↓'],
].map(([value, label]) => ({ value, label }));

export function ViewSwitch({ view, setView, params, onFilter }) {
  return (
    <Flex align="center" gap="small" wrap>
      <Select
        aria-label="Sắp xếp lớp"
        options={sortOptions}
        value={params.sortBy ? params.sortBy + ':' + params.direction : ''}
        onChange={(value) => {
          const [sortBy, direction] = value.split(':');
          onFilter({ sortBy: sortBy || undefined, direction });
        }}
      />
      <Segmented
        aria-label="Cách hiển thị"
        value={view}
        onChange={setView}
        options={[
          { label: 'Thẻ', value: 'cards', icon: <AppstoreOutlined /> },
          { label: 'Bảng', value: 'table', icon: <TableOutlined /> },
        ]}
      />
    </Flex>
  );
}

function classSchedule(item) {
  return (
    <div>
      {item.weeklySchedule.map((slot) => (
        <div key={slot.dayOfWeek + slot.startTime}>
          {slot.dayOfWeek === 0 ? 'CN' : 'T' + (slot.dayOfWeek + 1)} · {slot.startTime}–
          {slot.endTime}
        </div>
      ))}
      <small>
        {formatDate(item.startsOn)} – {formatDate(item.endsOn)}
      </small>
    </div>
  );
}

export function ManagementTable({ items, params, onFilter, onRoster, onDetails }) {
  const sort = (key) => ({
    key,
    sorter: true,
    sortOrder: params.sortBy === key ? params.direction + 'end' : null,
  });
  const columns = [
    {
      title: 'Lớp học',
      key: 'name',
      width: 235,
      render: (_, item) => (
        <button type="button" className="scms-table-class" onClick={() => onDetails(item)}>
          <ClassCover item={item} loading="lazy" />
          <span>
            {item.name}
            <small>{item.subject.name}</small>
          </span>
        </button>
      ),
    },
    {
      title: 'HLV và phòng',
      key: 'instructor',
      width: 205,
      render: (_, item) => (
        <>
          <Flex align="center" gap="small">
            <CoachAvatar coach={item.coach} />
            <CoachName coach={item.coach} />
          </Flex>
          <small>{item.room.name}</small>
        </>
      ),
    },
    {
      title: 'Lịch học',
      ...sort('startsOn'),
      width: 196,
      render: (_, item) => classSchedule(item),
    },
    {
      title: 'Học phí',
      ...sort('price'),
      width: 140,
      render: (_, item) => (Number(item.price) ? formatCurrency(item.price) : 'Miễn phí'),
    },
    {
      title: 'Sĩ số',
      ...sort('enrolledCount'),
      width: 210,
      render: (_, item) => <ClassSeatProgress item={item} />,
    },
    {
      title: 'Trạng thái',
      ...sort('status'),
      width: 157,
      render: (_, item) => <ClassStatusTag status={item.status} />,
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 144,
      render: (_, item) => <RowActions item={item} onRoster={onRoster} onDetails={onDetails} />,
    },
  ];
  return (
    <Table
      className="scms-management-table"
      rowKey="id"
      columns={columns}
      dataSource={items}
      pagination={false}
      scroll={{ x: 1287 }}
      onChange={(_, __, { columnKey, order }) =>
        onFilter({ sortBy: order ? columnKey : undefined, direction: order?.replace('end', '') })
      }
    />
  );
}
function RowActions({ item, onRoster, onDetails }) {
  return (
    <Flex gap={4}>
      {onRoster && (
        <Tooltip title="Danh sách hội viên">
          <Button
            aria-label="Danh sách hội viên"
            icon={<TeamOutlined />}
            onClick={() => onRoster(item)}
          />
        </Tooltip>
      )}
      <Tooltip title="Chi tiết">
        <Button aria-label="Chi tiết" icon={<EyeOutlined />} onClick={() => onDetails(item)} />
      </Tooltip>
      <ManageClassActions item={item} menu />
    </Flex>
  );
}
