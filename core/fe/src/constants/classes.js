/** Trạng thái lớp, buổi học, đăng ký và hàng chờ theo Prisma. */
export const CLASS_STATUS = Object.freeze({
  OPEN: 'OPEN',
  CLOSED: 'CLOSED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
});

/** Nhãn trạng thái dùng chung cho danh sách và chi tiết. */
export const CLASS_STATUS_META = Object.freeze({
  OPEN: { color: 'green', label: 'Đang mở' },
  CLOSED: { color: 'default', label: 'Đã đóng đăng ký' },
  CANCELLED: { color: 'red', label: 'Đã hủy' },
  COMPLETED: { color: 'blue', label: 'Đã kết thúc' },
});

/** Trạng thái đăng ký dùng để chọn thao tác phù hợp. */
export const ENROLLMENT_STATUS = Object.freeze({
  BOOKED: 'BOOKED',
  PENDING_PAYMENT: 'PENDING_PAYMENT',
  CANCELLED: 'CANCELLED',
});

/** Nhãn đăng ký, tách biệt với trạng thái hóa đơn. */
export const ENROLLMENT_STATUS_META = Object.freeze({
  BOOKED: { color: 'green', label: 'Đã đăng ký' },
  PENDING_PAYMENT: { color: 'gold', label: 'Giữ chỗ, chờ thanh toán' },
  CANCELLED: { color: 'red', label: 'Đã hủy' },
});

/** Trạng thái từng buổi học theo Prisma. */
export const SESSION_STATUS = Object.freeze({
  SCHEDULED: 'SCHEDULED',
  CANCELLED: 'CANCELLED',
  COMPLETED: 'COMPLETED',
});

/** Nhãn trạng thái của từng buổi. */
export const SESSION_STATUS_META = Object.freeze({
  SCHEDULED: { color: 'blue', label: 'Đã lên lịch' },
  CANCELLED: { color: 'red', label: 'Đã hủy' },
  COMPLETED: { color: 'green', label: 'Đã diễn ra' },
});

/** Trạng thái hàng chờ đang còn hiệu lực. */
export const WAITLIST_STATUS = Object.freeze({ WAITING: 'WAITING', OFFERED: 'OFFERED' });
