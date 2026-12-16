import { DeleteOutlined, EditOutlined, StarOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { Button, Popconfirm, Space, Tag } from 'antd';

/**
 * Cot cho bang role. Tach rieng de RolesPage ngan va de tai su dung.
 * @param {{ can: (p: string) => boolean, onEdit: (role) => void, onDelete: (role) => void, onSetDefault: (role) => void }} handlers
 */
export const getRoleColumns = ({ can, onEdit, onDelete, onSetDefault }) => [
  {
    title: 'Mã',
    dataIndex: 'code',
    key: 'code',
    width: 170,
    render: (code) => <code className="scms-role-code">{code}</code>,
  },
  {
    title: 'Tên',
    dataIndex: 'name',
    key: 'name',
    width: 280,
    render: (name, role) => (
      <Space className="scms-role-name" size="small" wrap>
        <span className="scms-role-name__label">{name}</span>
        {role.isSystem && <Tag className="scms-role-badge scms-role-badge--system">Hệ thống</Tag>}
        {role.isDefault && (
          <Tag className="scms-role-badge scms-role-badge--default" color="blue">
            Mặc định khi đăng ký
          </Tag>
        )}
      </Space>
    ),
  },
  {
    title: 'Mô tả',
    dataIndex: 'description',
    key: 'description',
    width: 390,
    render: (description) => <span className="scms-role-description">{description}</span>,
  },
  {
    title: 'Số quyền',
    key: 'permissionCount',
    width: 115,
    render: (_v, role) => <span className="scms-role-count">{role.permissionCodes.length}</span>,
  },
  {
    title: 'Số tài khoản',
    dataIndex: 'userCount',
    key: 'userCount',
    width: 120,
    render: (count) => <span className="scms-role-count">{count}</span>,
  },
  {
    title: 'Thao tác',
    key: 'actions',
    width: 270,
    align: 'right',
    render: (_v, role) => (
      <Space className="scms-role-actions" size="small" wrap>
        {can(PERMISSIONS.ROLE_UPDATE) && (
          <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(role)}>
            Sửa
          </Button>
        )}
        {can(PERMISSIONS.ROLE_UPDATE) && !role.isDefault && (
          <Button size="small" icon={<StarOutlined />} onClick={() => onSetDefault(role)}>
            Đặt mặc định
          </Button>
        )}
        {can(PERMISSIONS.ROLE_DELETE) && !role.isSystem && (
          <Popconfirm
            title="Xóa vai trò này?"
            okText="Xóa"
            cancelText="Hủy"
            onConfirm={() => onDelete(role)}
          >
            <Button size="small" danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        )}
      </Space>
    ),
  },
];
