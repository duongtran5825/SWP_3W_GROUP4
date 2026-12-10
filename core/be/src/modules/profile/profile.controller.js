import { sendSuccess } from '../../common/utils/api-response.js';
import * as directory from './coach-directory.service.js';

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
  const avatar = await directory.getCoachAvatar(req.validated.params.id);
  res.type(avatar.mime).set('Cache-Control', 'private, max-age=300').send(avatar.data);
};
