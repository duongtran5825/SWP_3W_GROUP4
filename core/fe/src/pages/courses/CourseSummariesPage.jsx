import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Card } from 'antd';
import { Link } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/constants';
import { COURSE_KEYS } from '@/constants/courses';
import { useAuth } from '@/hooks/useAuth';
import { useTableQuery } from '@/hooks/useTableQuery';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { listSummaries } from '@/services/course.service';
import { SummaryFilters } from './SummaryFilters';
import { SummaryTable } from './SummaryTable';
import './courseSummaries.css';

/** Danh sách đầu vào của S37, bao gồm bản đã công bố để HLV xem lại. */
export default function CourseSummariesPage() {
  const { user } = useAuth();
  const table = useTableQuery();
  const query = useQuery({
    queryKey: [...COURSE_KEYS.SUMMARIES, 'list', user?.id, table.params],
    queryFn: () => listSummaries(table.params),
  });

  return (
    <>
      <PageHeader
        title="Tổng kết khóa học"
        subtitle="Theo dõi hạn nộp và trạng thái công bố tổng kết của từng lớp."
        extra={
          <Link className="scms-summaries-back" to={ROUTES.SCHEDULE}>
            <ArrowLeftOutlined aria-hidden="true" /> Quay lại lịch tập
          </Link>
        }
      />
      <Card className="scms-summaries">
        <SummaryFilters table={table} total={query.data?.meta?.total} />
        <ClassQueryState query={query}>
          <SummaryTable query={query} table={table} />
        </ClassQueryState>
      </Card>
    </>
  );
}
