import { sendSuccess } from '../../common/utils/api-response.js';
import { createReportFile } from './report-export.service.js';
import { dashboard } from './report.service.js';

/** GET /reports/dashboard và /reports/revenue trả snapshot báo cáo theo kỳ. */
export const getDashboard = async (req, res) =>
  sendSuccess(res, { data: await dashboard(req.validated.query) });

/** GET /reports/export tải tệp doanh thu theo bộ lọc đã xác thực. */
export const exportReport = async (req, res) => {
  const file = await createReportFile(req.validated.query);
  const filename = `revenue-${req.validated.query.from}-${req.validated.query.to}.${file.extension}`;
  res.attachment(filename).type(file.mime).send(file.body);
};
