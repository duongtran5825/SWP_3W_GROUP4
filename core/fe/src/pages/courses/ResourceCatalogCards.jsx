import { Card, Empty, Flex, Pagination, Spin, Tag, Typography } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { TABLE } from '@/constants';
import { CATALOG_RESOURCES } from '@/services/catalog.service';
import { CatalogActions } from './ResourceCatalogActions';

const statusMeta = {
  true: { label: 'Hoạt động', color: 'success' },
  false: { label: 'Ngừng hoạt động', color: 'default' },
};

/** Trình bày bộ môn và phòng tập dạng thẻ theo quyền thao tác của danh mục. */
export function ResourceCatalogCards({
  catalog,
  data,
  loading,
  filters,
  onPage,
  onEdit,
  onDeactivate,
  onMaintenance,
}) {
  const items = data?.data ?? [];
  const rooms = catalog.resource === CATALOG_RESOURCES.ROOMS;
  if (!items.length && !loading)
    return <Empty description={`Không tìm thấy ${catalog.singular}`} />;
  return (
    <Spin spinning={loading}>
      <div className="scms-resource-catalog__grid">
        {items.map((item) => (
          <Card
            key={item.id}
            className="scms-resource-catalog__card"
            title={item.name}
            extra={
              <Flex gap="small" wrap>
                <StatusTag value={String(item.isActive)} meta={statusMeta} />
                {rooms && <Tag color="blue">{item.roomType?.name ?? 'Chưa phân loại'}</Tag>}
              </Flex>
            }
          >
            <Flex vertical gap={12}>
              <Typography.Text>{item.description || 'Chưa có mô tả'}</Typography.Text>
              {rooms && <Typography.Text>Sức chứa: {item.capacity}</Typography.Text>}
              <CatalogActions
                item={item}
                permissions={catalog.permissions}
                onEdit={onEdit}
                onDeactivate={onDeactivate}
                onMaintenance={rooms ? onMaintenance : undefined}
              />
            </Flex>
          </Card>
        ))}
      </div>
      <Flex justify="end" className="scms-resource-catalog__pagination">
        <Pagination
          current={filters.page}
          pageSize={filters.pageSize}
          total={data?.meta?.total ?? 0}
          showSizeChanger
          pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
          hideOnSinglePage
          onChange={onPage}
        />
      </Flex>
    </Spin>
  );
}
