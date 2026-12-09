import { Card, Empty } from 'antd';
import { formatCurrency } from '@/utils/format';

const MAX_PERCENT = 100;
const MIN_BAR_PERCENT = 4;

const barHeight = (value, maxValue) => {
  if (!maxValue || value <= 0) return MIN_BAR_PERCENT;
  return Math.max(MIN_BAR_PERCENT, Math.round((value / maxValue) * MAX_PERCENT));
};

function ChartLegend({ compare }) {
  return (
    <div className="scms-report-chart__legend">
      <span className="scms-report-chart__legend-item">
        <span className="scms-report-chart__swatch scms-report-chart__swatch--current" />
        Doanh thu thuần
      </span>
      {compare && (
        <span className="scms-report-chart__legend-item">
          <span className="scms-report-chart__swatch scms-report-chart__swatch--previous" />
          Kỳ trước
        </span>
      )}
    </div>
  );
}

/** Biểu đồ cột doanh thu theo kỳ, hỗ trợ so sánh với kỳ liền trước (S2-52). */
export function ReportRevenueChart({ rows, compare, loading }) {
  const maxVal = rows.reduce(
    (max, row) =>
      Math.max(max, Math.max(0, row.net), compare ? Math.max(0, row.previousNet ?? 0) : 0),
    0,
  );

  return (
    <Card title="Biểu đồ doanh thu theo kỳ" loading={loading}>
      <div role="img" aria-label="Biểu đồ cột theo kỳ" className="scms-report-chart">
        <ChartLegend compare={compare} />
        {rows.length === 0 ? (
          <Empty description="Chưa có dữ liệu doanh thu theo kỳ trong khoảng thời gian này" />
        ) : (
          <div className="scms-report-chart__bars">
            {rows.map((row) => (
              <div key={row.key} className="scms-report-chart__bucket">
                <div className="scms-report-chart__pair">
                  <div
                    className="scms-report-chart__bar scms-report-chart__bar--current"
                    style={{ height: `${barHeight(row.net, maxVal)}%` }}
                    title={`${row.period}: ${formatCurrency(row.net)}`}
                  />
                  {compare && row.previousNet !== null && (
                    <div
                      className="scms-report-chart__bar scms-report-chart__bar--previous"
                      style={{ height: `${barHeight(row.previousNet, maxVal)}%` }}
                      title={`Kỳ trước (${row.period}): ${formatCurrency(row.previousNet)}`}
                    />
                  )}
                </div>
                <span className="scms-report-chart__label">{row.period}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
