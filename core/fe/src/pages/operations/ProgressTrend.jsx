import { formatDate } from '@/utils/format';
import { Progress, Flex } from 'antd';

export function ProgressTrend({ marks, work, memberId }) {
  const recent = marks.slice(0, 10).reverse();
  const tasks = work
    .filter((w) => w.kind !== 'NOTICE')
    .flatMap((w) => w.recipients)
    .filter((r) => !memberId || r.memberId === memberId);
  const done = tasks.filter((r) => r.completedAt).length;
  return (
    <>
      {tasks.length > 0 && (
        <div>
          Hoàn thành {done}/{tasks.length} kế hoạch và bài tập
          <Progress percent={Math.round((done * 100) / tasks.length)} />
        </div>
      )}
      {recent.length > 0 && (
        <div>
          <strong>Điểm đánh giá qua các buổi gần nhất</strong>
          <Flex gap="middle" align="end" style={{ overflowX: 'auto', padding: '16px 0' }}>
            {recent.map((row) => (
              <div key={row.id} style={{ textAlign: 'center', minWidth: 84, flex: 1 }}>
                {row.rating}/5
                <div
                  style={{
                    height: row.rating * 20,
                    background: 'var(--scms-blue)',
                    maxWidth: 44,
                    margin: '5px auto',
                    borderRadius: '6px 6px 0 0',
                  }}
                />
                {formatDate(row.session.startAt)}
              </div>
            ))}
          </Flex>
        </div>
      )}
    </>
  );
}
