import { PERMISSIONS } from '@scms/shared';
import { Card, Tabs } from 'antd';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermission } from '@/hooks/usePermission';
import { CATALOG_RESOURCES } from '@/services/catalog.service';
import { ResourceCatalogPanel } from './ResourceCatalogPanel';

const CATALOGS = [
  {
    resource: CATALOG_RESOURCES.SUBJECTS,
    tab: 'Bộ môn',
    singular: 'bộ môn',
    permissions: {
      read: PERMISSIONS.SUBJECT_READ,
      create: PERMISSIONS.SUBJECT_CREATE,
      update: PERMISSIONS.SUBJECT_UPDATE,
      deactivate: PERMISSIONS.SUBJECT_DELETE,
    },
  },
  {
    resource: CATALOG_RESOURCES.ROOMS,
    tab: 'Phòng tập',
    singular: 'phòng',
    permissions: {
      read: PERMISSIONS.ROOM_READ,
      create: PERMISSIONS.ROOM_CREATE,
      update: PERMISSIONS.ROOM_UPDATE,
      deactivate: PERMISSIONS.ROOM_DELETE,
    },
  },
];

/** Chỉ mở các danh mục thuộc phạm vi đọc của tài khoản hiện tại. */
export default function ResourceCatalogPage() {
  const { can } = usePermission();
  const items = CATALOGS.filter(({ permissions }) => can(permissions.read)).map((catalog) => ({
    key: catalog.resource,
    label: catalog.tab,
    children: <ResourceCatalogPanel catalog={catalog} />,
  }));

  return (
    <>
      <PageHeader
        title="Bộ môn và phòng tập"
        subtitle="Quản lý danh mục bộ môn, phòng tập và sức chứa phục vụ xếp lịch."
      />
      <Card>
        <Tabs items={items} />
      </Card>
    </>
  );
}
