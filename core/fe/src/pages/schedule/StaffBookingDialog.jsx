import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Input, Modal, Space } from 'antd';
import { useState } from 'react';
import { generatePath, useNavigate } from 'react-router';
import { QUERY_KEYS, ROUTES } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import {
  cancelClassForMember,
  cancelPaidEnrollment,
  createCourseOrder,
  enrollClassForMember,
  previewPaidEnrollmentCancellation,
} from '@/services/class.service';
import { formatCurrency } from '@/utils/format';

const REASON_MAX_LENGTH = 255;

function saveBooking({ row, memberId, paid, cancel, reason }) {
  if (cancel && paid) return cancelPaidEnrollment(row.enrollment.id, reason.trim());
  if (cancel) return cancelClassForMember(row.id, memberId);
  if (row.price > 0) return createCourseOrder(row.id, false, memberId);
  return enrollClassForMember(row.id, memberId);
}

function CancellationPreview({ query, reason, setReason }) {
  const quote = query.data?.data;
  return (
    <ClassQueryState query={query}>
      <div>Phí hủy {formatCurrency(quote?.fee)}</div>
      <div>Số tiền hoàn {formatCurrency(quote?.refundAmount)}</div>
      <Input.TextArea
        aria-label="Lý do hủy hộ"
        placeholder="Nhập lý do hủy hộ"
        value={reason}
        maxLength={REASON_MAX_LENGTH}
        onChange={(event) => setReason(event.target.value)}
      />
    </ClassQueryState>
  );
}

function BookingPrice({ row }) {
  if (Number(row.price) <= 0) return <span>Miễn phí · Xác nhận đăng ký ngay</span>;
  return <span>Học phí {formatCurrency(row.priceForRemaining)} · Tạo hóa đơn tại quầy</span>;
}

/** Yêu cầu xác nhận trước khi đăng ký hộ, hủy chỗ hoặc hủy khóa đã thanh toán. */
export function StaffBookingDialog({ row, memberId, paid, cancel, onClose }) {
  const [reason, setReason] = useState('');
  const navigate = useNavigate();
  const { can } = usePermission();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const enrollmentId = row.enrollment?.id;
  const paidCancellation = cancel && paid;
  const preview = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'cancel-preview', enrollmentId],
    queryFn: () => previewPaidEnrollmentCancellation(enrollmentId),
    enabled: paidCancellation,
  });
  const save = useMutation({
    mutationFn: () => saveBooking({ row, memberId, paid, cancel, reason }),
    onSuccess: async ({ message: confirmation, data }) => {
      await Promise.all(
        [QUERY_KEYS.CLASSES, QUERY_KEYS.SCHEDULE, QUERY_KEYS.INVOICES, QUERY_KEYS.MEMBERS].map(
          (queryKey) => queryClient.invalidateQueries({ queryKey }),
        ),
      );
      if (confirmation) void message.success(confirmation);
      onClose();
      if (!cancel && row.price > 0 && data?.id && can(P.INVOICE_READ_ALL)) {
        navigate(generatePath(ROUTES.INVOICE_DETAIL, { invoiceId: data.id }));
      }
    },
  });
  return (
    <Modal
      open
      title={cancel ? 'Xác nhận hủy hộ' : 'Xác nhận đăng ký hộ'}
      okText={cancel ? 'Hủy đăng ký' : 'Đăng ký'}
      cancelText="Quay lại"
      onOk={() => save.mutate()}
      onCancel={() => !save.isPending && onClose()}
      confirmLoading={save.isPending}
      okButtonProps={{
        danger: cancel,
        disabled: paidCancellation && (!preview.isSuccess || !reason.trim()),
      }}
    >
      <Space orientation="vertical" style={{ width: '100%' }}>
        <strong>{row.name}</strong>
        {!cancel && <BookingPrice row={row} />}
        {paidCancellation && (
          <CancellationPreview query={preview} reason={reason} setReason={setReason} />
        )}
        {save.isError && <Alert showIcon type="error" title={save.error.message} />}
      </Space>
    </Modal>
  );
}
