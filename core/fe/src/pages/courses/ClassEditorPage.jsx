import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Flex, Typography } from 'antd';
import { Link, useParams } from 'react-router';
import { PageLoading } from '@/components/common/PageLoading';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { getClass } from '@/services/class.service';
import { ClassEditorForm } from './editor/ClassEditorForm';
import { EDITABLE_CLASS_STATUSES } from './editor/classEditorValues';
import { useClassEditorOptions } from './editor/useClassEditorOptions';

function useClassToEdit(classId) {
  return useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'detail', String(classId)],
    queryFn: () => getClass(classId),
    enabled: Boolean(classId),
  });
}

function EditorContent({ classId }) {
  const detail = useClassToEdit(classId);
  const lookups = useClassEditorOptions();
  const requests = [...Object.values(lookups), ...(classId ? [detail] : [])];
  const failed = requests.find((query) => query.isError);

  if (failed) {
    return (
      <Alert
        type="error"
        showIcon
        title={failed.error.message}
        action={<Button onClick={() => failed.refetch()}>Thử lại</Button>}
      />
    );
  }
  if (requests.some((query) => query.isPending)) return <PageLoading />;
  if (classId && !EDITABLE_CLASS_STATUSES.includes(detail.data.data.status)) {
    return <Alert type="warning" showIcon title="Chỉ có thể sửa lớp đang mở hoặc đóng đăng ký" />;
  }
  const options = Object.fromEntries(
    Object.entries(lookups).map(([key, query]) => [key, query.data]),
  );
  return <ClassEditorForm key={classId} item={detail.data?.data} options={options} />;
}

/** Màn tạo lớp và sửa lịch cho quyền quản lý lớp tương ứng. */
export default function ClassEditorPage() {
  const { classId } = useParams();
  return (
    <Flex vertical gap="large">
      <div>
        <Link to={ROUTES.MANAGE_CLASSES}>Quản lý lớp học</Link>
        <Typography.Title level={2}>
          {classId ? 'Sửa lớp / đổi lịch' : 'Tạo lớp học'}
        </Typography.Title>
      </div>
      <EditorContent classId={classId} />
    </Flex>
  );
}
