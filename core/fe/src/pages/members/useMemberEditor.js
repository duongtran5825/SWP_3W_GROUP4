import { useMutation, useQueryClient } from '@tanstack/react-query';
import { App } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS } from '@/constants';
import { createMember, updateMember } from '@/services/member.service';

/** Điều khiển hộp thoại tạo hoặc sửa và tải lại hồ sơ khi lưu thành công. */
export function useMemberEditor() {
  const { message } = App.useApp();
  const client = useQueryClient();
  const [editing, setEditing] = useState(null);
  const closeEditor = () => setEditing(null);
  const mutation = useMutation({
    mutationFn: ({ id, values }) => (id ? updateMember(id, values) : createMember(values)),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: QUERY_KEYS.MEMBERS });
      closeEditor();
      void message.success('Đã lưu thông tin hội viên');
    },
  });
  const edit = (member) => {
    mutation.reset();
    setEditing(member);
  };
  return { editing, edit, closeEditor, mutation };
}
