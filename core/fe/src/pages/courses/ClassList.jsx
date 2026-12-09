import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Space, Typography } from 'antd';
import { Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, ROUTES, TABLE } from '@/constants';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { PermissionGate } from '@/components/common/PermissionGate';
import { getClassFilters, listClasses } from '@/services/class.service';
import { ClassListFilters } from './ClassListFilters';
import { ClassQueryState } from './ClassQueryState';
import { ManageClassTable } from './ManageClassTable';
import { OpenClassCards } from './OpenClassCards';

const defaultParams = { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE };
const HOLD_REFRESH_MS = 5000;
const refreshWhileHolding = ({ state }) =>
  state.data?.data?.some((item) => item.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT)
    ? HOLD_REFRESH_MS
    : false;

function useClassList(management) {
  const [params, setParams] = useState(defaultParams);
  const scope = management ? 'management' : 'open';
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'list', scope, params],
    queryFn: () => listClasses({ ...params, scope }),
    placeholderData: keepPreviousData,
    refetchInterval: management ? false : refreshWhileHolding,
  });
  const filters = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'filters'],
    queryFn: getClassFilters,
  });
  const onFilter = (next) => setParams((prev) => ({ ...prev, ...next, page: TABLE.DEFAULT_PAGE }));
  const onPage = (page, pageSize) => setParams((prev) => ({ ...prev, page, pageSize }));
  const listProps = { items: query.data?.data ?? [], meta: query.data?.meta, params, onPage };
  return { query, filters, onFilter, listProps };
}

/** Dùng chung cách lọc và phân trang cho danh sách hội viên và quản lý. */
export function ClassList({ management = false }) {
  const { query, filters, onFilter, listProps } = useClassList(management);
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <PageHeader
        title={management ? 'Quản lý lớp' : 'Lớp đang mở'}
        subtitle={
          management
            ? 'Tạo lớp, điều chỉnh lịch học và theo dõi danh sách học viên.'
            : 'Khám phá lịch học, học phí và đăng ký vào lớp còn chỗ.'
        }
        extra={
          management && (
            <PermissionGate permission={P.CLASS_CREATE}>
              <Link className="scms-sprint-primary-link" to={ROUTES.MANAGE_CLASS_NEW}>
                Tạo lớp
              </Link>
            </PermissionGate>
          )
        }
      />
      <div className="scms-class-list-panel">
        <div className="scms-class-list-toolbar">
          <ClassListFilters management={management} query={filters} onFilter={onFilter} />
          {query.data?.meta && (
            <Typography.Text className="scms-class-results">
              {query.data.meta.total} lớp học phù hợp
            </Typography.Text>
          )}
        </div>
        {filters.isError && !query.isError && (
          <Alert
            type="warning"
            title="Không tải được bộ môn"
            action={<Button onClick={() => filters.refetch()}>Thử lại</Button>}
          />
        )}
        <ClassQueryState query={query}>
          {management ? (
            <ManageClassTable {...listProps} loading={query.isFetching} />
          ) : (
            <OpenClassCards {...listProps} />
          )}
        </ClassQueryState>
      </div>
    </Space>
  );
}
