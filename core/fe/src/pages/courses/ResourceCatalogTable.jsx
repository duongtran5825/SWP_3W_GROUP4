import { Empty, Spin, Table, Tag } from 'antd';
import { TABLE } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { CATALOG_RESOURCES } from '@/services/catalog.service';
import { CatalogActions } from './ResourceCatalogActions';
import { ResourceCatalogMobileCards } from './ResourceCatalogMobileCards';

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
  roomType: { title: 'Loại phòng', render: (_, item) => item.roomType?.name ?? 'Chưa phân loại' },
  capacity: { title: 'Sức chứa', dataIndex: 'capacity', align: 'right' },
  description: { title: 'Mô tả', dataIndex: 'description', responsive: ['md'] },
};

function buildColumns({ catalog, can, onEdit, onDeactivate }) {
  const { resource, permissions } = catalog;
  const columns = [
    { title: 'Tên', dataIndex: 'name' },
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
  return columns;
}

/** Bảng desktop và thẻ mobile dùng cùng dữ liệu, quyền và phân trang API. */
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
  const columns = buildColumns({ catalog, can, onEdit, onDeactivate });
  const items = data?.data ?? [];
  const pagination = {
    current: filters.page,
    pageSize: filters.pageSize,
    total: data?.meta?.total ?? 0,
    onChange: onPage,
  };

  return (
    <>
      <div className="scms-responsive-table__desktop">
        <Table
          className="scms-data-table"
          rowKey="id"
          columns={columns}
          dataSource={items}
          loading={loading}
          locale={{
            emptyText: loading ? (
              <Spin />
            ) : (
              <Empty description={`Không tìm thấy ${catalog.singular}`} />
            ),
          }}
          scroll={{ x: 'max-content' }}
          pagination={{
            ...pagination,
            pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
            showSizeChanger: true,
          }}
        />
      </div>
      <ResourceCatalogMobileCards
        {...{ catalog, items, loading, filters, onPage, onEdit, onDeactivate, pagination }}
      />
    </>
  );
}
