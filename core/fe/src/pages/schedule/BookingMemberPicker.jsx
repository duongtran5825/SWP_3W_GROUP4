import { useInfiniteQuery } from '@tanstack/react-query';
import { Alert, Card, Flex, Select, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { QUERY_KEYS, TABLE } from '@/constants';
import { listMembers } from '@/services/member.service';

const SEARCH_DELAY_MS = 250;
const LOAD_MORE_DISTANCE = 48;

function useMemberOptions(search, open) {
  const [keyword, setKeyword] = useState('');
  useEffect(() => {
    const timer = window.setTimeout(() => setKeyword(search), SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [search]);

  const waiting = search !== keyword;
  const query = useInfiniteQuery({
    queryKey: [...QUERY_KEYS.MEMBERS, 'booking-search', keyword],
    queryFn: ({ pageParam }) => listMembers({ search: keyword || undefined, page: pageParam }),
    initialPageParam: TABLE.DEFAULT_PAGE,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    enabled: open && !waiting,
  });
  const members = waiting ? [] : (query.data?.pages.flatMap((page) => page.data) ?? []);
  const options = members.map(({ id, fullName, phone, email }) => ({
    value: id,
    label: [fullName, phone, email].filter(Boolean).join(' · '),
    fullName,
    contact: [phone, email].filter(Boolean).join(' · '),
  }));
  const loadMore = ({ currentTarget }) => {
    const { scrollHeight, scrollTop, clientHeight } = currentTarget;
    if (scrollHeight - scrollTop - clientHeight > LOAD_MORE_DISTANCE) return;
    if (query.hasNextPage && !query.isFetching && !waiting) query.fetchNextPage();
  };
  return {
    options,
    loadMore,
    loading: waiting || query.isFetching,
    error: waiting ? null : query.error,
  };
}

/** Tìm và chọn hội viên ngay trong danh sách gợi ý của màn đăng ký hộ. */
export function BookingMemberPicker({
  memberId,
  onSelect,
  description = 'Gõ tên, email hoặc số điện thoại để tìm hội viên cần đăng ký hoặc hủy lớp.',
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const { options, loadMore, loading, error } = useMemberOptions(search, open);
  const onSearch = (text) => {
    setSearch(text.trim().replace(/\s+/g, ' '));
    if (text) onSelect(null);
  };

  return (
    <Card title="Chọn hội viên để hỗ trợ">
      <Flex vertical gap="middle">
        <Typography.Text type="secondary">{description}</Typography.Text>
        <Select
          aria-label="Chọn hội viên"
          placeholder="Tìm theo tên, email hoặc số điện thoại"
          style={{ width: '100%' }}
          allowClear
          showSearch={{ filterOption: false, onSearch }}
          value={memberId}
          options={options}
          optionRender={({ data }) => (
            <div style={{ whiteSpace: 'normal', overflowWrap: 'anywhere' }}>
              <strong>{data.fullName}</strong>
              {data.contact && <div>{data.contact}</div>}
            </div>
          )}
          loading={loading}
          onOpenChange={setOpen}
          onPopupScroll={loadMore}
          onInputKeyDown={(event) => {
            if (event.key === 'Enter' && open && !options.length) event.stopPropagation();
          }}
          onChange={(id) => {
            setSearch('');
            onSelect(id ?? null);
          }}
          notFoundContent={
            loading
              ? 'Đang tìm hội viên…'
              : error
                ? 'Không tải được hội viên'
                : 'Không tìm thấy hội viên'
          }
        />
        {error && <Alert type="error" title={error.message || 'Không tải được hội viên'} />}
      </Flex>
    </Card>
  );
}
