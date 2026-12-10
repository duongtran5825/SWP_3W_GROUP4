import { PERMISSIONS as P } from '@scms/shared';
import { PlusOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Flex, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { listOperatingFrames } from '@/services/classEditor.service';
import { CATALOG_QUERY_KEYS, CATALOG_RESOURCES, listRoomTypes } from '@/services/catalog.service';
import { ScheduleCatalogEditor } from './ScheduleCatalogEditor';
import './operatingFrames.css';

const roomTypes = {
  title: 'loại phòng',
  resource: CATALOG_RESOURCES.ROOM_TYPES,
  queryKey: CATALOG_QUERY_KEYS.roomTypes,
  list: listRoomTypes,
  create: P.ROOM_CREATE,
  update: P.ROOM_UPDATE,
  tableProps: { scroll: { x: 'max-content' } },
  columns: [
    {
      title: 'Bộ môn dạy được',
      dataIndex: 'subjects',
      render: (subjects) => subjects.map(({ id, name }) => <Tag key={id}>{name}</Tag>),
    },
    {
      title: 'Khu tự tập',
      dataIndex: 'isSelfTrainingArea',
      render: (value) => (value ? 'Có' : '—'),
    },
    { title: 'Số phòng', dataIndex: 'roomCount' },
  ],
};

const frames = {
  title: 'khung giờ',
  resource: 'operating-frames',
  queryKey: [...QUERY_KEYS.CLASSES, 'editor', 'frames'],
  list: listOperatingFrames,
  create: P.SETTING_UPDATE,
  update: P.SETTING_UPDATE,
  tableProps: {
    pagination: false,
    scroll: { x: 560 },
    locale: { emptyText: 'Chưa có khung giờ hoạt động' },
  },
  columns: [
    {
      title: 'Thời gian',
      key: 'time',
      render: (_, row) => (
        <Tag className="scms-operating-frames__time" color="blue">
          {row.startTime} – {row.endTime}
        </Tag>
      ),
    },
  ],
};

function FramesHeader({ rows, showCounts, createButton }) {
  const activeCount = rows.filter(({ isActive }) => isActive).length;
  return (
    <>
      <Flex justify="space-between" align="start" gap="middle" wrap>
        <div>
          <Typography.Title level={4} className="scms-operating-frames__title">
            Khung giờ hoạt động
          </Typography.Title>
          <Typography.Text type="secondary">
            Thiết lập thời gian để xếp lịch học · Giờ Việt Nam
          </Typography.Text>
        </div>
        {createButton}
      </Flex>
      {showCounts && (
        <Flex gap="small" wrap>
          <Tag>{rows.length} khung giờ</Tag>
          <Tag color="success">{activeCount} đang hoạt động</Tag>
          <Tag>{rows.length - activeCount} ngừng hoạt động</Tag>
        </Flex>
      )}
      <Alert
        type="info"
        showIcon
        title="Mỗi buổi học phải nằm trọn trong một khung giờ hoạt động."
        description="Các khung được phép tiếp giáp, nhưng không được chồng lấn."
      />
    </>
  );
}

function catalogColumns(config, canUpdate, onEdit) {
  const isFrames = config === frames;
  return [
    {
      title: isFrames ? 'Tên khung giờ' : 'Tên',
      dataIndex: 'name',
      render: (name) => (isFrames ? <Typography.Text strong>{name}</Typography.Text> : name),
    },
    ...config.columns,
    {
      title: 'Trạng thái',
      dataIndex: 'isActive',
      render: (active) => (
        <Tag color={active ? 'success' : 'default'}>
          {active ? 'Đang hoạt động' : 'Ngừng hoạt động'}
        </Tag>
      ),
    },
    ...(canUpdate
      ? [
          {
            title: 'Thao tác',
            key: 'action',
            align: isFrames ? 'right' : undefined,
            render: (_, row) => <Button onClick={() => onEdit(row)}>Chỉnh sửa</Button>,
          },
        ]
      : []),
  ];
}

function CreateCatalogItem({ config, onCreate }) {
  const { can } = usePermission();
  if (!can(config.create)) return null;
  const isFrames = config === frames;
  return (
    <Button
      type="primary"
      icon={isFrames ? <PlusOutlined aria-hidden /> : undefined}
      className={isFrames ? 'scms-operating-frames__create' : undefined}
      onClick={onCreate}
    >
      Thêm {config.title}
    </Button>
  );
}

/** Danh mục loại phòng hoặc khung giờ, với thao tác theo quyền cấu hình. */
export function ScheduleCatalogPanel({ tab }) {
  const config = tab === 'room-types' ? roomTypes : frames;
  const isFrames = config === frames;
  const { can } = usePermission();
  const [item, setItem] = useState(null);
  const query = useQuery({ queryKey: config.queryKey, queryFn: config.list });
  const rows = query.data?.data ?? [];
  const createButton = <CreateCatalogItem config={config} onCreate={() => setItem({})} />;
  return (
    <Card className={isFrames ? 'scms-operating-frames' : undefined}>
      <Flex vertical gap={isFrames ? 20 : 'middle'}>
        {isFrames ? (
          <FramesHeader rows={rows} showCounts={query.isSuccess} createButton={createButton} />
        ) : (
          <div>{createButton}</div>
        )}
        <ClassQueryState query={query}>
          <Table
            rowKey="id"
            columns={catalogColumns(config, can(config.update), setItem)}
            dataSource={rows}
            {...config.tableProps}
          />
        </ClassQueryState>
      </Flex>
      {item && <ScheduleCatalogEditor config={config} item={item} onClose={() => setItem(null)} />}
    </Card>
  );
}
