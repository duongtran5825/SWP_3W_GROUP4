import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Avatar, Button, Card, Col, Empty, Form, Input, Row, Space, Tag, Typography } from 'antd';
import { useEffect } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusTag } from '@/components/common/StatusTag';
import { QUERY_KEYS, USER_STATUS_META, VALIDATION } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { getOwnProfile, updateOwnProfile } from '@/services/member.service';
import { useAuthStore } from '@/stores/authStore';
import { SPACING } from '@/theme/theme';

function ProfileSummary({ profile }) {
  return (
    <Card className="scms-profile-card" variant="borderless">
      <div className="scms-profile-card__identity">
        <Avatar size={88} className="scms-profile-card__avatar">
          {profile.fullName?.slice(0, 1)?.toUpperCase()}
        </Avatar>
        <Typography.Title level={3}>{profile.fullName}</Typography.Title>
        <Space wrap>
          {profile.role?.name && <Tag color="blue">{profile.role.name}</Tag>}
          {profile.status && <StatusTag value={profile.status} meta={USER_STATUS_META} />}
        </Space>
      </div>
      <div className="scms-profile-card__details">
        <div>
          <Typography.Text type="secondary">Email</Typography.Text>
          <Typography.Text strong>{profile.email || 'Chưa cập nhật'}</Typography.Text>
        </div>
        <div>
          <Typography.Text type="secondary">Số điện thoại</Typography.Text>
          <Typography.Text strong>{profile.phone || 'Chưa cập nhật'}</Typography.Text>
        </div>
      </div>
    </Card>
  );
}

function ProfileForm({ form, profile, mutation }) {
  return (
    <Card title="Thông tin cá nhân" className="scms-profile-form">
      {mutation.error && (
        <Alert showIcon type="error" title={mutation.error.message} style={{ marginBottom: 16 }} />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={profile}
        disabled={mutation.isPending}
        onFinish={({ fullName, phone }) =>
          mutation.mutate({ fullName: fullName.trim(), phone: phone?.trim() || null })
        }
      >
        <Row gutter={SPACING.MD}>
          <Col xs={24} md={12}>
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
              <Input autoComplete="name" maxLength={VALIDATION.NAME_MAX_LENGTH} />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="phone"
              label="Số điện thoại"
              rules={[{ pattern: VALIDATION.PHONE_PATTERN, message: 'Nhập số điện thoại hợp lệ' }]}
            >
              <Input autoComplete="tel" inputMode="tel" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="email" label="Email">
          <Input disabled />
        </Form.Item>
        <Space>
          <Button type="primary" htmlType="submit" loading={mutation.isPending}>
            Lưu thay đổi
          </Button>
          <Button
            onClick={() => {
              form.setFieldsValue(profile);
              mutation.reset();
            }}
          >
            Hủy thay đổi
          </Button>
        </Space>
      </Form>
    </Card>
  );
}

/** Hồ sơ tài khoản hiện tại theo bố cục hai cột của SWP391_Cu. */
export default function ProfilePage() {
  const { message } = App.useApp();
  const { permissions } = useAuth();
  const setProfile = useAuthStore((state) => state.setProfile);
  const client = useQueryClient();
  const [form] = Form.useForm();
  const query = useQuery({ queryKey: [...QUERY_KEYS.MEMBERS, 'me'], queryFn: getOwnProfile });
  const profile = query.data?.data;
  const mutation = useMutation({
    mutationFn: updateOwnProfile,
    onSuccess: async ({ data }) => {
      setProfile({ user: data, permissions });
      client.setQueryData([...QUERY_KEYS.MEMBERS, 'me'], { success: true, data });
      await client.invalidateQueries({ queryKey: QUERY_KEYS.ME });
      void message.success('Đã cập nhật hồ sơ');
    },
  });

  useEffect(() => {
    if (profile) form.setFieldsValue(profile);
  }, [form, profile]);

  return (
    <>
      <PageHeader title="Hồ sơ cá nhân" subtitle="Thông tin tài khoản cá nhân" />
      {query.isError ? (
        <Alert
          type="error"
          showIcon
          title="Không tải được hồ sơ"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      ) : (
        <Row gutter={[SPACING.LG, SPACING.LG]}>
          <Col xs={24} lg={8}>
            {query.isPending ? (
              <Card loading />
            ) : profile ? (
              <ProfileSummary profile={profile} />
            ) : (
              <Empty description="Không tìm thấy hồ sơ tài khoản." />
            )}
          </Col>
          <Col xs={24} lg={16}>
            {profile && <ProfileForm form={form} profile={profile} mutation={mutation} />}
          </Col>
        </Row>
      )}
    </>
  );
}
