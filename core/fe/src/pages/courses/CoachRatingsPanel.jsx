import { useState } from 'react';
import {
  CommentOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  ReadOutlined,
  StarFilled,
  TrophyOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Avatar, Button, Empty, Pagination, Tag } from 'antd';
import { COURSE_KEYS } from '@/constants/courses';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { useTableQuery } from '@/hooks/useTableQuery';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { listCoachRatings } from '@/services/course.service';
import { formatDate } from '@/utils/format';
import { RatingModerationModal } from './RatingModerationModal';
import { PERMISSIONS } from '@scms/shared';
import './course-ratings.css';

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
              <small style={{ color: 'var(--scms-blue)' }}>
                / 5 <StarFilled style={{ color: 'var(--scms-blue)' }} />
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
        <Avatar
          size={40}
          style={{
            backgroundColor: 'var(--scms-soft-blue)',
            color: 'var(--scms-blue)',
            fontWeight: 700,
            border: '1px solid var(--scms-blue-border)',
          }}
        >
          {memberName.trim().charAt(0)}
        </Avatar>
        <div>
          <strong style={{ color: 'var(--scms-text)', fontSize: 14 }}>{memberName}</strong>
          <time dateTime={createdAt} style={{ fontSize: 12, color: 'var(--scms-muted)' }}>
            {formatDate(createdAt)}
          </time>
        </div>
      </div>
      <div className="scms-rating-content">
        <div className="scms-rating-scores">
          <Tag
            color="blue"
            icon={<StarFilled style={{ color: 'var(--scms-blue)' }} />}
            style={{ margin: 0, borderRadius: 12, fontWeight: 500 }}
          >
            Khóa học: {row.courseStars}/5
          </Tag>
          <Tag
            color="blue"
            icon={<StarFilled style={{ color: 'var(--scms-blue)' }} />}
            style={{ margin: 0, borderRadius: 12, fontWeight: 500 }}
          >
            HLV: {row.coachStars}/5
          </Tag>
          {demo && (
            <Tag
              style={{
                margin: 0,
                borderRadius: 10,
                background: 'var(--scms-surface-soft)',
                border: '1px solid var(--scms-border)',
                color: 'var(--scms-muted)',
                fontSize: 11,
              }}
            >
              Demo
            </Tag>
          )}
        </div>
        <div className="scms-rating-comment-bubble">{commentText(comment)}</div>
      </div>
      <div className="scms-rating-controls">
        <Tag
          color={hidden ? 'default' : 'blue'}
          style={{ margin: 0, borderRadius: 12, fontWeight: 500, padding: '3px 10px' }}
        >
          {hidden ? 'Đã ẩn' : 'Công khai'}
        </Tag>
        {onModerate && (
          <Button
            icon={hidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            aria-label={action + ' của ' + memberName}
            onClick={() => onModerate(row)}
            style={{ borderRadius: 8, fontWeight: 500 }}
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
          <h3 style={{ fontSize: 16, fontWeight: 700, color: 'var(--scms-text)' }}>
            Phản hồi của học viên
          </h3>
          <span style={{ fontSize: 13, color: 'var(--scms-muted)' }}>Mới nhất trước</span>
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
