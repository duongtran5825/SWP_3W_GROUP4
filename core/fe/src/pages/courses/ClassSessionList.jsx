import { ClockCircleOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { PERMISSIONS as P } from '@scms/shared';
import { Button, Card, Space, Table, Typography } from 'antd';
import { useState } from 'react';
import { DATE_FORMATS } from '@/constants';
import { SESSION_STATUS_META } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { canManageSession } from '@/utils/classSession';
import { formatDate, formatDateTime } from '@/utils/format';
import { CancelSessionModal } from './CancelSessionModal';
import { ClassStatusTag } from './ClassStatusTag';
import { RescheduleSessionModal } from './RescheduleSessionModal';

const BASE_COLUMNS = [
  { title: 'Buổi', render: (_, __, index) => index + 1 },
  { title: 'Bắt đầu', dataIndex: 'startAt', render: formatDateTime },
  {
    title: 'Kết thúc',
    dataIndex: 'endAt',
    render: (endAt) => formatDate(endAt, DATE_FORMATS.TIME),
  },
  {
    title: 'Trạng thái',
    dataIndex: 'status',
    render: (status) => <ClassStatusTag status={status} statuses={SESSION_STATUS_META} />,
  },
];

function buildActionColumn({ canReschedule, canCancel, onReschedule, onCancel }) {
  return {
    title: 'Thao tác',
    key: 'actions',
    width: 210,
    render: (_, session, index) => {
      if (!canManageSession(session)) {
        return <Typography.Text type="secondary">—</Typography.Text>;
      }
      const target = { session, index: index + 1 };
      return (
        <Space size="small" wrap>
          {canReschedule && (
            <Button
              type="link"
              size="small"
              icon={<ClockCircleOutlined />}
              onClick={() => onReschedule(target)}
            >
              Đổi giờ
            </Button>
          )}
          {canCancel && (
            <Button
              type="link"
              size="small"
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => onCancel(target)}
            >
              Hủy buổi
            </Button>
          )}
        </Space>
      );
    },
  };
}

function getSessionTableConfig({ management, can, onReschedule, onCancel }) {
  const canReschedule = management && can(P.CLASS_UPDATE);
  const canCancel = management && can(P.CLASS_DELETE);
  const hasActions = canReschedule || canCancel;
  return {
    scrollX: hasActions ? 720 : 500,
    columns: hasActions
      ? [...BASE_COLUMNS, buildActionColumn({ canReschedule, canCancel, onReschedule, onCancel })]
      : BASE_COLUMNS,
  };
}

/** Hiển thị lịch từng buổi; ở màn quản lý (S26) cho phép đổi giờ hoặc hủy từng buổi tương lai. */
export function ClassSessionList({ sessions = [], management = false, className }) {
  const { can } = usePermission();
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const { columns, scrollX } = getSessionTableConfig({
    management,
    can,
    onReschedule: setRescheduleTarget,
    onCancel: setCancelTarget,
  });

  return (
    <>
      <Card title="Lịch từng buổi">
        <Table
          rowKey="id"
          size="small"
          columns={columns}
          dataSource={sessions}
          pagination={false}
          scroll={{ x: scrollX }}
          locale={{ emptyText: 'Lớp chưa có buổi học' }}
        />
      </Card>
      <RescheduleSessionModal
        key={rescheduleTarget?.session?.id ?? 'reschedule'}
        target={rescheduleTarget}
        className={className}
        onClose={() => setRescheduleTarget(null)}
      />
      <CancelSessionModal
        key={cancelTarget?.session?.id ?? 'cancel'}
        target={cancelTarget}
        className={className}
        onClose={() => setCancelTarget(null)}
      />
    </>
  );
}
