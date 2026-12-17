import { useState } from 'react';
import {
  CommentOutlined,
  EyeInvisibleOutlined,
  EyeOutlined,
  ReadOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { useQuery } from '@tanstack/react-query';
import { Button, Empty, Table, Typography } from 'antd';
import { FeedbackText, RatingScore } from '@/components/common/RatingFeedback';
import { StatusTag } from '@/components/common/StatusTag';
import { COURSE_KEYS, RATING_VISIBILITY } from '@/constants/courses';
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
    ['Điểm khóa học', meta.averages?.courseStars, <ReadOutlined />, 'scms-rating-course'],
    ['Điểm HLV', meta.averages?.coachStars, <TrophyOutlined />, 'scms-rating-coach'],
  ];
  return (
    <dl className="scms-rating-metrics">
      {metrics.map(([label, value, icon, className], index) => (
        <div key={label} className={className}>
          <dt>
            {icon}
            {label}
          </dt>
          <dd>
            {!Number.isFinite(value) ? '—' : index === 0 ? value : scoreFormat.format(value)}
            {index > 0 && Number.isFinite(value) && <small>/ 5</small>}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const demoPrefix = '[DEMO] ';

function ReviewComment({ row }) {
  if (row.hidden && row.comment === null) {
    return <Typography.Text type="secondary">Nhận xét đã được ẩn</Typography.Text>;
  }
  const comment = row.comment?.startsWith(demoPrefix)
    ? row.comment.slice(demoPrefix.length)
    : row.comment;
  return comment ? (
    <FeedbackText rows={4}>{comment}</FeedbackText>
  ) : (
    <Typography.Text type="secondary">Học viên chỉ chấm điểm.</Typography.Text>
  );
}

function scoreColumn(title, dataIndex, width, className) {
  return {
    title,
    dataIndex,
    width,
    align: 'center',
    className: `scms-rating-score ${className}`,
    render: (rating) => (
      <>
        <span className="scms-rating-label">{title}</span>
        <RatingScore rating={rating} />
      </>
    ),
  };
}

function reviewColumns(onModerate) {
  return [
    {
      title: 'Học viên',
      dataIndex: 'memberName',
      width: onModerate ? '19%' : '17%',
      render: (name, row) => (
        <div className="scms-rating-author">
          <strong>{name}</strong>
          <div>
            <time dateTime={row.createdAt}>{formatDate(row.createdAt)}</time>
            {row.comment?.startsWith(demoPrefix) && ' · Demo'}
          </div>
        </div>
      ),
    },
    {
      title: 'Nhận xét',
      key: 'comment',
      className: 'scms-rating-comment',
      render: (_, row) => <ReviewComment row={row} />,
    },
    scoreColumn('Khóa học', 'courseStars', 94, 'scms-rating-course'),
    scoreColumn('HLV', 'coachStars', 86, 'scms-rating-coach'),
    {
      title: 'Hiển thị',
      dataIndex: 'hidden',
      className: 'scms-rating-visibility',
      width: 104,
      align: 'center',
      render: (hidden) => (
        <StatusTag value={hidden ? 'HIDDEN' : 'PUBLIC'} meta={RATING_VISIBILITY} />
      ),
    },
    {
      title: 'Kiểm duyệt',
      key: 'moderate',
      className: 'scms-rating-action',
      hidden: !onModerate,
      width: 158,
      align: 'center',
      render: (_, row) => {
        const action = row.hidden ? 'Hiện nhận xét' : 'Ẩn nhận xét';
        return (
          <Button
            icon={row.hidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
            aria-label={action + ' của ' + row.memberName}
            onClick={() => onModerate(row)}
          >
            {action}
          </Button>
        );
      },
    },
  ];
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
        <Table
          className="scms-responsive-table scms-rating-table"
          rowKey="id"
          tableLayout="fixed"
          columns={reviewColumns(moderation ? setItem : undefined)}
          dataSource={data}
          pagination={{ ...table.paginationProps(meta), hideOnSinglePage: true, responsive: true }}
          onChange={table.onTableChange}
        />
      </section>
      {item && <RatingModerationModal item={item} onClose={() => setItem(null)} />}
    </div>
  );
}
