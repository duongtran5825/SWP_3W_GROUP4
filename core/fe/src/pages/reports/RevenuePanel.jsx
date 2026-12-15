import { Card, Collapse, Empty, Tooltip } from 'antd';
import {
  RiseOutlined,
  WalletOutlined,
  RollbackOutlined,
  FileTextOutlined,
} from '@ant-design/icons';
import { formatCurrency as money } from '@/utils/format';
import { Revenue } from './ReportTables';
import { percent } from './reportValues';
import { RevenueChart } from './RevenueChart';
import './revenue.css';

const share = (value, total) => (total ? percent((value / total) * 100) : '—');
const tones = ['blue', 'cyan', 'orange', 'purple', 'green'];

/** Chỉ hiển thị số liệu trong phạm vi báo cáo đã chọn. */
export function RevenueStats({ data }) {
  const { comparison, net, revenue, paidCount, refunded, refundCount } = data;
  const stats = [
    [
      'Thực thu trong kỳ',
      money(net),
      RiseOutlined,
      comparison ? 'Kỳ trước ' + money(comparison.previous.net) : 'Đã thu trừ hoàn tiền',
      comparison && percent(comparison.percent.net),
    ],
    ['Tổng tiền đã thu', money(revenue), WalletOutlined, 'Trước khi trừ hoàn tiền'],
    ['Tổng tiền đã hoàn', money(refunded), RollbackOutlined, refundCount + ' lượt hoàn tiền'],
    [
      'Hóa đơn đã thanh toán',
      paidCount,
      FileTextOutlined,
      paidCount
        ? 'Trung bình ' + money(Math.round(revenue / paidCount)) + '/HĐ'
        : 'Chưa có hóa đơn đã trả',
    ],
  ];
  return (
    <section className="report-stats">
      {stats.map(([label, value, Icon, info, delta], i) => (
        <article key={label} data-tone={tones[i]}>
          <Icon />
          <span>{label}</span>
          <strong>{value}</strong>
          <small>
            {delta && delta !== '—' && <b>{delta}</b>}
            {info}
          </small>
        </article>
      ))}
    </section>
  );
}

function Sources({ data }) {
  const { revenue, breakdown } = data;
  const segments = breakdown.byChannel.map(({ revenue: value }, i) => {
    const before = breakdown.byChannel.slice(0, i).reduce((sum, item) => sum + item.revenue, 0);
    const from = revenue ? (before / revenue) * 100 : 0;
    const end = revenue ? ((before + value) / revenue) * 100 : 0;
    return `var(--tone-${tones[i]}) ${from}% ${end}%`;
  });
  return (
    <Card className="report-source">
      <h3>Phân bổ nguồn thu</h3>
      <p>Theo kênh thanh toán, trước hoàn tiền</p>
      {revenue > 0 ? (
        <>
          <div
            className="report-ring"
            style={{ background: `conic-gradient(${segments.join(',')})` }}
          >
            <div>
              Đã thu<strong>{money(revenue)}</strong>
            </div>
          </div>
          {breakdown.byChannel.map((item, i) => (
            <div className="report-row" key={item.id} data-tone={tones[i]}>
              <span>
                <i />
                {item.label}
              </span>
              <Tooltip title={money(item.revenue)}>
                <strong>{share(item.revenue, revenue)}</strong>
              </Tooltip>
            </div>
          ))}
        </>
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có khoản thu" />
      )}
    </Card>
  );
}

function Ranking({ title, subtitle, items }) {
  const rows = items
    .filter((row) => !row.id.startsWith('other:'))
    .sort((a, b) => b.revenue - a.revenue);
  const total = rows.reduce((sum, row) => sum + row.revenue, 0);
  return (
    <Card className="report-ranking">
      <h3>{title}</h3>
      <p>{subtitle}</p>
      {!total ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có khoản thu trong kỳ" />
      ) : (
        rows.slice(0, tones.length).map((row, i) => (
          <div key={row.id} data-tone={tones[i]} className="report-rank">
            <div className="report-row">
              <strong>
                <i />
                {row.label}
              </strong>
              <b>{money(row.revenue)}</b>
            </div>
            <div className="report-progress">
              <div>
                <div style={{ width: (row.revenue / total) * 100 + '%' }} />
              </div>
              {share(row.revenue, total)}
            </div>
          </div>
        ))
      )}
    </Card>
  );
}

/** Tổng hợp trực quan và giữ các bảng số liệu đối chiếu ban đầu. */
export function RevenuePanel({ data }) {
  return (
    <>
      <div className="report-charts">
        <RevenueChart data={data} />
        <Sources data={data} />
        <Ranking
          title="Top 5 gói tập theo doanh thu"
          subtitle="Tỷ trọng trên tổng tiền thu từ gói thành viên"
          items={data.breakdown.byPlan}
        />
        <Ranking
          title="Doanh thu theo bộ môn"
          subtitle="Top 5 theo học phí lớp đã thu"
          items={data.breakdown.bySubject}
        />
        <Card>
          <h3>Cơ cấu theo dịch vụ</h3>
          <p>Tỷ trọng trên tổng tiền thu trước khi hoàn</p>
          {data.revenue ? (
            <div className="report-substats">
              {data.breakdown.byKind.map((item, i) => (
                <div key={item.id} data-tone={tones[i]}>
                  <span>
                    <i />
                    {item.label}
                  </span>
                  <strong>{money(item.revenue)}</strong>
                  {share(item.revenue, data.revenue)}
                </div>
              ))}
            </div>
          ) : (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có khoản thu" />
          )}
        </Card>
        <Ranking
          title="Top 5 lớp học"
          subtitle="Xếp theo học phí đã thu trong kỳ"
          items={data.breakdown.byClass}
        />
      </div>
      <Collapse
        className="report-details"
        items={[
          {
            key: 'details',
            label: 'Bảng chi tiết theo kỳ và cơ cấu doanh thu',
            children: <Revenue data={data} />,
          },
        ]}
      />
    </>
  );
}
