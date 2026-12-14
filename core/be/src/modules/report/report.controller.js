import { sendSuccess } from '../../common/utils/api-response.js';
import { createReportFile } from './report-export.service.js';
import { exportMembers } from './report-member-export.service.js';
import { memberReport } from './report-member.service.js';
import { dashboard } from './report.service.js';

/** GET /reports/members trả thống kê hội viên và đăng ký theo kỳ. */
export const getMembers = async (req, res) =>
  sendSuccess(res, { data: await memberReport(req.validated.query) });

/** GET /reports/members/export tải tệp báo cáo hội viên và đăng ký. */
export const exportMemberReport = async (req, res) => {
  const file = await exportMembers(req.validated.query);
  res.attachment(file.filename).type(file.type).send(file.buffer);
};

/** GET /reports/dashboard và /reports/revenue trả snapshot báo cáo theo kỳ. */
export const getDashboard = async (req, res) =>
  sendSuccess(res, { data: await dashboard(req.validated.query) });

/** GET /reports/export tải tệp doanh thu theo bộ lọc đã xác thực. */
export const exportReport = async (req, res) => {
  const file = await createReportFile(req.validated.query);
  const filename = `revenue-${req.validated.query.from}-${req.validated.query.to}.${file.extension}`;
  res.attachment(filename).type(file.mime).send(file.body);
};
