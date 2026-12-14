import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, DatePicker, Flex, Form, Input, Modal, Table } from 'antd';
import dayjs from 'dayjs';
import { DATE_FORMATS, QUERY_KEYS, TABLE, VIETNAM_TIME_ZONE } from '@/constants';
import { SCHEDULE_UI } from '@/constants/schedule';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  previewRoomMaintenance,
  saveRoomMaintenance,
} from '@/services/catalog.service';
import { formatDateTime } from '@/utils/format';

const reasonMaxLength = 500;
const vietnamIso = (date) =>
  dayjs
    .tz(date.startOf('minute').format(SCHEDULE_UI.DATETIME_PATTERN), VIETNAM_TIME_ZONE)
    .toISOString();

const sessionColumns = [
  { title: 'Lớp', dataIndex: ['gymClass', 'name'] },
  { title: 'Bắt đầu', dataIndex: 'startAt', render: formatDateTime },
  { title: 'Kết thúc', dataIndex: 'endAt', render: formatDateTime },
];

function MaintenancePreview({ sessions }) {
  if (!sessions.length)
    return <Alert type="success" showIcon title="Khung giờ bảo trì không trùng lịch học." />;

  return (
    <Flex vertical gap="small">
      <Alert
        type="warning"
        showIcon
        title="Bảo trì trùng lịch học. Vui lòng chọn khung giờ khác."
      />
      <Table
        rowKey="id"
        size="small"
        columns={sessionColumns}
        dataSource={sessions}
        pagination={{ pageSize: TABLE.DEFAULT_PAGE_SIZE, hideOnSinglePage: true }}
      />
    </Flex>
  );
}

function useMaintenance(roomId, onClose) {
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const preview = useMutation({ mutationFn: (range) => previewRoomMaintenance(roomId, range) });
  const save = useMutation({
    mutationFn: ({ reason }) =>
      saveRoomMaintenance(roomId, {
        ...preview.variables,
        reason: reason.trim(),
      }),
    onError: () => preview.reset(),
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
  };
  return { preview, save, reset };
}

/** Chỉ áp dụng khung giờ đã kiểm tra và không trùng buổi học. */
export function RoomMaintenanceModal({ room, onClose }) {
  const [form] = Form.useForm();
  const { preview, save, reset } = useMaintenance(room.id, onClose);
  const handlePreview = async () => {
    const values = await form.validateFields(['dates']).catch(() => null);
    if (!values) return;
    const [start, end] = values.dates;
    reset();
    preview.mutate({ startAt: vietnamIso(start), endAt: vietnamIso(end) });
  };
  const busy = preview.isPending || save.isPending;
  const error = save.error ?? preview.error;
  const canSave = preview.isSuccess && preview.data.data.length === 0 && !busy;
  return (
    <Modal
      open
      width={900}
      title={`Bảo trì · ${room.name}`}
      okText="Áp dụng kế hoạch"
      cancelText="Đóng"
      okButtonProps={{ disabled: !canSave }}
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
          onFinish={(values) => canSave && save.mutate(values)}
        >
          <Form.Item
            name="dates"
            label="Khoảng bảo trì (giờ Việt Nam)"
            rules={[{ required: true }]}
          >
            <DatePicker.RangePicker
              showTime={{ format: 'HH:mm' }}
              format={DATE_FORMATS.DATE_TIME}
              onChange={reset}
            />
          </Form.Item>
          <Form.Item name="reason" label="Lý do" rules={[{ required: true, whitespace: true }]}>
            <Input.TextArea maxLength={reasonMaxLength} />
          </Form.Item>
          <Button onClick={handlePreview} loading={preview.isPending}>
            Xem buổi bị ảnh hưởng
          </Button>
        </Form>
        {preview.isSuccess && <MaintenancePreview sessions={preview.data.data} />}
      </Flex>
    </Modal>
  );
}
