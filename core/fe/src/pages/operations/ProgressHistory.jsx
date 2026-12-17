import { Card, Flex } from 'antd';
import { useState } from 'react';
import { SPACING } from '@/theme/theme';
import { ProgressTrend } from './ProgressTrend';
import { ProgressHistoryTable } from './ProgressHistoryTable';
import { ProgressHistoryToolbar } from './ProgressHistoryToolbar';
import './progressHistory.css';

export function ProgressHistory({ data, teaching }) {
  const [selected, setSelected] = useState();
  const people = new Map(data.history.map((row) => [row.memberId, row.member.fullName]));
  if (teaching) {
    for (const recipient of data.work.flatMap((work) => work.recipients)) {
      people.set(recipient.memberId, recipient.member.fullName);
    }
  }
  const rows = data.history.filter((row) => !selected || row.memberId === selected);
  const marks = rows.filter((row) => row.rating);
  const average = marks.length ? marks.reduce((sum, row) => sum + row.rating, 0) / marks.length : 0;
  return (
    <Card className="scms-progress-history-card">
      <Flex vertical gap={SPACING.MD}>
        <ProgressHistoryToolbar
          teaching={teaching}
          people={[...people]}
          selected={selected}
          onSelect={setSelected}
          rowCount={rows.length}
          hasRatings={Boolean(marks.length)}
          average={average}
        />
        {(!teaching || selected) && (
          <ProgressTrend marks={marks} work={data.work} memberId={selected} />
        )}
        <ProgressHistoryTable rows={rows} teaching={teaching} />
      </Flex>
    </Card>
  );
}
