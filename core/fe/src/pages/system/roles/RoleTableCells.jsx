import { DeleteOutlined, EditOutlined, StarFilled, StarOutlined } from '@ant-design/icons';
import { Button, Flex, Popconfirm, Tag } from 'antd';
import { SPACING } from '@/theme/theme';

export function RoleIdentity({ role }) {
  return (
    <>
      <Flex align="center" wrap gap={SPACING.SM}>
        <strong>{role.name}</strong>
        {role.isSystem && <Tag className="scms-role-system">Hệ thống</Tag>}
      </Flex>
      <code className="scms-role-code">{role.code}</code>
    </>
  );
}

export function RegistrationDefault({ role, onSetDefault }) {
  if (role.isDefault) {
    return (
      <span className="scms-role-default">
        <StarFilled aria-hidden="true" /> Mặc định khi đăng ký
      </span>
    );
  }
  if (!onSetDefault) return null;
  return (
    <Button
      type="text"
      icon={<StarOutlined aria-hidden="true" />}
      onClick={() => onSetDefault(role)}
    >
      Đặt mặc định
    </Button>
  );
}

export function RoleActions({ role, onEdit, onDelete }) {
  return (
    <Flex align="center" justify="end" gap={SPACING.XS} className="scms-role-actions">
      {onEdit && (
        <Button type="link" icon={<EditOutlined aria-hidden="true" />} onClick={() => onEdit(role)}>
          Sửa
        </Button>
      )}
      {onDelete && !role.isSystem && (
        <Popconfirm
          title={`Xóa vai trò “${role.name}”?`}
          okText="Xóa"
          cancelText="Hủy"
          onConfirm={() => onDelete(role)}
        >
          <Button type="text" danger icon={<DeleteOutlined aria-hidden="true" />}>
            Xóa
          </Button>
        </Popconfirm>
      )}
    </Flex>
  );
}
