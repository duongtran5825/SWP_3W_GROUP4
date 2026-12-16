import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Drawer, Space } from 'antd';
import { Link, useLocation, useParams } from 'react-router';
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
const scheduleBackLabels = {
  own: 'Về lịch tập',
  teaching: 'Về lịch dạy',
  management: 'Về lịch trung tâm',
};

function DetailContent({ item, management, teaching, embedded = false }) {
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      {!embedded && (
        <PageHeader title={item.name} extra={management && <ManageClassActions item={item} />} />
      )}
      <ClassOverview item={item} />
      {management || teaching ? (
        <>
          <ClassSessionList sessions={item.sessions} />
          <ManagedClassRoster classId={item.id} />
        </>
      ) : embedded ? (
        <ClassSessionList sessions={item.sessions} />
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

function useClassDetail(classId, watchHold) {
  return useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'detail', String(classId)],
    queryFn: () => getClass(classId),
    refetchInterval: ({ state }) =>
      watchHold && state.data?.data?.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT
        ? HOLD_REFRESH_MS
        : false,
  });
}

/** Hiển thị chi tiết bên cạnh lưới lớp, giữ nguyên bộ lọc danh sách khi đóng. */
export function ClassDetailsDrawer({ selected, management, onClose }) {
  const query = useClassDetail(selected.id, !management);
  const current = query.data?.data;
  return (
    <Drawer
      open
      className="scms-class-details-drawer"
      title={current?.name ?? selected.name}
      size="min(960px, 100vw)"
      onClose={onClose}
      extra={management && current && <ManageClassActions item={current} menu />}
      footer={!management && current && <ClassEnrollmentActions item={current} compact />}
    >
      <ClassQueryState query={query}>
        {current && <DetailContent item={current} management={management} embedded />}
      </ClassQueryState>
    </Drawer>
  );
}

function classBackLink({ management, teaching, state }) {
  const scope = teaching ? 'teaching' : management ? 'management' : 'own';
  if (teaching || state?.scheduleKind === scope) {
    return { path: ROUTES.SCHEDULE, label: scheduleBackLabels[scope], state };
  }
  return management
    ? { path: ROUTES.MANAGE_CLASSES, label: 'Về quản lý lớp' }
    : { path: ROUTES.OPEN_CLASSES, label: 'Về danh sách lớp đang mở' };
}

/** Dùng cùng dữ liệu lớp cho hội viên, HLV phụ trách và quản lý. */
export function ClassDetail({ management, teaching }) {
  const { classId } = useParams();
  const { state } = useLocation();
  const back = classBackLink({ management, teaching, state });
  const query = useClassDetail(classId, !management && !teaching);

  return (
    <div className="scms-course-detail">
      <Link className="scms-course-detail__back" to={back.path} state={back.state}>
        <ArrowLeftOutlined aria-hidden />
        {back.label}
      </Link>
      <ClassQueryState query={query}>
        {query.data?.data && (
          <DetailContent item={query.data.data} management={management} teaching={teaching} />
        )}
      </ClassQueryState>
    </div>
  );
}
