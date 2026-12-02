import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Flex, Space, Typography } from 'antd';
import { Link } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES, TABLE } from '@/constants';
import { PermissionGate } from '@/components/common/PermissionGate';
import { getClassFilters, listClasses } from '@/services/class.service';
import { ClassListFilters } from './ClassListFilters';
import { ClassQueryState } from './ClassQueryState';
import { ManageClassTable } from './ManageClassTable';
import { OpenClassCards } from './OpenClassCards';

const defaultParams = { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE };

/** Dùng chung cách lọc và phân trang cho danh sách hội viên và quản lý. */
export function ClassList({ management = false }) {
  const [params, setParams] = useState(defaultParams);
  const scope = management ? 'management' : 'open';
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'list', scope, params],
    queryFn: () => listClasses({ ...params, scope }),
    placeholderData: keepPreviousData,
  });
  const filters = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'filters'],
    queryFn: getClassFilters,
  });
  const onFilter = (next) => setParams((prev) => ({ ...prev, ...next, page: TABLE.DEFAULT_PAGE }));
  const onPage = (page, pageSize) => setParams((prev) => ({ ...prev, page, pageSize }));
  const listProps = { items: query.data?.data ?? [], meta: query.data?.meta, params, onPage };

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <Flex justify="space-between" wrap="wrap" align="center" gap="middle">
        <Typography.Title level={2} style={{ margin: 0 }}>
          {management ? 'Quản lý lớp' : 'Lớp đang mở'}
        </Typography.Title>
        {management && (
          <PermissionGate permission={P.CLASS_CREATE}>
            <Link to={ROUTES.MANAGE_CLASS_NEW}>Tạo lớp</Link>
          </PermissionGate>
        )}
      </Flex>
      <ClassListFilters management={management} query={filters} onFilter={onFilter} />
      {filters.isError && (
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
    </Space>
  );
}
