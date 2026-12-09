import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, DatePicker, Flex, Select, Space, Table } from 'antd';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatusTag } from '@/components/common/StatusTag';
import { TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { listOwnAttendance } from '@/services/attendance.service';
import { formatDateTime } from '@/utils/format';

const STATUS = {
  PRESENT: { label: 'Có mặt', color: 'green' },
  ABSENT: { label: 'Vắng mặt', color: 'red' },
  EXCUSED: { label: 'Đã xin nghỉ', color: 'blue' },
};
const options = Object.entries(STATUS).map(([value, item]) => ({ value, label: item.label }));
const columns = [
  {
    title: 'Khóa học',
    dataIndex: ['session', 'gymClass', 'name'],
    render: (value) => value ?? '—',
  },
  { title: 'Bắt đầu', dataIndex: ['session', 'startAt'], render: formatDateTime },
  { title: 'Kết thúc', dataIndex: ['session', 'endAt'], render: formatDateTime },
  {
    title: 'Điểm danh',
    dataIndex: 'status',
    render: (value) => <StatusTag value={value} meta={STATUS} />,
  },
  { title: 'Người ghi nhận', dataIndex: ['actor', 'fullName'], render: (value) => value ?? '—' },
];

/** Xem các bản ghi điểm danh của tài khoản hiện tại. */
export default function AttendanceHistoryPage() {
  const { user } = useAuth();
  const [params, setParams] = useState({
    page: TABLE.DEFAULT_PAGE,
    pageSize: TABLE.DEFAULT_PAGE_SIZE,
  });
  const query = useQuery({
    queryKey: ['attendance', 'history', user?.id, params],
    queryFn: ({ signal }) => listOwnAttendance(params, signal),
    placeholderData: keepPreviousData,
  });
  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <PageHeader
        title="Lịch sử điểm danh"
        subtitle="Các buổi đã được ghi nhận điểm danh hoặc xin nghỉ."
      />
      <Card>
        <Flex wrap gap="middle" style={{ marginBottom: 16 }}>
          <DatePicker.RangePicker
            aria-label="Khoảng ngày điểm danh"
            onChange={(dates) =>
              filter({
                from: dates?.[0]?.format('YYYY-MM-DD'),
                to: dates?.[1]?.format('YYYY-MM-DD'),
              })
            }
          />
          <Select
            aria-label="Trạng thái điểm danh"
            placeholder="Tất cả trạng thái"
            allowClear
            style={{ minWidth: 200 }}
            options={options}
            onChange={(status) => filter({ status })}
          />
        </Flex>
        {query.isError ? (
          <Alert
            type="error"
            showIcon
            title="Không tải được lịch sử điểm danh"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        ) : (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={query.data?.data ?? []}
            loading={query.isFetching}
            scroll={{ x: 750 }}
            locale={{ emptyText: 'Chưa có bản ghi điểm danh' }}
            pagination={{
              current: params.page,
              pageSize: params.pageSize,
              total: query.data?.meta?.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
              onChange: (page, pageSize) =>
                setParams((current) => ({ ...current, page, pageSize })),
            }}
          />
        )}
      </Card>
    </Space>
  );
}
