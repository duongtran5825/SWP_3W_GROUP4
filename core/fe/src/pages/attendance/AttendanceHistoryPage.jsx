import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Space, Typography } from 'antd';
import { useState } from 'react';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { useLocation, useNavigate } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { listOwnAttendance } from '@/services/attendance.service';
import { SPACING } from '@/theme/theme';
import { AttendanceFilters } from './AttendanceFilters';
import { AttendanceEmpty, AttendanceHistoryTable } from './AttendanceHistoryTable';
import './attendanceHistory.css';

const initialParams = {
  page: TABLE.DEFAULT_PAGE,
  pageSize: TABLE.DEFAULT_PAGE_SIZE,
};

function AttendanceBody({ query, records, total, hasFilters, params, setParams, onReset }) {
  if (query.isError) {
    return (
      <div style={{ padding: '0 20px 24px' }}>
        <Alert
          type="error"
          showIcon
          title="Không tải được lịch sử điểm danh"
          description={query.error.message}
          action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
        />
      </div>
    );
  }
  if (!query.isPending && records.length === 0) {
    return <AttendanceEmpty filtered={hasFilters} onReset={onReset} />;
  }
  return (
    <AttendanceHistoryTable
      dataSource={records}
      loading={query.isFetching}
      pagination={{
        current: params.page,
        pageSize: params.pageSize,
        total,
        showSizeChanger: true,
        pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
        onChange: (page, pageSize) => setParams((current) => ({ ...current, page, pageSize })),
      }}
    />
  );
}

/** Xem các bản ghi điểm danh của tài khoản hiện tại. */
export default function AttendanceHistoryPage() {
  const { user } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();
  const goBack = () => {
    if (state?.from === ROUTES.ATTENDANCE) navigate(-1);
    else navigate(ROUTES.ATTENDANCE, { replace: true });
  };
  const [params, setParams] = useState(initialParams);
  const query = useQuery({
    queryKey: ['attendance', 'history', user?.id, params],
    queryFn: ({ signal }) => listOwnAttendance(params, signal),
    placeholderData: keepPreviousData,
  });

  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));
  const reset = () => setParams(initialParams);
  const hasFilters = Boolean(params.from || params.to || params.status);
  const records = query.data?.data ?? [];
  const total = query.data?.meta?.total ?? 0;

  return (
    <Space orientation="vertical" size={SPACING.LG} style={{ width: '100%' }}>
      <PageHeader
        title="Lịch sử điểm danh"
        subtitle="Các buổi đã được ghi nhận điểm danh hoặc xin nghỉ."
        extra={
          <Button icon={<ArrowLeftOutlined />} onClick={goBack}>
            Quay lại
          </Button>
        }
      />
      <Card className="scms-attendance-history">
        <div className="scms-attendance-history__toolbar">
          <AttendanceFilters
            filters={params}
            onChange={filter}
            onReset={reset}
            hasFilters={hasFilters}
          />
        </div>
        <div className="scms-attendance-history__heading">
          <Typography.Title level={3} style={{ margin: 0, fontSize: 16 }}>
            Lịch sử các buổi học
          </Typography.Title>
          {query.isSuccess && (
            <span className="scms-attendance-history__count">{total} bản ghi</span>
          )}
        </div>
        <AttendanceBody
          query={query}
          records={records}
          total={total}
          hasFilters={hasFilters}
          params={params}
          setParams={setParams}
          onReset={reset}
        />
      </Card>
    </Space>
  );
}
