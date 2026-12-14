import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Popconfirm, Space, Typography } from 'antd';
import { generatePath, Link, useNavigate } from 'react-router';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { ENROLLMENT_STATUS, WAITLIST_STATUS } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { createCourseOrder, enrollFreeClass, joinClassWaitlist } from '@/services/class.service';
import { formatCurrency, formatDateTime } from '@/utils/format';

const invoicePath = (invoiceId) =>
  generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: String(invoiceId) });

function ExistingEnrollment({ enrollment, canReadInvoice, compact }) {
  if (enrollment.status === ENROLLMENT_STATUS.BOOKED) {
    return compact ? null : <Alert type="success" showIcon title="Bạn đã đăng ký lớp này" />;
  }
  const deadline = formatDateTime(enrollment.holdExpiresAt);
  return (
    <Alert
      type="info"
      showIcon
      title="Đang giữ chỗ, chờ thanh toán"
      description={deadline ? `Giữ chỗ đến ${deadline}` : undefined}
      action={
        canReadInvoice &&
        enrollment.invoiceId && <Link to={invoicePath(enrollment.invoiceId)}>Xem hóa đơn</Link>
      }
    />
  );
}

function confirmationDetails(item, waiting, compact) {
  if (waiting) {
    return {
      label: 'Tham gia danh sách chờ',
      title: 'Xác nhận vào danh sách chờ',
      detail: 'Lớp đã đủ chỗ. Hệ thống sẽ ghi nhận yêu cầu vào danh sách chờ.',
      okText: 'Tham gia danh sách chờ',
    };
  }
  const paid = Number(item.price) > 0;
  const fee = formatCurrency(item.priceForRemaining);
  if (paid && !fee) return null;
  return {
    label: compact && paid ? `Đăng ký khóa học · ${fee}` : 'Đăng ký khóa học',
    title: 'Xác nhận đăng ký khóa học',
    detail: paid
      ? `Học phí cần thanh toán ${fee}. Đơn sẽ giữ chỗ đến hạn ghi trên hóa đơn.`
      : 'Khóa học này miễn phí.',
    okText: paid ? 'Tạo hóa đơn' : 'Xác nhận đăng ký',
  };
}

function Confirmation({ item, waiting, pending, onConfirm, compact }) {
  const details = confirmationDetails(item, waiting, compact);
  if (!details) return <Alert type="warning" title="Chưa tải được học phí" />;
  return (
    <Popconfirm
      title={details.title}
      description={details.detail}
      okText={details.okText}
      cancelText="Quay lại"
      disabled={pending}
      onConfirm={onConfirm}
    >
      <Button type="primary" loading={pending} block={compact}>
        {details.label}
      </Button>
    </Popconfirm>
  );
}

function EnrollmentFee({ item, compact }) {
  if (compact || !item.canEnroll || Number(item.price) <= 0) return null;
  return (
    <Typography.Text>
      Học phí cần thanh toán {formatCurrency(item.priceForRemaining)}
    </Typography.Text>
  );
}

function useEnrollment({ item, waiting, canReadInvoice }) {
  const { message } = App.useApp();
  const client = useQueryClient();
  const navigate = useNavigate();
  const paid = Number(item.price) > 0;
  return useMutation({
    mutationFn: () => {
      if (waiting) return joinClassWaitlist(item.id);
      return paid ? createCourseOrder(item.id, false) : enrollFreeClass(item.id);
    },
    onSuccess: ({ data }) => {
      const joinedWaitlist = waiting || data?.queued;
      const confirmation = joinedWaitlist
        ? 'Bạn đã vào danh sách chờ'
        : paid
          ? 'Đã tạo hóa đơn và giữ chỗ'
          : 'Đã đăng ký lớp';
      message.success(confirmation);
      void client.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      if (!joinedWaitlist && paid && data?.id) {
        void client.invalidateQueries({ queryKey: QUERY_KEYS.INVOICES });
        if (canReadInvoice) navigate(invoicePath(data.id));
      }
    },
    onError: () => client.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES }),
  });
}

function EnrollmentForm({ item, waiting, mutation, compact }) {
  const Container = compact ? 'div' : Card;
  return (
    <Container title={compact ? undefined : 'Đăng ký khóa học'}>
      <Space orientation="vertical" className={compact ? 'scms-class-card__enrollment' : undefined}>
        {item.canEnroll || waiting ? (
          <>
            <EnrollmentFee item={item} compact={compact} />
            <Confirmation
              item={item}
              compact={compact}
              waiting={waiting}
              pending={mutation.isPending}
              onConfirm={() => mutation.mutate()}
            />
          </>
        ) : (
          <Typography.Text type="secondary">
            {item.enrollReason ?? 'Lớp chưa nhận đăng ký'}
          </Typography.Text>
        )}
        {mutation.isError && <Alert showIcon type="error" title={mutation.error.message} />}
      </Space>
    </Container>
  );
}

/** Xác nhận phí do server tính trước khi tạo đơn và hiển thị trạng thái server trả. */
export function ClassEnrollmentActions({ item, compact = false }) {
  const { can } = usePermission();
  const waiting = !item.canEnroll && item.canJoinWaitlist;
  const canReadInvoice = can(P.INVOICE_READ_OWN, P.INVOICE_READ_ALL);
  const mutation = useEnrollment({ item, waiting, canReadInvoice });
  if (!can(P.CLASS_ENROLL_SELF)) return null;
  const enrollment = item.enrollment;
  if ([ENROLLMENT_STATUS.BOOKED, ENROLLMENT_STATUS.PENDING_PAYMENT].includes(enrollment?.status)) {
    return (
      <ExistingEnrollment
        enrollment={enrollment}
        canReadInvoice={canReadInvoice}
        compact={compact}
      />
    );
  }
  if (item.waitlist?.status === WAITLIST_STATUS.WAITING && !item.canEnroll) {
    return <Alert type="info" showIcon title="Bạn đang trong danh sách chờ" />;
  }

  return <EnrollmentForm item={item} waiting={waiting} mutation={mutation} compact={compact} />;
}
