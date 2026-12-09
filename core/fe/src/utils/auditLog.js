const DATE_QUERY_FORMAT = 'YYYY-MM-DD';
const SUMMARY_MAX_LENGTH = 80;
const SUMMARY_PREVIEW_ENTRIES = 2;
const JSON_INDENT = 2;

export const AUDIT_ACTION_META = Object.freeze({
  LOGIN: { color: 'cyan', label: 'Đăng nhập' },
  REGISTER: { color: 'geekblue', label: 'Đăng ký' },
  CREATE: { color: 'green', label: 'Tạo mới' },
  UPDATE: { color: 'blue', label: 'Cập nhật' },
  DELETE: { color: 'red', label: 'Xóa / Hủy' },
  ASSIGN_ROLE: { color: 'purple', label: 'Đổi vai trò' },
  CHANGE_STATUS: { color: 'orange', label: 'Đổi trạng thái' },
  PAYMENT: { color: 'gold', label: 'Thanh toán' },
});

export const AUDIT_ENTITY_LABELS = Object.freeze({
  User: 'Tài khoản',
  Role: 'Vai trò',
  SystemSetting: 'Cấu hình hệ thống',
  Invoice: 'Hóa đơn',
  Notification: 'Thông báo',
  Membership: 'Gói hội viên',
  Payment: 'Thanh toán',
  MembershipPlan: 'Gói tập',
  GymClass: 'Lớp học',
  ClassSession: 'Buổi học',
  ClassEnrollment: 'Đăng ký lớp',
  ReconciliationCase: 'Đối soát',
  Refund: 'Hoàn tiền',
  Room: 'Phòng tập',
  Subject: 'Bộ môn',
});

export const AUDIT_ACTION_OPTIONS = Object.entries(AUDIT_ACTION_META).map(([value, meta]) => ({
  value,
  label: meta.label,
}));

export const AUDIT_ENTITY_OPTIONS = Object.entries(AUDIT_ENTITY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

/** Trả về màu sắc và nhãn tiếng Việt cho mã hành động nhật ký. */
export const getAuditActionMeta = (action) =>
  AUDIT_ACTION_META[action] ?? { color: 'default', label: action || '—' };

/** Trả về nhãn tiếng Việt cho loại đối tượng bị tác động. */
export const formatAuditEntity = (entity) => AUDIT_ENTITY_LABELS[entity] ?? entity ?? '—';

const pickActorName = (record, actor) => actor?.fullName ?? record?.userName ?? record?.actorName;
const pickActorEmail = (record, actor) => actor?.email ?? record?.userEmail ?? '';

/** Chuẩn hóa thông tin người thực hiện từ bản ghi nhật ký. */
export function formatAuditActor(record) {
  const actor = record?.user ?? record?.actor;
  const name = pickActorName(record, actor);
  const email = pickActorEmail(record, actor);
  if (name) return { name, email };
  if (record?.userId) return { name: `Tài khoản #${record.userId}`, email };
  return { name: 'Hệ thống', email: '' };
}

const formatMetaValue = (value) => {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
};

/** Rút gọn metadata của nhật ký để hiển thị trên bảng. */
export function formatAuditMetaSummary(meta) {
  if (!meta) return '—';
  const text =
    typeof meta === 'string'
      ? meta
      : Object.entries(meta)
          .slice(0, SUMMARY_PREVIEW_ENTRIES)
          .map(([key, value]) => `${key}: ${formatMetaValue(value)}`)
          .join(', ');
  if (!text) return '—';
  return text.length > SUMMARY_MAX_LENGTH ? `${text.slice(0, SUMMARY_MAX_LENGTH - 1)}…` : text;
}

/** Định dạng JSON metadata để hiển thị trong modal chi tiết. */
export function formatAuditMetaPretty(meta) {
  if (!meta || (typeof meta === 'object' && !Object.keys(meta).length)) return null;
  if (typeof meta === 'string') return meta;
  return JSON.stringify(meta, null, JSON_INDENT);
}

/** Chuyển khoảng ngày Ant Design thành tham số lọc from/to chuẩn YYYY-MM-DD. */
export function buildAuditDateFilters(range) {
  if (!range?.length || (!range[0] && !range[1])) {
    return { from: undefined, to: undefined };
  }
  return {
    from: range[0] ? range[0].format(DATE_QUERY_FORMAT) : undefined,
    to: range[1] ? range[1].format(DATE_QUERY_FORMAT) : undefined,
  };
}

/** Loại bỏ các tham số rỗng trước khi gửi yêu cầu lọc nhật ký. */
export function cleanAuditQueryParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== undefined && value !== null && value !== '',
    ),
  );
}
