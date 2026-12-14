import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Flex, Select, Tabs, Typography } from 'antd';
import { useState } from 'react';
import { QUERY_KEYS, TABLE } from '@/constants';
import { ENROLLMENT_STATUS } from '@/constants/classes';
import { ClassCards } from '@/pages/courses/ClassCards';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { listClasses, listMemberClasses } from '@/services/class.service';
import { listMembers } from '@/services/member.service';
import { BookingDrawerAction, BookingSearch } from './MemberBookingControls';
import { StaffBookingDialog } from './StaffBookingDialog';

const defaultPage = { page: TABLE.DEFAULT_PAGE, pageSize: TABLE.DEFAULT_PAGE_SIZE };
const modes = [
  { key: 'enrolled', label: 'Đã đăng ký' },
  { key: 'open', label: 'Đăng ký lớp mới' },
];

function MemberPicker({ onSelect }) {
  const [search, setSearch] = useState('');
  const query = useQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'booking-search', search],
    queryFn: () => listMembers({ search }),
    enabled: Boolean(search),
  });

  return (
    <Card title="Chọn hội viên để hỗ trợ">
      <Flex vertical gap="middle">
        <Typography.Text type="secondary">
          Gõ tên, email hoặc số điện thoại để chọn hội viên và hỗ trợ đăng ký lớp.
        </Typography.Text>
        <Select
          showSearch
          filterOption={false}
          onSearch={(val) => setSearch(val.trim())}
          allowClear
          style={{ width: '100%' }}
          aria-label="Chọn hội viên"
          placeholder="Tìm theo tên, email hoặc số điện thoại"
          loading={query.isFetching}
          onChange={(id) => onSelect(id ?? null)}
          options={(query.data?.data ?? []).map(({ id, fullName, phone, email }) => ({
            value: id,
            label: [fullName, phone || email].filter(Boolean).join(' · '),
          }))}
          notFoundContent={search ? 'Không tìm thấy hội viên' : 'Gõ tên, email hoặc SĐT để tìm'}
        />
        {query.isError && <Alert type="error" title={query.error.message} />}
      </Flex>
    </Card>
  );
}

function staffAction(row, enrolled) {
  if (!enrolled) {
    return {
      allowed: row.canEnroll,
      reason: row.enrollReason,
      label: 'Đăng ký hộ',
      type: 'primary',
      paid: false,
    };
  }
  const paid =
    row.enrollment?.status === ENROLLMENT_STATUS.BOOKED && Boolean(row.enrollment.invoiceId);
  const pending = row.enrollment?.status === ENROLLMENT_STATUS.PENDING_PAYMENT;
  return {
    allowed: paid || pending || row.canCancel,
    reason: row.cancelReason,
    label: 'Hủy hộ',
    type: 'default',
    paid,
  };
}

function StaffBookingAction({ row, enrolled, onSelect }) {
  const { allowed, reason, label, type, paid } = staffAction(row, enrolled);
  return (
    <Flex vertical align="start" gap="small">
      <Button
        danger={enrolled}
        type={type}
        disabled={!allowed}
        title={allowed ? undefined : reason}
        onClick={() => onSelect({ row, paid, cancel: enrolled })}
      >
        {label}
      </Button>
      {!allowed && reason && <Typography.Text type="secondary">{reason}</Typography.Text>}
    </Flex>
  );
}

function staffClassPage(data, params, enrolled) {
  const rows = data?.data ?? [];
  if (!enrolled) return { items: rows, meta: data?.meta, page: params.page };
  const active = rows.filter(({ enrollment }) =>
    [ENROLLMENT_STATUS.BOOKED, ENROLLMENT_STATUS.PENDING_PAYMENT].includes(enrollment?.status),
  );
  const lastPage = Math.max(TABLE.DEFAULT_PAGE, Math.ceil(active.length / params.pageSize));
  const page = Math.min(params.page, lastPage);
  const start = (page - TABLE.DEFAULT_PAGE) * params.pageSize;
  return {
    items: active.slice(start, start + params.pageSize),
    meta: { total: active.length },
    page,
  };
}

/** Danh sách tìm lớp và đăng ký hoặc hủy cho hội viên đã chọn. */
export function MemberBookings({ memberId, mode, inDrawer = false }) {
  const [params, setParams] = useState(defaultPage);
  const [action, setAction] = useState(null);
  const enrolled = mode === 'enrolled';
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'staff-booking', memberId, mode, enrolled ? null : params],
    queryFn: () =>
      enrolled ? listMemberClasses(memberId) : listClasses({ ...params, scope: 'open', memberId }),
    placeholderData: keepPreviousData,
  });
  const { items, meta, page } = staffClassPage(query.data, params, enrolled);
  return (
    <>
      <div className="scms-class-list-panel">
        {!enrolled && (
          <BookingSearch
            count={
              inDrawer && query.isSuccess && !query.isPlaceholderData ? meta?.total : undefined
            }
            onSearch={(value) => setParams({ ...defaultPage, search: value.trim() || undefined })}
          />
        )}
        <ClassQueryState query={query}>
          <ClassCards
            items={items}
            meta={meta}
            params={{ ...params, page }}
            asOf={query.dataUpdatedAt}
            onPage={(page, pageSize) => setParams((previous) => ({ ...previous, page, pageSize }))}
            renderActions={(row) =>
              inDrawer ? (
                <BookingDrawerAction row={row} onSelect={setAction} />
              ) : (
                <StaffBookingAction row={row} enrolled={enrolled} onSelect={setAction} />
              )
            }
          />
        </ClassQueryState>
      </div>
      {action && (
        <StaffBookingDialog {...action} memberId={memberId} onClose={() => setAction(null)} />
      )}
    </>
  );
}

/** Chọn hội viên rồi đăng ký hoặc hủy lớp trong phạm vi quyền hỗ trợ. */
export function StaffBookingPanel() {
  const [memberId, setMemberId] = useState(null);
  const [mode, setMode] = useState('open');
  return (
    <Flex vertical gap="middle" align="stretch">
      <MemberPicker onSelect={setMemberId} />
      {memberId ? (
        <>
          <Tabs
            aria-label="Nghiệp vụ đăng ký hộ"
            items={modes}
            activeKey={mode}
            onChange={setMode}
          />
          <MemberBookings key={`${memberId}-${mode}`} memberId={memberId} mode={mode} />
        </>
      ) : (
        <Alert type="info" title="Chọn hội viên để xem và thay đổi đăng ký lớp." />
      )}
    </Flex>
  );
}
