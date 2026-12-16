import { PlusOutlined, ReloadOutlined } from '@ant-design/icons';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Flex, Modal, Select } from 'antd';
import { useState } from 'react';
import { SearchInput } from '@/components/common/SearchInput';
import { QUERY_KEYS, TABLE, VALIDATION } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  deactivateCatalogItem,
  listCatalogItems,
  saveCatalogItem,
} from '@/services/catalog.service';
import { ResourceCatalogForm } from './ResourceCatalogForm';
import { ResourceCatalogCards } from './ResourceCatalogCards';
import { RoomMaintenanceModal } from './RoomMaintenanceModal';
import './resourceCatalog.css';

const STATUS_OPTIONS = [
  { value: 'true', label: 'Đang hoạt động' },
  { value: 'false', label: 'Ngừng hoạt động' },
];

function CatalogFilters({ catalog, filters, onFilter, onCreate }) {
  const { can } = usePermission();
  return (
    <div className="scms-resource-catalog__toolbar">
      <div className="scms-catalog-filters__fields">
        <SearchInput
          aria-label={`Tìm ${catalog.singular}`}
          placeholder="Tìm tên danh mục"
          maxLength={VALIDATION.NAME_MAX_LENGTH}
          onSearch={(search) => onFilter({ search: search.trim() || undefined })}
        />
        <Select
          aria-label="Trạng thái hoạt động"
          placeholder="Tất cả trạng thái"
          value={filters.isActive}
          options={STATUS_OPTIONS}
          onChange={(isActive) => onFilter({ isActive })}
          popupMatchSelectWidth={false}
          allowClear
        />
      </div>
      {can(catalog.permissions.create) && (
        <Button
          className="scms-catalog-filters__create"
          icon={<PlusOutlined />}
          type="primary"
          onClick={onCreate}
        >
          Thêm mới
        </Button>
      )}
    </div>
  );
}

function useCatalogMutations(resource, { onSave, onDeactivate }) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const refreshCatalog = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: CATALOG_QUERY_KEYS.resource(resource) }),
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES }),
    ]);
  const save = useMutation({
    mutationFn: ({ id, values }) => saveCatalogItem(resource, id, values),
    onSuccess: async () => {
      await refreshCatalog();
      onSave();
      void message.success('Đã lưu thông tin');
    },
  });
  const deactivate = useMutation({
    mutationFn: (id) => deactivateCatalogItem(resource, id),
    onSuccess: async () => {
      await refreshCatalog();
      onDeactivate();
      void message.success('Đã ngừng hoạt động');
    },
  });
  const activate = useMutation({
    mutationFn: (id) => saveCatalogItem(resource, id, { isActive: true }),
    onSuccess: async () => {
      await refreshCatalog();
      void message.success('Đã kích hoạt lại thành công');
    },
  });
  return { save, deactivate, activate };
}

function DeactivateResourceModal({ item, onClose, mutation }) {
  return (
    <Modal
      open
      title={`Ngừng hoạt động ${item.name}?`}
      okText="Ngừng hoạt động"
      cancelText="Quay lại"
      okButtonProps={{ danger: true }}
      confirmLoading={mutation.isPending}
      closable={!mutation.isPending}
      keyboard={!mutation.isPending}
      mask={{ closable: !mutation.isPending }}
      onCancel={() => !mutation.isPending && onClose()}
      onOk={() => mutation.mutate(item.id)}
    >
      <p>Mục này sẽ không còn được chọn khi xếp lớp mới. Lịch sử sử dụng vẫn được giữ.</p>
      {mutation.error && <Alert type="error" showIcon title={mutation.error.message} />}
    </Modal>
  );
}

/** Danh sách và thao tác quản lý dùng chung cho bộ môn và phòng tập. */
export function ResourceCatalogPanel({ catalog }) {
  const [filters, setFilters] = useState({
    page: TABLE.DEFAULT_PAGE,
    pageSize: TABLE.DEFAULT_PAGE_SIZE,
  });
  const [editing, setEditing] = useState(null);
  const [retiring, setRetiring] = useState(null);
  const [maintenanceRoom, setMaintenanceRoom] = useState(null);
  const { resource, singular } = catalog;
  const query = useQuery({
    queryKey: CATALOG_QUERY_KEYS.list(resource, filters),
    queryFn: () => listCatalogItems(resource, filters),
    placeholderData: keepPreviousData,
  });
  const { save, deactivate, activate } = useCatalogMutations(resource, {
    onSave: () => setEditing(null),
    onDeactivate: () => setRetiring(null),
  });
  const onEdit = (item) => {
    save.reset();
    setEditing(item);
  };
  const onDeactivate = (item) => {
    if (item.isActive) {
      deactivate.reset();
      setRetiring(item);
    } else {
      activate.mutate(item.id);
    }
  };

  return (
    <Flex vertical gap="small">
      <CatalogFilters
        catalog={catalog}
        filters={filters}
        onFilter={(values) =>
          setFilters((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }))
        }
        onCreate={() => onEdit({})}
      />
      {query.isError && (
        <Alert
          title={query.error.message}
          type="error"
          showIcon
          action={
            <Button icon={<ReloadOutlined aria-hidden />} onClick={() => query.refetch()}>
              Thử lại
            </Button>
          }
        />
      )}
      <ResourceCatalogCards
        catalog={catalog}
        data={query.data}
        loading={query.isFetching}
        filters={filters}
        onPage={(page, pageSize) => setFilters((current) => ({ ...current, page, pageSize }))}
        onEdit={onEdit}
        onDeactivate={onDeactivate}
        onMaintenance={setMaintenanceRoom}
      />
      {editing && (
        <ResourceCatalogForm
          item={editing}
          singular={singular}
          isRoom={resource === CATALOG_RESOURCES.ROOMS}
          mutation={save}
          onClose={() => setEditing(null)}
        />
      )}
      {retiring && (
        <DeactivateResourceModal
          item={retiring}
          mutation={deactivate}
          onClose={() => setRetiring(null)}
        />
      )}
      {maintenanceRoom && (
        <RoomMaintenanceModal room={maintenanceRoom} onClose={() => setMaintenanceRoom(null)} />
      )}
    </Flex>
  );
}
