import { sendSuccess } from '../../common/utils/api-response.js';
import { buildRevenueReport, createReportFile } from './report-export.service.js';

/** GET /reports/revenue: doanh thu thuần theo kỳ, tính tại backend. */
export const revenue = async (req, res) =>
  sendSuccess(res, { data: await buildRevenueReport(req.validated.query) });

/** GET /reports/export tải tệp doanh thu theo bộ lọc đã xác thực. */
export const exportReport = async (req, res) => {
  const file = await createReportFile(req.validated.query);
  const filename = `revenue-${req.validated.query.from}-${req.validated.query.to}.${file.extension}`;
  res.attachment(filename).type(file.mime).send(file.body);
};
