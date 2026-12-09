import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import * as memberService from './member.service.js';
import { checkCounterIdentity } from './member-identity.service.js';
import * as ownService from './member-own.service.js';

/** GET /members/me - Xem hồ sơ cá nhân chính chủ */
export const getOwn = async (req, res) =>
  sendSuccess(res, { data: await ownService.getOwn(req.user) });

/** PATCH /members/me - Cập nhật hồ sơ cá nhân (Màn S20 - Task S1-31) */
export const updateOwn = async (req, res) => {
  const { emailChangeDeliveryFailed, ...profile } = await ownService.updateOwn(
    req.user,
    req.validated.body,
  );
  let message = 'Cập nhật hồ sơ thành công';
  if (emailChangeDeliveryFailed) {
    message = 'Đã lưu hồ sơ. Chưa gửi được liên kết xác nhận email mới, vui lòng thử lại.';
  } else if (profile.pendingEmail && req.validated.body.email !== undefined) {
    message = `Đang chờ xác nhận tại ${profile.pendingEmail}`;
  }
  sendSuccess(res, {
    data: profile,
    message,
  });
};

/** GET /members - Danh sách hội viên (Task S1-18) */
export const list = async (req, res) => {
  const { items, meta } = await memberService.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};

/** GET /members/:id - Xem chi tiết hội viên và các đăng ký khóa học (Màn S22 - Task S1-32) */
export const getById = async (req, res) => {
  const member = await memberService.getById(req.validated.params.id);
  sendSuccess(res, { data: member });
};

/** POST /members - Đăng ký hội viên tại quầy (Task S1-05) */
export const create = async (req, res) => {
  await checkCounterIdentity(req.validated.body, req.permissions);
  const member = await memberService.create(req.validated.body, req.user);
  sendCreated(res, member, 'Đăng ký hội viên thành công');
};

/** PUT /members/:id - Nhân viên cập nhật thông tin hội viên (Task S1-06) */
export const update = async (req, res) => {
  const member = await memberService.update(req.validated.params.id, req.validated.body, req.user);
  sendSuccess(res, {
    data: member,
    message: 'Cập nhật hội viên thành công',
  });
};
