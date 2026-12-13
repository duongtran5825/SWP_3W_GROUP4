import ExcelJS from 'exceljs';
import { nextDay } from '../../common/utils/vietnam-date.js';
import { Enums, prisma } from '../../config/db.js';
import { loadAttendance } from './course-attendance.service.js';

const PERCENT = 100;
const average = (rows, field) =>
  rows.length ? rows.reduce((sum, row) => sum + (row[field] ?? 0), 0) / rows.length : 0;

const buildReportRow = async (db, summary, now) => {
  const submitted = summary.status === Enums.CourseSummaryStatus.PUBLISHED;
  const snapshotPercent = (item) => {
    const percent = item.attendanceSnapshot?.percent;
    return submitted && Number.isFinite(percent) ? percent : undefined;
  };
  const needsAttendance = summary.items.some((item) => snapshotPercent(item) === undefined);
  const live = needsAttendance ? await loadAttendance(db, summary, now) : null;
  const students = summary.items.map((item) => ({
    result: item.result,
    percent: snapshotPercent(item) ?? live.get(item.id).percent,
  }));
  const passed = students.filter((item) => item.result === Enums.CourseResult.PASS).length;

  return {
    id: summary.id,
    classId: summary.classId,
    className: summary.gymClass.name,
    coach: summary.coach,
    subjectName: summary.gymClass.subject.name,
    status: summary.status,
    deadlineAt: summary.deadlineAt,
    submitted,
    overdue: !submitted && summary.deadlineAt <= now,
    studentCount: students.length,
    passed,
    passPercent: students.length ? (passed / students.length) * PERCENT : 0,
    attendancePercent: average(students, 'percent'),
    courseStars: average(summary.gymClass.courseRatings, 'courseStars'),
    coachStars: average(summary.gymClass.courseRatings, 'coachStars'),
  };
};

/** Cùng một báo cáo cho màn hình và Excel, bao gồm tổng kết đang là bản nháp. */
export const courseReport = (query) =>
  prisma.$transaction(
    async (db) => {
      const now = new Date();
      const start = new Date(`${query.from}T00:00:00+07:00`);
      const end = nextDay(new Date(`${query.to}T00:00:00+07:00`));
      const summaries = await loadSummaries(db, query, { start, end });
      const items = [];
      for (const summary of summaries) items.push(await buildReportRow(db, summary, now));
      const published = items.filter((item) => item.submitted).length;
      return {
        filters: query,
        items,
        total: items.length,
        published,
        completionPercent: items.length ? (published / items.length) * PERCENT : 0,
      };
    },
    { isolationLevel: Enums.TransactionIsolationLevel.RepeatableRead },
  );

/** Không tính lại chỉ số trong exporter. */
export const courseReportExcel = async (query) => {
  const report = await courseReport(query);
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('Tổng kết khoá');
  sheet.addRow([
    'Khoá',
    'HLV',
    'Bộ môn',
    'Đã nộp',
    'Quá hạn',
    'Học viên',
    '% Đạt',
    '% Chuyên cần',
    'Sao khoá',
    'Sao HLV',
  ]);
  sheet.addRows(
    report.items.map((r) => [
      r.className,
      r.coach.fullName,
      r.subjectName,
      r.submitted,
      r.overdue,
      r.studentCount,
      r.passPercent,
      r.attendancePercent,
      r.courseStars,
      r.coachStars,
    ]),
  );
  const overview = book.addWorksheet('Tình trạng công bố');
  overview.addRows([
    ['Từ ngày', report.filters.from],
    ['Đến ngày', report.filters.to],
    ['Tổng số bản tổng kết', report.total],
    ['Đã công bố', report.published],
    ['Tỷ lệ công bố (%)', report.completionPercent],
  ]);
  return Buffer.from(await book.xlsx.writeBuffer());
};

function loadSummaries(db, query, { start, end }) {
  return db.courseSummary.findMany({
    where: {
      ...(query.coachId && { coachId: query.coachId }),
      gymClass: {
        ...(query.subjectId && { subjectId: query.subjectId }),
        sessions: {
          some: {
            status: { not: Enums.SessionStatus.CANCELLED },
            endAt: { gte: start, lt: end },
          },
          none: { status: { not: Enums.SessionStatus.CANCELLED }, endAt: { gte: end } },
        },
      },
    },
    select: {
      id: true,
      classId: true,
      status: true,
      deadlineAt: true,
      gymClass: {
        select: {
          name: true,
          createdAt: true,
          subject: { select: { name: true } },
          courseRatings: { select: { courseStars: true, coachStars: true } },
        },
      },
      coach: { select: { id: true, fullName: true } },
      items: { select: { id: true, memberId: true, result: true, attendanceSnapshot: true } },
    },
    orderBy: { id: 'desc' },
  });
}
