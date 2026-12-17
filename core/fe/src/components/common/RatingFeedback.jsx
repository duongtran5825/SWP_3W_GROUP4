import { StarFilled } from '@ant-design/icons';
import { Typography } from 'antd';
import './ratingFeedback.css';

export function RatingScore({ rating }) {
  if (!rating) return <Typography.Text type="secondary">Chưa đánh giá</Typography.Text>;
  return (
    <span className="scms-feedback-score">
      <StarFilled aria-hidden="true" />
      {rating}/5
    </span>
  );
}

export function FeedbackText({ children, rows = 3 }) {
  return (
    <Typography.Paragraph
      className="scms-feedback-text"
      ellipsis={{
        rows,
        expandable: 'collapsible',
        symbol: (expanded) => (expanded ? 'Thu gọn' : 'Xem thêm'),
      }}
    >
      {children}
    </Typography.Paragraph>
  );
}
