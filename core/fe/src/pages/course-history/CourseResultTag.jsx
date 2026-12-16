import { Tag } from 'antd';
import { RESULT_LABELS } from '@/constants/courses';

export function CourseResultTag({ value, emptyLabel = 'Chưa nhập' }) {
  const isPass = value === 'PASS';
  const isNotPassed = value === 'NOT_PASSED';
  if (isPass || isNotPassed) {
    const color = isPass ? 'var(--scms-success)' : 'var(--scms-danger)';
    return (
      <Tag
        style={{
          margin: 0,
          borderRadius: 12,
          fontWeight: 600,
          background: isPass ? 'var(--scms-success-soft)' : 'var(--scms-danger-soft)',
          color,
          border: `1px solid ${color}`,
        }}
      >
        {RESULT_LABELS[value]}
      </Tag>
    );
  }
  return (
    <Tag style={{ margin: 0, borderRadius: 12, color: 'var(--scms-muted)' }}>
      {RESULT_LABELS[value] ?? emptyLabel}
    </Tag>
  );
}
