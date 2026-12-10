import { Card, Descriptions, Typography } from 'antd';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/format';
import { ClassStatusTag } from './ClassStatusTag';

/** Giá, lịch và số chỗ đều dùng dữ liệu của lớp do server trả về. */
export function ClassOverview({ item }) {
  const fields = [
    { key: 'subject', label: 'Bộ môn', children: item.subject?.name },
    { key: 'instructor', label: 'Huấn luyện viên', children: item.coach?.fullName },
    { key: 'room', label: 'Phòng tập', children: item.room?.name },
    {
      key: 'dates',
      label: 'Thời gian học',
      children: `${formatDate(item.startsOn)} đến ${formatDate(item.endsOn)}`,
    },
    { key: 'price', label: 'Học phí cả khóa', children: formatCurrency(item.price) },
    { key: 'seats', label: 'Chỗ còn lại', children: `${item.seatsRemaining}/${item.capacity}` },
    { key: 'held', label: 'Đang giữ chỗ', children: item.heldSeats ?? 0 },
    {
      key: 'registration',
      label: 'Thời gian đăng ký',
      children: `${formatDateTime(item.registrationStartAt)} đến ${formatDateTime(item.registrationEndAt)}`,
    },
    { key: 'status', label: 'Trạng thái', children: <ClassStatusTag status={item.status} /> },
  ];

  return (
    <Card>
      <Descriptions bordered column={{ xs: 1, sm: 2, xl: 3 }} items={fields} />
      {item.description && (
        <div style={{ marginTop: 16 }}>
          <Typography.Title level={5}>Mô tả khóa học</Typography.Title>
          <Typography.Paragraph style={{ marginBottom: 0 }}>
            {item.description}
          </Typography.Paragraph>
        </div>
      )}
    </Card>
  );
}
