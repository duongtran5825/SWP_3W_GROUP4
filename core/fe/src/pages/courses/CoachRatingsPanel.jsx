import { useState } from 'react';
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  ReadOutlined,
  StarFilled,
  CommentOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { formatDate } from '@/utils/format';
import './course-ratings.css';
import { PERMISSIONS } from '@scms/shared';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Button, Empty, Pagination, Rate, Tag } from 'antd';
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
  return (
    <ClassQueryState query={query}>
      <RatingList result={query.data} table={table} moderation={moderation} />
    </ClassQueryState>
  );
}

const scoreFormat = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 2,
  minimumFractionDigits: 1,
});

function RatingSummary({ meta }) {
  const metrics = [
    ['Lượt đánh giá', meta.total, <CommentOutlined />],
    ['Điểm khóa học', meta.averages?.courseStars, <ReadOutlined />],
    ['Điểm HLV', meta.averages?.coachStars, <TrophyOutlined />],
  ];
  return (
    <dl className="scms-rating-metrics">
      {metrics.map(([label, value, icon], index) => (
        <div key={label}>
          <dt>
            {icon}
            {label}
          </dt>
          <dd>
            {!Number.isFinite(value) ? '—' : index === 0 ? value : scoreFormat.format(value)}
            {index > 0 && (
              <small>
                / 5 <StarFilled />
              </small>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const demoPrefix = '[DEMO] ';

function commentText(comment) {
  if (comment === null) return 'Nhận xét đã được ẩn';
  const text = comment?.startsWith(demoPrefix) ? comment.slice(demoPrefix.length) : comment;
  return text || 'Học viên chỉ chấm điểm.';
}

function ReviewRow({ row, onModerate }) {
  const { memberName, hidden, comment, createdAt } = row;
  const demo = comment?.startsWith(demoPrefix);
  const action = hidden ? 'Hiện nhận xét' : 'Ẩn nhận xét';
  return (
    <li className="scms-rating-row">
      <div className="scms-rating-author">
        <Avatar size={38}>{memberName.trim().charAt(0)}</Avatar>
        <div>
          <strong>{memberName}</strong>
          <time dateTime={createdAt}>{formatDate(createdAt)}</time>
        </div>
      </div>
      <div className="scms-rating-content">
        <div className="scms-rating-scores">
          <span>
            Khóa học <b>{row.courseStars}</b> <StarFilled />
          </span>
          <span>
            HLV <b>{row.coachStars}</b> <StarFilled />
          </span>
          {demo && <Tag variant="filled">Demo</Tag>}
        </div>
        <p>{commentText(comment)}</p>
      </div>
      <div className="scms-rating-controls">
        <Tag color={hidden ? 'default' : 'success'} variant="filled">
          {hidden ? 'Đã ẩn' : 'Công khai'}
        </Tag>
        {onModerate && (
          <Button
            icon={hidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            aria-label={action + ' của ' + memberName}
            onClick={() => onModerate(row)}
          >
            {action}
          </Button>
        )}
      </div>
    </li>
  );
}

function RatingList({ result, table, moderation }) {
  const [item, setItem] = useState(null);
  const { data, meta } = result;
  if (!meta.total) return <Empty description="Chưa có đánh giá từ học viên." />;
  return (
    <div className="scms-ratings">
      <RatingSummary meta={meta} />
      <section className="scms-rating-list">
        <header>
          <h3>Phản hồi của học viên</h3>
          <span>Mới nhất trước</span>
        </header>
        <ul>
          {data.map((row) => (
            <ReviewRow key={row.id} row={row} onModerate={moderation ? setItem : undefined} />
          ))}
        </ul>
        <Pagination
          {...table.paginationProps(meta)}
          hideOnSinglePage
          responsive
          onChange={(current, pageSize) => table.onTableChange({ current, pageSize })}
        />
      </section>
      {item && <RatingModerationModal item={item} onClose={() => setItem(null)} />}
    </div>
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
