import { Card, Empty, Pagination, Spin, Tag, Typography } from 'antd';
import { usePermission } from '@/hooks/usePermission';
import { CATALOG_RESOURCES } from '@/services/catalog.service';
import { CatalogActions } from './ResourceCatalogActions';

/** Thẻ danh mục trên điện thoại, gồm trạng thái và thao tác còn được cấp quyền. */
export function ResourceCatalogMobileCards({
  catalog,
  items,
  loading,
  filters,
  onPage,
  onEdit,
  onDeactivate,
  pagination,
}) {
  const { can } = usePermission();
  const { permissions, resource, singular } = catalog;
  const canManage = can(permissions.update, permissions.deactivate);
  return (
    <div className="scms-mobile-records">
      {items.length ? (
        items.map((item) => (
          <Card key={item.id} size="small" className="scms-mobile-record">
            <div className="scms-mobile-record__heading">
              <Typography.Text className="scms-mobile-record__title">{item.name}</Typography.Text>
              <Tag color={item.isActive ? 'green' : 'default'}>
                {item.isActive ? 'Đang hoạt động' : 'Ngừng hoạt động'}
              </Tag>
            </div>
            <div className="scms-mobile-record__fields">
              {resource === CATALOG_RESOURCES.ROOMS && (
                <>
                  <Field label="Loại phòng" value={item.roomType?.name ?? 'Chưa phân loại'} />
                  <Field label="Sức chứa" value={item.capacity} />
                </>
              )}
              <Field label="Mô tả" value={item.description} />
            </div>
            {canManage && (
              <div className="scms-mobile-record__actions">
                <CatalogActions {...{ item, permissions, onEdit, onDeactivate }} />
              </div>
            )}
          </Card>
        ))
      ) : loading ? (
        <Spin tip="Đang tải danh mục…" />
      ) : (
        <Empty description={`Không tìm thấy ${singular}`} />
      )}
      <Pagination
        size="small"
        {...pagination}
        current={filters.page}
        pageSize={filters.pageSize}
        onChange={onPage}
        showSizeChanger={false}
        hideOnSinglePage
        className="scms-mobile-records__pagination"
      />
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <span className="scms-mobile-record__field-label">{label}</span>
      <Typography.Text className="scms-mobile-record__field-value">{value ?? '—'}</Typography.Text>
    </div>
  );
}
