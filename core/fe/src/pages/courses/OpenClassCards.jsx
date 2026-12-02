import { Card, Col, Empty, Pagination, Row, Space, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';

function OpenClassCard({ item }) {
  return (
    <Card style={{ height: '100%' }}>
      <Space orientation="vertical" size="small">
        <Typography.Text type="secondary">{item.subject?.name}</Typography.Text>
        <Typography.Title level={4} style={{ margin: 0 }}>
          <Link to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}>
            {item.name}
          </Link>
        </Typography.Title>
        <Typography.Text>
          {formatDate(item.startsOn)} đến {formatDate(item.endsOn)}
        </Typography.Text>
        <Typography.Text type="secondary">{item.coach?.fullName}</Typography.Text>
        <Typography.Text strong>{formatCurrency(item.price)}</Typography.Text>
        <Typography.Text type={item.seatsRemaining === 0 ? 'warning' : undefined}>
          {item.seatsRemaining === 0 ? 'Đã đủ chỗ' : `Còn ${item.seatsRemaining} chỗ`}
        </Typography.Text>
      </Space>
    </Card>
  );
}

/** Hiển thị các lớp đang nhận đăng ký và dùng số trang server trả. */
export function OpenClassCards({ items, meta, params, onPage }) {
  if (!items.length) return <Empty description="Không có lớp đang mở phù hợp" />;

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        {items.map((item) => (
          <Col key={item.id} xs={24} sm={12} xl={8}>
            <OpenClassCard item={item} />
          </Col>
        ))}
      </Row>
      <Pagination
        current={params.page}
        pageSize={params.pageSize}
        total={meta?.total ?? items.length}
        onChange={onPage}
        pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
        showSizeChanger
        hideOnSinglePage
      />
    </Space>
  );
}
