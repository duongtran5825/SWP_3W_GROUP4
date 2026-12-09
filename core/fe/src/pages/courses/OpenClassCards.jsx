import { CalendarOutlined, EnvironmentOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { Card, Empty, Flex, Pagination, Tag } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';
import { ClassEnrollmentActions } from './ClassEnrollmentActions';
import './classList.css';

function ClassCardIdentity({ item }) {
  const full = item.seatsRemaining === 0;
  return (
    <div className="scms-class-card__identity">
      <div className="scms-class-card__topline">
        {item.subject?.name ? <Tag color="blue">{item.subject.name}</Tag> : <span />}
        <Tag color={full ? 'volcano' : 'green'}>
          {full ? 'Đã đủ chỗ' : `Còn ${item.seatsRemaining} chỗ`}
        </Tag>
      </div>
      <h3>
        <Link to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}>
          {item.name}
        </Link>
      </h3>
    </div>
  );
}

function ClassSeatProgress({ item }) {
  const capacity = Number(item.capacity) || 0;
  const enrolled = Number(item.enrolledCount) || 0;
  const held = Number(item.heldSeats) || 0;
  const bookedPercent = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0;
  const heldPercent =
    capacity > 0 ? Math.min(100 - bookedPercent, Math.round((held / capacity) * 100)) : 0;

  return (
    <div className="scms-class-card__capacity">
      <div className="scms-class-card__capacity-line">
        <span>
          <TeamOutlined aria-hidden />{' '}
          {item.seatsRemaining > 0 ? `Còn ${item.seatsRemaining} chỗ` : 'Hiện hết chỗ'}
        </span>
        <span className="scms-class-card__capacity-count">{capacity} chỗ</span>
      </div>
      <div className="scms-class-card__capacity-track" aria-hidden="true">
        <span style={{ width: `${bookedPercent}%` }} />
        {held > 0 && <span className="scms-class-card__held" style={{ width: `${heldPercent}%` }} />}
      </div>
      <div className="scms-class-card__capacity-legend">
        <span>
          <i aria-hidden />
          Sĩ số: {enrolled} học viên
        </span>
        {held > 0 && (
          <span>
            <i className="scms-class-card__held" aria-hidden />
            {held} đang giữ chỗ
          </span>
        )}
      </div>
    </div>
  );
}

function OpenClassCardItem({ item }) {
  const isFree = Number(item.price) === 0;
  return (
    <Card className="scms-class-card" title={<ClassCardIdentity item={item} />}>
      <div className="scms-class-card__summary">
        <div className="scms-class-card__schedule">
          <div className="scms-class-card__schedule-range">
            <span className="scms-class-card__schedule-icon">
              <CalendarOutlined aria-hidden />
            </span>
            <span>
              {formatDate(item.startsOn)} – {formatDate(item.endsOn)}
            </span>
          </div>
        </div>
        <div className="scms-class-card__details">
          {item.room?.name && (
            <div className="scms-class-card__meta">
              <EnvironmentOutlined aria-hidden />
              <span>{item.room.name}</span>
            </div>
          )}
          {item.coach?.fullName && (
            <div className="scms-class-card__meta">
              <UserOutlined aria-hidden />
              <span>HLV {item.coach.fullName}</span>
            </div>
          )}
          <div className="scms-class-card__price">
            <span className="scms-class-card__price-label">Học phí cả khóa</span>
            <span
              className={`scms-class-card__price-value${isFree ? ' scms-class-card__price-value--free' : ''}`}
            >
              {isFree ? 'Miễn phí' : formatCurrency(item.price)}
            </span>
          </div>
        </div>
      </div>
      <section className="scms-class-card__booking">
        <ClassSeatProgress item={item} />
        <ClassEnrollmentActions item={item} compact />
      </section>
    </Card>
  );
}

/** Hiển thị danh sách lớp mở theo lưới thẻ 3 cột chuẩn DESIGN.md và SWP391. */
export function OpenClassCards({ items, meta, params, onPage }) {
  if (!items.length) return <Empty description="Không có lớp đang mở phù hợp" />;

  return (
    <Flex vertical gap={24} style={{ width: '100%' }}>
      <div className="scms-class-grid">
        {items.map((item) => (
          <OpenClassCardItem key={item.id} item={item} />
        ))}
      </div>
      <Flex justify="end">
        <Pagination
          current={params.page}
          pageSize={params.pageSize}
          total={meta?.total ?? items.length}
          onChange={onPage}
          pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
          showSizeChanger
          hideOnSinglePage
        />
      </Flex>
    </Flex>
  );
}
