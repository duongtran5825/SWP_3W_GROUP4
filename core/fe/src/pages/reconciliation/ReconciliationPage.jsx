/* eslint-disable max-lines, complexity, max-lines-per-function */
import { CheckCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Col, Row, Space, Statistic, Table, Tag, Typography } from 'antd';
import { useState } from 'react';
import { generatePath, Link } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { useTableQuery } from '@/hooks/useTableQuery';
import * as reconciliationService from '@/services/reconciliation.service';
import { getApiAvailabilityNotice, shouldRetryApiQuery } from '@/utils/apiAvailability';
import { formatCurrency, formatDateTime } from '@/utils/format';
import {
  canConfirmManualPayment,
  cleanReconciliationQueryParams,
  RECONCILIATION_REASON,
  RECONCILIATION_REASON_META,
  RECONCILIATION_STATUS_META,
} from '@/utils/reconciliation';
import { ManualConfirmModal } from './ManualConfirmModal';
import { ReconciliationDetailDrawer } from './ReconciliationDetailDrawer';
import { ReconciliationFilters } from './ReconciliationFilters';
import { ReconciliationNoteModal } from './ReconciliationNoteModal';

const SUMMARY_GUTTER = 16;

function SummaryStrip({ summary, loading }) {
  return (
    <Row gutter={[SUMMARY_GUTTER, SUMMARY_GUTTER]} style={{ marginBottom: 16 }}>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic title="Phiếu đang chờ xử lý" value={summary?.open ?? 0} loading={loading} />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic
            title="Cảnh báo chuyển lặp"
            value={summary?.duplicate ?? 0}
            loading={loading}
            styles={{ content: { color: (summary?.duplicate ?? 0) > 0 ? '#cf1322' : undefined } }}
          />
        </Card>
      </Col>
      <Col xs={24} sm={8}>
        <Card size="small">
          <Statistic
            title="Quá hạn nhắc xử lý"
            value={summary?.overdue ?? 0}
            loading={loading}
            styles={{ content: { color: (summary?.overdue ?? 0) > 0 ? '#d46b08' : undefined } }}
          />
        </Card>
      </Col>
    </Row>
  );
}

function buildColumns({ onOpenDetail, onQuickConfirm }) {
  return [
    { title: 'Mã phiếu', dataIndex: 'id', width: 95, render: (id) => `#${id}` },
    {
      title: 'Lý do',
      dataIndex: 'reason',
      width: 170,
      render: (reason) => {
        const meta = RECONCILIATION_REASON_META[reason];
        return <Tag color={meta?.color}>{meta?.label ?? reason}</Tag>;
      },
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 190,
      render: (status, record) => {
        const meta = RECONCILIATION_STATUS_META[status];
        return (
          <Space size={4} wrap>
            <Tag color={meta?.color}>{meta?.label ?? status}</Tag>
            {record.overdue && <Tag color="red">Quá hạn</Tag>}
          </Space>
        );
      },
    },
    {
      title: 'Hội viên',
      key: 'member',
      width: 190,
      render: (_, record) => (
        <div>
          <div>{record.member?.fullName ?? '—'}</div>
          {record.member?.phone && (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {record.member.phone}
            </Typography.Text>
          )}
        </div>
      ),
    },
    {
      title: 'Hóa đơn',
      key: 'invoice',
      width: 150,
      render: (_, record) =>
        record.invoice ? (
          <Link to={generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: String(record.invoice.id) })}>
            {record.invoice.code}
          </Link>
        ) : (
          '—'
        ),
    },
    {
      title: 'Số tiền',
      dataIndex: 'amount',
      align: 'right',
      width: 140,
      render: (amount) => <Typography.Text strong>{formatCurrency(amount)}</Typography.Text>,
    },
    {
      title: 'Thời gian tạo',
      dataIndex: 'createdAt',
      width: 155,
      render: (value) => formatDateTime(value) || '—',
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 220,
      render: (_, record) => (
        <Space size="small" wrap>
          <Button
            type="link"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => onOpenDetail(record.id)}
          >
            Xem & xử lý
          </Button>
          {canConfirmManualPayment(record) && record.reason === RECONCILIATION_REASON.UNDERPAID && (
            <Button
              type="link"
              size="small"
              icon={<CheckCircleOutlined />}
              onClick={() => onQuickConfirm(record)}
            >
              Xác nhận thủ công
            </Button>
          )}
        </Space>
      ),
    },
  ];
}

function ReconciliationTableCard({ query, table, columns }) {
  const errorNotice = query.isError
    ? getApiAvailabilityNotice(query.error, 'Hàng chờ đối soát thanh toán')
    : null;

  return (
    <Card className="scms-data-card">
      <div className="scms-data-card__toolbar">
        <ReconciliationFilters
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
          scroll={{ x: 1120 }}
          locale={{ emptyText: 'Hiện không có phiếu đối soát nào phù hợp' }}
        />
      )}
    </Card>
  );
}

/** Trang hàng chờ đối soát và xác nhận thanh toán thủ công (Màn S29, UC-PAY-05, S2-49). */
export default function ReconciliationPage() {
  const table = useTableQuery();
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [noteModal, setNoteModal] = useState(null);
  const queryParams = cleanReconciliationQueryParams(table.params);

  const listQuery = useQuery({
    queryKey: [...QUERY_KEYS.RECONCILIATIONS, queryParams],
    queryFn: () => reconciliationService.listReconciliations(queryParams),
    retry: shouldRetryApiQuery,
  });

  const summaryQuery = useQuery({
    queryKey: QUERY_KEYS.RECONCILIATION_SUMMARY,
    queryFn: reconciliationService.getReconciliationSummary,
    retry: shouldRetryApiQuery,
  });

  const columns = buildColumns({
    onOpenDetail: setSelectedCaseId,
    onQuickConfirm: setConfirmTarget,
  });

  return (
    <>
      <PageHeader
        title="Đối soát thanh toán"
        subtitle="Xem hàng chờ đối soát giao dịch chuyển khoản và xác nhận thanh toán thủ công theo sao kê"
      />
      <SummaryStrip summary={summaryQuery.data?.data} loading={summaryQuery.isPending} />
      <ReconciliationTableCard query={listQuery} table={table} columns={columns} />
      <ReconciliationDetailDrawer
        caseId={selectedCaseId}
        onClose={() => setSelectedCaseId(null)}
        onConfirm={setConfirmTarget}
        onReject={(record) => setNoteModal({ action: 'reject', record })}
        onIgnore={(record) => setNoteModal({ action: 'ignore', record })}
      />
      <ManualConfirmModal
        key={confirmTarget?.id ?? 'confirm'}
        record={confirmTarget}
        onClose={() => setConfirmTarget(null)}
        onConfirmed={() => setSelectedCaseId(null)}
      />
      <ReconciliationNoteModal
        key={`${noteModal?.action ?? 'note'}-${noteModal?.record?.id ?? ''}`}
        action={noteModal?.action}
        record={noteModal?.record}
        onClose={() => setNoteModal(null)}
        onCompleted={() => setSelectedCaseId(null)}
      />
    </>
  );
}
