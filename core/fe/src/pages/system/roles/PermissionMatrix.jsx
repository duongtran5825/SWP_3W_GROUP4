import { Collapse, Empty, Flex } from 'antd';
import { useMemo, useState } from 'react';
import { SPACING } from '@/theme/theme';
import {
  CATEGORIES,
  filterCategorizedPermissions,
  groupPermissionsByModule,
} from './permissionCategorizer';
import { PermissionMatrixTable } from './PermissionMatrixTable';
import { CategoryHeader, PermissionMatrixToolbar } from './PermissionMatrixToolbar';
import './permissionMatrix.css';

export function PermissionMatrix({ groups, value = [], onChange, disabled = false }) {
  const [searchText, setSearchText] = useState('');
  const selected = useMemo(() => new Set(value), [value]);

  const allPermissionCodes = useMemo(
    () => groups.flatMap((g) => g.permissions.map((p) => p.code)),
    [groups],
  );

  const totalSelectedCount = useMemo(
    () => allPermissionCodes.filter((c) => selected.has(c)).length,
    [allPermissionCodes, selected],
  );

  const categorized = useMemo(() => groupPermissionsByModule(groups), [groups]);

  const filteredCategories = useMemo(
    () => filterCategorizedPermissions(categorized, searchText),
    [categorized, searchText],
  );

  const updateSelected = (nextSet) => onChange?.([...nextSet]);

  const toggleCat = (cat, checked) => {
    const codes = cat.modules.flatMap((m) => m.permissions.map((p) => p.code));
    const next = new Set(selected);
    codes.forEach((c) => (checked ? next.add(c) : next.delete(c)));
    updateSelected(next);
  };

  const toggleModule = (group, checked) => {
    const codes = group.permissions.map((p) => p.code);
    const next = new Set(selected);
    codes.forEach((c) => (checked ? next.add(c) : next.delete(c)));
    updateSelected(next);
  };

  const toggleOne = (code, checked) => {
    const next = new Set(selected);
    if (checked) next.add(code);
    else next.delete(code);
    updateSelected(next);
  };

  const collapseItems = filteredCategories.map((cat) => ({
    key: cat.key,
    label: (
      <CategoryHeader cat={cat} selected={selected} disabled={disabled} onToggleCat={toggleCat} />
    ),
    children: (
      <PermissionMatrixTable
        modules={cat.modules}
        disabled={disabled}
        selected={selected}
        toggleModule={toggleModule}
        toggleOne={toggleOne}
      />
    ),
  }));

  return (
    <Flex vertical gap={SPACING.SM} className="scms-permission-matrix-wrapper">
      <PermissionMatrixToolbar
        searchText={searchText}
        setSearchText={setSearchText}
        totalSelectedCount={totalSelectedCount}
        allPermissionCodes={allPermissionCodes}
        disabled={disabled}
        onChange={onChange}
      />

      {filteredCategories.length > 0 ? (
        <Collapse
          collapsible="header"
          defaultActiveKey={CATEGORIES.map((c) => c.key)}
          items={collapseItems}
          className="scms-permission-collapse"
        />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không tìm thấy quyền phù hợp" />
      )}
    </Flex>
  );
}
