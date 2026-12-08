import { createReportFile } from './report-export.service.js';

/** GET /reports/export tải tệp doanh thu theo bộ lọc đã xác thực. */
export const exportReport = async (req, res) => {
  const file = await createReportFile(req.validated.query);
  const filename = `revenue-${req.validated.query.from}-${req.validated.query.to}.${file.extension}`;
  res.attachment(filename).type(file.mime).send(file.body);
};
