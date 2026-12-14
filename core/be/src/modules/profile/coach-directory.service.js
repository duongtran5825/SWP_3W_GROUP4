import { PERMISSIONS as P } from '@scms/shared';
import { ApiError } from '../../common/errors/api-error.js';
import { buildPageMeta, toPrismaPage } from '../../common/utils/pagination.js';
import { Enums, prisma } from '../../config/db.js';

const ACTIVE_TEACHER = {
  status: Enums.UserStatus.ACTIVE,
  role: { permissions: { some: { permission: { code: P.SCHEDULE_VIEW_TEACHING } } } },
};
const ACTIVE_SUBJECT = { isActive: true };
const COACH_SELECT = {
  id: true,
  fullName: true,
  coachProfile: {
    select: {
      bio: true,
      experienceYears: true,
      certifications: true,
      publicEmail: true,
      publicPhone: true,
      zalo: true,
      showContact: true,
      avatarMime: true,
      coverMime: true,
    },
  },
  coachSubjects: {
    where: { subject: ACTIVE_SUBJECT },
    orderBy: { subjectId: 'asc' },
    select: { subject: { select: { id: true, name: true } } },
  },
};

const publicCoach = ({ id, fullName, coachProfile, coachSubjects }) => {
  const profile = coachProfile ?? {};
  const contact = profile.showContact
    ? {
        publicEmail: profile.publicEmail,
        publicPhone: profile.publicPhone,
        zalo: profile.zalo,
      }
    : {};
  return {
    id,
    fullName,
    subjects: coachSubjects.map(({ subject }) => subject),
    profile: {
      bio: profile.bio ?? '',
      experienceYears: profile.experienceYears ?? 0,
      certifications: profile.certifications ?? [],
      showContact: Boolean(profile.showContact),
      coverAvailable: Boolean(profile.coverMime),
      avatarAvailable: Boolean(profile.avatarMime),
      ...contact,
    },
  };
};

const coachWhere = ({ search, subjectId } = {}) => ({
  ...ACTIVE_TEACHER,
  coachSubjects: { some: { subject: ACTIVE_SUBJECT, ...(subjectId && { subjectId }) } },
  ...(search && { fullName: { contains: search } }),
});

/** Danh sách HLV đang hoạt động, lọc theo tên/bộ môn và phân trang. */
export const listCoaches = async (query) => {
  const where = coachWhere(query);
  const [items, total] = await prisma.$transaction([
    prisma.user.findMany({
      where,
      select: COACH_SELECT,
      orderBy: [{ fullName: 'asc' }, { id: 'asc' }],
      ...toPrismaPage(query),
    }),
    prisma.user.count({ where }),
  ]);
  return {
    items: items.map(publicCoach),
    meta: buildPageMeta({ ...query, total }),
  };
};

/** Hồ sơ công khai của một HLV đang hoạt động; không trả trường đăng nhập. */
export const getCoach = async (id) => {
  const coach = await prisma.user.findFirst({
    where: { id, ...coachWhere() },
    select: COACH_SELECT,
  });
  if (!coach) throw ApiError.notFound('Không tìm thấy hồ sơ huấn luyện viên');
  const completedSessions = await prisma.classSession.count({
    where: {
      status: { not: Enums.SessionStatus.CANCELLED },
      endAt: { lte: new Date() },
      OR: [{ coachId: id }, { coachId: null, gymClass: { coachId: id } }],
    },
  });
  return { ...publicCoach(coach), completedSessions };
};

/** Bộ môn đang hoạt động có ít nhất một HLV đủ điều kiện giảng dạy. */
export const listCoachSubjects = () =>
  prisma.subject.findMany({
    where: {
      ...ACTIVE_SUBJECT,
      coaches: { some: { coach: ACTIVE_TEACHER } },
    },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

/** Ảnh được phục vụ riêng để danh sách hồ sơ không tải blob cùng dữ liệu JSON. */
export const getCoachPhoto = async (id, kind = 'avatar') => {
  const coach = await prisma.user.findFirst({
    where: { id, ...coachWhere() },
    select: { coachProfile: { select: { [kind + 'Data']: true, [kind + 'Mime']: true } } },
  });
  const bytes = coach?.coachProfile?.[kind + 'Data'];
  const mime = coach?.coachProfile?.[kind + 'Mime'];
  if (!bytes?.length || !['image/jpeg', 'image/png', 'image/webp'].includes(mime))
    throw ApiError.notFound('Huấn luyện viên chưa có ảnh');
  return { data: Buffer.from(bytes), mime };
};
