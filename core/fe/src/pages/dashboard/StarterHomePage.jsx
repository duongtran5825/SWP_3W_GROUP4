import { Card, Space, Typography } from 'antd';
import { env } from '@/config/env';

/** Trang khởi đầu sau đăng nhập — giữ sạch để đội phát triển xây dựng các module mới. */
export default function StarterHomePage() {
  return (
    <Card>
      <Space orientation="vertical" size="small">
        <Typography.Title level={3} style={{ margin: 0 }}>
          {env.APP_NAME} · Trang chủ khởi tạo
        </Typography.Title>
        <Typography.Text type="secondary">
          Khung hạ tầng Frontend đã sẵn sàng. Thêm các trang mới trong <code>src/pages/</code> và
          đăng ký tại <code>src/router/routeRegistry.jsx</code>.
        </Typography.Text>
      </Space>
    </Card>
  );
}
