import { sendSuccess } from '../../common/utils/api-response.js';
import * as coachService from './coach.service.js';

/**
 *
 */
export const schedule = async (req, res) =>
  sendSuccess(res, { data: await coachService.getSchedule(req.user.id, req.permissions) });

/**
 *
 */
export const roster = async (req, res) =>
  sendSuccess(res, { data: await coachService.getRoster(req.user.id, Number(req.params.classId)) });
