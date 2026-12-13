import { ApiError } from '../../common/errors/api-error.js';
import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { Enums, prisma } from '../../config/db.js';
import { calculateAttendance } from '../course-summary/course-attendance.service.js';
import { assignedEnrollments, teachingSessionsForMember } from './coach-member-scope.service.js';
import { memberProfileView } from './profile.mapper.js';

/** Chỉ danh tính/liên hệ cơ bản; danh sách không chứa ghi chú sức khoẻ. */
export const listAssignedMembers = async (query, actor) => {
  const rows = await assignedEnrollments(actor.id);
  const members = [...new Map(rows.map((r) => [r.memberId, r.member])).values()].filter(
    (m) =>
      !query.q ||
      `${m.fullName} ${m.email ?? ''} ${m.phone ?? ''}`
        .toLocaleLowerCase('vi')
        .includes(query.q.toLocaleLowerCase('vi')),
  );
  members.sort((a, b) => a.fullName.localeCompare(b.fullName, 'vi') || a.id - b.id);
  const { skip, take } = toPrismaPage(query);
  return {
    items: members.slice(skip, skip + take),
    meta: buildPageMeta({ ...query, total: members.length }),
  };
};

const loadAssignedMember = async (db, memberId, actor) => {
  const now = new Date();
  const rows = await assignedEnrollments(actor.id, memberId, { db, now });
  if (!rows.length) throw ApiError.forbidden('Hội viên ngoài phạm vi lớp được phân công');
  const classIds = rows.map((r) => r.classId);
  const taught = rows.map((row) =>
    teachingSessionsForMember(row, actor.id).filter((session) => session.endAt <= now),
  );
  const sessionIds = taught.flatMap((sessions) => sessions.map(({ id }) => id));
  const [profile, attendance, summaries] = await Promise.all([
    db.memberProfile.findUnique({ where: { userId: memberId, shareWithCoach: true } }),
    sessionIds.length
      ? db.attendance.findMany({
          where: { memberId, sessionId: { in: sessionIds } },
          select: { sessionId: true, status: true },
        })
      : [],
    db.courseSummaryItem.findMany({
      where: {
        memberId,
        summary: {
          coachId: actor.id,
          classId: { in: classIds },
          status: Enums.CourseSummaryStatus.PUBLISHED,
        },
      },
      select: {
        id: true,
        result: true,
        progress: true,
        comment: true,
        nextCourse: true,
        summary: {
          select: { classId: true, publishedAt: true, gymClass: { select: { name: true } } },
        },
      },
    }),
  ]);
  const bySession = new Map(attendance.map((record) => [record.sessionId, record]));
  const classes = rows.map((row, index) => ({
    id: row.classId,
    name: row.gymClass.name,
    attendance: calculateAttendance(
      taught[index],
      taught[index].map(({ id }) => bySession.get(id)).filter(Boolean),
      row.enrolledAt,
    ),
  }));
  return {
    ...rows[0].member,
    sharingEnabled: profile?.shareWithCoach ?? false,
    ...(profile?.shareWithCoach && { trainingProfile: memberProfileView(profile) }),
    classes,
    summaries,
  };
};

/** Kiểm tra phân công và đọc hồ sơ trong cùng một snapshot. */
export const assignedMemberDetail = (memberId, actor) =>
  prisma.$transaction((db) => loadAssignedMember(db, memberId, actor), {
    isolationLevel: Enums.TransactionIsolationLevel.RepeatableRead,
  });
