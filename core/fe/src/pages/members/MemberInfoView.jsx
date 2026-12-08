import { Descriptions, Space, Tag } from 'antd';
import { StatusTag } from '@/components/common/StatusTag';
import { USER_STATUS, USER_STATUS_META } from '@/constants';
import { formatDateTime } from '@/utils/format';

function EmailVerificationStatus({ member }) {
  if (!member.email) return '—';
  if (member.emailVerifiedAt) {
    return (
      <Space wrap>
        {member.email}
        <Tag color="green">Đã xác minh</Tag>
      </Space>
    );
  }
  return (
    <Space wrap>
      {member.email}
      <Tag color="orange">Chưa xác minh</Tag>
    </Space>
  );
}

/** Thông tin cơ bản của hội viên (Màn S22 - Task S1-49). */
export function MemberInfoView({ member }) {
  const items = [
    { key: 'id', label: 'Mã hội viên', children: member.id },
    { key: 'fullName', label: 'Họ và tên', children: member.fullName },
    {
      key: 'email',
      label: 'Email',
      children: <EmailVerificationStatus member={member} />,
    },
    { key: 'phone', label: 'Số điện thoại', children: member.phone || '—' },
    {
      key: 'status',
      label: 'Trạng thái tài khoản',
      children: <StatusTag value={member.status || USER_STATUS.ACTIVE} meta={USER_STATUS_META} />,
    },
    ...(member.createdAt
      ? [{ key: 'createdAt', label: 'Ngày tạo', children: formatDateTime(member.createdAt) }]
      : []),
  ];

  return <Descriptions column={1} bordered items={items} />;
}
