import { useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PERMISSIONS } from '@scms/shared';
import { Alert, App, Button, Card, Flex, Input, Select, Space, Table, Typography } from 'antd';
import { QUERY_KEYS, TABLE } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { createMember, listMembers, updateMember } from '@/services/member.service';
import { MemberDetail } from './MemberDetail';
import { MemberForm } from './MemberForm';

const OPTIONS = [
  { value: 'REGISTERED', label: 'Đã đăng ký lớp' },
  { value: 'NO_COURSE', label: 'Chưa đăng ký lớp' },
  { value: 'UNVERIFIED', label: 'Email chưa xác minh' },
  { value: 'WAITING', label: 'Đang trong hàng chờ' },
];
const initialParams = { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE };

function MemberFilters({ onFilter }) {
  return (
    <Flex wrap gap="small" style={{ marginBottom: 16 }}>
      <Input.Search
        aria-label="Tìm hội viên"
        placeholder="Tìm theo tên, email hoặc số điện thoại"
        allowClear
        style={{ flex: '1 1 320px' }}
        onSearch={(value) => onFilter({ search: value.trim() || undefined })}
      />
      <Select
        aria-label="Lọc theo lớp"
        placeholder="Tất cả hội viên"
        allowClear
        options={OPTIONS}
        style={{ width: 220 }}
        onChange={(courseFilter) => onFilter({ courseFilter })}
      />
    </Flex>
  );
}

function memberColumns(can, showDetails, edit) {
  return [
    {
      title: 'Họ và tên',
      dataIndex: 'fullName',
      render: (name, member) => (
        <Button type="link" onClick={() => showDetails(member.id)}>
          {name}
        </Button>
      ),
    },
    { title: 'Số điện thoại', dataIndex: 'phone', render: (value) => value || '—' },
    { title: 'Email', dataIndex: 'email', render: (value) => value || '—' },
    { title: 'Lớp đã đăng ký', dataIndex: 'activeCourseCount' },
    { title: 'Lớp gần nhất', render: (_, member) => member.latestCourse?.name ?? '—' },
    ...(can(PERMISSIONS.MEMBER_UPDATE)
      ? [
          {
            title: 'Thao tác',
            render: (_, member) => <Button onClick={() => edit(member)}>Sửa</Button>,
          },
        ]
      : []),
  ];
}

/** Danh sách hội viên và thao tác tại quầy theo quyền của tài khoản. */
export default function MemberListPage() {
  const { can } = usePermission();
  const { message } = App.useApp();
  const client = useQueryClient();
  const [params, setParams] = useState(initialParams);
  const [editing, setEditing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'list', params],
    queryFn: () => listMembers(params),
    placeholderData: keepPreviousData,
  });
  const mutation = useMutation({
    mutationFn: ({ id, values }) => (id ? updateMember(id, values) : createMember(values)),
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: QUERY_KEYS.MEMBERS });
      setEditing(null);
      void message.success('Đã lưu thông tin hội viên');
    },
  });
  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));
  const edit = (member) => {
    mutation.reset();
    setEditing(member);
  };
  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      <Flex justify="space-between" align="center" wrap gap="middle">
        <Typography.Title level={2} style={{ margin: 0 }}>
          Hội viên
        </Typography.Title>
        {can(PERMISSIONS.MEMBER_CREATE) && (
          <Button type="primary" onClick={() => edit({})}>
            Đăng ký hội viên
          </Button>
        )}
      </Flex>
      <Card>
        <MemberFilters onFilter={filter} />
        {query.isError ? (
          <Alert
            type="error"
            showIcon
            title="Không tải được hội viên"
            description={query.error.message}
            action={<Button onClick={() => query.refetch()}>Thử lại</Button>}
          />
        ) : (
          <Table
            rowKey="id"
            columns={memberColumns(can, setDetailId, edit)}
            dataSource={query.data?.data ?? []}
            loading={query.isFetching}
            scroll={{ x: 850 }}
            locale={{ emptyText: 'Không có hội viên phù hợp' }}
            pagination={{
              current: params.page,
              pageSize: params.pageSize,
              total: query.data?.meta?.total ?? 0,
              showSizeChanger: true,
              pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
              onChange: (page, pageSize) =>
                setParams((current) => ({ ...current, page, pageSize })),
            }}
          />
        )}
      </Card>
      {editing && (
        <MemberForm member={editing} mutation={mutation} onClose={() => setEditing(null)} />
      )}
      {detailId && <MemberDetail id={detailId} onClose={() => setDetailId(null)} />}
    </Space>
  );
}
