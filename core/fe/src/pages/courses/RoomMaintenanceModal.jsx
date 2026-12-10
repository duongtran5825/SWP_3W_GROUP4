import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, DatePicker, Flex, Form, Input, Modal, Select, Table } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { DATE_FORMATS, QUERY_KEYS, VIETNAM_TIME_ZONE } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  previewRoomMaintenance,
  saveRoomMaintenance,
} from '@/services/catalog.service';
import { formatDateTime } from '@/utils/format';

const reasonMaxLength = 500;
const cancelled = 'cancel';
const vietnamIso = (date) =>
  dayjs.tz(date.format(SCHEDULE_UI.DATETIME_PATTERN), VIETNAM_TIME_ZONE).toISOString();

function MaintenanceSessions({ items, assignments, onAssignment, busy }) {
  const columns = [
    { title: 'Lớp', dataIndex: ['gymClass', 'name'] },
    { title: 'Buổi học', dataIndex: 'startAt', render: formatDateTime },
    {
      title: 'Xử lý',
      key: 'resolution',
      render: (_, session) => (
        <Select
          aria-label={`Xử lý buổi ${session.gymClass.name} ${formatDateTime(session.startAt)}`}
          placeholder="Chọn cách xử lý"
          style={{ width: 210 }}
          disabled={busy}
          value={assignments[session.id]}
          onChange={(value) => onAssignment(session.id, value)}
          options={[
            ...session.suggestions.map(({ id, name }) => ({ value: id, label: name })),
            { value: cancelled, label: 'Hủy buổi học' },
          ]}
        />
      ),
    },
  ];
  return (
    <Table
      rowKey="id"
      columns={columns}
      dataSource={items}
      pagination={false}
      scroll={{ x: 560 }}
    />
  );
}

function useMaintenance(roomId, onClose) {
  const [assignments, setAssignments] = useState({});
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const preview = useMutation({ mutationFn: (range) => previewRoomMaintenance(roomId, range) });
  const sessions = preview.data?.data ?? [];
  const complete = preview.isSuccess && sessions.every(({ id }) => assignments[id] !== undefined);
  const save = useMutation({
    mutationFn: ({ reason }) =>
      saveRoomMaintenance(roomId, {
        ...preview.variables,
        reason: reason.trim(),
        assignments: sessions.map(({ id }) => ({
          sessionId: id,
          roomId: assignments[id] === cancelled ? null : assignments[id],
        })),
      }),
    onSuccess: async () => {
      await Promise.all(
        [
          QUERY_KEYS.CLASSES,
          QUERY_KEYS.SCHEDULE,
          CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.ROOMS),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
      void message.success('Đã lưu kế hoạch bảo trì');
      onClose();
    },
  });
  const reset = () => {
    preview.reset();
    save.reset();
    setAssignments({});
  };
  return { preview, save, sessions, complete, assignments, setAssignments, reset };
}

/** Xem trước ảnh hưởng và xác nhận cách xử lý từng buổi trước khi lưu bảo trì. */
export function RoomMaintenanceModal({ room, onClose }) {
  const [form] = Form.useForm();
  const { preview, save, sessions, complete, assignments, setAssignments, reset } = useMaintenance(
    room.id,
    onClose,
  );
  const handlePreview = async () => {
    const values = await form.validateFields(['dates']).catch(() => null);
    if (!values) return;
    const [start, end] = values.dates;
    reset();
    preview.mutate({ startAt: vietnamIso(start), endAt: vietnamIso(end) });
  };
  const busy = preview.isPending || save.isPending;
  const error = save.error ?? preview.error;
  return (
    <Modal
      open
      width={900}
      title={`Bảo trì · ${room.name}`}
      okText="Áp dụng kế hoạch"
      cancelText="Đóng"
      okButtonProps={{ disabled: busy || !complete }}
      confirmLoading={save.isPending}
      onOk={form.submit}
      onCancel={() => !save.isPending && onClose()}
    >
      <Flex vertical gap="middle">
        {error && <Alert type="error" showIcon title={error.message} />}
        <Form
          form={form}
          layout="vertical"
          disabled={busy}
          onFinish={(values) => complete && !busy && save.mutate(values)}
        >
          <Form.Item
            name="dates"
            label="Khoảng bảo trì (giờ Việt Nam)"
            rules={[{ required: true }]}
          >
            <DatePicker.RangePicker showTime format={DATE_FORMATS.DATE_TIME} onChange={reset} />
          </Form.Item>
          <Form.Item name="reason" label="Lý do" rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea maxLength={reasonMaxLength} />
          </Form.Item>
          <Button onClick={handlePreview} loading={preview.isPending}>
            Xem buổi bị ảnh hưởng
          </Button>
        </Form>
        {preview.isSuccess && (
          <MaintenanceSessions
            items={sessions}
            assignments={assignments}
            busy={busy}
            onAssignment={(id, value) =>
              setAssignments((previous) => ({ ...previous, [id]: value }))
            }
          />
        )}
      </Flex>
    </Modal>
  );
}
