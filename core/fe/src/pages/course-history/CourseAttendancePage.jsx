import { HistoryOutlined } from '@ant-design/icons';
import { Link, useLocation, useNavigate } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES } from '@/constants';
import { CourseHistoryPanel } from './CourseHistoryPanel';

/** Xem kết quả điểm danh và nhận xét theo từng buổi của khóa đã học. */
export default function CourseAttendancePage() {
  const location = useLocation();
  const navigate = useNavigate();
  // Gắn lựa chọn vào mục lịch sử hiện tại để Back khôi phục đúng khóa và trang.
  const saveView = (view) => {
    navigate(location, { replace: true, state: { ...location.state, courseView: view } });
  };
  return (
    <div className="scms-attendance-page">
      <PageHeader
        title="Điểm danh và nhận xét theo khóa học"
        subtitle="Chọn khóa học để xem lịch từng buổi, kết quả điểm danh và nhận xét của huấn luyện viên."
        extra={
          <Link
            className="scms-attendance-history-link"
            to={ROUTES.ATTENDANCE_HISTORY}
            state={{ from: ROUTES.ATTENDANCE }}
          >
            <HistoryOutlined /> Lịch sử điểm danh
          </Link>
        }
      />
      <CourseHistoryPanel view={location.state?.courseView} onViewChange={saveView} />
    </div>
  );
}
