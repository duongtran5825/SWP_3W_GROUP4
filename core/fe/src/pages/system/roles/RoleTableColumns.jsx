import { DeleteOutlined, EditOutlined, EyeOutlined, StarOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { Button, Popconfirm, Space, Tag } from 'antd';

/**
 * Cột cho bảng vai trò (S1-40, S1-41, S1-42).
 * @param {{ can: (p: string) => boolean, onEdit: (role, readOnly?: boolean) => void, onDelete: (role) => void, onSetDefault: (role) => void }} handlers
 */
export const getRoleColumns = ({ can, onEdit, onDelete, onSetDefault }) => [
  { title: 'Mã', dataIndex: 'code', key: 'code', render: (code) => <code>{code}</code> },
  {
    title: 'Tên',
    dataIndex: 'name',
    key: 'name',
    render: (name, role) => (
      <Space wrap>
        {name}
        {role.isSystem && <Tag>Hệ thống</Tag>}
        {role.isDefault && <Tag color="blue">Mặc định khi đăng ký</Tag>}
      </Space>
    ),
  },
  {
    title: 'Mô tả',
    dataIndex: 'description',
    key: 'description',
    render: (description) => description || '—',
  },
  {
    title: 'Số quyền',
    key: 'permissionCount',
    render: (_v, role) => role.permissionCodes?.length ?? 0,
  },
  { title: 'Số tài khoản', dataIndex: 'userCount', key: 'userCount' },
  {
    title: 'Thao tác',
    key: 'actions',
    render: (_v, role) => (
      <Space wrap>
        {can(PERMISSIONS.ROLE_UPDATE) ? (
          <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(role, false)}>
            Sửa
          </Button>
        ) : (
          <Button size="small" icon={<EyeOutlined />} onClick={() => onEdit(role, true)}>
            Xem quyền
          </Button>
        )}
        {can(PERMISSIONS.ROLE_UPDATE) && !role.isDefault && (
          <Popconfirm
            title="Đặt làm vai trò mặc định cho tài khoản tự đăng ký?"
            okText="Đặt mặc định"
            cancelText="Hủy"
            onConfirm={() => onSetDefault(role)}
          >
            <Button size="small" icon={<StarOutlined />}>
              Đặt mặc định
            </Button>
          </Popconfirm>
        )}
        {can(PERMISSIONS.ROLE_DELETE) && !role.isSystem && (
          <Popconfirm
            title="Xóa vai trò này?"
            description="Chỉ xóa được khi không còn tài khoản nào đang gắn vai trò này."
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
