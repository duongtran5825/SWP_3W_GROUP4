import { useState } from 'react';
import { SearchOutlined, TeamOutlined } from '@ant-design/icons';
import { StudentLink } from '@/pages/members/StudentLink';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Empty, Input, Pagination } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { QUERY_KEYS, TABLE } from '@/constants';
import { ENROLLMENT_STATUS_META } from '@/constants/classes';
import { usePermission } from '@/hooks/usePermission';
import { getClassRoster } from '@/services/class.service';
import { formatDateTime } from '@/utils/format';
import { normalizeSearch } from '@/utils/normalizeSearch';
import { ClassQueryState } from './ClassQueryState';
import { ClassStatusTag } from './ClassStatusTag';
import './classSections.css';
import './rosterRows.css';

function StudentRow({ entry }) {
  const { member, enrolledAt, status } = entry;
  const initials = member.fullName
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part.charAt(0))
    .join('');
  return (
    <li className="scms-roster-row">
      <div className="scms-roster-member">
        <Avatar aria-hidden size={40}>
          {initials}
        </Avatar>
        <div>
          <strong>
            <StudentLink member={member} />
          </strong>
          <span>{member.email || 'Chưa có email'}</span>
        </div>
      </div>
      <span>
        <small>Điện thoại</small>
        {member.phone || '—'}
      </span>
      <time dateTime={enrolledAt}>
        <small>Đăng ký</small>
        {formatDateTime(enrolledAt)}
      </time>
      <ClassStatusTag status={status} statuses={ENROLLMENT_STATUS_META} />
    </li>
  );
}

function Roster({ items, embedded }) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(TABLE.DEFAULT_PAGE);
  const keyword = normalizeSearch(search);
  const filtered = items.filter(({ member }) =>
    [member.fullName, member.email, member.phone].some((value) =>
      normalizeSearch(value || '').includes(keyword),
    ),
  );
  const [size, setSize] = useState(TABLE.DEFAULT_PAGE_SIZE);
  const current = Math.min(page, Math.max(1, Math.ceil(filtered.length / size)));
  const visible = embedded ? filtered : filtered.slice((current - 1) * size, current * size);
  return (
    <section className="scms-class-section scms-roster" aria-label="Danh sách học viên">
      <header>
        <h3>
          <TeamOutlined /> {embedded ? 'Học viên' : 'Danh sách học viên'}
          <span aria-live="polite">
            {keyword ? filtered.length + '/' : ''}
            {items.length}
          </span>
        </h3>
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Tìm tên, email, số điện thoại"
          aria-label="Tìm học viên theo tên, email hoặc số điện thoại"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(TABLE.DEFAULT_PAGE);
          }}
        />
      </header>
      {visible.length ? (
        <>
          <div className="scms-roster-head" aria-hidden="true">
            <span>Học viên</span>
            <span>Điện thoại</span>
            <span>Ngày đăng ký</span>
            <span>Trạng thái</span>
          </div>
          <ul>
            {visible.map((entry) => (
              <StudentRow key={entry.id} entry={entry} />
            ))}
          </ul>
        </>
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={keyword ? 'Không tìm thấy học viên phù hợp' : 'Chưa có học viên đăng ký'}
        />
      )}
      {!embedded && (
        <Pagination
          responsive
          hideOnSinglePage={size === TABLE.DEFAULT_PAGE_SIZE}
          pageSizeOptions={TABLE.PAGE_SIZE_OPTIONS}
          showSizeChanger={items.length > TABLE.DEFAULT_PAGE_SIZE}
          current={current}
          pageSize={size}
          total={filtered.length}
          onChange={(next, pageSize) => {
            setPage(next);
            setSize(pageSize);
          }}
        />
      )}
    </section>
  );
}

/** API kiểm tra quyền và phạm vi lớp trước khi trả danh sách học viên. */
export function ManagedClassRoster({ classId, embedded = false }) {
  const { can } = usePermission();
  const allowed = can(P.CLASS_READ_ALL, P.CLASS_VIEW_ROSTER, P.SCHEDULE_VIEW_TEACHING);
  const query = useQuery({
    queryKey: [...QUERY_KEYS.CLASSES, 'roster', classId],
    queryFn: () => getClassRoster(classId),
    enabled: allowed,
  });
  if (!allowed) return null;
  return (
    <ClassQueryState query={query}>
      <Roster key={classId} items={query.data?.data?.items ?? []} embedded={embedded} />
    </ClassQueryState>
  );
}
