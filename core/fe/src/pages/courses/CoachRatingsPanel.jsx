import { useState } from 'react';
import { PERMISSIONS } from '@scms/shared';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, Pagination, Rate, Space, Table, Tag } from 'antd';
import { usePermission } from '@/hooks/usePermission';
import { useAuth } from '@/hooks/useAuth';
import { useTableQuery } from '@/hooks/useTableQuery';
import { COURSE_KEYS } from '@/constants/courses';
import { listCoachRatings } from '@/services/course.service';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { RatingModerationModal } from './RatingModerationModal';

/** HLV chỉ thấy tên viết tắt; danh tính và thao tác kiểm duyệt đều do permission và API quyết định. */
export function CoachRatingsPanel({ coachId, compact = false }) {
  const { can } = usePermission();
  const { user } = useAuth();
  const table = useTableQuery();
  const moderation = can(PERMISSIONS.COURSE_RATING_MODERATE);
  const query = useQuery({
    queryKey: [...COURSE_KEYS.RATINGS, user?.id, moderation, coachId, table.params],
    queryFn: () => listCoachRatings(coachId, table.params),
  });
  if (compact && !moderation)
    return (
      <ClassQueryState query={query}>
        <ProfileReviews result={query.data} table={table} />
      </ClassQueryState>
    );
  if (compact && query.isSuccess && !query.data.data.length)
    return <p>Chưa có đánh giá từ học viên.</p>;
  return <RatingsTable query={query} table={table} moderation={moderation} />;
}
function RatingsTable({ query, table, moderation }) {
  const [item, setItem] = useState(null);
  const columns = [
    { title: 'Người đánh giá', dataIndex: 'memberName' },
    { title: 'Điểm khóa', dataIndex: 'courseStars' },
    { title: 'Điểm HLV', dataIndex: 'coachStars' },
    { title: 'Nhận xét', dataIndex: 'comment', render: (value) => value ?? 'Nhận xét đã được ẩn' },
    {
      title: 'Hiển thị',
      dataIndex: 'hidden',
      render: (value) => <Tag>{value ? 'Đã ẩn' : 'Công khai'}</Tag>,
    },
  ];
  if (moderation)
    columns.push({
      title: 'Thao tác',
      render: (_, row) => (
        <Button onClick={() => setItem(row)}>{row.hidden ? 'Hiện nhận xét' : 'Ẩn nhận xét'}</Button>
      ),
    });
  const averages = query.data?.meta?.averages;
  return (
    <ClassQueryState query={query}>
      <Space orientation="vertical" className="scms-full-width">
        <RatingAverages averages={averages} />
        <Table
          rowKey="id"
          columns={columns}
          dataSource={query.data?.data ?? []}
          pagination={table.paginationProps(query.data?.meta)}
          onChange={table.onTableChange}
          scroll={{ x: true }}
        />
        {item && <RatingModerationModal item={item} onClose={() => setItem(null)} />}
      </Space>
    </ClassQueryState>
  );
}

function RatingAverages({ averages }) {
  return (
    <Card size="small">
      Trung bình khóa: {averages?.courseStars ?? '—'} · Trung bình HLV:{' '}
      {averages?.coachStars ?? '—'}
    </Card>
  );
}

function ProfileReviews({ result, table }) {
  const { data, meta } = result;
  if (!data.length) return <p>Chưa có đánh giá từ học viên.</p>;
  return (
    <>
      <div className="scms-review-summary">
        <strong>HLV {Number(meta.averages.coachStars.toFixed(1))}/5</strong>
        <span>Khóa học {Number(meta.averages.courseStars.toFixed(1))}/5</span>
        <span>{meta.total} đánh giá</span>
      </div>
      {data.map((row) => (
        <article key={row.id}>
          <strong>{row.memberName}</strong>
          <div>
            HLV <Rate disabled value={row.coachStars} /> · Khóa học {row.courseStars}/5
          </div>
          <p>{row.comment ?? 'Nhận xét đã được ẩn'}</p>
        </article>
      ))}
      <Pagination
        {...table.paginationProps(meta)}
        size="small"
        hideOnSinglePage
        showSizeChanger={false}
        onChange={(current, pageSize) => table.onTableChange({ current, pageSize })}
      />
    </>
  );
}
