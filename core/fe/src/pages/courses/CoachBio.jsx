import { Tag } from 'antd';
import { env } from '@/config/env';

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

/** Show the public bio or a labeled development sample. */
export function CoachBio({ coach }) {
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
