import { Button, Flex } from 'antd';
import { usePermission } from '@/hooks/usePermission';

/** Hiện thao tác danh mục theo quyền độc lập của người dùng. */
export function CatalogActions({ item, permissions, onEdit, onDeactivate }) {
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
