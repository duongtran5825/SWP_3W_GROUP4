import { PERMISSIONS as P } from '@scms/shared';
import { Button, Card, Empty, Flex, Modal, Pagination, Tag } from 'antd';
import { useState } from 'react';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { CLASS_STATUS, ENROLLMENT_STATUS, ENROLLMENT_STATUS_META } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { SPACING } from '@/theme/theme';
import { ClassCardSummary } from './ClassCardSummary';
import { ClassCancelAction } from './ClassCancelAction';
import { ClassDetailsDrawer } from './ClassDetail';
import { ClassEnrollmentActions } from './ClassEnrollmentActions';
import { ClassSeatProgress } from './ClassSeatProgress';
import { ClassStatusTag } from './ClassStatusTag';
import { ManageClassActions } from './ManageClassActions';
import { ManagedClassRoster } from './ManagedClassRoster';
import './classList.css';
import './classCardActions.css';
import './classRosterModal.css';

function ClassCardState({ item, asOf }) {
  const enrollment = item.enrollment?.status;
  if (enrollment === ENROLLMENT_STATUS.BOOKED) {
    return <ClassStatusTag status={enrollment} statuses={ENROLLMENT_STATUS_META} />;
  }
  if (item.status !== CLASS_STATUS.OPEN) return <ClassStatusTag status={item.status} />;
  const registrationEnd = Date.parse(item.registrationEndAt);
  if (registrationEnd <= asOf) {
    return <ClassStatusTag status="registrationEnded" statuses={registrationStatus} />;
  }
  return null;
}

function ClassCardIdentity({ item, path, onDetail, asOf }) {
  return (
    <div className="scms-class-card__identity">
      <div className="scms-class-card__topline">
        {item.subject?.name && <Tag color="blue">{item.subject.name}</Tag>}
        <ClassCardState item={item} asOf={asOf} />
      </div>
      <h3>
        {onDetail ? (
          <Link to={path} onClick={onDetail}>
            {item.name}
          </Link>
        ) : (
          item.name
        )}
      </h3>
    </div>
  );
}

const registrationStatus = { registrationEnded: { color: 'default', label: 'Hết hạn đăng ký' } };

function ClassCard({ item, management, onRoster, onDetails, renderActions, asOf }) {
  const { can } = usePermission();
  const route = management ? ROUTES.MANAGE_CLASS_DETAIL : ROUTES.OPEN_CLASS_DETAIL;
  const path = generatePath(route, { classId: String(item.id) });
  const openDetails = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onDetails(item);
  };
  return (
    <Card
      className="scms-class-card"
      title={
        <ClassCardIdentity
          item={item}
          path={path}
          onDetail={renderActions ? undefined : openDetails}
          asOf={asOf}
        />
      }
      extra={!renderActions && can(P.CLASS_READ_ALL) && <ManageClassActions item={item} menu />}
    >
      <ClassCardSummary item={item} />
      <section className="scms-class-card__booking">
        <ClassSeatProgress item={item} />
        {renderActions ? (
          renderActions(item)
        ) : (
          <>
            {!management && <ClassEnrollmentActions item={item} compact />}
            <div className="scms-class-card__actions">
              {!management && <ClassCancelAction item={item} />}
              {onRoster && <Button onClick={() => onRoster(item)}>Danh sách hội viên</Button>}
              <Link className="scms-class-card__detail" to={path} onClick={openDetails}>
                Chi tiết
              </Link>
            </div>
          </>
        )}
      </section>
    </Card>
  );
}

/** Danh sách thẻ dùng chung, với hành động riêng theo phạm vi quản lý hoặc đăng ký. */
export function ClassCards({ management, items, meta, params, onPage, renderActions, asOf }) {
  const { can } = usePermission();
  const [roster, setRoster] = useState(null);
  const [selected, setSelected] = useState(null);
  const canViewRoster = can(P.CLASS_READ_ALL);
  if (!items.length) return <Empty description="Không có lớp phù hợp" />;

  return (
    <Flex vertical gap={SPACING.LG}>
      <div className="scms-class-grid">
        {items.map((item) => (
          <ClassCard
            key={item.id}
            item={item}
            management={management}
            onRoster={canViewRoster ? setRoster : undefined}
            onDetails={setSelected}
            renderActions={renderActions}
            asOf={asOf}
          />
        ))}
      </div>
      <Flex justify="end">
        <Pagination
          current={params.page}
          pageSize={params.pageSize}
          total={meta?.total ?? items.length}
          onChange={onPage}
          pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
          showSizeChanger
          hideOnSinglePage
        />
      </Flex>
      {roster && (
        <Modal
          open
          title={`Danh sách hội viên · ${roster.name}`}
          width={900}
          className="scms-class-roster-modal"
          footer={null}
          onCancel={() => setRoster(null)}
        >
          <ManagedClassRoster classId={roster.id} embedded />
        </Modal>
      )}
      {selected && (
        <ClassDetailsDrawer
          selected={selected}
          management={management}
          onClose={() => setSelected(null)}
        />
      )}
    </Flex>
  );
}
