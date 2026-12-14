import { Drawer } from 'antd';
import { MemberBookings } from '@/pages/schedule/StaffBookingPanel';
import './memberBookingDrawer.css';

/** Mở danh sách lớp đang tuyển cho hội viên được chọn từ danh sách hồ sơ. */
export function MemberBookingDrawer({ member, onClose }) {
  return (
    <Drawer
      open
      className="scms-member-booking-drawer"
      title={
        <div className="scms-member-booking-drawer__heading">
          <span>Đăng ký khóa học</span>
          <span className="scms-member-booking-drawer__member">{member.fullName}</span>
        </div>
      }
      size="min(940px, 100vw)"
      onClose={onClose}
    >
      <MemberBookings memberId={member.id} mode="open" inDrawer />
    </Drawer>
  );
}
