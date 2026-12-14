import { FeedbackEditor } from '../operations/FeedbackEditor';
import { StudentLink } from '@/pages/members/StudentLink';
import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  Alert,
  App,
  Button,
  Flex,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Typography,
} from 'antd';
import { useEffect, useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { ATTENDANCE_STATUS as STATUS, ATTENDANCE_STATUS_META } from '@/constants/attendance';
import { SCHEDULE_UI } from '@/constants/schedule';
import { usePermission } from '@/hooks/usePermission';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import {
  getSessionAttendance,
  recordSessionAttendance,
  unlockSessionAttendance,
} from '@/services/attendance.service';
import { formatDateTime } from '@/utils/format';
import { attendanceAccess, attendanceEntries } from './attendanceEditor';

const statusOption = (value) => ({ value, label: ATTENDANCE_STATUS_META[value].label });

function AttendanceTable({ items, recorded, changes, disabled, onChange }) {
  return (
    <Table
      rowKey={({ member }) => member.id}
      size="small"
      dataSource={items}
      pagination={false}
      scroll={{ y: 360 }}
      locale={{ emptyText: 'Không có hội viên trong danh sách buổi này' }}
      columns={[
        { title: 'Hội viên', render: (_, { member }) => <StudentLink member={member} /> },
        {
          title: 'Điểm danh',
          width: 175,
          render: (_, { member }) => {
            const previous = recorded[member.id];
            const excused = previous === STATUS.EXCUSED;
            return (
              <Select
                aria-label={`Điểm danh ${member.fullName}`}
                placeholder="Chưa điểm danh"
                style={{ width: '100%' }}
                value={changes[member.id] ?? previous}
                allowClear={!previous}
                disabled={disabled}
                onChange={(status) => onChange(member.id, status)}
                options={[
                  statusOption(STATUS.PRESENT),
                  { ...statusOption(STATUS.ABSENT), disabled: excused },
                  ...(excused ? [statusOption(STATUS.EXCUSED)] : []),
                ]}
              />
            );
          },
        },
      ]}
    />
  );
}

function UnlockForm({ unlock }) {
  return (
    <Form layout="vertical" onFinish={({ reason }) => unlock.mutate(reason.trim())}>
      <Form.Item
        name="reason"
        label="Lý do mở hạn sửa"
        rules={[{ required: true, whitespace: true }]}
      >
        <Input disabled={unlock.isPending} />
      </Form.Item>
      <Button htmlType="submit" loading={unlock.isPending}>
        Mở hạn sửa
      </Button>
    </Form>
  );
}

function useAttendanceClock() {
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), SCHEDULE_UI.REFRESH_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}

function AttendanceEditor({ data, onRefresh }) {
  const { can } = usePermission();
  const { message } = App.useApp();
  const [changes, setChanges] = useState({});
  const now = useAttendanceClock();
  const { session, items, attendance } = data;
  const access = attendanceAccess(session, now);
  const recorded = Object.fromEntries(attendance.map(({ memberId, status }) => [memberId, status]));
  const entries = attendanceEntries(items, recorded, changes);
  const save = useMutation({
    mutationFn: () => recordSessionAttendance(session.id, entries),
    onSuccess: async () => {
      await onRefresh();
      setChanges({});
      void message.success('Đã lưu điểm danh');
    },
  });
  const unlock = useMutation({
    mutationFn: (reason) => unlockSessionAttendance(session.id, reason),
    onSuccess: onRefresh,
  });
  const error = save.error ?? unlock.error;

  return (
    <Space orientation="vertical" style={{ width: '100%' }}>
      {access.message && <Alert type="info" showIcon title={access.message} />}
      {error && <Alert type="error" showIcon title={error.message} />}
      <AttendanceTable
        items={items}
        recorded={recorded}
        changes={changes}
        disabled={!access.editable || save.isPending}
        onChange={(id, status) => setChanges((current) => ({ ...current, [id]: status }))}
      />
      {access.locked && can(P.ATTENDANCE_MANAGE) && <UnlockForm unlock={unlock} />}
      <Flex justify="end" wrap gap="small">
        <FeedbackEditor data={data} />
        <Button
          type="primary"
          disabled={!access.editable || entries.length === 0}
          loading={save.isPending}
          onClick={() => save.mutate()}
        >
          Lưu điểm danh
        </Button>
      </Flex>
    </Space>
  );
}

/** Điểm danh theo danh sách và trạng thái của đúng buổi do máy chủ trả về. */
export function SessionAttendanceModal({ session, onClose }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.SCHEDULE, 'attendance', session.id],
    queryFn: () => getSessionAttendance(session.id),
  });
  const data = query.data?.data;

  return (
    <Modal
      open
      width={640}
      title="Điểm danh buổi học"
      footer={null}
      onCancel={onClose}
      mask={{ closable: false }}
    >
      <Typography.Paragraph type="secondary">
        {session.className} · {formatDateTime(session.startAt)}
      </Typography.Paragraph>
      <ClassQueryState query={query}>
        {data && <AttendanceEditor data={data} onRefresh={query.refetch} />}
      </ClassQueryState>
    </Modal>
  );
}
