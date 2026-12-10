import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Modal, Space } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import {
  cancelOwnEnrollment,
  cancelPaidEnrollment,
  previewPaidEnrollmentCancellation,
} from '@/services/class.service';
import { formatCurrency } from '@/utils/format';
import { ClassQueryState } from './ClassQueryState';

function CancelDialog({ item, paid, onClose }) {
  const client = useQueryClient();
  const { message } = App.useApp();
  const id = item.enrollment.id;
  const preview = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'cancel-preview', id],
    queryFn: () => previewPaidEnrollmentCancellation(id),
    enabled: paid,
    staleTime: 0,
  });
  const save = useMutation({
    mutationFn: () => (paid ? cancelPaidEnrollment(id) : cancelOwnEnrollment(item.id)),
    onSuccess: async ({ message: confirmation }) => {
      await Promise.all(
        [QUERY_KEYS.CLASSES, QUERY_KEYS.SCHEDULE, QUERY_KEYS.INVOICES].map((queryKey) =>
          client.invalidateQueries({ queryKey }),
        ),
      );
      void message.success(confirmation);
      onClose();
    },
  });
  const quote = preview.data?.data;
  return (
    <Modal
      open
      title="Xác nhận hủy đăng ký"
      okText="Hủy đăng ký"
      cancelText="Quay lại"
      confirmLoading={save.isPending}
      okButtonProps={{
        danger: true,
        disabled: paid && (!quote || preview.isFetching || preview.isError),
      }}
      onOk={() => save.mutate()}
      onCancel={() => !save.isPending && onClose()}
    >
      <Space orientation="vertical">
        <strong>{item.name}</strong>
        {paid && (
          <ClassQueryState query={preview}>
            <div>Phí hủy {formatCurrency(quote?.fee)}</div>
            <div>Số tiền hoàn {formatCurrency(quote?.refundAmount)}</div>
          </ClassQueryState>
        )}
        {save.isError && <Alert showIcon type="error" title={save.error.message} />}
      </Space>
    </Modal>
  );
}

/** Hủy đăng ký của chính chủ từ thẻ lớp, xem trước tiền hoàn nếu đã thanh toán. */
export function ClassCancelAction({ item }) {
  const [open, setOpen] = useState(false);
  const { can } = usePermission();
  if (!can(P.CLASS_CANCEL_SELF) || item.enrollment?.status !== ENROLLMENT_STATUS.BOOKED)
    return null;
  const paid = Boolean(item.enrollment.invoiceId);
  const allowed = paid || item.canCancel;
  return (
    <>
      <Button
        danger
        disabled={!allowed}
        title={allowed ? undefined : item.cancelReason}
        onClick={() => setOpen(true)}
      >
        Hủy đăng ký
      </Button>
      {open && <CancelDialog item={item} paid={paid} onClose={() => setOpen(false)} />}
    </>
  );
}
