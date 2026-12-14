import { sendCreated, sendSuccess } from '../../common/utils/api-response.js';
import { listTeachingSubjects, setCoachSubjects } from './coach-subject.service.js';
import * as userService from './user.service.js';

/** GET /users - Danh sách tài khoản (Màn 8) */
export const list = async (req, res) => {
  const { items, meta } = await userService.list(req.validated.query);
  sendSuccess(res, { data: items, meta });
};

/** PATCH /users/:id/status - Khóa hoặc kích hoạt lại tài khoản. */
export const updateStatus = async (req, res) => {
  const user = await userService.updateStatus(
    req.validated.params.id,
    req.validated.body.status,
    req.user,
    req.validated.body.confirmed,
  );
  sendSuccess(res, { data: user, message: 'Cập nhật trạng thái tài khoản thành công' });
};

/** PATCH /users/:id/role - Gán vai trò mới cho tài khoản. */
export const assignRole = async (req, res) => {
  const user = await userService.assignRole(
    req.validated.params.id,
    req.validated.body.roleId,
    req.user,
  );
  sendSuccess(res, { data: user, message: 'Cập nhật vai trò tài khoản thành công' });
};

/** POST /users/:id/email-verification - xác minh email sau khi nhân viên kiểm tra danh tính. */
export const verifyEmail = async (req, res) => {
  const user = await userService.verifyEmail(req.validated.params.id, req.user);
  sendSuccess(res, { data: user, message: 'Đã xác minh email tài khoản' });
};

/** POST /users - Tạo tài khoản nhân viên (Màn 8 - Task S1-02) */
export const create = async (req, res) => {
  const user = await userService.create(req.validated.body, req.user);
  sendCreated(res, user, 'Tạo tài khoản nhân viên thành công');
};

/** Trả tùy chọn cho hộp thoại chỉnh chuyên môn. */
export const teachingSubjects = async (_req, res) =>
  sendSuccess(res, { data: await listTeachingSubjects() });

/** Lưu bộ môn được phân công cho HLV. */
export const updateSubjects = async (req, res) => {
  const { params, body } = req.validated;
  const data = await setCoachSubjects(params.id, body.subjectIds, req.user);
  sendSuccess(res, { data, message: 'Đã lưu chuyên môn' });
};
