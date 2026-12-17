import { useQuery } from '@tanstack/react-query';
import { ArrowLeftOutlined, CalendarOutlined, UserOutlined } from '@ant-design/icons';
import { Flex } from 'antd';
import { PERMISSIONS } from '@scms/shared';
import { Link, useParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { ROUTES } from '@/constants';
import { COURSE_KEYS, SUMMARY_STATUS } from '@/constants/courses';
import { getSummary } from '@/services/course.service';
import { SPACING } from '@/theme/theme';
import { formatDateTime } from '@/utils/format';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { SummaryActions } from './SummaryActions';
import { SummaryStudents } from './SummaryStudents';
import './courseSummaries.css';
import './courseSummaryDetail.css';

function ClassInfo({ summary }) {
  return (
    <span className="scms-summary-meta">
      <span>
        <UserOutlined aria-hidden="true" /> HLV phụ trách <strong>{summary.coach.fullName}</strong>
      </span>
      <span>
        <CalendarOutlined aria-hidden="true" /> Hạn nộp{' '}
        <strong>{formatDateTime(summary.deadlineAt) || 'Chưa có'}</strong>
      </span>
    </span>
  );
}

function SummaryDetails({ summary, userId }) {
  const { can } = usePermission();
  const canEdit =
    summary.coachId === userId &&
    can(PERMISSIONS.COURSE_SUMMARY_MANAGE_ASSIGNED) &&
    summary.status === SUMMARY_STATUS.DRAFT;
  return (
    <Flex vertical gap={SPACING.MD}>
      <SummaryActions summary={summary} canEdit={canEdit} />
      <SummaryStudents summary={summary} canEdit={canEdit} />
    </Flex>
  );
}

export default function CourseSummaryPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const query = useQuery({
    queryKey: [...COURSE_KEYS.SUMMARIES, user?.id, id],
    queryFn: () => getSummary(id),
    retry: false,
  });
  const summary = query.data?.data;
  return (
    <>
      <PageHeader
        title={summary?.gymClass.name ?? 'Tổng kết khóa học'}
        subtitle={summary && <ClassInfo summary={summary} />}
        extra={
          <Link className="scms-summaries-back" to={ROUTES.COURSE_SUMMARIES}>
            <ArrowLeftOutlined aria-hidden="true" /> Danh sách tổng kết
          </Link>
        }
      />
      <ClassQueryState query={query}>
        {summary && <SummaryDetails summary={summary} userId={user?.id} />}
      </ClassQueryState>
    </>
  );
}
