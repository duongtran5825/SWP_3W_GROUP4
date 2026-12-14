import { CheckCircleOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { Button, Flex, theme, Typography } from 'antd';
import { SearchInput } from '@/components/common/SearchInput';
import { ENROLLMENT_STATUS } from '@/constants/classes';

/** Hành động hoặc trạng thái của lớp trong ngăn đăng ký. */
export function BookingDrawerAction({ row, onSelect }) {
  const { token } = theme.useToken();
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
      className="scms-booking-availability"
      style={
        booked ? { color: token.colorSuccessText, background: token.colorSuccessBg } : undefined
      }
    >
      {booked ? <CheckCircleOutlined aria-hidden /> : <InfoCircleOutlined aria-hidden />}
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
