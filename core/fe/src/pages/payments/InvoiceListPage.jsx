import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card } from 'antd';
import { PERMISSIONS } from '@scms/shared';
import { PageHeader } from '@/components/common/PageHeader';
import { QUERY_KEYS, TABLE } from '@/constants';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { listInvoices } from '@/services/payment.service';
import { InvoiceListFilters } from './InvoiceListFilters';
import { InvoiceListResults } from './InvoiceListResults';
import './invoices.css';

/** Danh sách lấy theo phạm vi hóa đơn của người đang đăng nhập. */
export default function InvoiceListPage() {
  const { user } = useAuth();
  const { can } = usePermission();
  const canReadAll = can(PERMISSIONS.INVOICE_READ_ALL);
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
    <div className="scms-invoice-page">
      <PageHeader
        title={canReadAll ? 'Hóa đơn' : 'Hóa đơn của tôi'}
        subtitle="Tra cứu hóa đơn, trạng thái thanh toán, hạn thanh toán và biên lai."
      />
      <Card>
        <InvoiceListFilters
          canReadAll={canReadAll}
          onSearch={(search) => filter({ search })}
          onStatus={(status) => filter({ status })}
        />
        <InvoiceListResults
          query={query}
          canReadAll={canReadAll}
          params={params}
          onPage={changePage}
          onRetry={() => query.refetch()}
        />
      </Card>
    </div>
  );
}
