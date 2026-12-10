import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Form, Modal, Select } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { CATALOG_QUERY_KEYS, CATALOG_RESOURCES } from '@/services/catalog.service';
import { listTeachingSubjects, updateCoachSubjects } from '@/services/user.service';

/** Chọn bộ môn giảng dạy của tài khoản có quyền HLV. */
export function CoachSubjectsModal({ coach, onClose }) {
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const client = useQueryClient();
  const subjects = useQuery({
    queryKey: [...CATALOG_QUERY_KEYS.resource(CATALOG_RESOURCES.SUBJECTS), 'teaching-options'],
    queryFn: listTeachingSubjects,
  });
  const options = [
    ...new Map(
      [...(coach.subjects ?? []), ...(subjects.data?.data ?? [])].map(({ id, name }) => [
        id,
        { value: id, label: name },
      ]),
    ).values(),
  ];
  const save = useMutation({
    mutationFn: ({ subjectIds }) => updateCoachSubjects(coach.id, subjectIds ?? []),
    onSuccess: async ({ message: result }) => {
      await Promise.all(
        [QUERY_KEYS.USERS, QUERY_KEYS.CLASSES, ['coaches']].map((queryKey) =>
          client.invalidateQueries({ queryKey }),
        ),
      );
      void message.success(result);
      onClose();
    },
  });

  return (
    <Modal
      open
      title={`Chuyên môn của ${coach.fullName}`}
      onCancel={() => !save.isPending && onClose()}
      onOk={form.submit}
      okText="Lưu"
      cancelText="Hủy"
      confirmLoading={save.isPending}
      okButtonProps={{ disabled: !subjects.isSuccess }}
    >
      {subjects.isError && (
        <Alert
          showIcon
          type="error"
          title={subjects.error.message}
          action={<Button onClick={() => subjects.refetch()}>Thử lại</Button>}
        />
      )}
      {save.isError && <Alert showIcon type="error" title={save.error.message} />}
      <Form
        form={form}
        layout="vertical"
        disabled={save.isPending}
        initialValues={{ subjectIds: coach.subjects.map(({ id }) => id) }}
        onFinish={save.mutate}
      >
        <Form.Item name="subjectIds" label="Bộ môn được phân công dạy">
          <Select
            mode="multiple"
            loading={subjects.isPending}
            options={options}
            placeholder="Chọn bộ môn"
            showSearch={{ optionFilterProp: 'label' }}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}
