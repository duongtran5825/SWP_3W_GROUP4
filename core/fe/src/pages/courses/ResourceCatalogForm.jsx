import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Form, Input, InputNumber, Modal, Select } from 'antd';
import { VALIDATION } from '@/constants';
import { CATALOG_QUERY_KEYS, listRoomTypes } from '@/services/catalog.service';

const DESCRIPTION_MAX_LENGTH = 500;

function RoomTypeField({ item }) {
  const query = useQuery({ queryKey: CATALOG_QUERY_KEYS.roomTypes, queryFn: listRoomTypes });
  const options = (query.data?.data ?? [])
    .filter((type) => type.isActive)
    .map((type) => ({ value: type.id, label: type.name }));
  if (item.roomTypeId && !options.some((type) => type.value === item.roomTypeId)) {
    options.push({
      value: item.roomTypeId,
      label: item.roomType?.name ?? 'Loại phòng hiện tại',
      disabled: true,
    });
  }

  return (
    <>
      {query.isError && (
        <Alert
          type="error"
          showIcon
          title="Không tải được loại phòng"
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      )}
      <Form.Item
        name="roomTypeId"
        label="Loại phòng"
        rules={[{ required: !item.id, message: 'Chọn loại phòng' }]}
      >
        <Select options={options} loading={query.isFetching} placeholder="Chọn loại phòng" />
      </Form.Item>
      <Form.Item
        name="capacity"
        label="Sức chứa"
        rules={[
          { required: true, type: 'integer', min: 1, message: 'Nhập số người là số nguyên dương' },
        ]}
      >
        <InputNumber min={1} />
      </Form.Item>
    </>
  );
}

function catalogValues({ name, description, capacity, roomTypeId, sessionCount }, item, isRoom) {
  const values = { name: name.trim(), description: description?.trim() || null };
  if (isRoom) {
    values.capacity = capacity;
    if (roomTypeId && roomTypeId !== item.roomTypeId) values.roomTypeId = roomTypeId;
  }
  if (!isRoom) values.sessionCount = sessionCount ?? null;
  return values;
}

/** Gửi các trường được phép sửa, giữ việc ngừng hoạt động cho thao tác riêng. */
export function ResourceCatalogForm({ item, singular, isRoom, mutation, onClose }) {
  const [form] = Form.useForm();
  const submit = (values) =>
    mutation.mutate({ id: item.id, values: catalogValues(values, item, isRoom) });
  return (
    <Modal
      open
      title={`${item.id ? 'Sửa' : 'Thêm'} ${singular}`}
      onOk={() => form.submit()}
      onCancel={() => !mutation.isPending && onClose()}
      okText="Lưu"
      cancelText="Hủy"
      confirmLoading={mutation.isPending}
      closable={!mutation.isPending}
      keyboard={!mutation.isPending}
      mask={{ closable: !mutation.isPending }}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={item}
        disabled={mutation.isPending}
        scrollToFirstError={{ focus: true }}
        onFinish={submit}
      >
        <Form.Item
          name="name"
          label={`Tên ${singular}`}
          rules={[
            {
              required: true,
              whitespace: true,
              min: VALIDATION.NAME_MIN_LENGTH,
              max: VALIDATION.NAME_MAX_LENGTH,
              transform: (value) => value?.trim(),
              message: `Nhập tên từ ${VALIDATION.NAME_MIN_LENGTH} đến ${VALIDATION.NAME_MAX_LENGTH} ký tự`,
            },
          ]}
        >
          <Input maxLength={VALIDATION.NAME_MAX_LENGTH} />
        </Form.Item>
        {isRoom ? (
          <RoomTypeField item={item} />
        ) : (
          <Form.Item
            name="sessionCount"
            label="Số buổi mỗi khóa"
            extra="Áp dụng khi tạo lớp mới. Để trống nếu bộ môn chưa tổ chức lớp."
            rules={[{ type: 'integer', min: 1, message: 'Số buổi phải là số nguyên dương' }]}
          >
            <InputNumber min={1} placeholder="Ví dụ 8" style={{ width: '100%' }} />
          </Form.Item>
        )}
        <Form.Item name="description" label="Mô tả">
          <Input.TextArea maxLength={DESCRIPTION_MAX_LENGTH} />
        </Form.Item>
        {mutation.error && <Alert type="error" showIcon title={mutation.error.message} />}
      </Form>
    </Modal>
  );
}
