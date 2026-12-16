import { useQuery } from '@tanstack/react-query';
import { Button, Card, Drawer, Table } from 'antd';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { COURSE_KEYS } from '@/constants/courses';
import { results } from '@/services/training.service';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { CourseResultTag } from '@/pages/course-history/CourseResultTag';
import { CourseResultDetail } from './CourseResultDetail';

function resultColumns(onView) {
  return [
    { title: 'Khóa học', dataIndex: ['summary', 'gymClass', 'name'] },
    { title: 'Huấn luyện viên', render: (_, row) => row.summary.coach.fullName },
    {
      title: 'Kết quả',
      dataIndex: 'result',
      render: (value) => <CourseResultTag value={value} emptyLabel="—" />,
    },
    {
      title: 'Chi tiết',
      render: (_, row) => <Button onClick={() => onView(row.id)}>Xem kết quả</Button>,
    },
  ];
}

function ResultsTable({ query, page, setPage, setId }) {
  return (
    <Table
      rowKey="id"
      dataSource={query.data?.data}
      locale={{ emptyText: 'Chưa có kết quả được công bố' }}
      pagination={{
        current: page,
        total: query.data?.meta.total,
        pageSize: query.data?.meta.pageSize,
        showSizeChanger: false,
        onChange: setPage,
      }}
      columns={resultColumns(setId)}
    />
  );
}

export function CourseResults() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [id, setId] = useState();
  const query = useQuery({
    queryKey: [...COURSE_KEYS.RESULTS, user.id, page],
    queryFn: () => results(page),
  });
  const selected = query.data?.data.find((row) => row.id === id);
  return (
    <Card title="Khóa học đã hoàn thành">
      <ClassQueryState query={query}>
        <ResultsTable query={query} page={page} setPage={setPage} setId={setId} />
        <Drawer
          open={Boolean(selected)}
          title={selected?.summary.gymClass.name}
          onClose={() => setId(undefined)}
        >
          {selected && <CourseResultDetail key={id} item={selected} />}
        </Drawer>
      </ClassQueryState>
    </Card>
  );
}
