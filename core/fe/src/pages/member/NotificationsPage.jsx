import { Button, Card, Pagination } from 'antd';
import { useState } from 'react';
import { NotificationList } from '@/components/common/NotificationList';
import { PageHeader } from '@/components/common/PageHeader';
import { TABLE } from '@/constants';
import { useNotificationReadActions, useNotifications } from '@/hooks/useNotifications';
import { useTableQuery } from '@/hooks/useTableQuery';
import {
  NotificationFeedback,
  NotificationFilters,
  NotificationSelection,
} from './NotificationActions';
import './notifications.css';

function NotificationPagination({ table, query, clearSelection }) {
  if (!query.isSuccess) return null;
  if (table.params.page > 1 && query.data.data.length === 0) {
    return (
      <Button
        onClick={() => {
          table.setFilters({});
          clearSelection();
        }}
      >
        Về trang đầu
      </Button>
    );
  }
  if ((query.data.meta?.total ?? 0) <= TABLE.DEFAULT_PAGE_SIZE) return null;
  return (
    <div className="scms-notification-page__pagination">
      <Pagination
        responsive
        {...table.paginationProps(query.data.meta)}
        onChange={(page, pageSize) => {
          table.onTableChange({ current: page, pageSize });
          clearSelection();
        }}
      />
    </div>
  );
}

/** S21: lọc/phân trang, đọc từng mục hoặc nhóm; các mục lỗi vẫn giữ để retry. */
export default function NotificationsPage() {
  const table = useTableQuery();
  const query = useNotifications(table.params);
  const actions = useNotificationReadActions();
  const { mutation, bulkMutation, failedResults } = actions;
  const [selectedIds, setSelectedIds] = useState([]);
  const notifications = query.data?.data ?? [];
  const unreadIds = notifications.filter((item) => !item.readAt).map((item) => item.id);
  const selectedUnreadIds = selectedIds.filter((id) => unreadIds.includes(id));
  const isBusy = mutation.isPending || bulkMutation.isPending;
  const failedIds = failedResults.map((item) => item.id);
  const handleSelectionChange = (id, checked) =>
    setSelectedIds((ids) =>
      checked ? [...new Set([...ids, id])] : ids.filter((item) => item !== id),
    );

  return (
    <div className="scms-notification-page">
      <PageHeader
        title="Thông báo"
        extra={
          query.isSuccess && (
            <span className="scms-notification-page__count" role="status">
              Chưa đọc: {query.data.meta?.unreadCount ?? 0}
            </span>
          )
        }
      />
      <Card className="scms-notification-page__card">
        <div className="scms-notification-page__toolbar">
          {!query.isError && (
            <NotificationSelection
              unreadIds={unreadIds}
              selectedIds={selectedUnreadIds}
              isBusy={isBusy}
              bulkMutation={bulkMutation}
              onSelection={setSelectedIds}
            />
          )}
          <NotificationFilters
            table={table}
            onFilter={(value) => {
              table.setFilters({ readStatus: value || undefined });
              setSelectedIds([]);
            }}
          />
        </div>
        <NotificationFeedback actions={actions} isBusy={isBusy} />
        <NotificationList
          query={query}
          notifications={notifications}
          mutation={mutation}
          selectable
          selectedIds={selectedUnreadIds}
          onSelectionChange={handleSelectionChange}
          isBusy={isBusy}
          failedIds={failedIds}
        />
        <NotificationPagination
          table={table}
          query={query}
          clearSelection={() => setSelectedIds([])}
        />
      </Card>
    </div>
  );
}
