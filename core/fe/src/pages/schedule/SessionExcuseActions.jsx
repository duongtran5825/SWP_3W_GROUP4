import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Popconfirm, Space, Typography } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { ATTENDANCE_STATUS } from '@/constants/attendance';
import { ENROLLMENT_STATUS, SESSION_STATUS } from '@/constants/schedule';
import { usePermission } from '@/hooks/usePermission';
import { cancelOwnSessionExcuse, excuseOwnSession } from '@/services/attendance.service';
import { formatDateTime } from '@/utils/format';

function getExcuseAction(session) {
  if (session.attendanceStatus === ATTENDANCE_STATUS.EXCUSED)
    return {
      label: 'Hủy xin nghỉ',
      available: session.canCancelExcuse,
      submit: cancelOwnSessionExcuse,
    };
  return {
    label: 'Xin nghỉ buổi này',
    shortLabel: 'Báo nghỉ',
    description: 'Yêu cầu chỉ áp dụng cho buổi đã chọn.',
    available: session.canExcuse,
    submit: excuseOwnSession,
  };
}

function ExcuseButton({ action, save, compact }) {
  return (
    <Popconfirm
      title={`${action.label}?`}
      description={action.description}
      okText="Xác nhận"
      cancelText="Quay lại"
      onConfirm={() => save.mutate()}
    >
      <Button
        type={compact ? 'default' : 'primary'}
        size={compact ? 'small' : 'middle'}
        loading={save.isPending}
      >
        {compact ? (action.shortLabel ?? action.label) : action.label}
      </Button>
    </Popconfirm>
  );
}

function ExcuseDeadline({ session }) {
  if (
    session.enrollmentStatus !== ENROLLMENT_STATUS.BOOKED ||
    session.status !== SESSION_STATUS.SCHEDULED ||
    session.attendanceStatus === ATTENDANCE_STATUS.EXCUSED ||
    !session.excuseDeadline
  )
    return null;
  return (
    <Typography.Text type="secondary">
      Hạn xin nghỉ {formatDateTime(session.excuseDeadline)}
    </Typography.Text>
  );
}

/** Xin nghỉ theo đúng buổi và làm mới lịch, kể cả khi quay lại từ lịch sử điểm danh. */
export function SessionExcuseActions({ session, compact = false }) {
  const { can } = usePermission();
  const { message } = App.useApp();
  const client = useQueryClient();
  const action = getExcuseAction(session);
  const save = useMutation({
    mutationFn: () => action.submit(session.id),
    onError: (error) => {
      if (compact) void message.error(error.message);
    },
    onSuccess: async (response) => {
      await Promise.all([
        client.invalidateQueries({ queryKey: [...QUERY_KEYS.SCHEDULE, 'week', 'own'] }),
        client.invalidateQueries({ queryKey: ['attendance', 'history'] }),
      ]);
      void message.success(response.message);
    },
  });
  const button =
    can(P.CLASS_CANCEL_SELF) && action.available ? (
      <ExcuseButton action={action} save={save} compact={compact} />
    ) : null;
  if (compact) return button;

  return (
    <Space orientation="vertical" style={{ width: '100%', marginTop: 16 }}>
      {save.error && <Alert type="error" showIcon title={save.error.message} />}
      <ExcuseDeadline session={session} />
      {button}
    </Space>
  );
}
