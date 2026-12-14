import { sendSuccess } from '../../common/utils/api-response.js';
import { processSepayWebhook } from './sepay-webhook.service.js';

/** POST /payments/sepay/webhook; SePay chỉ cần HTTP 200 + {"success": true} để ngừng gửi lại. */
export const receiveWebhook = async (req, res) =>
  sendSuccess(res, { data: await processSepayWebhook(req.validated.body) });
