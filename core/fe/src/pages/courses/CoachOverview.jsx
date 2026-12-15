import './coach-detail.css';
import { CoachBio } from './CoachBio';
import {
  CalendarOutlined,
  ReadOutlined,
  TrophyOutlined,
  RightOutlined,
  StarOutlined,
  SafetyCertificateOutlined,
  MailOutlined,
  PhoneOutlined,
  MessageOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Pagination, Tabs, Tag } from 'antd';
import { useState } from 'react';
import { generatePath, Link } from 'react-router';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { useAuth } from '@/hooks/useAuth';
import { CLASS_READ_PERMISSIONS } from '../schedule/scheduleNavigation';
import { listClasses } from '@/services/class.service';
import { formatDate } from '@/utils/format';
import { ClassCover } from './ClassCover';
import { ClassQueryState } from './ClassQueryState';
import { CoachRatingsPanel } from './CoachRatingsPanel';

function CoachContact({ profile }) {
  const { showContact, publicEmail, publicPhone, zalo } = profile;
  if (!showContact || !(publicEmail || publicPhone || zalo)) return null;
  return (
    <div className="scms-coach-contact">
      {publicPhone && (
        <a href={'tel:' + publicPhone}>
          <PhoneOutlined /> {publicPhone}
        </a>
      )}
      {publicEmail && (
        <a href={'mailto:' + publicEmail}>
          <MailOutlined /> {publicEmail}
        </a>
      )}
      {zalo && (
        <span>
          <MessageOutlined /> Zalo {zalo}
        </span>
      )}
    </div>
  );
}

function CourseLink({ item }) {
  return (
    <Link
      className="scms-coach-course"
      to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}
    >
      <ClassCover item={item} />
      <div>
        <strong>{item.name}</strong>
        <p>
          {formatDate(item.startsOn)} – {formatDate(item.endsOn)}
          {item.room?.name && ' · ' + item.room.name}
        </p>
        {item.weeklySchedule?.map(({ dayOfWeek, startTime, endTime }) => (
          <span key={dayOfWeek + '-' + startTime}>
            {dayOfWeek === 0 ? 'CN' : 'T' + (dayOfWeek + 1)} {startTime}–{endTime}
          </span>
        ))}
      </div>
      <RightOutlined />
    </Link>
  );
}

function CoachCourses({ coachId }) {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const params = { scope: 'open', coachId, page, pageSize: 3 };
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'coach-profile', user.id, params],
    queryFn: () => listClasses(params),
  });
  return (
    <section>
      <ClassQueryState query={query}>
        {query.data?.data.length === 0 && <p>HLV hiện chưa có lớp nhận đăng ký.</p>}
        {query.data?.data.map((item) => (
          <CourseLink key={item.id} item={item} />
        ))}
        <Pagination
          current={page}
          total={query.data?.meta?.total}
          pageSize={params.pageSize}
          onChange={setPage}
          size="small"
          hideOnSinglePage
          showSizeChanger={false}
        />
      </ClassQueryState>
    </section>
  );
}

function CoachIntro({ coach }) {
  const { certifications } = coach.profile;
  return (
    <section>
      <CoachBio coach={coach} />
      {certifications.length > 0 && (
        <div className="scms-coach-credentials">
          {certifications.map((cert) => (
            <Tag key={cert} icon={<SafetyCertificateOutlined />} color="blue">
              {cert}
            </Tag>
          ))}
        </div>
      )}
      <CoachContact profile={coach.profile} />
    </section>
  );
}

/** Hiển thị thông tin công khai và các mục người xem được phép truy cập. */
export function CoachOverview({ coach }) {
  const { can } = usePermission();
  const { experienceYears } = coach.profile;
  const items = [
    {
      key: 'bio',
      label: 'Giới thiệu',
      icon: <UserOutlined />,
      children: <CoachIntro coach={coach} />,
    },
    can(CLASS_READ_PERMISSIONS) && {
      key: 'classes',
      label: 'Lớp đang mở',
      icon: <CalendarOutlined />,
      children: <CoachCourses coachId={coach.id} />,
    },
    {
      key: 'reviews',
      label: 'Đánh giá',
      icon: <StarOutlined />,
      children: <CoachRatingsPanel coachId={coach.id} compact />,
    },
  ].filter(Boolean);
  return (
    <>
      <div className="scms-coach-stats">
        <div>
          <ReadOutlined />
          <strong>{coach.subjects.length}</strong> Bộ môn
        </div>
        <div>
          <CalendarOutlined />
          <strong>{coach.completedSessions}</strong> Buổi đã dạy
        </div>
        {experienceYears > 0 && (
          <div>
            <TrophyOutlined />
            <strong>{experienceYears} năm</strong> Kinh nghiệm
          </div>
        )}
      </div>
      <Tabs items={items} centered tabBarGutter={20} />
    </>
  );
}
