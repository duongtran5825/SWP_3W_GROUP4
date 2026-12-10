import { ApiError } from '../../common/errors/api-error.js';
import { PERMISSIONS as P } from '@scms/shared';
import { sendCreated } from '../../common/utils/api-response.js';
import { Enums } from '../../config/db.js';
import * as service from './course-order.service.js';

/**
 * POST /classes/:id/orders — hội viên tự mua (ONLINE, chính mình); nhân viên có quyền đăng ký hộ
 * gửi memberId và mặc định thu tại quầy.
 */
export const create = async (req, res) => {
  const { memberId, channel, joinWaitlistWhenFull } = req.validated.body;
  const targetMemberId = memberId ?? req.user.id;
  const forMember = memberId !== undefined && req.permissions.has(P.CLASS_ENROLL_FOR_MEMBER);
  const forSelf = targetMemberId === req.user.id && req.permissions.has(P.CLASS_ENROLL_SELF);
  if (!forMember && !forSelf) throw ApiError.forbidden();
  const invoice = await service.createCourseOrder(
    {
      classId: req.validated.params.id,
      joinWaitlistWhenFull,
      memberId: targetMemberId,
      channel: forMember ? (channel ?? Enums.InvoiceChannel.COUNTER) : Enums.InvoiceChannel.ONLINE,
    },
    req.user,
  );
  sendCreated(
    res,
    invoice,
    invoice.queued
      ? 'Khóa học đã đủ chỗ, bạn đã vào danh sách chờ'
      : 'Đã giữ chỗ, chờ thanh toán khóa học',
  );
};
