import { CalendarOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Space, Typography } from 'antd';
import { useNavigate } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES, TABLE } from '@/constants';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { PermissionGate } from '@/components/common/PermissionGate';
import { getClassFilters, listClasses } from '@/services/class.service';
import { ClassListFilters } from './ClassListFilters';
import { ClassQueryState } from './ClassQueryState';
import { ManagementStats, ViewSwitch } from './ManagementDashboard';
import { ClassCards } from './ClassCards';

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
  const [view, setView] = useState('cards');
  const navigate = useNavigate();
  const { query, filters, onFilter, listProps } = useClassList(management);
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <div className="scms-class-list-panel" data-management={management}>
        {management && <ManagementStats meta={listProps.meta} />}
        <ClassListFilters
          management={management}
          query={filters}
          params={listProps.params}
          onFilter={onFilter}
          extra={
            <PermissionGate permission={P.CLASS_CREATE}>
              <Button
                type="primary"
                icon={<CalendarOutlined aria-hidden />}
                onClick={() => navigate(ROUTES.MANAGE_CLASS_NEW)}
              >
                Tạo lớp
              </Button>
            </PermissionGate>
          }
        />
        <div className="scms-results-row">
          {query.data?.meta && (
            <Typography.Text className="scms-class-results" role="status">
              {query.data.meta.total} lớp học phù hợp
            </Typography.Text>
          )}
          {management && (
            <ViewSwitch
              view={view}
              setView={setView}
              params={listProps.params}
              onFilter={onFilter}
            />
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
          <ClassCards
            {...listProps}
            tableView={management && view === 'table'}
            onFilter={onFilter}
            management={management}
            asOf={query.dataUpdatedAt}
          />
        </ClassQueryState>
      </div>
    </Space>
  );
}
