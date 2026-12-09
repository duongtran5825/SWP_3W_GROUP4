import { ENROLLMENT_STATUS } from '@/constants/classes';

const ACTION_LABELS = Object.freeze({
  CREATE: 'Đăng ký lớp',
  UPDATE: 'Cập nhật đăng ký',
  DELETE: 'Hủy đăng ký',
  PAYMENT: 'Ghi nhận thanh toán',
  CHANGE_STATUS: 'Đổi trạng thái đăng ký',
});

const pickText = (primary, fallback) => primary || fallback || '—';

const mapSeatMetrics = (item) => ({
  capacity: item.capacity ?? null,
  enrolledCount: item.enrolledCount ?? null,
  heldSeats: item.heldSeats ?? 0,
  status: item.status ?? null,
  startsOn: item.startsOn ?? null,
  endsOn: item.endsOn ?? null,
});

const mapClassFields = (item, fallback) => ({
  id: item.id ?? fallback.classId,
  name: item.name || fallback.className || 'Lớp học',
  subjectName: pickText(item.subject?.name, fallback.subject),
  roomName: pickText(item.room?.name, fallback.room),
  instructorName: pickText(item.coach?.fullName, fallback.coach),
  ...mapSeatMetrics(item),
});

/** Chuẩn hóa thông tin lớp từ dòng lịch hoặc bản ghi lớp để mở danh sách học viên. */
export const buildRosterTarget = (source) => {
  if (!source) return null;
  if (source.gymClass) return mapClassFields(source.gymClass, source);
  return mapClassFields(source, source);
};

/** Thống kê sĩ số danh sách học viên theo trạng thái đăng ký. */
export const summarizeClassRoster = (items = []) => {
  const counts = { total: items.length, booked: 0, pendingPayment: 0, cancelled: 0 };
  for (const item of items) {
    if (item.status === ENROLLMENT_STATUS.BOOKED) counts.booked += 1;
    else if (item.status === ENROLLMENT_STATUS.PENDING_PAYMENT) counts.pendingPayment += 1;
    else if (item.status === ENROLLMENT_STATUS.CANCELLED) counts.cancelled += 1;
  }
  return counts;
};

/** Lọc học viên theo từ khóa (tên, email, SĐT) và trạng thái đăng ký. */
export const filterClassRoster = (items = [], { search = '', status = null } = {}) => {
  const keyword = search.trim().toLowerCase();
  return items.filter((item) => {
    if (status && item.status !== status) return false;
    if (!keyword) return true;
    const member = item.member ?? {};
    const fields = [member.fullName, member.email, member.phone];
    return fields.some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(keyword),
    );
  });
};

/** Nhãn tiếng Việt dễ hiểu cho hành động trong lịch sử đăng ký lớp. */
export const formatRosterActionLabel = (action) => ACTION_LABELS[action] ?? action ?? 'Thao tác';
