import { Alert, Button, Skeleton } from 'antd';

/** Giữ thông báo lỗi và thao tác thử lại thống nhất giữa các màn lớp học. */
export function ClassQueryState({ query, children }) {
  if (query.isPending) return <Skeleton active />;
  if (query.isError) {
    return (
      <Alert
        showIcon
        type="error"
        title="Không tải được dữ liệu"
        description={
          query.error.status === 404
            ? 'Chức năng lớp học chưa sẵn sàng. Vui lòng liên hệ quản trị viên.'
            : query.error.message
        }
        action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
      />
    );
  }
  return children;
}
