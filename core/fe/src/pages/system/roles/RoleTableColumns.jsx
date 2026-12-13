import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { Button, Popconfirm, Space, Switch, Tag, Tooltip } from 'antd';

/**
 * Cot cho bang role. Tach rieng de RolesPage ngan va de tai su dung.
 * @param {{ can: (p: string) => boolean, onEdit: (role) => void, onDelete: (role) => void, onSetDefault: (role, enabled) => void, pendingRegistrationId: number|null }} handlers
 */
export const getRoleColumns = ({
  can,
  onEdit,
  onDelete,
  onSetDefault,
  pendingRegistrationId = null,
}) => [
  { title: 'Mã', dataIndex: 'code', key: 'code', render: (code) => <code>{code}</code> },
  {
    title: 'Tên',
    dataIndex: 'name',
    key: 'name',
    render: (name, role) => (
      <Space>
        {name}
        {role.isSystem && <Tag>Hệ thống</Tag>}
        {role.registrationEnabled && <Tag color="blue">Mặc định khi đăng ký</Tag>}
      </Space>
    ),
  },
  { title: 'Mô tả', dataIndex: 'description', key: 'description' },
  { title: 'Số quyền', key: 'permissionCount', render: (_v, role) => role.permissionCodes.length },
  { title: 'Số tài khoản', dataIndex: 'userCount', key: 'userCount' },
  {
    title: 'Đăng ký trực tuyến',
    key: 'registration',
    render: (_value, role) => (
      <Tooltip
        title={
          role.canEnableRegistration
            ? undefined
            : 'Chỉ bật cho vai trò Hội viên có quyền tự phục vụ'
        }
      >
        <span>
          <Switch
            size="small"
            aria-label={`Đăng ký trực tuyến cho vai trò ${role.name}`}
            checked={role.registrationEnabled}
            checkedChildren="Bật"
            unCheckedChildren="Tắt"
            loading={pendingRegistrationId === role.id}
            disabled={
              !can(PERMISSIONS.ROLE_UPDATE) ||
              pendingRegistrationId !== null ||
              !(role.canEnableRegistration || role.registrationEnabled)
            }
            onChange={(enabled) => onSetDefault(role, enabled)}
          />
        </span>
      </Tooltip>
    ),
  },
  {
    title: 'Thao tác',
    key: 'actions',
    render: (_v, role) => (
      <Space>
        {can(PERMISSIONS.ROLE_UPDATE) && (
          <Button size="small" icon={<EditOutlined />} onClick={() => onEdit(role)}>
            Sửa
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
