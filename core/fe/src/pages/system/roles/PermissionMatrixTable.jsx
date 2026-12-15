import { Checkbox, Flex, Table, Typography } from 'antd';

const { Text } = Typography;

function renderCellPermissions(perms, disabled, selected, toggleOne) {
  if (!perms || perms.length === 0) return null;
  return (
    <Flex vertical gap={6}>
      {perms.map((p) => (
        <Checkbox
          key={p.code}
          disabled={disabled}
          checked={selected.has(p.code)}
          onChange={(e) => toggleOne(p.code, e.target.checked)}
          style={{ margin: 0, fontSize: 13 }}
        >
          {p.label}
        </Checkbox>
      ))}
    </Flex>
  );
}

export function PermissionMatrixTable({ modules, disabled, selected, toggleModule, toggleOne }) {
  const columns = [
    {
      title: 'Chức năng',
      dataIndex: 'moduleLabel',
      key: 'module',
      width: '23%',
      render: (_, group) => {
        const codes = group.permissions.map((p) => p.code);
        const checkedCount = codes.filter((c) => selected.has(c)).length;
        const allChecked = codes.length > 0 && checkedCount === codes.length;

        return (
          <Flex align="center" gap={8}>
            <Checkbox
              disabled={disabled}
              checked={allChecked}
              indeterminate={checkedCount > 0 && !allChecked}
              onChange={(e) => toggleModule(group, e.target.checked)}
            />
            <Text strong style={{ fontSize: 13, color: '#1e293b' }}>
              {group.moduleLabel}
            </Text>
            <Text type="secondary" style={{ fontSize: 12, marginInlineStart: 'auto' }}>
              ({checkedCount}/{codes.length})
            </Text>
          </Flex>
        );
      },
    },
    {
      title: 'Xem',
      key: 'read',
      width: '20%',
      render: (_, group) =>
        renderCellPermissions(group.buckets.read, disabled, selected, toggleOne),
    },
    {
      title: 'Tạo mới',
      key: 'create',
      width: '18%',
      render: (_, group) =>
        renderCellPermissions(group.buckets.create, disabled, selected, toggleOne),
    },
    {
      title: 'Cập nhật',
      key: 'update',
      width: '21%',
      render: (_, group) =>
        renderCellPermissions(group.buckets.update, disabled, selected, toggleOne),
    },
    {
      title: 'Xóa & Khác',
      key: 'delete_other',
      width: '18%',
      render: (_, group) =>
        renderCellPermissions(group.buckets.delete_other, disabled, selected, toggleOne),
    },
  ];

  return (
    <Table
      size="small"
      columns={columns}
      dataSource={modules}
      rowKey="module"
      pagination={false}
      bordered
      className="scms-permission-table"
    />
  );
}
