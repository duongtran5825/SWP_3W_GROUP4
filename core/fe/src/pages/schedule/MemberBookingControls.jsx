import { CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { Button, Flex, Typography } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { ENROLLMENT_STATUS } from '@/constants/classes';

/** Hành động hoặc trạng thái của lớp trong ngăn đăng ký. */
export function BookingDrawerAction({ row, onSelect }) {
  if (row.canEnroll) {
    return (
      <Button block type="primary" onClick={() => onSelect({ row, paid: false, cancel: false })}>
        Đăng ký hộ
      </Button>
    );
  }
  const booked = row.enrollment?.status === ENROLLMENT_STATUS.BOOKED;
  return (
    <div
      className={`scms-booking-availability ${booked ? 'scms-booking-availability--booked' : ''}`}
      style={
        booked
          ? {
              color: '#059669',
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              fontWeight: 600,
            }
          : undefined
      }
    >
      {booked ? (
        <CheckCircleOutlined aria-hidden style={{ fontSize: 16, color: '#059669' }} />
      ) : (
        <InfoCircleOutlined aria-hidden />
      )}
      <span>
        {booked ? 'Hội viên đã đăng ký lớp này' : row.enrollReason || 'Hiện chưa thể đăng ký'}
      </span>
    </div>
  );
}

/** Thanh tìm lớp với số kết quả do máy chủ trả về. */
export function BookingSearch({ onSearch, count }) {
  return (
    <Flex
      className="scms-member-booking-search"
      justify="space-between"
      align="center"
      gap="small"
      wrap
    >
      <SearchInput
        aria-label="Tìm lớp để đăng ký hộ"
        placeholder="Tìm tên lớp"
        onSearch={onSearch}
      />
      {typeof count === 'number' && (
        <Typography.Text type="secondary" role="status">
          {count} lớp phù hợp
        </Typography.Text>
      )}
    </Flex>
  );
}
