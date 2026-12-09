import { CalendarOutlined, EnvironmentOutlined, UserOutlined } from '@ant-design/icons';
import { Card, Col, Empty, Flex, Pagination, Row, Tag, Typography } from 'antd';
import { generatePath, Link } from 'react-router';
import { ROUTES, TABLE } from '@/constants';
import { formatCurrency, formatDate } from '@/utils/format';
import { ClassEnrollmentActions } from './ClassEnrollmentActions';

function CardHeader({ subjectName, full, seatsRemaining }) {
  return (
    <Flex align="center" justify="space-between" style={{ marginBottom: 12 }}>
      {subjectName ? (
        <Tag
          color="blue"
          variant="filled"
          style={{ fontWeight: 700, fontSize: 12, borderRadius: 6, padding: '2px 10px', margin: 0 }}
        >
          {subjectName}
        </Tag>
      ) : (
        <span />
      )}
      <Tag
        color={full ? 'volcano' : 'green'}
        variant="filled"
        style={{ fontWeight: 700, fontSize: 12, borderRadius: 6, padding: '2px 8px', margin: 0 }}
      >
        {full ? 'Đã đủ chỗ' : `Còn ${seatsRemaining} chỗ`}
      </Tag>
    </Flex>
  );
}

function CardMeta({ startsOn, endsOn, roomName, coachName }) {
  return (
    <Flex vertical gap={6} style={{ color: '#64748b', fontSize: 13, marginBottom: 16 }}>
      <Flex align="center" gap={8}>
        <CalendarOutlined style={{ color: '#3b82f6' }} />
        <span>
          {formatDate(startsOn)} – {formatDate(endsOn)}
        </span>
      </Flex>
      {roomName ? (
        <Flex align="center" gap={8}>
          <EnvironmentOutlined style={{ color: '#10b981' }} />
          <span>{roomName}</span>
        </Flex>
      ) : null}
      {coachName ? (
        <Flex align="center" gap={8}>
          <UserOutlined style={{ color: '#8b5cf6' }} />
          <span>HLV {coachName}</span>
        </Flex>
      ) : null}
    </Flex>
  );
}

function CardFooter({ item, isFree }) {
  return (
    <div style={{ paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
      <Flex align="center" justify="space-between" wrap gap={8}>
        <div>
          <Typography.Text
            type="secondary"
            style={{
              fontSize: 11,
              display: 'block',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
            }}
          >
            Học phí cả khóa
          </Typography.Text>
          <Typography.Text
            style={{ fontSize: 16, fontWeight: 800, color: isFree ? '#10b981' : '#2563eb' }}
          >
            {isFree ? 'Miễn phí' : formatCurrency(item.price)}
          </Typography.Text>
        </div>
        <ClassEnrollmentActions item={item} compact />
      </Flex>
    </div>
  );
}

function OpenClassCardItem({ item }) {
  const full = item.seatsRemaining === 0;
  const isFree = Number(item.price) === 0;

  return (
    <Col xs={24} sm={12} lg={8} key={item.id}>
      <Card
        hoverable
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 16,
          boxShadow: '0 4px 20px -6px rgba(15, 23, 42, 0.08)',
          border: '1px solid var(--scms-border-soft, #e2e8f0)',
          overflow: 'hidden',
        }}
        bodyStyle={{
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          justifyContent: 'space-between',
        }}
      >
        <div>
          <CardHeader
            subjectName={item.subject?.name}
            full={full}
            seatsRemaining={item.seatsRemaining}
          />
          <Typography.Title
            level={4}
            id={`open-class-${item.id}`}
            style={{ margin: '0 0 12px 0', fontSize: 17, fontWeight: 800, lineHeight: 1.35 }}
          >
            <Link
              to={generatePath(ROUTES.OPEN_CLASS_DETAIL, { classId: String(item.id) })}
              style={{ color: 'var(--scms-text, #1e293b)' }}
            >
              {item.name}
            </Link>
          </Typography.Title>
          <CardMeta
            startsOn={item.startsOn}
            endsOn={item.endsOn}
            roomName={item.room?.name}
            coachName={item.coach?.fullName}
          />
        </div>
        <CardFooter item={item} isFree={isFree} />
      </Card>
    </Col>
  );
}

/** Hiển thị dạng Lưới thẻ Card 3 cột hiện đại, tinh tế và dễ nhìn. */
export function OpenClassCards({ items, meta, params, onPage }) {
  if (!items.length) return <Empty description="Không có lớp đang mở phù hợp" />;

  return (
    <Flex vertical gap={24} style={{ width: '100%' }}>
      <Row gutter={[20, 20]} align="stretch">
        {items.map((item) => (
          <OpenClassCardItem key={item.id} item={item} />
        ))}
      </Row>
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
