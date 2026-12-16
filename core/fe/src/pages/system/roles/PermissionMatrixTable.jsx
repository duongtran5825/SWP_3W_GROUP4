import { Checkbox, Flex, Table, Typography } from 'antd';

const { Text } = Typography;

function renderCellPermissions(perms, disabled, selected, toggleOne) {
  if (!perms || perms.length === 0) return null;
  return (
    <Flex vertical gap={6} className="scms-permission-cell">
      {perms.map((p) => (
        <Checkbox
          key={p.code}
          disabled={disabled}
          checked={selected.has(p.code)}
          onChange={(e) => toggleOne(p.code, e.target.checked)}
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
          <Flex align="center" gap={8} className="scms-permission-module">
            <Checkbox
              disabled={disabled}
              checked={allChecked}
              indeterminate={checkedCount > 0 && !allChecked}
              onChange={(e) => toggleModule(group, e.target.checked)}
            />
            <div className="scms-permission-module__meta">
              <Text strong className="scms-permission-module__name">
                {group.moduleLabel}
              </Text>
              <Text type="secondary" className="scms-permission-module__count">
                {checkedCount}/{codes.length}
              </Text>
            </div>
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
      tableLayout="fixed"
    />
  );
}
