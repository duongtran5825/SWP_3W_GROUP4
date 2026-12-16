import { PERMISSIONS as P } from '@scms/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Descriptions, Flex, Form, Input, Rate } from 'antd';
import { useAuth } from '@/hooks/useAuth';
import { usePermission } from '@/hooks/usePermission';
import { COURSE_KEYS, COURSE_LIMITS } from '@/constants/courses';
import { rate, rating, resultPdf } from '@/services/training.service';
import { formatDateTime } from '@/utils/format';
import { downloadFile } from '@/utils/downloadFile';
import { ClassQueryState } from '@/pages/courses/ClassQueryState';
import { CourseResultTag } from '@/pages/course-history/CourseResultTag';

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
    onError: (error) => {
      message.error(error.message);
      query.refetch();
    },
  });
  return (
    <ClassQueryState query={query}>
      {state && <FeedbackForm state={state} submit={submit} query={query} />}
    </ClassQueryState>
  );
}

function FeedbackForm({ state, submit, query }) {
  return (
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
  );
}

export function CourseResultDetail({ item }) {
  const { message } = App.useApp();
  const { can } = usePermission();
  const pdf = useMutation({
    mutationFn: () => resultPdf(item.id),
    onSuccess: (file) => downloadFile(file, 'ket-qua-' + item.lookupCode + '.pdf'),
    onError: (error) => message.error(error.message),
  });
  const details = [
    ['Huấn luyện viên', item.summary.coach.fullName],
    ['Công bố', formatDateTime(item.summary.publishedAt)],
    ['Phiên bản', item.summary.revision],
    ['Kết quả', <CourseResultTag value={item.result} emptyLabel="—" />],
    ['Chuyên cần', item.attendanceSnapshot.percent + '%'],
    ['Tiến bộ', item.progress + '/5'],
    ['Nhận xét', item.comment],
    ['Khóa tiếp theo', item.nextCourse],
  ];
  return (
    <Flex vertical gap="large">
      <Descriptions
        column={1}
        items={details.map(([label, value]) => ({ key: label, label, children: value ?? '—' }))}
      />
      <Button loading={pdf.isPending} onClick={() => pdf.mutate()}>
        Tải phiếu kết quả PDF
      </Button>
      {can(P.COURSE_RATING_WRITE_OWN) && <Feedback id={item.summary.classId} />}
    </Flex>
  );
}
