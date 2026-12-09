import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { previewSessionReschedule, rescheduleClassSession } from '@/services/class.service';
import {
  buildSessionReschedulePayload,
  extractScheduleConflicts,
  isSameSessionSlot,
} from '@/utils/classSession';

const toErrorFeedback = (error, fallbackMessage) => ({
  type: 'error',
  message: error.message || fallbackMessage,
  conflicts: extractScheduleConflicts(error),
});

/** Quản lý state kiểm tra lịch và xác nhận đổi giờ cho một buổi học (S2-46). */
export function useSessionReschedule({ session, onClose }) {
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const [verifiedPayload, setVerifiedPayload] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const previewMutation = useMutation({
    mutationFn: (payload) => previewSessionReschedule(session.id, payload),
    onSuccess: ({ data }, payload) => {
      const conflicts = data?.conflicts ?? [];
      if (conflicts.length) {
        setVerifiedPayload(null);
        setFeedback({ type: 'error', message: 'Lịch mới bị trùng với lịch học viên', conflicts });
        return;
      }
      setVerifiedPayload(payload);
      setFeedback({
        type: 'success',
        message: 'Khung giờ mới hợp lệ',
        description: `Đã kiểm tra ${data?.enrolledCount ?? 0} học viên đang đăng ký, không phát hiện xung đột lịch.`,
      });
    },
    onError: (error) => {
      setVerifiedPayload(null);
      setFeedback(toErrorFeedback(error, 'Không thể kiểm tra khung giờ mới'));
    },
  });

  const saveMutation = useMutation({
    mutationFn: (payload) => rescheduleClassSession(session.id, payload),
    onSuccess: async ({ message: confirmation }) => {
      message.success(confirmation || 'Đã đổi giờ buổi học và thông báo hội viên');
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.CLASSES });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.SCHEDULE });
      onClose();
    },
    onError: (error) => {
      setFeedback(toErrorFeedback(error, 'Không thể đổi giờ buổi học'));
      message.error(error.message);
    },
  });

  const handleCheck = (values) => {
    const payload = buildSessionReschedulePayload(values);
    if (isSameSessionSlot(session, payload)) {
      setVerifiedPayload(null);
      setFeedback({
        type: 'info',
        message: 'Khung giờ mới trùng với lịch hiện tại của buổi học',
        description: 'Vui lòng chọn ngày hoặc khung giờ khác trước khi xác nhận.',
      });
      return;
    }
    previewMutation.mutate(payload);
  };

  const resetPreview = () => {
    if (verifiedPayload || feedback) {
      setVerifiedPayload(null);
      setFeedback(null);
    }
  };

  return { previewMutation, saveMutation, verifiedPayload, feedback, handleCheck, resetPreview };
}
