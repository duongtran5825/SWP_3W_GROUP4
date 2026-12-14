import { ArrowLeftOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Flex } from 'antd';
import { Link, useLocation, useParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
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
  const { state } = useLocation();
  const sourceId = classId || state?.copyFrom;
  const detail = useClassToEdit(sourceId);
  const lookups = useClassEditorOptions();
  const requests = [...Object.values(lookups), ...(sourceId ? [detail] : [])];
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
  const source = detail.data?.data;
  const props = classId ? { item: source } : { copyFrom: source };
  const options = Object.fromEntries(
    Object.entries(lookups).map(([key, query]) => [key, query.data]),
  );
  return <ClassEditorForm key={classId} {...props} options={options} />;
}

/** Màn tạo lớp và sửa lịch cho quyền quản lý lớp tương ứng. */
export default function ClassEditorPage() {
  const { classId } = useParams();
  return (
    <Flex vertical gap="large">
      <PageHeader
        title={classId ? 'Sửa lớp / đổi lịch' : 'Tạo lớp học'}
        subtitle="Thiết lập thông tin lớp học, bộ môn, phòng tập, huấn luyện viên và lịch buổi học."
        extra={
          <Link to={ROUTES.MANAGE_CLASSES}>
            <Button icon={<ArrowLeftOutlined />}>Quản lý lớp học</Button>
          </Link>
        }
      />
      <EditorContent classId={classId} />
    </Flex>
  );
}
