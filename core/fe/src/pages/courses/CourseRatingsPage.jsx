import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PERMISSIONS } from '@scms/shared';
import { Alert, Empty, Select } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { COURSE_KEYS } from '@/constants/courses';
import { listRatedCoaches } from '@/services/course.service';
import { CoachRatingsPanel } from './CoachRatingsPanel';

function useRatedCoach() {
  const { user } = useAuth();
  const { can } = usePermission();
  const moderation = can(PERMISSIONS.COURSE_RATING_MODERATE);
  const [selected, setSelected] = useState(null);
  const query = useQuery({
    queryKey: [...COURSE_KEYS.RATINGS, 'rated-coaches', user?.id],
    queryFn: listRatedCoaches,
    enabled: moderation,
  });
  const coaches = query.data?.data ?? [];
  const chosen = coaches.find((coach) => coach.id === selected) ?? coaches[0];
  const coachId = moderation ? chosen?.id : user?.id;
  return { coachId, coaches, query, moderation, setSelected };
}

/** HLV xem đánh giá của mình; người kiểm duyệt chọn HLV đã nhận đánh giá. */
export default function CourseRatingsPage() {
  const { coachId, coaches, query, moderation, setSelected } = useRatedCoach();
  return (
    <>
      <PageHeader
        title="Đánh giá khóa học và HLV"
        subtitle={
          moderation
            ? 'Chọn huấn luyện viên để xem điểm và kiểm duyệt nhận xét của học viên.'
            : 'Nhận xét được ẩn danh để hội viên phản hồi thoải mái.'
        }
        extra={
          moderation && (
            <Select
              className="scms-ratings-picker"
              aria-label="HLV được đánh giá"
              placeholder="Chọn huấn luyện viên"
              prefix={<UserOutlined />}
              showSearch={{ optionFilterProp: 'label' }}
              value={coachId}
              loading={query.isPending}
              options={coaches.map((row) => ({ value: row.id, label: row.fullName }))}
              onChange={setSelected}
            />
          )
        }
      />
      {moderation && query.isSuccess && !coaches.length && (
        <Empty description="Chưa có huấn luyện viên nào nhận được đánh giá." />
      )}
      {query.isError && <Alert type="error" title={query.error.message} />}
      {coachId && <CoachRatingsPanel key={coachId} coachId={coachId} />}
    </>
  );
}
