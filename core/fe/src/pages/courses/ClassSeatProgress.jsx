import { TeamOutlined } from '@ant-design/icons';

/** Số chỗ đã đăng ký, đang giữ và còn trống. */
export function ClassSeatProgress({ item }) {
  const capacity = Number(item.capacity) || 0;
  const enrolled = Number(item.enrolledCount) || 0;
  const held = Number(item.heldSeats) || 0;
  const bookedPercent = capacity > 0 ? Math.min(100, Math.round((enrolled / capacity) * 100)) : 0;
  const heldPercent =
    capacity > 0 ? Math.min(100 - bookedPercent, Math.round((held / capacity) * 100)) : 0;

  return (
    <div
      className="scms-class-card__capacity"
      data-full={item.seatsRemaining === 0}
      data-near={capacity > 0 && enrolled + held >= capacity * 0.8}
    >
      <div className="scms-class-card__capacity-line">
        <span>
          <TeamOutlined aria-hidden />{' '}
          {item.seatsRemaining > 0 ? `Còn ${item.seatsRemaining} chỗ` : 'Hiện hết chỗ'}
        </span>
        <span className="scms-class-card__capacity-count">{capacity} chỗ</span>
      </div>
      <div className="scms-class-card__capacity-track" aria-hidden="true">
        <span style={{ width: `${bookedPercent}%` }} />
        {held > 0 && (
          <span className="scms-class-card__held" style={{ width: `${heldPercent}%` }} />
        )}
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
