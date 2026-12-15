import { Card, Checkbox, Collapse, Flex, Tag, Typography } from 'antd';
import { useMemo } from 'react';
import { SPACING } from '@/theme/theme';

const CATEGORIES = [
  { key: 'schedule', label: 'Lịch tập' },
  { key: 'member', label: 'Học viên' },
  { key: 'finance', label: 'Tài chính' },
  { key: 'system', label: 'Hệ thống' },
];

const MODULE_CATEGORY = {
  training: 'schedule',
  support: 'member',
  schedule: 'schedule',
  class: 'schedule',
  attendance: 'schedule',
  subject: 'schedule',
  room: 'schedule',
  coach_profile: 'schedule',
  member_profile: 'schedule',
  course_summary: 'schedule',
  course_rating: 'schedule',
  member: 'member',
  membership: 'member',
  membership_plan: 'member',
  payment: 'finance',
  invoice: 'finance',
  report: 'finance',
  dashboard: 'system',
  user: 'system',
  role: 'system',
  setting: 'system',
  audit: 'system',
};

function getActionRank(action = '') {
  if (/^(read|view|export)/i.test(action)) return 10;
  if (/^(create|add|register|purchase|checkout|enroll|check_in|record)/i.test(action)) return 20;
  if (/^(update|edit|manage|freeze|unblock|reconcile)/i.test(action)) return 30;
  if (/^(delete|cancel|refund|moderate|reopen)/i.test(action)) return 40;
  return 25;
}

function CategorySelection({ cat, selected, disabled, onToggleCat }) {
  const allCodes = cat.modules.flatMap((m) => m.permissions.map((p) => p.code));
  const count = allCodes.filter((c) => selected.has(c)).length;
  const allChecked = allCodes.length > 0 && count === allCodes.length;

  return (
    <Flex align="center" gap={SPACING.SM}>
      <Checkbox
        aria-label={`Chọn tất cả quyền nhóm ${cat.label}`}
        disabled={disabled}
        checked={allChecked}
        indeterminate={count > 0 && !allChecked}
        onChange={(e) => onToggleCat(cat, e.target.checked)}
      />
      <Tag color={count > 0 ? 'blue' : 'default'} style={{ borderRadius: 12, fontWeight: 500 }}>
        {count}/{allCodes.length} quyền
      </Tag>
    </Flex>
  );
}

function ModuleCard({ group, selected, disabled, onToggleModule, onToggleOne }) {
  const codes = group.permissions.map((p) => p.code);
  const checkedCount = codes.filter((c) => selected.has(c)).length;
  const allChecked = codes.length > 0 && checkedCount === codes.length;

  return (
    <Card
      key={group.module}
      size="small"
      style={{ marginBottom: SPACING.SM }}
      title={
        <Checkbox
          disabled={disabled}
          checked={allChecked}
          indeterminate={checkedCount > 0 && !allChecked}
          onChange={(e) => onToggleModule(group, e.target.checked)}
        >
          <Typography.Text strong>{group.moduleLabel}</Typography.Text>
        </Checkbox>
      }
    >
      <div className="scms-permission-grid">
        {group.permissions.map((p) => (
          <Checkbox
            key={p.code}
            disabled={disabled}
            checked={selected.has(p.code)}
            onChange={(e) => onToggleOne(p.code, e.target.checked)}
            style={{ display: 'flex', alignItems: 'flex-start', margin: 0 }}
          >
            {p.label}
          </Checkbox>
        ))}
      </div>
    </Card>
  );
}

/**
 * Ma trận phân quyền theo nhóm menu thu gọn (Lịch tập -> Học viên -> Tài chính -> Hệ thống).
 * @param {{ groups: object[], value?: string[], onChange?: (codes: string[]) => void, disabled?: boolean }} props
 */
export function PermissionMatrix({ groups, value = [], onChange, disabled = false }) {
  const selected = useMemo(() => new Set(value), [value]);

  const categorized = useMemo(() => {
    const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.key, { ...c, modules: [] }]));
    for (const g of groups) {
      const catKey = MODULE_CATEGORY[g.module] || 'system';
      const sortedPerms = [...g.permissions].sort(
        (a, b) => getActionRank(a.action) - getActionRank(b.action),
      );
      catMap[catKey].modules.push({ ...g, permissions: sortedPerms });
    }
    return CATEGORIES.map((c) => catMap[c.key]).filter((c) => c.modules.length > 0);
  }, [groups]);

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

  const collapseItems = categorized.map((cat) => ({
    key: cat.key,
    label: <Typography.Text strong>{cat.label}</Typography.Text>,
    extra: (
      <CategorySelection
        cat={cat}
        selected={selected}
        disabled={disabled}
        onToggleCat={toggleCat}
      />
    ),
    children: (
      <Flex vertical gap={SPACING.XS}>
        {cat.modules.map((group) => (
          <ModuleCard
            key={group.module}
            group={group}
            selected={selected}
            disabled={disabled}
            onToggleModule={toggleModule}
            onToggleOne={toggleOne}
          />
        ))}
      </Flex>
    ),
  }));

  return (
    <Collapse
      collapsible="header"
      defaultActiveKey={CATEGORIES.map((c) => c.key)}
      items={collapseItems}
      className="scms-permission-collapse"
    />
  );
}
