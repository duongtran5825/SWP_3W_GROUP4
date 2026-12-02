import { CalendarOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { Empty, Pagination, Tag, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';
import { ClassEnrollmentActions } from './ClassEnrollmentActions';

function OpenClassRow({ item }) {
  const full = item.seatsRemaining === 0;
  return (
    <article className="scms-course-row" aria-labelledby={`open-class-${item.id}`}>
      <div className="scms-course-row__identity">
        {item.subject?.name && (
          <span className="scms-course-row__subject">{item.subject.name}</span>
        )}
        <Typography.Title level={3} id={`open-class-${item.id}`}>
          <Link to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}>
            {item.name}
          </Link>
        </Typography.Title>
        <div className="scms-course-row__context">
          <CalendarOutlined aria-hidden />
          {formatDate(item.startsOn)} đến {formatDate(item.endsOn)}
        </div>
        {item.room?.name && (
          <div className="scms-course-row__context">
            <EnvironmentOutlined aria-hidden />
            {item.room.name}
          </div>
        )}
        {item.coach?.fullName && (
          <div className="scms-course-row__context">HLV {item.coach.fullName}</div>
        )}
      </div>
      <div className="scms-course-row__fee">
        <Typography.Text type="secondary">Học phí cả khóa</Typography.Text>
        <strong>{Number(item.price) === 0 ? 'Miễn phí' : formatCurrency(item.price)}</strong>
        <Tag color={full ? 'orange' : 'green'}>
          {full ? 'Đã đủ chỗ' : `Còn ${item.seatsRemaining} chỗ`}
        </Tag>
      </div>
      <div className="scms-course-row__actions">
        <ClassEnrollmentActions item={item} compact />
      </div>
    </article>
  );
}

/** Hiển thị các lớp đang nhận đăng ký và dùng số trang server trả. */
export function OpenClassCards({ items, meta, params, onPage }) {
  if (!items.length) return <Empty description="Không có lớp đang mở phù hợp" />;

  return (
    <div className="scms-course-list">
      {items.map((item) => (
        <OpenClassRow key={item.id} item={item} />
      ))}
      <Pagination
        current={params.page}
        pageSize={params.pageSize}
        total={meta?.total ?? items.length}
        onChange={onPage}
        pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
        showSizeChanger
        hideOnSinglePage
      />
    </div>
  );
}
