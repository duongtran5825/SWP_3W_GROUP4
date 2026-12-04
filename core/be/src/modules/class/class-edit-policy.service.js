import { ApiError } from '../../common/errors/api-error.js';
import { Enums } from '../../config/db.js';
import { heldSeats } from './class-member-eligibility.service.js';

/** Chỉ cho phép sửa lớp đang mở hoặc đã đóng đăng ký, không sửa lớp đã kết thúc/huỷ. */
export const assertClassEditable = (item) => {
  if (![Enums.ClassStatus.OPEN, Enums.ClassStatus.CLOSED].includes(item.status))
    throw ApiError.businessRule('Không thể sửa lớp đã huỷ hoặc hoàn tất');
};

/** Không cho giảm sức chứa thấp hơn số chỗ đã đăng ký hoặc đang được giữ. */
export const assertCapacityAvailable = async (db, item, capacity, now = new Date()) => {
  const held = await heldSeats(db, item.id, now);
  if (capacity < item._count.enrollments + held)
    throw ApiError.businessRule('Sức chứa không thể thấp hơn số chỗ đã đăng ký hoặc đang giữ');
};
