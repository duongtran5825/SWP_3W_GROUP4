import { Drawer } from 'antd';
import { MemberBookings } from '@/pages/schedule/StaffBookingPanel';

/** Mở danh sách lớp đang tuyển cho hội viên được chọn từ danh sách hồ sơ. */
export function MemberBookingDrawer({ member, onClose }) {
  return (
    <Drawer
      open
      title={`Đăng ký khóa học · ${member.fullName}`}
      size="min(1080px, 100vw)"
      onClose={onClose}
    >
      <MemberBookings memberId={member.id} mode="open" />
    </Drawer>
  );
}
