import {
  CheckCircleOutlined,
  EditOutlined,
  PoweroffOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { Button, Flex, Tooltip } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';

function CatalogStatusAction({ item, onDeactivate }) {
  const isActive = item.isActive;
  const action = isActive ? 'Ngừng hoạt động' : 'Kích hoạt lại';

  return (
    <Tooltip title={action}>
      <Button
        className={isActive ? undefined : 'scms-catalog-action--activate'}
        danger={isActive}
        icon={isActive ? <PoweroffOutlined /> : <CheckCircleOutlined />}
        aria-label={`${action} ${item.name}`}
        onClick={() => onDeactivate(item)}
      >
        {isActive ? '' : action}
      </Button>
    </Tooltip>
  );
}

/** Hiện thao tác danh mục theo quyền độc lập của người dùng. */
export function CatalogActions({ item, permissions, onEdit, onDeactivate, onMaintenance }) {
  const { can } = usePermission();
  return (
    <Flex wrap gap="small" className="scms-catalog-actions">
      {onMaintenance && item.isActive && can(P.ROOM_UPDATE) && (
        <Button
          icon={<ToolOutlined />}
          aria-label={`Bảo trì ${item.name}`}
          onClick={() => onMaintenance(item)}
        >
          Bảo trì
        </Button>
      )}
      {can(permissions.update) && (
        <Button
          icon={<EditOutlined />}
          aria-label={`Sửa ${item.name}`}
          onClick={() => onEdit(item)}
        >
          Sửa
        </Button>
      )}
      {can(permissions.deactivate) && (
        <CatalogStatusAction item={item} onDeactivate={onDeactivate} />
      )}
    </Flex>
  );
}
