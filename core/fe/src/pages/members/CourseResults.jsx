import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Alert,
  App,
  Button,
  Card,
  Descriptions,
  Drawer,
  Flex,
  Form,
  Input,
  Rate,
  Table,
} from 'antd';
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { COURSE_KEYS, COURSE_LIMITS, RESULT_LABELS } from '@/constants/courses';
import { rate, rating, resultPdf, results } from '@/services/training.service';
import { formatDateTime } from '@/utils/format';
import { downloadFile } from '@/utils/downloadFile';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';

function Feedback({ id }) {
  const { user } = useAuth();
  const client = useQueryClient();
  const { message } = App.useApp();
  const queryKey = [...COURSE_KEYS.RATINGS, 'mine', user.id, id];
  const query = useQuery({ queryKey, queryFn: () => rating(id), gcTime: 0 });
  const state = query.data?.data;
  const submit = useMutation({
    mutationFn: (values) => rate(id, values, Boolean(state.rating)),
    onSuccess: async () => {
      message.success('Đã lưu đánh giá');
      await client.invalidateQueries({ queryKey: COURSE_KEYS.RATINGS });
    },
    onError: (e) => {
      message.error(e.message);
      query.refetch();
    },
  });
  return (
    <ClassQueryState query={query}>
      {state && (
        <Form
          layout="vertical"
          initialValues={state.rating}
          disabled={!state.canRate || submit.isPending || query.isFetching}
          onFinish={submit.mutate}
        >
          {!state.canRate ? (
            <Alert title={state.reason} />
          ) : (
            <p>Hạn đánh giá {formatDateTime(state.deadlineAt)}</p>
          )}
          {(state.canRate || state.rating) && (
            <>
              {[
                ['courseStars', 'Khóa học'],
                ['coachStars', 'Huấn luyện viên'],
              ].map(([name, label]) => (
                <Form.Item
                  key={name}
                  name={name}
                  label={label}
                  rules={[{ required: true, message: 'Hãy chọn số sao' }]}
                >
                  <Rate allowClear={false} />
                </Form.Item>
              ))}
              <Form.Item name="comment" label="Nhận xét">
                <Input.TextArea maxLength={COURSE_LIMITS.TEXT_LENGTH} rows={3} />
              </Form.Item>
              {state.canRate && (
                <Button type="primary" htmlType="submit" loading={submit.isPending}>
                  {state.rating ? 'Cập nhật đánh giá' : 'Gửi đánh giá'}
                </Button>
              )}
            </>
          )}
        </Form>
      )}
    </ClassQueryState>
  );
}
function ResultDetail({ item }) {
  const { message } = App.useApp();
  const { can } = usePermission();
  const pdf = useMutation({
    mutationFn: () => resultPdf(item.id),
    onSuccess: (file) => downloadFile(file, 'ket-qua-' + item.lookupCode + '.pdf'),
    onError: (e) => message.error(e.message),
  });
  return (
    <Flex vertical gap="large">
      <Descriptions
        column={1}
        items={[
          ['Huấn luyện viên', item.summary.coach.fullName],
          ['Công bố', formatDateTime(item.summary.publishedAt)],
          ['Phiên bản', item.summary.revision],
          ['Kết quả', RESULT_LABELS[item.result]],
          ['Chuyên cần', item.attendanceSnapshot.percent + '%'],
          ['Tiến bộ', item.progress + '/5'],
          ['Nhận xét', item.comment],
          ['Khóa tiếp theo', item.nextCourse],
        ].map(([label, value]) => ({ key: label, label, children: value ?? '—' }))}
      />
      <Button loading={pdf.isPending} onClick={() => pdf.mutate()}>
        Tải phiếu kết quả PDF
      </Button>
      {can(P.COURSE_RATING_WRITE_OWN) && <Feedback id={item.summary.classId} />}
    </Flex>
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
          columns={[
            { title: 'Khóa học', dataIndex: ['summary', 'gymClass', 'name'] },
            { title: 'Huấn luyện viên', render: (_, row) => row.summary.coach.fullName },
            { title: 'Kết quả', dataIndex: 'result', render: (value) => RESULT_LABELS[value] },
            {
              title: 'Chi tiết',
              render: (_, row) => <Button onClick={() => setId(row.id)}>Xem kết quả</Button>,
            },
          ]}
        />
        <Drawer
          open={Boolean(selected)}
          title={selected?.summary.gymClass.name}
          onClose={() => setId(undefined)}
        >
          {selected && <ResultDetail key={id} item={selected} />}
        </Drawer>
      </ClassQueryState>
    </Card>
  );
}
