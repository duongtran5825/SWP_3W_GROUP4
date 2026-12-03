import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Form, Input, Spin, Typography } from 'antd';
import { QUERY_KEYS, VALIDATION } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { getOwnProfile, updateOwnProfile } from '@/services/member.service';
import { useAuthStore } from '@/stores/authStore';

/** Hồ sơ tài khoản hiện tại; email được hiển thị ở chế độ chỉ đọc. */
export default function ProfilePage() {
  const { message } = App.useApp();
  const { permissions } = useAuth();
  const setProfile = useAuthStore((state) => state.setProfile);
  const client = useQueryClient();
  const query = useQuery({ queryKey: [...QUERY_KEYS.MEMBERS, 'me'], queryFn: getOwnProfile });
  const mutation = useMutation({
    mutationFn: updateOwnProfile,
    onSuccess: async ({ data }) => {
      setProfile({ user: data, permissions });
      client.setQueryData([...QUERY_KEYS.MEMBERS, 'me'], { success: true, data });
      await client.invalidateQueries({ queryKey: QUERY_KEYS.ME });
      void message.success('Đã cập nhật hồ sơ');
    },
  });
  return (
    <>
      <header className="scms-page-header">
        <Typography.Title level={2}>Hồ sơ cá nhân</Typography.Title>
      </header>
      <Card style={{ maxWidth: 720 }}>
        {query.isPending && <Spin tip="Đang tải hồ sơ…" />}
        {query.isError && (
          <Alert
            type="error"
            showIcon
            title="Không tải được hồ sơ"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        )}
        {query.data?.data && (
          <Form
            layout="vertical"
            initialValues={query.data.data}
            disabled={mutation.isPending}
            onFinish={({ fullName, phone }) =>
              mutation.mutate({ fullName: fullName.trim(), phone: phone?.trim() || null })
            }
          >
            <Form.Item
              name="fullName"
              label="Họ và tên"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  min: VALIDATION.NAME_MIN_LENGTH,
                  max: VALIDATION.NAME_MAX_LENGTH,
                  message: 'Nhập họ tên hợp lệ',
                },
              ]}
            >
              <Input autoComplete="name" />
            </Form.Item>
            <Form.Item name="email" label="Email">
              <Input disabled />
            </Form.Item>
            <Form.Item
              name="phone"
              label="Số điện thoại"
              rules={[{ pattern: VALIDATION.PHONE_PATTERN, message: 'Nhập số điện thoại hợp lệ' }]}
            >
              <Input autoComplete="tel" inputMode="tel" />
            </Form.Item>
            {mutation.error && <Alert type="error" showIcon title={mutation.error.message} />}
            <Button type="primary" htmlType="submit" loading={mutation.isPending}>
              Lưu thay đổi
            </Button>
          </Form>
        )}
      </Card>
    </>
  );
}
