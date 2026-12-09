import { EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS } from '@/constants';
import { useTableQuery } from '@/hooks/useTableQuery';
import * as auditService from '@/services/audit.service';
import { getApiAvailabilityNotice, shouldRetryApiQuery } from '@/utils/apiAvailability';
import {
  cleanAuditQueryParams,
  formatAuditActor,
  formatAuditEntity,
  formatAuditMetaSummary,
  getAuditActionMeta,
} from '@/utils/auditLog';
import { formatDateTime } from '@/utils/format';
import { AuditLogDetailModal } from './AuditLogDetailModal';
import { AuditLogFilters } from './AuditLogFilters';

function buildAuditColumns(onSelect) {
  return [
    {
      title: 'Thời gian',
      dataIndex: 'createdAt',
      width: 160,
      render: (value) => formatDateTime(value) || '—',
    },
    {
      title: 'Người thực hiện',
      key: 'actor',
      width: 220,
      render: (_, record) => {
        const actor = formatAuditActor(record);
        return (
          <div>
            <div>{actor.name}</div>
            {actor.email && (
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {actor.email}
              </Typography.Text>
            )}
          </div>
        );
      },
    },
    {
      title: 'Hành động',
      dataIndex: 'action',
      width: 140,
      render: (action) => {
        const meta = getAuditActionMeta(action);
        return <Tag color={meta.color}>{meta.label}</Tag>;
      },
    },
    {
      title: 'Đối tượng',
      key: 'entity',
      width: 190,
      render: (_, record) =>
        record.entityId
          ? `${formatAuditEntity(record.entity)} #${record.entityId}`
          : formatAuditEntity(record.entity),
    },
    {
      title: 'Chi tiết thay đổi',
      dataIndex: 'meta',
      ellipsis: true,
      render: (meta) => (
        <Typography.Text type="secondary">{formatAuditMetaSummary(meta)}</Typography.Text>
      ),
    },
    {
      title: 'IP',
      dataIndex: 'ip',
      width: 130,
      render: (ip) => ip || '—',
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Button type="link" size="small" icon={<EyeOutlined />} onClick={() => onSelect(record)}>
          Chi tiết
        </Button>
      ),
    },
  ];
}

function AuditLogsTableCard({ query, table, onSelect }) {
  const errorNotice = query.isError
    ? getApiAvailabilityNotice(query.error, 'Nhật ký thao tác')
    : null;
  const columns = buildAuditColumns(onSelect);

  return (
    <Card className="scms-data-card">
      <div className="scms-data-card__toolbar">
        <AuditLogFilters
          onChange={table.setFilters}
          onRefresh={() => query.refetch()}
          loading={query.isFetching}
        />
      </div>
      {errorNotice ? (
        <div style={{ padding: 24 }}>
          <Alert
            type={errorNotice.type}
            showIcon
            title={errorNotice.message}
            description={errorNotice.description}
            action={
              errorNotice.retryable && <Button onClick={() => query.refetch()}>Thử lại</Button>
            }
          />
        </div>
      ) : (
        <Table
          className="scms-data-table"
          rowKey="id"
          columns={columns}
          dataSource={query.data?.data ?? []}
          loading={query.isPending}
          pagination={table.paginationProps(query.data?.meta)}
          onChange={table.onTableChange}
          scroll={{ x: 960 }}
          locale={{ emptyText: 'Chưa có nhật ký thao tác phù hợp' }}
        />
      )}
    </Card>
  );
}

/** Trang xem nhật ký thao tác hệ thống (màn S28, S2-45). */
export default function AuditLogsPage() {
  const table = useTableQuery();
  const [selectedRecord, setSelectedRecord] = useState(null);
  const queryParams = cleanAuditQueryParams(table.params);

  const auditQuery = useQuery({
    queryKey: [...QUERY_KEYS.AUDIT_LOGS, queryParams],
    queryFn: () => auditService.listAuditLogs(queryParams),
    retry: shouldRetryApiQuery,
  });

  return (
    <>
      <PageHeader
        title="Nhật ký thao tác"
        subtitle="Tra cứu lịch sử thao tác hệ thống theo thời gian, tài khoản, hành động và đối tượng"
      />
      <AuditLogsTableCard query={auditQuery} table={table} onSelect={setSelectedRecord} />
      <AuditLogDetailModal record={selectedRecord} onClose={() => setSelectedRecord(null)} />
    </>
  );
}
