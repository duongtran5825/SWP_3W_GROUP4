import { BellOutlined } from '@ant-design/icons';
import { App, Badge, Button, Grid, Popover } from 'antd';
import { useState } from 'react';
import { Link } from 'react-router';
import { NotificationList } from '@/components/common/NotificationList';
import { ROUTES } from '@/constants';
import { useNotificationReadActions, useNotifications } from '@/hooks/useNotifications';
import { getApiOperationErrorMessage } from '@/utils/apiAvailability';

const PANEL_WIDTH = 'min(360px, calc(100vw - 32px))';

/** Chuông hiển thị và đánh dấu đã đọc thông báo của tài khoản hiện tại. */
export function NotificationBell() {
  const { message } = App.useApp();
  const screens = Grid.useBreakpoint();
  const [open, setOpen] = useState(false);
  const query = useNotifications();
  const { mutation } = useNotificationReadActions((error) =>
    message.error(getApiOperationErrorMessage(error, 'đánh dấu thông báo đã đọc')),
  );
  const notifications = query.data?.data ?? [];
  const unreadCount = query.data?.meta?.unreadCount ?? 0;
  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (nextOpen) query.refetch({ cancelRefetch: false });
  };

  return (
    <Popover
      title="Thông báo"
      content={
        <div className="scms-notification-panel" style={{ width: PANEL_WIDTH }}>
          <NotificationList
            query={query}
            notifications={notifications}
            mutation={mutation}
            isBusy={mutation.isPending}
            compact
          />
          <div className="scms-notification-panel__footer">
            <Link to={ROUTES.NOTIFICATIONS} onClick={() => setOpen(false)}>
              Xem tất cả thông báo
            </Link>
          </div>
        </div>
      }
      trigger="click"
      placement={screens.sm ? 'bottomRight' : 'bottom'}
      open={open}
      onOpenChange={handleOpenChange}
    >
      <Badge count={unreadCount} offset={[-4, 6]}>
        <Button type="default" shape="circle" icon={<BellOutlined />} aria-label="Thông báo" />
      </Badge>
    </Popover>
  );
}
