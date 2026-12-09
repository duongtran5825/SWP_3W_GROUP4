import { Card, Col, Row, Statistic, Typography } from 'antd';
import { formatCurrency } from '@/utils/format';
import { formatCompareChange } from '@/utils/report';

const GUTTER = 16;

function CompareValue({ compare, previousNet, changePercent }) {
  if (!compare) {
    return <Typography.Text type="secondary">Đang tắt so sánh</Typography.Text>;
  }
  const previousText =
    previousNet === null ? 'Chưa có dữ liệu kỳ trước' : `Kỳ trước: ${formatCurrency(previousNet)}`;
  return (
    <div>
      <div>{formatCompareChange(changePercent)}</div>
      <Typography.Text type="secondary" style={{ fontSize: 12 }}>
        {previousText}
      </Typography.Text>
    </div>
  );
}

/** 4 thẻ KPI tổng quan doanh thu trung tâm (S2-52). */
export function ReportSummaryCards({ summary, compare, loading }) {
  return (
    <Row gutter={[GUTTER, GUTTER]}>
      <Col xs={24} sm={12} lg={6}>
        <Card size="small">
          <Statistic
            title="Tổng tiền thu"
            value={summary.received}
            loading={loading}
            formatter={(val) => formatCurrency(val)}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card size="small">
          <Statistic
            title="Tổng tiền hoàn"
            value={summary.refunded}
            loading={loading}
            formatter={(val) => formatCurrency(val)}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card size="small">
          <Statistic
            title="Doanh thu thuần"
            value={summary.net}
            loading={loading}
            formatter={(val) => formatCurrency(val)}
          />
        </Card>
      </Col>
      <Col xs={24} sm={12} lg={6}>
        <Card size="small" loading={loading}>
          <Typography.Text type="secondary" style={{ display: 'block', marginBottom: 6 }}>
            So với kỳ trước
          </Typography.Text>
          <CompareValue
            compare={compare}
            previousNet={summary.previousNet}
            changePercent={summary.changePercent}
          />
        </Card>
      </Col>
    </Row>
  );
}
