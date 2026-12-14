import { Button, Flex } from 'antd';
import { Link } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/constants';
import { CourseHistoryPanel } from './CourseHistoryPanel';

/** Xem kết quả điểm danh và nhận xét theo từng buổi của khóa đã học. */
export default function CourseAttendancePage() {
  return (
    <Flex vertical gap="large">
      <PageHeader
        title="Điểm danh & nhận xét"
        extra={
          <Link to={ROUTES.ATTENDANCE_HISTORY}>
            <Button>Lịch sử điểm danh</Button>
          </Link>
        }
      />
      <CourseHistoryPanel />
    </Flex>
  );
}
