import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Descriptions, Drawer, Empty, List, Spin, Tag } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { getMember } from '@/services/member.service';

/** Chi tiết hội viên và lịch sử đăng ký được tải từ máy chủ. */
export function MemberDetail({ id, onClose }) {
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'detail', id],
    queryFn: () => getMember(id),
  });
  const member = query.data?.data;
  return (
    <Drawer open title="Chi tiết hội viên" size="min(600px, 95vw)" onClose={onClose}>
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
        <>
          <Descriptions
            column={1}
            items={[
              { key: 'name', label: 'Họ và tên', children: member.fullName },
              { key: 'phone', label: 'Số điện thoại', children: member.phone || '—' },
              { key: 'email', label: 'Email', children: member.email || '—' },
              {
                key: 'status',
                label: 'Tài khoản',
                children: (
                  <Tag color={member.status === 'ACTIVE' ? 'green' : 'default'}>
                    {member.status === 'ACTIVE' ? 'Hoạt động' : 'Ngừng hoạt động'}
                  </Tag>
                ),
              },
            ]}
          />
          <h3>Đăng ký lớp</h3>
          <List
            dataSource={member.courseEnrollments ?? []}
            locale={{ emptyText: <Empty description="Chưa có đăng ký lớp" /> }}
            renderItem={(item) => (
              <List.Item>
                <List.Item.Meta
                  title={item.gymClass?.name ?? 'Lớp học'}
                  description={item.status}
                />
              </List.Item>
            )}
          />
        </>
      )}
    </Drawer>
  );
}
