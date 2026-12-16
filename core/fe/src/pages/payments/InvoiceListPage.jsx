import { ReloadOutlined } from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Card } from 'antd';
import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, ROUTES, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { listInvoices } from '@/services/payment.service';
import { InvoiceCashModal } from './InvoiceCashModal';
import { InvoiceListFilters } from './InvoiceListFilters';
import { InvoiceListResults } from './InvoiceListResults';
import './invoices.css';

/** Danh sách lấy theo phạm vi hóa đơn của người đang đăng nhập và hỗ trợ thu tiền mặt (S1-55). */
export default function InvoiceListPage() {
  const { user } = useAuth();
  const { can } = usePermission();
  const navigate = useNavigate();
  const canReadAll = can(PERMISSIONS.INVOICE_READ_ALL);
  const canRecordCash = can(PERMISSIONS.PAYMENT_RECORD_CASH);
  const [cashInvoice, setCashInvoice] = useState(null);
  const [params, setParams] = useState({
    page: TABLE.DEFAULT_PAGE,
    pageSize: TABLE.DEFAULT_PAGE_SIZE,
  });
  const query = useQuery({
    queryKey: [...QUERY_KEYS.INVOICES, 'list', user?.id, canReadAll, params],
    queryFn: ({ signal }) => listInvoices(params, { own: !canReadAll, signal }),
  });
  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));
  const changePage = (page, pageSize) => setParams((current) => ({ ...current, page, pageSize }));

  return (
    <div className={`scms-invoice-page${canReadAll ? '' : ' scms-invoice-page--member'}`}>
      <PageHeader
        title={canReadAll ? 'Hóa đơn' : 'Hóa đơn của tôi'}
        subtitle={
          canReadAll
            ? 'Tra cứu hóa đơn và ghi nhận thanh toán tại quầy.'
            : 'Xem hóa đơn và trạng thái thanh toán của bạn.'
        }
      />
      <Card className={`scms-workspace-card${canReadAll ? '' : ' scms-invoice-card--member'}`}>
        <div className="scms-invoice-toolbar">
          <div className="scms-invoice-toolbar__primary">
            <Button
              icon={<ReloadOutlined />}
              loading={query.isFetching}
              onClick={() => query.refetch()}
            >
              Làm mới
            </Button>
          </div>
          <InvoiceListFilters
            canReadAll={canReadAll}
            onSearch={(search) => filter({ search })}
            onStatus={(status) => filter({ status })}
          />
        </div>
        <InvoiceListResults
          query={query}
          canReadAll={canReadAll}
          canRecordCash={canRecordCash}
          params={params}
          onPage={changePage}
          onRetry={() => query.refetch()}
          onCollectCash={setCashInvoice}
        />
      </Card>
      <InvoiceCashModal
        invoiceId={cashInvoice?.id}
        initialInvoice={cashInvoice}
        onClose={() => setCashInvoice(null)}
        onPaid={(paidInvoice) => {
          const paidId = paidInvoice?.id ?? cashInvoice?.id;
          setCashInvoice(null);
          if (paidId) {
            navigate(generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: String(paidId) }), {
              state: { cashCollected: true },
            });
          }
        }}
      />
    </div>
  );
}
