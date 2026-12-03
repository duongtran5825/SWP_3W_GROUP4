import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS, SETTING_GROUPS } from '@scms/shared';
import { Alert, App, Button, Card, Collapse, Table, Typography } from 'antd';
import { QUERY_KEYS } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { listSettings, updateSettings } from '@/services/setting.service';
import { SettingEditor } from './SettingEditor';

const GROUP_LABELS = {
  [SETTING_GROUPS.ACCOUNT]: 'Tài khoản',
  [SETTING_GROUPS.CENTER]: 'Trung tâm',
  [SETTING_GROUPS.CLASS]: 'Lớp học',
  [SETTING_GROUPS.PAYMENT]: 'Thanh toán',
};

/** Hiển thị cấu hình theo nhóm và cập nhật theo quyền được cấp. */
export default function SettingsPage() {
  const { can } = usePermission();
  const { message } = App.useApp();
  const client = useQueryClient();
  const [editing, setEditing] = useState(null);
  const query = useQuery({ queryKey: QUERY_KEYS.SETTINGS, queryFn: listSettings });
  const mutation = useMutation({
    mutationFn: updateSettings,
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: QUERY_KEYS.SETTINGS });
      setEditing(null);
      void message.success('Đã cập nhật cấu hình');
    },
  });
  const columns = [
    { title: 'Cấu hình', dataIndex: 'label' },
    { title: 'Giá trị', dataIndex: 'value', render: (value) => value || '—' },
    { title: 'Mô tả', dataIndex: 'description' },
    ...(can(PERMISSIONS.SETTING_UPDATE)
      ? [
          {
            title: 'Thao tác',
            render: (_, item) => (
              <Button
                onClick={() => {
                  mutation.reset();
                  setEditing(item);
                }}
              >
                Sửa
              </Button>
            ),
          },
        ]
      : []),
  ];
  const groups = (query.data?.data ?? [])
    .filter(({ group }) => GROUP_LABELS[group])
    .map(({ group, items }) => ({
      key: group,
      label: GROUP_LABELS[group],
      children: (
        <Table
          rowKey="key"
          columns={columns}
          dataSource={items}
          pagination={false}
          scroll={{ x: 750 }}
        />
      ),
    }));
  return (
    <>
      <header className="scms-page-header">
        <Typography.Title level={2}>Cấu hình hệ thống</Typography.Title>
      </header>
      <Card loading={query.isPending}>
        {query.isError ? (
          <Alert
            type="error"
            showIcon
            title="Không tải được cấu hình"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        ) : (
          <Collapse items={groups} />
        )}
      </Card>
      {editing && (
        <SettingEditor item={editing} mutation={mutation} onClose={() => setEditing(null)} />
      )}
    </>
  );
}
