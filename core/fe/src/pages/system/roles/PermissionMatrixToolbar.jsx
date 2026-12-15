import { SearchOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Input, Typography } from 'antd';

const { Text } = Typography;

export function CategoryHeader({ cat, selected, disabled, onToggleCat }) {
  const allCodes = cat.modules.flatMap((m) => m.permissions.map((p) => p.code));
  const count = allCodes.filter((c) => selected.has(c)).length;
  const allChecked = allCodes.length > 0 && count === allCodes.length;

  return (
    <Flex align="center" justify="space-between" style={{ width: '100%', paddingRight: 8 }}>
      <Flex align="center" gap={8}>
        <Checkbox
          aria-label={`Chọn tất cả quyền nhóm ${cat.label}`}
          disabled={disabled}
          checked={allChecked}
          indeterminate={count > 0 && !allChecked}
          onChange={(e) => onToggleCat(cat, e.target.checked)}
          onClick={(e) => e.stopPropagation()}
        />
        <Text strong style={{ fontSize: 14 }}>
          {cat.label}
        </Text>
      </Flex>
      <Text type="secondary" style={{ fontSize: 12 }}>
        {count}/{allCodes.length} quyền
      </Text>
    </Flex>
  );
}

export function PermissionMatrixToolbar({
  searchText,
  setSearchText,
  totalSelectedCount,
  allPermissionCodes,
  disabled,
  onChange,
}) {
  return (
    <Flex align="center" justify="space-between" wrap gap={12}>
      <Input
        placeholder="Tìm quyền hoặc chức năng..."
        prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        allowClear
        style={{ maxWidth: 280, borderRadius: 6 }}
      />
      <Flex align="center" gap={12}>
        <Text type="secondary" style={{ fontSize: 13 }}>
          Đã chọn: <strong style={{ color: '#0f172a' }}>{totalSelectedCount}</strong>/
          {allPermissionCodes.length}
        </Text>
        {!disabled && (
          <Flex align="center" gap={4}>
            <Button
              type="link"
              size="small"
              onClick={() => onChange?.([...allPermissionCodes])}
              disabled={totalSelectedCount === allPermissionCodes.length}
              style={{ padding: '0 4px', fontSize: 13 }}
            >
              Chọn tất cả
            </Button>
            <Text type="secondary">|</Text>
            <Button
              type="link"
              size="small"
              danger
              onClick={() => onChange?.([])}
              disabled={totalSelectedCount === 0}
              style={{ padding: '0 4px', fontSize: 13 }}
            >
              Bỏ chọn
            </Button>
          </Flex>
        )}
      </Flex>
    </Flex>
  );
}
