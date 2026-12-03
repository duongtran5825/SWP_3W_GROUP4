import { CalendarOutlined, TeamOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Avatar, Button, Card, Empty, List, Modal, Skeleton, Space, Table, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { getClassMembers, getTeachingSchedule } from '@/services/coach.service';

const formatTime = (value) => dayjs(value).format('HH:mm');

const scheduleColumns = (onSelectClass) => [
    {
      title: 'Ngày & giờ',
      dataIndex: 'startAt',
      key: 'time',
      render: (startAt, row) => (
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>{dayjs(startAt).format('dddd, DD/MM/YYYY')}</Typography.Text>
          <Typography.Text type="secondary">{formatTime(startAt)} – {formatTime(row.endAt)}</Typography.Text>
        </Space>
      ),
      sorter: (a, b) => dayjs(a.startAt).valueOf() - dayjs(b.startAt).valueOf(),
      defaultSortOrder: 'ascend',
    },
    {
      title: 'Lớp học',
      dataIndex: ['class', 'name'],
      key: 'class',
      render: (name, row) => (
        <Space orientation="vertical" size={0}>
          <Typography.Text strong>{name}</Typography.Text>
          <Typography.Text type="secondary">{row.class.subject.name}</Typography.Text>
        </Space>
      ),
    },
    { title: 'Phòng tập', dataIndex: 'roomName', key: 'room', render: (name) => name || '—' },
    {
      title: 'Học viên',
      dataIndex: 'memberCount',
      key: 'members',
      render: (count) => <Tag icon={<TeamOutlined />}>{count}</Tag>,
    },
    {
      title: '',
      key: 'action',
      align: 'right',
      render: (_, row) => (
        <Button type="link" onClick={() => onSelectClass(row.class)}>
          Xem học viên
        </Button>
      ),
    },
  ];

function RosterModal({ selectedClass, onClose }) {
  const roster = useQuery({
    queryKey: ['teaching-roster', selectedClass?.id],
    queryFn: () => getClassMembers(selectedClass.id),
    enabled: Boolean(selectedClass),
  });
  return (
    <Modal title={selectedClass ? `Học viên · ${selectedClass.name}` : 'Danh sách học viên'} open={Boolean(selectedClass)} onCancel={onClose} footer={null} destroyOnHidden>
      {roster.isError && <Alert type="error" showIcon message="Không tải được danh sách học viên" description={roster.error.message} />}
      {roster.isPending ? <Skeleton active /> : <RosterList members={roster.data?.members ?? []} />}
    </Modal>
  );
}

function RosterList({ members }) {
  return <List dataSource={members} locale={{ emptyText: 'Lớp chưa có học viên đăng ký' }} renderItem={(member) => (
    <List.Item><List.Item.Meta avatar={<Avatar>{member.fullName?.slice(0, 1)}</Avatar>} title={member.fullName} description={member.email || member.phone || 'Chưa có thông tin liên hệ'} /></List.Item>
  )} />;
}

function ScheduleTable({ schedule, onSelectClass }) {
  if (schedule.isPending) return <Skeleton active paragraph={{ rows: 5 }} />;
  return <Table rowKey="id" columns={scheduleColumns(onSelectClass)} dataSource={schedule.data ?? []} pagination={{ pageSize: 8, showSizeChanger: true, pageSizeOptions: [8, 16, 32] }} locale={{ emptyText: <Empty description="Chưa có buổi dạy được phân công" /> }} scroll={{ x: 720 }} />;
}

export default function CoachSchedulePage() {
  const [selectedClass, setSelectedClass] = useState(null);
  const schedule = useQuery({ queryKey: [...QUERY_KEYS.SCHEDULE, 'teaching'], queryFn: getTeachingSchedule });
  return (
    <Space orientation="vertical" size="large" style={{ display: 'flex' }}>
      <div><Typography.Title level={2} style={{ marginBottom: 4 }}>Lịch dạy của tôi</Typography.Title><Typography.Text type="secondary">Lịch các buổi học và danh sách học viên trong lớp bạn phụ trách.</Typography.Text></div>
      {schedule.isError && <Alert type="error" showIcon message="Không tải được lịch dạy" description={schedule.error.message} />}
      <Card title={<Space><CalendarOutlined />Lịch dạy</Space>}><ScheduleTable schedule={schedule} onSelectClass={setSelectedClass} /></Card>
      <RosterModal selectedClass={selectedClass} onClose={() => setSelectedClass(null)} />
    </Space>
  );
}
