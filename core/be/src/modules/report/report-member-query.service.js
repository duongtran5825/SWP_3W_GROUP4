import { Enums } from '../../config/db.js';

// Bỏ giữ chỗ cũng chuyển sang CANCELLED. Chỉ đếm hủy của đăng ký từng được xác nhận.
const confirmedEnrollment = {
  OR: [
    { status: Enums.EnrollmentStatus.BOOKED },
    {
      status: Enums.EnrollmentStatus.CANCELLED,
      cancelledAt: { not: null },
      OR: [
        { invoiceId: null },
        {
          invoice: { status: { in: [Enums.InvoiceStatus.PAID, Enums.InvoiceStatus.REFUNDED] } },
        },
      ],
    },
  ],
};

const cohort = (query) => ({
  ...(query.classId && {
    classEnrollments: { some: { classId: query.classId, ...confirmedEnrollment } },
  }),
  ...(query.memberId && { id: query.memberId }),
});

const enrollmentScope = (query) => ({
  ...(query.memberId && { memberId: query.memberId }),
  ...(query.classId && { classId: query.classId }),
});

function loadClasses(db, query, range) {
  const scope = enrollmentScope(query);
  const scheduled = { startAt: range, status: { not: Enums.SessionStatus.CANCELLED } };
  return db.gymClass.findMany({
    where: {
      ...(query.classId && { id: query.classId }),
      status: { not: Enums.ClassStatus.CANCELLED },
      sessions: { some: scheduled },
      ...(query.memberId && { enrollments: { some: { ...scope, ...confirmedEnrollment } } }),
    },
    select: {
      capacity: true,
      sessions: {
        where: scheduled,
        select: { startAt: true },
      },
      enrollments: {
        where: { ...scope, ...confirmedEnrollment, enrolledAt: { lt: range.lt } },
        select: { enrolledAt: true, cancelledAt: true },
      },
    },
  });
}

/** Cùng cohort hội viên/lớp cho mọi chỉ số; lọc trước khi tổng hợp và xuất. */
export const loadMemberReportData = (db, query, range) =>
  Promise.all([
    db.user.findMany({
      where: { role: { isDefault: true }, createdAt: range, ...cohort(query) },
      select: { createdAt: true },
    }),
    db.classEnrollment.findMany({
      where: {
        ...enrollmentScope(query),
        ...confirmedEnrollment,
        AND: [{ OR: [{ enrolledAt: range }, { cancelledAt: range }] }],
      },
      select: { enrolledAt: true, cancelledAt: true },
    }),
    loadClasses(db, query, range),
  ]);
