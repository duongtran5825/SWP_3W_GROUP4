import { useState } from 'react';
import {
  CheckCircleOutlined,
  LockOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { Button, Select } from 'antd';
import { USER_STATUS, USER_STATUS_META } from '@/constants';
import { ManagementTiles } from '@/components/common/ManagementTiles';
import { PermissionGate } from '@/components/common/PermissionGate';
import { SearchInput } from '@/components/common/SearchInput';

function AccountStats({ meta }) {
  const stats = meta?.stats;
  const count = (status) => (stats ? (stats.byStatus[status] ?? 0) : undefined);
  const tiles = [
    ['Tổng tài khoản', meta?.total, TeamOutlined, 'blue', 'Tất cả tài khoản khớp bộ lọc'],
    [
      'Đang hoạt động',
      count(USER_STATUS.ACTIVE),
      CheckCircleOutlined,
      'green',
      'Tài khoản đang hoạt động',
    ],
    [
      'Hội viên',
      stats?.members,
      UsergroupAddOutlined,
      'purple',
      'Hội viên trong kết quả, kể cả tài khoản đã khóa',
    ],
    ['Đã khóa', count(USER_STATUS.INACTIVE), LockOutlined, 'orange', 'Tài khoản đang bị khóa'],
  ];
  return <ManagementTiles tiles={tiles} />;
}

/** Lọc theo vai trò, từ khóa và trạng thái trên toàn bộ danh sách tài khoản. */
export function UserFilters({ roleOptions, table, meta, onCreate }) {
  const [search, setSearch] = useState('');
  const { roleId, status } = table.params;
  const reset = () => {
    setSearch('');
    table.setFilters({ search: undefined, roleId: undefined, status: undefined });
  };

  return (
    <>
      {roleOptions.length > 0 && (
        <div className="scms-user-roles" role="group" aria-label="Lọc theo vai trò">
          {[{ value: undefined, label: 'Tất cả' }, ...roleOptions].map(({ value, label }) => (
            <Button
              key={value ?? 'all'}
              type="text"
              aria-pressed={roleId === value}
              onClick={() => table.setFilters({ roleId: value })}
            >
              {label}
            </Button>
          ))}
        </div>
      )}
      <AccountStats meta={meta} />
      <div className="scms-users-filters">
        <SearchInput
          placeholder="Tìm theo tên, email, SĐT"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          onSearch={(value) => table.setFilters({ search: value.trim() || undefined })}
        />
        <Select
          allowClear
          value={status}
          placeholder="Tất cả trạng thái"
          aria-label="Lọc trạng thái"
          options={Object.entries(USER_STATUS_META).map(([value, entry]) => ({
            value,
            label: entry.label,
          }))}
          onChange={(status) => table.setFilters({ status })}
        />
        <Button
          icon={<ReloadOutlined />}
          onClick={reset}
          disabled={!search && !table.params.search && !roleId && !status}
        >
          Đặt lại
        </Button>
        <PermissionGate permission={PERMISSIONS.USER_CREATE}>
          <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
            Tạo tài khoản
          </Button>
        </PermissionGate>
      </div>
    </>
  );
}
