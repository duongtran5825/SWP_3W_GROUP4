import { Button, Flex, Table, Tag, Typography } from 'antd';
import { TABLE } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { CATALOG_RESOURCES } from '@/services/catalog.service';

const COLUMNS = {
  active: {
    title: 'Trạng thái',
    dataIndex: 'isActive',
    render: (active) => (
      <Tag color={active ? 'green' : 'default'}>
        {active ? 'Đang hoạt động' : 'Ngừng hoạt động'}
      </Tag>
    ),
  },
  roomType: {
    title: 'Loại phòng',
    key: 'roomType',
    render: (_, { roomType }) => roomType?.name ?? 'Chưa phân loại',
  },
  capacity: { title: 'Sức chứa', dataIndex: 'capacity', align: 'right' },
  description: {
    title: 'Mô tả',
    dataIndex: 'description',
    responsive: ['md'],
    render: (description) => description || '—',
  },
};

function CatalogActions({ item, permissions, onEdit, onDeactivate }) {
  const { can } = usePermission();
  return (
    <Flex wrap gap="small">
      {can(permissions.update) && (
        <Button aria-label={`Sửa ${item.name}`} onClick={() => onEdit(item)}>
          Sửa
        </Button>
      )}
      {item.isActive && can(permissions.deactivate) && (
        <Button
          danger
          aria-label={`Ngừng hoạt động ${item.name}`}
          onClick={() => onDeactivate(item)}
        >
          Ngừng hoạt động
        </Button>
      )}
    </Flex>
  );
}

/** Giữ quyền ghi độc lập và cho phép cuộn bảng trên màn hình hẹp. */
export function ResourceCatalogTable({
  catalog,
  data,
  loading,
  filters,
  onPage,
  onEdit,
  onDeactivate,
}) {
  const { can } = usePermission();
  const { resource, singular, permissions } = catalog;
  const columns = [
    {
      title: 'Tên',
      dataIndex: 'name',
      render: (name) => <Typography.Text strong>{name}</Typography.Text>,
    },
    ...(resource === CATALOG_RESOURCES.ROOMS ? [COLUMNS.roomType, COLUMNS.capacity] : []),
    COLUMNS.description,
    COLUMNS.active,
  ];
  if (can(permissions.update, permissions.deactivate)) {
    columns.push({
      title: 'Thao tác',
      key: 'actions',
      render: (_, item) => <CatalogActions {...{ item, permissions, onEdit, onDeactivate }} />,
    });
  }
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={data?.data ?? []}
      loading={loading}
      locale={{ emptyText: loading ? 'Đang tải…' : `Không tìm thấy ${singular}` }}
      scroll={{ x: 'max-content' }}
      pagination={{
        current: filters.page,
        pageSize: filters.pageSize,
        pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
        total: data?.meta?.total ?? 0,
        onChange: onPage,
        showSizeChanger: true,
      }}
    />
  );
}
