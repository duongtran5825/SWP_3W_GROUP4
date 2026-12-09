import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Space } from 'antd';
import { Link, useParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { getClass } from '@/services/class.service';
import { ClassEnrollmentActions } from './ClassEnrollmentActions';
import { ClassOverview } from './ClassOverview';
import { ClassQueryState } from './ClassQueryState';
import { ClassSessionList } from './ClassSessionList';
import { ManageClassActions } from './ManageClassActions';
import { ManagedClassRoster } from './ManagedClassRoster';
import './classDetail.css';

const HOLD_REFRESH_MS = 5000;

function DetailContent({ item, management }) {
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <PageHeader title={item.name} extra={management && <ManageClassActions item={item} />} />
      <ClassOverview item={item} />
      {management ? (
        <>
          <ClassSessionList sessions={item.sessions} management className={item.name} />
          <ManagedClassRoster classId={item.id} />
        </>
      ) : (
        <div className="scms-course-detail-grid">
          <div className="scms-course-detail-grid__side">
            <ClassEnrollmentActions key={item.id} item={item} />
          </div>
          <div className="scms-course-detail-grid__schedule">
            <ClassSessionList sessions={item.sessions} />
          </div>
        </div>
      )}
    </Space>
  );
}

/** Dùng cùng dữ liệu lớp cho chi tiết hội viên và quản lý. */
export function ClassDetail({ management }) {
  const { classId } = useParams();
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'detail', classId],
    queryFn: () => getClass(classId),
    refetchInterval: (current) =>
      !management &&
      current.state.data?.data?.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT
        ? HOLD_REFRESH_MS
        : false,
  });

  return (
    <div className="scms-course-detail">
      <Link
        className="scms-course-detail__back"
        to={management ? ROUTES.MANAGE_CLASSES : ROUTES.OPEN_CLASSES}
      >
        <ArrowLeftOutlined aria-hidden />
        {management ? 'Về quản lý lớp' : 'Về danh sách lớp đang mở'}
      </Link>
      <ClassQueryState query={query}>
        {query.data?.data && <DetailContent item={query.data.data} management={management} />}
      </ClassQueryState>
    </div>
  );
}
