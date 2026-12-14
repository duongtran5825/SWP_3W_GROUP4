import { Button, Form, Input, Modal, Rate, Select } from 'antd';
import { useState } from 'react';
import { usePermission } from '@/hooks/usePermission';
import { PERMISSIONS as P } from '@scms/shared';
import { useResource, useSave } from './operations';
import { ClassQueryState } from '../courses/ClassQueryState';
import { ATTENDANCE_STATUS } from '@/constants/attendance';

function FeedbackForm({ sessionId, memberId, close }) {
  const query = useResource('/training/assigned');
  const record = query.data?.data.history.find(
    (row) => row.memberId === memberId && row.sessionId === sessionId,
  );
  const save = useSave(close, [['course-history']]);
  const required = [{ required: true }];
  return (
    <ClassQueryState query={query}>
      <Form
        key={memberId}
        layout="vertical"
        initialValues={record}
        onFinish={(fields) =>
          save.mutate({
            path: '/training/sessions/' + sessionId,
            method: 'put',
            values: { ...fields, memberId, version: record?.version ?? 0 },
          })
        }
      >
        <Form.Item label="Đánh giá" name="rating" rules={required}>
          <Rate allowClear={false} />
        </Form.Item>
        <Form.Item label="Kết quả tập luyện" name="result" rules={required}>
          <Input.TextArea
            maxLength={500}
            placeholder="Bài tập, số lần, thời gian hoặc thành tích"
          />
        </Form.Item>
        <Form.Item label="Nhận xét" name="note" rules={required}>
          <Input.TextArea rows={4} maxLength={2000} />
        </Form.Item>
        <Button type="primary" loading={save.isPending} htmlType="submit">
          Lưu nhận xét
        </Button>
      </Form>
    </ClassQueryState>
  );
}

export function FeedbackEditor({ data }) {
  const { can } = usePermission();
  const [open, setOpen] = useState(false);
  const [member, setMember] = useState();
  const present = new Set(
    data.attendance.filter((a) => a.status === ATTENDANCE_STATUS.PRESENT).map((a) => a.memberId),
  );
  if (!can(P.TRAINING_MANAGE_ASSIGNED)) return null;
  return (
    <>
      <Button disabled={!present.size} onClick={() => setOpen(true)}>
        Kết quả và nhận xét
      </Button>
      {open && (
        <Modal open title="Nhận xét sau buổi học" footer={null} onCancel={() => setOpen(false)}>
          <Select
            style={{ width: '100%', marginBottom: 16 }}
            placeholder="Chọn học viên có mặt"
            onChange={setMember}
            value={member}
            options={data.items
              .filter((row) => present.has(row.member.id))
              .map(({ member }) => ({ label: member.fullName, value: member.id }))}
          />
          {member && (
            <FeedbackForm
              sessionId={data.session.id}
              memberId={member}
              close={() => setOpen(false)}
            />
          )}
        </Modal>
      )}
    </>
  );
}
