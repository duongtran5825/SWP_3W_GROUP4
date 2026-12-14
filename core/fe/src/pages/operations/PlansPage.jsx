import { PlanEditor } from './PlanEditor';
import { Alert, Button, Card, Flex, Modal, Tag } from 'antd';
import { generatePath, useNavigate } from 'react-router';
import { useState } from 'react';
import { PERMISSIONS as P } from '@scms/shared';
import { PageHeader } from '@/components/common/PageHeader';
import { ROUTES, QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { formatCurrency, formatDateTime } from '@/utils/format';
import { BookingMemberPicker } from '../schedule/BookingMemberPicker';
import { ClassQueryState } from '../courses/ClassQueryState';
import { useResource, useSave } from './operations';
import './operations.css';

const path = '/membership-plans';
function Period({ period }) {
  const status = {
    ACTIVE: 'Đang sử dụng',
    EXPIRED: 'Hết hạn',
    CANCELLED: 'Đã hủy',
    FROZEN: 'Bảo lưu',
  };
  if (!period) return <Alert type="info" showIcon title="Chưa có gói tập" />;
  return (
    <Card title="Thời hạn sử dụng">
      {[period, ...period.nextPeriods].map((p) => (
        <p key={p.id}>
          <Tag color="blue">
            {new Date(p.startDate) > new Date() ? 'Sắp bắt đầu' : status[p.status]}
          </Tag>{' '}
          <strong>{p.plan.name}</strong> · {formatDateTime(p.startDate)} –{' '}
          {formatDateTime(p.endDate)}
        </p>
      ))}
    </Card>
  );
}

function PlanOrder({ plan, counter, memberId, renew, close }) {
  const navigate = useNavigate();
  const save = useSave(
    (invoice) => navigate(generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: String(invoice.id) })),
    [QUERY_KEYS.INVOICES],
  );
  return (
    <Modal
      open
      title={renew ? 'Gia hạn gói tập' : 'Đăng ký gói tập'}
      onCancel={close}
      okText="Tạo hóa đơn"
      cancelText="Hủy"
      confirmLoading={save.isPending}
      onOk={() =>
        save.mutate({
          path: counter ? '/memberships/orders' : '/memberships/me/orders',
          values: { planId: plan.id, ...(counter && { memberId }) },
        })
      }
    >
      <strong>
        {plan.name} · {formatCurrency(plan.price)} · {plan.durationDays} ngày
      </strong>
      <p>Gói có hiệu lực sau khi thanh toán. Nếu còn kỳ gói, kỳ mới sẽ nối tiếp kỳ cuối.</p>
    </Modal>
  );
}

function PlanCards({ plans, edit, buy, current }) {
  if (!plans.length) return <Alert type="info" title="Chưa có gói tập để hiển thị" />;
  return (
    <div className="scms-op-grid">
      {plans.map((p) => (
        <Card key={p.id}>
          <Flex vertical gap="small">
            <Flex justify="space-between">
              <Tag color={p.isActive ? 'green' : 'default'}>
                {p.isActive ? 'Đang bán' : 'Ngừng bán'}
              </Tag>
              {p.code}
            </Flex>
            <h3>{p.name}</h3>
            <div>
              <span className="scms-plan-price">{formatCurrency(p.price)}</span> / {p.durationDays}{' '}
              ngày
            </div>
            <p>{p.description}</p>
            <Flex gap="small" wrap>
              {edit && <Button onClick={() => edit(p)}>Chỉnh sửa</Button>}
              {buy && p.isActive && (
                <Button type="primary" onClick={() => buy(p)}>
                  {current === p.id ? 'Gia hạn' : 'Đăng ký'}
                </Button>
              )}
            </Flex>
          </Flex>
        </Card>
      ))}
    </div>
  );
}

function usePeriod(counter, memberId) {
  const { can } = usePermission();
  const lookup = counter
    ? memberId && '/memberships/member/' + memberId + '/current'
    : can(P.MEMBERSHIP_READ_OWN) && '/memberships/me/current';
  const period = useResource(lookup);
  const current = period.data?.data?.planId;
  const order = counter ? memberId && can(P.MEMBERSHIP_MANAGE) : can(P.MEMBERSHIP_PURCHASE);

  return { lookup, period, current, order };
}
export default function PlansPage() {
  const { can } = usePermission();
  const counter = can(P.MEMBERSHIP_READ_ALL);
  const [memberId, setMember] = useState();
  const [editing, setEditing] = useState();
  const [purchase, buy] = useState();
  const plans = useResource(path);
  const { lookup, period, current, order } = usePeriod(counter, memberId);
  return (
    <>
      <PageHeader
        title="Gói thành viên"
        subtitle="Theo dõi thời hạn và đăng ký kỳ tập tiếp theo."
        extra={
          can(P.MEMBERSHIP_PLAN_CREATE) && (
            <Button type="primary" onClick={() => setEditing({ isActive: true, durationDays: 30 })}>
              Tạo gói tập
            </Button>
          )
        }
      />
      <Flex vertical gap="middle">
        {counter && <BookingMemberPicker memberId={memberId} onSelect={setMember} />}
        {lookup && (
          <ClassQueryState query={period}>
            <Period period={period.data?.data} />
          </ClassQueryState>
        )}
        <ClassQueryState query={plans}>
          <PlanCards
            plans={plans.data?.data}
            current={current}
            edit={can(P.MEMBERSHIP_PLAN_UPDATE) ? setEditing : null}
            buy={order ? buy : null}
          />
        </ClassQueryState>
      </Flex>
      {editing && <PlanEditor item={editing} close={() => setEditing(null)} />}
      {purchase && (
        <PlanOrder
          plan={purchase}
          renew={current === purchase.id}
          memberId={memberId}
          counter={counter}
          close={() => buy(null)}
        />
      )}
    </>
  );
}
