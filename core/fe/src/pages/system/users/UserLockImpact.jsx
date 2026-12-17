import { ClockCircleOutlined } from '@ant-design/icons';
import { Alert, Button, Flex, Tag, Typography } from 'antd';
import { formatDateTime } from '@/utils/format';

/** Lịch bị ảnh hưởng được lấy từ server trước bước xác nhận (Task S3-42 UC-UM-09). */
export function UserLockImpact({ impact, onManage }) {
  if (impact?.classes?.length) {
    return (
      <Flex vertical gap="middle" style={{ marginTop: 12 }}>
        <Alert
          type="warning"
          showIcon
          message="Yêu cầu bàn giao lớp học"
          description="Tài khoản HLV đang phụ trách các lớp học mở dưới đây. Cần đổi HLV cho các lớp này trước khi tiến hành khóa tài khoản."
          style={{ borderRadius: 10 }}
        />
        <div
          style={{
            maxHeight: 220,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: 10,
            background: 'var(--scms-surface-soft)',
            border: '1px solid var(--scms-border)',
            borderRadius: 10,
          }}
        >
          {impact.classes.map((c) => (
            <div
              key={c.id || c.name}
              style={{
                padding: '8px 12px',
                background: 'var(--scms-surface)',
                border: '1px solid var(--scms-border-soft, var(--scms-border))',
                borderRadius: 8,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Typography.Text strong style={{ color: 'var(--scms-text)', fontSize: 13.5 }}>
                {c.name}
              </Typography.Text>
              <Tag color="blue" style={{ margin: 0 }}>
                Lớp đang mở
              </Tag>
            </div>
          ))}
        </div>
        <Button
          type="primary"
          onClick={onManage}
          block
          style={{ borderRadius: 8, fontWeight: 600 }}
        >
          Đến quản lý lớp để đổi HLV
        </Button>
      </Flex>
    );
  }

  if (impact?.bookings?.length) {
    return (
      <Flex vertical gap="middle" style={{ marginTop: 12 }}>
        <Alert
          type="warning"
          showIcon
          message="Các đăng ký sẽ tự động bị hủy"
          description="Hội viên đang đăng ký các lớp học tương lai dưới đây. Xác nhận khóa sẽ tự động hủy các đăng ký này và giải phóng chỗ cho học viên khác."
          style={{ borderRadius: 10 }}
        />
        <div
          style={{
            maxHeight: 240,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            padding: 10,
            background: 'var(--scms-surface-soft)',
            border: '1px solid var(--scms-border)',
            borderRadius: 10,
          }}
        >
          {impact.bookings.map((b, idx) => (
            <div
              key={b.id || idx}
              style={{
                padding: 12,
                background: 'var(--scms-surface)',
                border: '1px solid var(--scms-border-soft, var(--scms-border))',
                borderRadius: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}
            >
              <Typography.Text strong style={{ color: 'var(--scms-text)', fontSize: 14 }}>
                {b.gymClass?.name}
              </Typography.Text>
              {b.gymClass?.sessions?.length > 0 && (
                <Flex wrap gap={6} align="center">
                  <ClockCircleOutlined style={{ color: 'var(--scms-muted)', fontSize: 12 }} />
                  {b.gymClass.sessions.map((s) => (
                    <Tag
                      key={s.id || s.startAt}
                      style={{
                        margin: 0,
                        borderRadius: 6,
                        fontSize: 12,
                        background: 'var(--scms-surface-soft)',
                        borderColor: 'var(--scms-border)',
                        color: 'var(--scms-text)',
                      }}
                    >
                      {formatDateTime(s.startAt)}
                    </Tag>
                  ))}
                </Flex>
              )}
            </div>
          ))}
        </div>
      </Flex>
    );
  }

  return (
    <Typography.Text style={{ color: 'var(--scms-muted)', display: 'block', marginTop: 12 }}>
      Tài khoản sẽ không thể đăng nhập cho tới khi được mở khóa.
    </Typography.Text>
  );
}
