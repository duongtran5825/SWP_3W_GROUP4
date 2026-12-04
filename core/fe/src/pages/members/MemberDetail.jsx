import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Drawer, Spin, Tabs } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { getMember } from '@/services/member.service';
import { MemberCourseEnrollments } from './MemberCourseEnrollments';
import { MemberInfoView } from './MemberInfoView';

/** Chi tiết hội viên và các đăng ký khóa học được tải từ máy chủ (Màn S22 - Task S1-49). */
export function MemberDetail({ id, onClose }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'detail', id],
    queryFn: () => getMember(id),
    enabled: Boolean(id),
  });

  const member = query.data?.data;
  const enrollments = member?.courseEnrollments ?? [];

  return (
    <Drawer
      open
      title="Chi tiết hội viên"
      size="min(680px, 95vw)"
      onClose={onClose}
      destroyOnHidden
    >
      {query.isPending && <Spin tip="Đang tải thông tin…" />}
      {query.isError && (
        <Alert
          type="error"
          showIcon
          title="Không tải được hội viên"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      )}
      {member && (
        <Tabs
          defaultActiveKey="info"
          items={[
            {
              key: 'info',
              label: 'Thông tin cơ bản',
              children: <MemberInfoView member={member} />,
            },
            {
              key: 'enrollments',
              label: `Đăng ký khóa học (${enrollments.length})`,
              children: (
                <MemberCourseEnrollments enrollments={enrollments} loading={query.isFetching} />
              ),
            },
          ]}
        />
      )}
    </Drawer>
  );
}
