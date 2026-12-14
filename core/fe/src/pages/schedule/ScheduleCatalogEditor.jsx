import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Form, Input, Modal, Select, Switch } from 'antd';
import { VALIDATION } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import {
  CATALOG_QUERY_KEYS,
  CATALOG_RESOURCES,
  listActiveCatalogOptions,
  saveCatalogItem,
} from '@/services/catalog.service';

function RoomTypeFields({ item }) {
  const { can } = usePermission();
  const showSubjects = can(P.SUBJECT_READ);
  const resource = CATALOG_RESOURCES.SUBJECTS;
  const query = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(resource), 'active-options'],
    queryFn: () => listActiveCatalogOptions(resource),
    enabled: showSubjects,
  });
  const options = [
    ...new Map(
      [...(item.subjects ?? []), ...(query.data ?? [])].map(({ id, name }) => [
        id,
        { value: id, label: name },
      ]),
    ).values(),
  ];
  return (
    <>
      <Form.Item name="description" label="Chức năng / trang bị">
        <Input.TextArea />
      </Form.Item>
      {showSubjects && (
        <Form.Item
          name="subjectIds"
          label="Bộ môn dạy được"
          help={query.isError ? query.error.message : undefined}
        >
          <Select mode="multiple" loading={query.isPending} options={options} />
        </Form.Item>
      )}
      <Form.Item name="isSelfTrainingArea" label="Khu tự tập" valuePropName="checked">
        <Switch />
      </Form.Item>
    </>
  );
}

function FrameFields() {
  return (
    <>
      <Form.Item name="startTime" label="Giờ bắt đầu" rules={[{ required: true }]}>
        <Input type="time" />
      </Form.Item>
      <Form.Item
        name="endTime"
        label="Giờ kết thúc"
        dependencies={['startTime']}
        rules={[
          { required: true },
          ({ getFieldValue }) => ({
            async validator(_, value) {
              if (value && value <= getFieldValue('startTime')) {
                throw new Error('Giờ kết thúc phải sau giờ bắt đầu');
              }
            },
          }),
        ]}
      >
        <Input type="time" />
      </Form.Item>
    </>
  );
}

/** Thêm và sửa danh mục xếp lịch với dữ liệu theo từng loại. */
export function ScheduleCatalogEditor({ config, item, onClose }) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const save = useMutation({
    mutationFn: (values) =>
      saveCatalogItem(config.resource, item.id, { ...values, name: values.name.trim() }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: config.queryKey });
      void message.success('Đã lưu thông tin');
      onClose();
    },
  });

  return (
    <Modal
      open
      title={`${item.id ? 'Sửa' : 'Thêm'} ${config.title}`}
      okText="Lưu"
      cancelText="Hủy"
      confirmLoading={save.isPending}
      onOk={form.submit}
      onCancel={() => !save.isPending && onClose()}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          isActive: true,
          isSelfTrainingArea: false,
          ...item,
          subjectIds: item.subjects?.map(({ id }) => id),
        }}
        onFinish={save.mutate}
      >
        <Form.Item
          name="name"
          label="Tên"
          rules={[{ required: true, whitespace: true, min: VALIDATION.NAME_MIN_LENGTH }]}
        >
          <Input maxLength={VALIDATION.NAME_MAX_LENGTH} />
        </Form.Item>
        {config.resource === CATALOG_RESOURCES.ROOM_TYPES ? (
          <RoomTypeFields item={item} />
        ) : (
          <FrameFields />
        )}
        <Form.Item name="isActive" label="Đang hoạt động" valuePropName="checked">
          <Switch />
        </Form.Item>
      </Form>
      {save.isError && <Alert showIcon type="error" title={save.error.message} />}
    </Modal>
  );
}
