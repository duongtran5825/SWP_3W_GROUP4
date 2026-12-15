import { useState } from 'react';
import { Select } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { PERMISSIONS as P } from '@scms/shared';
import { usePermission } from '@/hooks/usePermission';
import { listClasses } from '@/services/class.service';
import { listMembers } from '@/services/member.service';

function Lookup({ label, load, field, onChange }) {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const query = useQuery({
    queryKey: ['report-lookup', field, search],
    queryFn: () => load({ search: search.trim() || undefined }),
    enabled: open,
  });
  return (
    <div>
      <span>{label}</span>
      <Select
        aria-label={label}
        placeholder={label}

        allowClear
        showSearch={{ filterOption: false, onSearch: setSearch }}
        onOpenChange={setOpen}
        loading={query.isFetching}
        onChange={(value) => {
          setSearch('');
          onChange(value);
        }}
        options={query.data?.data.map((item) => ({
          value: item.id,
          label: item[field] + ' · #' + item.id,
        }))}
        notFoundContent={
          query.isError
            ? 'Không tải được danh sách'
            : query.isFetching
              ? 'Đang tìm…'
              : 'Không có kết quả'
        }
      />
    </div>
  );
}
export function ReportLookup({ update }) {
  const { can } = usePermission();
  return (
    <>
      {can(P.CLASS_READ_ALL) && (
        <Lookup
          label="Tìm lớp học"
          field="name"
          load={(params) => listClasses({ ...params, scope: 'management' })}
          onChange={(classId) => update({ classId })}
        />
      )}
      {can(P.MEMBER_READ) && (
        <Lookup
          label="Tìm hội viên"
          field="fullName"
          load={listMembers}
          onChange={(memberId) => update({ memberId })}
        />
      )}
    </>
  );
}
