import dayjs from 'dayjs';
import { useState } from 'react';
import { Table, Select, Typography, Flex, Progress } from 'antd';
import { formatCurrency } from '@/utils/format';

import { occupancy, percent } from './reportValues';

const amount = (value) => formatCurrency(value);
const finance = [
  ['revenue', 'Đã thu'],
  ['refunded', 'Đã hoàn'],
  ['net', 'Thực thu'],
];
const moneyColumns = finance.map(([dataIndex, title]) => ({
  title,
  dataIndex,
  align: 'right',
  render: amount,
}));
const period = { title: 'Kỳ', dataIndex: 'date' };
const options = (values) => Object.entries(values).map(([value, label]) => ({ value, label }));
function Comparison({ data }) {
  const { previous, percent: change } = data.comparison;
  const start = dayjs(data.filters.from);
  const days = dayjs(data.filters.to).diff(start, 'day') + 1;
  const priorLabel =
    'Kỳ trước (' +
    start.subtract(days, 'day').format('DD/MM/YYYY') +
    ' – ' +
    start.subtract(1, 'day').format('DD/MM/YYYY') +
    ')';
  return (
    <Table
      size="small"
      rowKey="key"
      pagination={false}
      dataSource={finance.map(([key, label]) => ({
        key,
        label,
        current: data[key],
        prior: previous[key],
        delta: data[key] - previous[key],
        rate: change[key],
      }))}
      columns={[
        { title: 'Khoản mục', dataIndex: 'label' },
        ...['Kỳ này', priorLabel, 'Chênh lệch'].map((title, i) => ({
          title,
          dataIndex: ['current', 'prior', 'delta'][i],
          align: 'right',
          render: amount,
        })),
        { title: 'Thay đổi', dataIndex: 'rate', align: 'right', render: percent },
      ]}
    />
  );
}
export function Revenue({ data }) {
  const [dimension, setDimension] = useState('byKind');
  return (
    <Flex vertical gap="middle">
      {data.comparison ? (
        <Comparison data={data} />
      ) : (
        <Flex gap="large" wrap>
          {finance.map(([key, label]) => (
            <span key={key}>
              {label} <b>{amount(data[key])}</b>
            </span>
          ))}
        </Flex>
      )}
      <Table
        rowKey="date"
        size="small"
        dataSource={data.rows}
        columns={[
          period,
          ...moneyColumns,
          { title: 'Lượt thu', dataIndex: 'paidCount' },
          { title: 'Lượt hoàn', dataIndex: 'refundCount' },
        ]}
      />
      <Flex gap="middle" align="center">
        <Typography.Text strong>Cơ cấu doanh thu</Typography.Text>
        <Select
          aria-label="Phân nhóm doanh thu"
          value={dimension}
          onChange={setDimension}
          options={options({
            byKind: 'Loại giao dịch',
            byChannel: 'Kênh thu',
            bySubject: 'Bộ môn',
            byClass: 'Lớp học',
            byPlan: 'Gói lịch sử',
          })}
        />
      </Flex>
      <Table
        rowKey="id"
        size="small"
        dataSource={data.breakdown[dimension]}
        columns={[{ title: 'Nhóm', dataIndex: 'label' }, ...moneyColumns]}
        locale={{ emptyText: 'Không có giao dịch trong kỳ' }}
      />
    </Flex>
  );
}
export function Members({ data }) {
  const [metric, setMetric] = useState('newEnrollments');
  const labels = {
    newMembers: 'Hội viên mới',
    activeCourses: 'Khóa có lịch',
    newEnrollments: 'Đăng ký',
    cancelledEnrollments: 'Hủy',
  };
  const max = Math.max(1, ...data.rows.map((r) => r[metric]));
  return (
    <Flex vertical gap="middle">
      <Flex align="center" gap="middle">
        Biểu đồ theo kỳ
        <Select
          aria-label="Chỉ số biểu đồ"
          value={metric}
          onChange={setMetric}
          options={options(labels)}
        />
      </Flex>
      <Table
        rowKey="date"
        size="small"
        scroll={{ x: 860 }}
        dataSource={data.rows}
        columns={[
          period,
          ...Object.entries(labels).map(([dataIndex, title]) => ({
            title,
            dataIndex,
            align: 'right',
          })),
          { title: 'Đã đặt / sức chứa', render: (_, row) => row.booked + ' / ' + row.seats },
          { title: 'Lấp đầy', render: (_, row) => occupancy(row) },
          {
            title: labels[metric] + ' theo kỳ',
            width: '24%',
            render: (_, row) => (
              <Progress
                percent={(row[metric] * 100) / max}
                format={() => row[metric]}
                status="normal"
              />
            ),
          },
        ]}
      />
      <Typography.Text type="secondary">
        Tỷ lệ lấp đầy tính theo số chỗ đã đặt trên tổng sức chứa các khóa có lịch trong kỳ. Dấu —
        khi không có chỗ để tính.
      </Typography.Text>
    </Flex>
  );
}
