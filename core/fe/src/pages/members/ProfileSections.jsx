import {
  Alert,
  App,
  Avatar,
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  Row,
  Space,
  Tag,
  Tooltip,
  Typography,
  Upload,
} from 'antd';
import { CameraOutlined, UserOutlined } from '@ant-design/icons';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { generatePath, Link } from 'react-router';
import { StatusTag } from '@/components/common/StatusTag';
import { QUERY_KEYS, ROUTES, USER_STATUS_META, VALIDATION } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { uploadCoachPhoto } from '@/services/training.service';
import { SPACING } from '@/theme/theme';
import { normalizeOwnProfilePayload } from '@/utils/account';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';
import { usePhoto } from './Portrait';

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/** Thẻ tổng quan tài khoản và số khóa học đã đăng ký (S1-45). */
export function ProfileSummary({ profile, courseSummary, showCourses }) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const client = useQueryClient();

  const avatarUrl = usePhoto(
    'avatar',
    undefined,
    Boolean(
      profile.avatarAvailable ?? profile.hasAvatar ?? profile.coachProfile?.avatarMime ?? true,
    ),
  );

  const uploadAvatar = useMutation({
    mutationFn: (file) => uploadCoachPhoto({ kind: 'avatar', file }),
    onError: (e) => message.error(e.message),
    onSuccess: async () => {
      await Promise.all(
        [
          ['coach-photo', user.id, 'avatar'],
          [...QUERY_KEYS.MEMBERS, 'me', user.id],
          ['training', user.id],
          ['coaches'],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
      message.success('Đã cập nhật ảnh đại diện');
    },
  });

  return (
    <Card className="scms-profile-card" variant="borderless">
      <div className="scms-profile-card__identity">
        <Upload
          accept="image/png,image/jpeg,image/webp"
          showUploadList={false}
          disabled={uploadAvatar.isPending}
          beforeUpload={(file) => {
            if (
              !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
              !file.size ||
              file.size > 2 * 1024 * 1024
            ) {
              message.error('Chọn ảnh JPG, PNG hoặc WebP tối đa 2 MB');
            } else {
              uploadAvatar.mutate(file);
            }
            return false;
          }}
        >
          <Tooltip title="Bấm để chọn ảnh đại diện từ máy tính">
            <div
              style={{
                position: 'relative',
                display: 'inline-block',
                cursor: 'pointer',
                marginBottom: 12,
              }}
            >
              <Avatar size={88} src={avatarUrl} className="scms-profile-card__avatar">
                {getInitials(profile.fullName) || <UserOutlined aria-hidden />}
              </Avatar>
              <Button
                type="primary"
                shape="circle"
                icon={<CameraOutlined />}
                size="small"
                loading={uploadAvatar.isPending}
                style={{
                  position: 'absolute',
                  bottom: 2,
                  right: 2,
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.25)',
                }}
              />
            </div>
          </Tooltip>
        </Upload>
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
        {showCourses && (
          <div>
            <Typography.Text type="secondary">Số khóa học đã đăng ký</Typography.Text>
            <Typography.Text strong>
              {courseSummary.enrolledCount} khóa
              {courseSummary.pendingCount > 0
                ? ` (${courseSummary.pendingCount} chờ thanh toán)`
                : ''}
            </Typography.Text>
          </div>
        )}
      </div>
    </Card>
  );
}

/** Danh sách các khóa học đã đăng ký hoặc đang chờ thanh toán của hội viên. */
export function ProfileEnrolledCourses({ courseSummary, loading }) {
  const items = [
    ...courseSummary.enrolledClasses.map((item) => ({
      ...item,
      badge: 'Đã đăng ký',
      color: 'green',
    })),
    ...courseSummary.pendingClasses.map((item) => ({
      ...item,
      badge: 'Chờ thanh toán',
      color: 'gold',
    })),
  ];
  return (
    <Card
      title={`Khóa học đã đăng ký (${courseSummary.enrolledCount})`}
      className="scms-profile-membership"
      loading={loading}
      extra={<Link to={ROUTES.OPEN_CLASSES}>Xem lớp đang mở</Link>}
    >
      {items.length === 0 ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Bạn chưa đăng ký khóa học nào." />
      ) : (
        <Space orientation="vertical" size="small" style={{ width: '100%' }}>
          {items.map((item) => (
            <div key={item.id} className="scms-profile-course-item">
              <Link to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}>
                <Typography.Text strong>{item.name}</Typography.Text>
              </Link>
              <Tag color={item.color}>{item.badge}</Tag>
            </div>
          ))}
        </Space>
      )}
    </Card>
  );
}

const NAME_RULES = [
  {
    required: true,
    whitespace: true,
    min: VALIDATION.NAME_MIN_LENGTH,
    max: VALIDATION.NAME_MAX_LENGTH,
    message: 'Nhập họ tên hợp lệ',
  },
];

const EMAIL_RULES = [
  { required: true, message: 'Nhập email' },
  { type: 'email', message: 'Email không hợp lệ' },
];

/** Form cập nhật họ tên, số điện thoại và email tài khoản hiện tại (S1-46). */
export function ProfileForm({ form, profile, mutation }) {
  return (
    <Card title="Thông tin cá nhân" className="scms-profile-form">
      {mutation.isError && (
        <Alert
          showIcon
          type="error"
          title={getApiOperationErrorMessage(mutation.error, 'cập nhật hồ sơ')}
          style={{ marginBottom: 16 }}
        />
      )}
      {profile.pendingEmail && (
        <Alert
          showIcon
          type="info"
          style={{ marginBottom: 16 }}
          title={`Đang chờ xác nhận email mới: ${profile.pendingEmail}`}
          action={
            profile.email && (
              <Button
                size="small"
                loading={mutation.isPending}
                onClick={() => mutation.mutate({ email: profile.email })}
              >
                Hủy yêu cầu
              </Button>
            )
          }
        />
      )}
      <Form
        form={form}
        layout="vertical"
        initialValues={profile}
        disabled={mutation.isPending}
        onFinish={(values) => {
          const { email, ...fields } = normalizeOwnProfilePayload(values);
          mutation.mutate(email === profile.email ? fields : { ...fields, email });
        }}
      >
        <Row gutter={SPACING.MD}>
          <Col xs={24} md={12}>
            <Form.Item name="fullName" label="Họ và tên" rules={NAME_RULES}>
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
        <Form.Item name="email" label="Email" rules={EMAIL_RULES}>
          <Input autoComplete="email" />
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
