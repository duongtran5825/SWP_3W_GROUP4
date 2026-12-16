import { SearchOutlined } from '@ant-design/icons';
import { Button, Checkbox, Flex, Input, Typography } from 'antd';

const { Text } = Typography;

export function CategoryHeader({ cat, selected, disabled, onToggleCat }) {
  const allCodes = cat.modules.flatMap((m) => m.permissions.map((p) => p.code));
  const count = allCodes.filter((c) => selected.has(c)).length;
  const allChecked = allCodes.length > 0 && count === allCodes.length;

  return (
    <Flex
      align="center"
      justify="space-between"
      className="scms-permission-category-header"
    >
      <Flex align="center" gap={8}>
        <Checkbox
          aria-label={`Chọn tất cả quyền nhóm ${cat.label}`}
          disabled={disabled}
          checked={allChecked}
          indeterminate={count > 0 && !allChecked}
          onChange={(e) => onToggleCat(cat, e.target.checked)}
          onClick={(e) => e.stopPropagation()}
        />
        <Text strong className="scms-permission-category-name">
          {cat.label}
        </Text>
      </Flex>
      <Text type="secondary" className="scms-permission-category-count">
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
    <Flex
      align="center"
      justify="space-between"
      wrap
      gap={12}
      className="scms-permission-toolbar"
    >
      <Input
        className="scms-permission-search"
        placeholder="Tìm quyền hoặc chức năng..."
        prefix={<SearchOutlined style={{ color: 'var(--scms-subtle)' }} />}
        value={searchText}
        onChange={(e) => setSearchText(e.target.value)}
        allowClear
      />
      <Flex align="center" gap={12} wrap className="scms-permission-toolbar__actions">
        <Text type="secondary" className="scms-permission-selection-count">
          Đã chọn <strong>{totalSelectedCount}</strong>/{allPermissionCodes.length}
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
