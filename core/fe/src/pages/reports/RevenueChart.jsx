import { Card, Tooltip } from 'antd';
import { formatCurrency as money } from '@/utils/format';
import dayjs from 'dayjs';

const formatDate = (date) => dayjs(date).format('DD/MM/YYYY');
const tick = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? dayjs(date).format('DD/MM') : date);
const percent = (n) => n * 100 + '%';

function Columns({ rows }) {
  const high = Math.max(0, ...rows.map((row) => row.net));
  const low = Math.min(0, ...rows.map((row) => row.net));
  const span = high - low || 1;
  const peak = rows.find((row) => row.net === high);
  const ticks = Math.min(rows.length, 6);
  return (
    <div className="report-plot">
      <div className="report-bars">
        <div className="report-zero" style={{ bottom: percent(-low / span) }} />
        {rows.map((row) => (
          <Tooltip
            key={row.date}
            title={
              <>
                {row.date}
                <br />
                Đã thu {money(row.revenue)}
                <br />
                Hoàn {money(row.refunded)}
                <br />
                Thực thu {money(row.net)}
              </>
            }
          >
            <div className="report-slot" aria-label={row.date + ' · ' + money(row.net)}>
              <span
                data-negative={row.net < 0}
                style={{
                  height: percent(Math.abs(row.net) / span),
                  bottom: percent((Math.min(0, row.net) - low) / span),
                }}
              />
            </div>
          </Tooltip>
        ))}
        {peak && high > 0 && (
          <b
            style={{
              left: `clamp(64px, ${percent((rows.indexOf(peak) + 0.5) / rows.length)}, 100% - 64px)`,
            }}
          >
            {money(high)}
          </b>
        )}
        {!high && !low && <small>Thực thu bằng 0 trong kỳ</small>}
      </div>
      <div className="report-axis">
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i}>
            {tick(rows[Math.round((i * (rows.length - 1)) / Math.max(ticks - 1, 1))].date)}
          </span>
        ))}
      </div>
    </div>
  );
}

/** Cột âm thể hiện kỳ có số hoàn lớn hơn số thu. */
export function RevenueChart({ data }) {
  const { from, to } = data.filters;
  return (
    <Card className="report-trend">
      <h3>Biểu đồ thực thu</h3>
      <p>
        {formatDate(from)} – {formatDate(to)} · {data.paidCount} hóa đơn · {money(data.net)}
      </p>
      <Columns rows={data.rows} />
      <div className="report-substats">
        <div>
          Lượt nhận tiền<strong>{data.payment.count}</strong>
        </div>
        <div>
          Tiền đã nhận<strong>{money(data.payment.receivedAmount)}</strong>
        </div>
        <div>
          Lượt hoàn tiền<strong>{data.refundCount} lượt</strong>
        </div>
      </div>
    </Card>
  );
}
