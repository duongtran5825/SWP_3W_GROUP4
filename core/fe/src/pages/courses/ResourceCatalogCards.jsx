import { Empty, Flex, Pagination, Spin } from 'antd';
import { TABLE } from '@/constants';
import { CATALOG_RESOURCES } from '@/services/catalog.service';
import { CatalogActions } from './ResourceCatalogActions';
import { ResourceCard } from './ResourceCard';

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
      <div className="scms-resource-catalog__grid" data-rooms={rooms}>
        {items.map((item) => (
          <ResourceCard key={item.id} item={item} isRoom={rooms} statusMeta={statusMeta}>
            <CatalogActions
              item={item}
              permissions={catalog.permissions}
              onEdit={onEdit}
              onDeactivate={onDeactivate}
              onMaintenance={rooms ? onMaintenance : undefined}
            />
          </ResourceCard>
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
