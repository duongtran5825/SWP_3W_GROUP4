import { EditOutlined, PoweroffOutlined, ToolOutlined } from '@ant-design/icons';
import { Button, Flex, Tooltip } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';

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
      {item.isActive && can(permissions.deactivate) && (
        <Tooltip title="Ngừng hoạt động">
          <Button
            danger
            icon={<PoweroffOutlined />}
            aria-label={`Ngừng hoạt động ${item.name}`}
            onClick={() => onDeactivate(item)}
          />
        </Tooltip>
      )}
    </Flex>
  );
}
