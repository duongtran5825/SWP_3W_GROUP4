import { useState } from 'react';
import { Popconfirm, Select } from 'antd';

const SELECT_WIDTH = 180;

/** Chọn vai trò chưa ghi ngay; yêu cầu xác nhận giá trị mới. */
export function RoleChangeSelect({ user, options, onChange }) {
  const [pending, setPending] = useState(null);
  return (
    <Popconfirm
      open={pending !== null}
      title="Xác nhận đổi vai trò?"
      description="Quyền truy cập của tài khoản sẽ thay đổi và phiên hiện tại sẽ hết hiệu lực."
      okText="Đổi vai trò"
      cancelText="Hủy"
      onConfirm={() => {
        onChange(user, pending);
        setPending(null);
      }}
      onCancel={() => setPending(null)}
    >
      <Select
        size="small"
        style={{ width: SELECT_WIDTH }}
        value={pending ?? user.role?.id}
        options={options}
        onChange={(id) => {
          if (id !== user.role?.id) setPending(id);
        }}
      />
    </Popconfirm>
  );
}
