import { Button, List } from 'antd';
import { formatDateTime } from '@/utils/format';

/** Lịch bị ảnh hưởng được lấy từ server trước bước xác nhận (Task S3-42 UC-UM-09). */
export function UserLockImpact({ impact, onManage }) {
  if (impact?.classes?.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
        <p style={{ margin: 0 }}>
          Tài khoản đang phụ trách các lớp học mở dưới đây. Cần đổi HLV cho các lớp này trước khi
          khóa:
        </p>
        <List
          size="small"
          bordered
          dataSource={impact.classes}
          renderItem={(c) => <List.Item>{c.name}</List.Item>}
        />
        <Button type="primary" onClick={onManage}>
          Đến quản lý lớp để đổi HLV
        </Button>
      </div>
    );
  }

  if (impact?.bookings?.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 8 }}>
        <p style={{ margin: 0 }}>
          Hội viên đang đăng ký các lớp học tương lai. Xác nhận khóa sẽ hủy các đăng ký này và giải
          phóng chỗ:
        </p>
        <List
          size="small"
          bordered
          dataSource={impact.bookings}
          renderItem={(b) => (
            <List.Item>
              <strong>{b.gymClass?.name}</strong>
              {b.gymClass?.sessions?.length
                ? `: ${b.gymClass.sessions.map((s) => formatDateTime(s.startAt)).join(', ')}`
                : ''}
            </List.Item>
          )}
        />
      </div>
    );
  }

  return 'Tài khoản sẽ không thể đăng nhập cho tới khi được mở khóa.';
}
