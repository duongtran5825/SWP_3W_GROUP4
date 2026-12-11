import { sendSuccess } from '../../common/utils/api-response.js';
import * as directory from './coach-directory.service.js';
import * as students from './coach-members.service.js';
import * as avatar from './profile-avatar.service.js';
import * as profiles from './profile.service.js';

/** GET /me/coach-profile: hồ sơ HLV của tài khoản hiện tại. */
export const ownCoach = async (req, res) =>
  sendSuccess(res, { data: await profiles.ownCoach(req.user.id) });

/** PUT /me/coach-profile: HLV tự cập nhật hồ sơ. */
export const saveCoach = async (req, res) =>
  sendSuccess(res, { data: await profiles.updateCoach(req.validated.body, req.user) });

/** GET /me/coach-profile/avatar: lấy ảnh đại diện chính chủ HLV. */
export const ownAvatar = async (req, res) => {
  const data = await avatar.getOwnAvatar(req.user.id);
  res.type(data.mime).set('Cache-Control', 'private, no-store').send(data.bytes);
};

/** PUT /me/coach-profile/avatar: tải lên ảnh đại diện HLV. */
export const uploadAvatar = async (req, res) =>
  sendSuccess(res, {
    data: await avatar.updateAvatar(req.body, req.get('content-type'), req.user),
  });

/** GET /me/member-profile: hồ sơ tập luyện của hội viên hiện tại. */
export const ownMember = async (req, res) =>
  sendSuccess(res, { data: await profiles.ownMember(req.user.id) });

/** PUT /me/member-profile: hội viên tự cập nhật hồ sơ tập luyện. */
export const saveOwnMember = async (req, res) =>
  sendSuccess(res, {
    data: await profiles.updateMember(req.user.id, req.validated.body, req.user),
  });

/** GET /members/:id/profile: nhân viên xem hồ sơ tập luyện hội viên. */
export const staffMember = async (req, res) =>
  sendSuccess(res, { data: await profiles.ownMember(req.validated.params.id) });

/** PUT /members/:id/profile: nhân viên cập nhật hộ hồ sơ tập luyện hội viên. */
export const saveStaffMember = async (req, res) =>
  sendSuccess(res, {
    data: await profiles.updateMember(req.validated.params.id, req.validated.body, req.user),
  });

/** GET /coach/members: danh sách học viên thuộc phạm vi phụ trách của HLV. */
export const assignedMembers = async (req, res) => {
  const { items, meta } = await students.listAssignedMembers(req.validated.query, req.user);
  sendSuccess(res, { data: items, meta });
};

/** GET /coach/members/:id: chi tiết hồ sơ tập luyện học viên theo phạm vi HLV. */
export const assignedMemberDetail = async (req, res) =>
  sendSuccess(res, {
    data: await students.assignedMemberDetail(req.validated.params.id, req.user),
  });

/** GET /coaches: danh sách hồ sơ HLV công khai. */
export const listCoaches = async (req, res) => {
  const { items, meta } = await directory.listCoaches(req.validated.query);
  sendSuccess(res, { data: items, meta });
};

/** GET /coaches/:id: chi tiết hồ sơ HLV. */
export const coachDetail = async (req, res) =>
  sendSuccess(res, { data: await directory.getCoach(req.validated.params.id) });

/** GET /coaches/subjects: bộ môn có HLV hoạt động. */
export const coachSubjects = async (_req, res) =>
  sendSuccess(res, { data: await directory.listCoachSubjects() });

/** GET /coaches/:id/avatar: trả ảnh đại diện riêng, không nhúng blob vào JSON. */
export const coachAvatar = async (req, res) => {
  const result = await directory.getCoachAvatar(req.validated.params.id);
  res.type(result.mime).set('Cache-Control', 'private, max-age=300').send(result.data);
};
