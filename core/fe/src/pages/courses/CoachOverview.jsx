import { env } from '@/config/env';
import {
  CalendarOutlined,
  RightOutlined,
  StarOutlined,
  SafetyCertificateOutlined,
  MailOutlined,
  PhoneOutlined,
  MessageOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Pagination, Tag } from 'antd';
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
      <h4>
        <CalendarOutlined /> Lớp đang mở
      </h4>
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

const sampleBios = [
  {
    subject: /cầu lông|badminton/i,
    years: 10,
    text: 'Tôi dạy cầu lông từ những bước di chuyển đầu tiên đến cách đọc tình huống khi đánh đôi. Mỗi buổi, tôi chọn một kỹ thuật để học viên luyện riêng rồi áp dụng ngay trong trận đấu ngắn.',
  },
  {
    subject: /boxing|quyền anh/i,
    years: 8,
    text: 'Trong lớp Boxing, tôi dành thời gian chỉnh bộ chân, tư thế thủ và nhịp thở cho từng học viên. Khi đã vững kỹ thuật cơ bản, bạn sẽ tập phối hợp đòn trên đích và rèn phản xạ theo cặp.',
  },
  {
    subject: /yoga/i,
    years: 12,
    text: 'Tôi hướng dẫn học viên kết hợp hơi thở với từng chuyển động. Mỗi tư thế đều có nhiều mức độ để người mới tập và người đã có kinh nghiệm cùng theo được nhịp lớp.',
  },
  {
    subject: /fitness|gym|thể hình/i,
    years: 10,
    text: 'Tôi xây dựng chương trình tập sức mạnh dựa trên thể lực và mục tiêu của từng người. Chúng ta sẽ bắt đầu với các động tác cơ bản, sau đó theo dõi số lần tập và mức tạ mỗi tuần để điều chỉnh giáo án.',
  },
];

function CoachBio({ coach }) {
  const { bio, experienceYears } = coach.profile;
  if (bio.trim()) return <p>{bio}</p>;
  const sample =
    env.IS_DEV && sampleBios.find(({ subject }) => subject.test(coach.subjects[0]?.name));
  if (!sample) {
    const specialties = coach.subjects.map((subject) => subject.name).join(', ');
    return (
      <p>
        {coach.fullName} phụ trách bộ môn {specialties} tại Sports Center.
      </p>
    );
  }
  return (
    <>
      <div className="scms-coach-bio-heading">
        <strong>{experienceYears || sample.years} năm kinh nghiệm huấn luyện</strong>
        <Tag>Nội dung mẫu</Tag>
      </div>
      <p>{sample.text}</p>
    </>
  );
}

export function CoachOverview({ coach }) {
  const { can } = usePermission();
  const { profile, subjects } = coach;
  const { certifications, experienceYears } = profile;
  return (
    <>
      <div className="scms-coach-stats">
        <div>
          <strong>{subjects.length}</strong>Bộ môn
        </div>
        <div>
          <strong>{coach.completedSessions}</strong>Buổi đã dạy
        </div>
        {experienceYears > 0 && (
          <div>
            <strong>{experienceYears} năm</strong>Kinh nghiệm
          </div>
        )}
      </div>
      <section>
        <h4>
          <UserOutlined /> Giới thiệu
        </h4>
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
        <CoachContact profile={profile} />
      </section>
      {can(CLASS_READ_PERMISSIONS) && <CoachCourses coachId={coach.id} />}
      <section>
        <h4>
          <StarOutlined /> Đánh giá của học viên
        </h4>
        <CoachRatingsPanel coachId={coach.id} compact />
      </section>
    </>
  );
}
