export const CATEGORIES = [
  { key: 'schedule', label: 'Lịch tập & Đào tạo' },
  { key: 'member', label: 'Hội viên & Gói tập' },
  { key: 'finance', label: 'Tài chính & Hoá đơn' },
  { key: 'system', label: 'Quản trị Hệ thống' },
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

const CATEGORY_PATTERNS = [
  {
    key: 'read',
    match: (act, code) =>
      /^(read|view|export|list|search|show)/.test(act) || /\.(read|view|export)$/.test(code),
  },
  {
    key: 'create',
    match: (act, code) =>
      /^(create|add|register|purchase|checkout|enroll|write|check_in)/.test(act) ||
      /\.(create|add)$/.test(code),
  },
  {
    key: 'update',
    match: (act, code) =>
      /^(update|edit|manage|record|reconcile|unblock|freeze)/.test(act) ||
      /\.(update|edit)$/.test(code),
  },
];

export function getActionCategory(action = '', code = '') {
  const act = action.toLowerCase();
  const found = CATEGORY_PATTERNS.find((p) => p.match(act, code));
  return found ? found.key : 'delete_other';
}

export function groupPermissionsByModule(groups) {
  const catMap = Object.fromEntries(CATEGORIES.map((c) => [c.key, { ...c, modules: [] }]));
  for (const g of groups) {
    const catKey = MODULE_CATEGORY[g.module] || 'system';
    const buckets = { read: [], create: [], update: [], delete_other: [] };
    for (const p of g.permissions) {
      buckets[getActionCategory(p.action, p.code)].push(p);
    }
    catMap[catKey].modules.push({ ...g, buckets });
  }
  return CATEGORIES.map((c) => catMap[c.key]).filter((c) => c.modules.length > 0);
}

export function filterCategorizedPermissions(categorized, searchText) {
  if (!searchText.trim()) return categorized;
  const q = searchText.trim().toLowerCase();
  return categorized
    .map((cat) => ({
      ...cat,
      modules: cat.modules.filter(
        (m) =>
          m.moduleLabel.toLowerCase().includes(q) ||
          m.module.toLowerCase().includes(q) ||
          m.permissions.some(
            (p) =>
              p.label.toLowerCase().includes(q) ||
              p.code.toLowerCase().includes(q) ||
              p.action.toLowerCase().includes(q),
          ),
      ),
    }))
    .filter((cat) => cat.modules.length > 0);
}
