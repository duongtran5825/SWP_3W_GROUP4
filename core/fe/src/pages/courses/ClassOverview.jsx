import { ClassCover } from './ClassCover';
import './classOverview.css';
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
    <section className="scms-class-overview" aria-label="Thông tin khóa học">
      <div className="scms-class-overview__main">
        <ClassCover item={item} />
        <dl>
          {fields.map(({ key, label, children }) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{children ?? '—'}</dd>
            </div>
          ))}
        </dl>
      </div>
      {item.description && (
        <div className="scms-class-overview__description">
          <h3>Mô tả khóa học</h3>
          <p>{item.description}</p>
        </div>
      )}
    </section>
  );
}
