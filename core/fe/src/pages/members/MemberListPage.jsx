import {
  IdcardOutlined,
  SearchOutlined,
  TeamOutlined,
  UsergroupAddOutlined,
} from '@ant-design/icons';
import { PERMISSIONS } from '@scms/shared';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Col, Row, Select, Table, Typography } from 'antd';
import { useMemo, useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { PermissionGate } from '@/components/common/PermissionGate';
import { SearchInput } from '@/components/common/SearchInput';
import { QUERY_KEYS, TABLE } from '@/constants';
import { usePermission } from '@/hooks/usePermission';
import { CLASS_READ_PERMISSIONS } from '@/pages/schedule/scheduleNavigation';
import { listMembers } from '@/services/member.service';
import { getMemberColumns } from './MemberColumns';
import { MemberDetail } from './MemberDetail';
import { MemberBookingDrawer } from './MemberBookingDrawer';
import { MemberForm } from './MemberForm';
import { useMemberEditor } from './useMemberEditor';
import './members.css';
import './memberExperience.css';

const OPTIONS = [
  { value: 'REGISTERED', label: 'Đã đăng ký khóa học' },
  { value: 'WAITING', label: 'Trong danh sách chờ' },
  { value: 'NO_COURSE', label: 'Chưa đăng ký khóa học' },
  { value: 'UNVERIFIED', label: 'Chưa xác minh email' },
];
const initialParams = { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE };

function MemberOverview({ total }) {
  return (
    <Row gutter={[20, 20]} className="scms-member-overview">
      <Col xs={24} md={8}>
        <Card className="scms-member-overview__metric">
          <span className="scms-member-overview__icon">
            <TeamOutlined />
          </span>
          <span>
            <Typography.Text type="secondary">Tổng hồ sơ hội viên</Typography.Text>
            <Typography.Title level={3}>{total}</Typography.Title>
          </span>
        </Card>
      </Col>
      <Col xs={24} md={16}>
        <Card className="scms-member-overview__hint">
          <span className="scms-member-overview__hint-mark">
            <SearchOutlined />
          </span>
          <span>
            <Typography.Text strong>Tra cứu nhanh và chính xác</Typography.Text>
            <Typography.Text type="secondary">
              Tìm theo họ tên, email hoặc số điện thoại đã chuẩn hóa.
            </Typography.Text>
          </span>
        </Card>
      </Col>
    </Row>
  );
}

function MembersDirectoryCard({ query, params, columns, onFilter, onPage, onSelect }) {
  const total = query.data?.meta?.total ?? 0;
  return (
    <Card className="scms-data-card scms-members-directory">
      <div className="scms-data-card__toolbar">
        <div className="scms-members-directory__heading">
          <Typography.Title level={4}>
            <IdcardOutlined /> Danh sách hồ sơ
            <span className="scms-members-directory__count">{total}</span>
          </Typography.Title>
          <Typography.Text type="secondary">
            Quản lý thông tin và khóa học của hội viên
          </Typography.Text>
        </div>
      </div>
      <div className="scms-members-directory__filters">
        <SearchInput
          aria-label="Tìm hội viên"
          placeholder="Tìm theo tên, SĐT hoặc email"
          onSearch={(value) => onFilter({ search: value.trim() || undefined })}
        />
        <Select
          className="scms-member-filter"
          aria-label="Lọc đăng ký khóa học"
          placeholder="Tất cả hội viên"
          allowClear
          options={OPTIONS}
          onChange={(courseFilter) => onFilter({ courseFilter })}
        />
      </div>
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
          onRow={(member) => ({
            onClick: () => onSelect(member.id),
            style: { cursor: 'pointer' },
          })}
          columns={columns}
          dataSource={query.data?.data ?? []}
          loading={query.isFetching}
          scroll={{ x: 1050 }}
          className="scms-data-table scms-member-table"
          locale={{ emptyText: 'Không có hội viên phù hợp' }}
          pagination={{
            current: params.page,
            pageSize: params.pageSize,
            total,
            showSizeChanger: true,
            pageSizeOptions: TABLE.PAGE_SIZE_OPTIONS,
            onChange: onPage,
          }}
        />
      )}
    </Card>
  );
}

/** Danh sách hội viên và thao tác tại quầy theo phong cách SWP391_Cu. */
export default function MemberListPage() {
  const { can } = usePermission();
  const [params, setParams] = useState(initialParams);
  const { editing, mutation, edit, closeEditor } = useMemberEditor();
  const [detailId, setDetailId] = useState(null);
  const [bookingMember, setBookingMember] = useState(null);
  const canUpdate = can(PERMISSIONS.MEMBER_UPDATE);
  const canBook = can(PERMISSIONS.CLASS_ENROLL_FOR_MEMBER) && can(CLASS_READ_PERMISSIONS);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'list', params],
    queryFn: () => listMembers(params),
    placeholderData: keepPreviousData,
  });
  const filter = (values) =>
    setParams((current) => ({ ...current, ...values, page: TABLE.DEFAULT_PAGE }));
  const columns = useMemo(
    () =>
      getMemberColumns({
        onViewDetail: (member) => setDetailId(member.id),
        canEditInDrawer: canUpdate,
        onPurchase: canBook ? setBookingMember : undefined,
      }),
    [canUpdate, canBook],
  );

  return (
    <div className="scms-member-list-page">
      <PageHeader
        title="Quản lý hội viên"
        subtitle="Hệ thống lưu trữ hồ sơ và quản lý trạng thái tập luyện của khách hàng."
        extra={
          <PermissionGate permission={PERMISSIONS.MEMBER_CREATE}>
            <Button
              type="primary"
              size="large"
              icon={<UsergroupAddOutlined />}
              onClick={() => edit({})}
            >
              Thêm hội viên
            </Button>
          </PermissionGate>
        }
      />
      <MemberOverview total={query.data?.meta?.total ?? 0} />
      <MembersDirectoryCard
        query={query}
        params={params}
        columns={columns}
        onFilter={filter}
        onPage={(page, pageSize) => setParams((current) => ({ ...current, page, pageSize }))}
        onSelect={setDetailId}
      />
      {editing && (
        <MemberForm
          member={editing}
          mutation={mutation}
          onClose={closeEditor}
          onOpenDuplicate={(id) => {
            closeEditor();
            setDetailId(id);
          }}
        />
      )}
      {detailId && (
        <MemberDetail
          id={detailId}
          onEdit={canUpdate ? edit : undefined}
          onClose={() => setDetailId(null)}
        />
      )}
      {bookingMember && (
        <MemberBookingDrawer member={bookingMember} onClose={() => setBookingMember(null)} />
      )}
    </div>
  );
}
