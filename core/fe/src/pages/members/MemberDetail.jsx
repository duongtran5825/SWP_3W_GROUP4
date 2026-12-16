import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Drawer, Spin, Tabs } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { getMember } from '@/services/member.service';
import { MemberCourseEnrollments } from './MemberCourseEnrollments';
import { MemberInfoView } from './MemberInfoView';

function EditProfileButton({ member, onEdit }) {
  if (!member || !onEdit) return null;
  return <Button onClick={() => onEdit(member)}>Sửa hồ sơ</Button>;
}

/** Chi tiết hội viên và các đăng ký khóa học được tải từ máy chủ (Màn S22 - Task S1-49). */
export function MemberDetail({ id, onEdit, onClose }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'detail', id],
    queryFn: () => getMember(id),
    enabled: Boolean(id),
  });

  const member = query.data?.data;
  const enrollments = member?.courseEnrollments ?? [];

  return (
    <Drawer
      className="scms-member-detail-drawer"
      open
      title={member?.fullName || 'Chi tiết hội viên'}
      size="min(780px, 100vw)"
      onClose={onClose}
      extra={<EditProfileButton member={member} onEdit={onEdit} />}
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
