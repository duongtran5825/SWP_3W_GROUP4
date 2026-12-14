import { useState } from 'react';
import {
  Button,
  Card,
  Empty,
  Flex,
  Progress,
  Rate,
  Select,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { PageHeader } from '@/components/common/PageHeader';
import { ClassQueryState } from '../courses/ClassQueryState';
import { usePermission } from '@/hooks/usePermission';
import { formatDateTime } from '@/utils/format';
import { kinds, useResource, useSave } from './operations';
import { ProgressTrend } from './ProgressTrend';
import { WorkEditor } from './WorkEditor';
import './operations.css';

function WorkProgress({ item, teaching, edit }) {
  const save = useSave();
  const done = item.recipients.filter((r) => r.completedAt).length;
  if (item.kind === 'NOTICE') return null;
  if (!teaching)
    return (
      <Button
        loading={save.isPending}
        type={done ? 'default' : 'primary'}
        onClick={() =>
          save.mutate({
            method: 'patch',
            path: '/training/work/' + item.id + '/completion',
            values: { done: !done },
          })
        }
      >
        {done ? 'Đã hoàn thành · Hoàn tác' : 'Đánh dấu hoàn thành'}
      </Button>
    );
  return (
    <>
      <Progress percent={Math.round((done * 100) / item.recipients.length)} />
      <details>
        <summary>
          {done}/{item.recipients.length} học viên hoàn thành
        </summary>
        {item.recipients.map((r) => (
          <p key={r.memberId}>
            {r.member.fullName} ·{' '}
            {r.completedAt ? formatDateTime(r.completedAt) : 'Chưa hoàn thành'}
          </p>
        ))}
      </details>
      {!done && <Button onClick={() => edit(item)}>Chỉnh sửa</Button>}
    </>
  );
}

function WorkList({ data, teaching, edit }) {
  const [filter, setFilter] = useState();
  const rows = data.work.filter((w) => !filter || w.kind === filter);
  return (
    <Flex vertical gap="middle">
      <Select
        aria-label="Loại nội dung"
        style={{ width: 220 }}
        allowClear
        placeholder="Tất cả nội dung"
        value={filter}
        onChange={setFilter}
        options={Object.entries(kinds).map(([value, label]) => ({ value, label }))}
      />
      {!rows.length && <Empty description="Chưa có nội dung" />}
      <div className="scms-op-grid">
        {rows.map((w) => (
          <Card key={w.id}>
            <Flex vertical gap="small">
              <Flex gap="small" wrap>
                <Tag color="blue">{kinds[w.kind]}</Tag>
                {w.gymClass.name}
              </Flex>
              <h3>{w.title}</h3>
              <Typography.Text type="secondary">
                {w.author.fullName} · {formatDateTime(w.createdAt)}
              </Typography.Text>
              <p>{w.instructions}</p>
              {w.dueAt && <strong>Hạn hoàn thành · {formatDateTime(w.dueAt)}</strong>}
              <WorkProgress item={w} teaching={teaching} edit={edit} />
            </Flex>
          </Card>
        ))}
      </div>
    </Flex>
  );
}

function ProgressHistory({ data, teaching }) {
  const [selected, setSelected] = useState();
  const people = new Map(data.history.map((row) => [row.memberId, row.member.fullName]));
  if (teaching)
    for (const r of data.work.flatMap((w) => w.recipients))
      people.set(r.memberId, r.member.fullName);
  const rows = data.history.filter((row) => !selected || row.memberId === selected);
  const marks = rows.filter((r) => r.rating);
  const average = marks.reduce((sum, row) => sum + row.rating, 0) / marks.length;
  return (
    <Card>
      <Flex vertical gap="middle">
        {teaching && (
          <Select
            style={{ maxWidth: 360 }}
            allowClear
            placeholder="Tất cả học viên"
            onChange={setSelected}
            options={[...people].map(([value, label]) => ({ value, label }))}
          />
        )}
        <strong>
          {rows.length} buổi có nhận xét{' '}
          {marks.length > 0 && ' · Điểm trung bình ' + average.toFixed(1) + '/5'}
        </strong>
        {(!teaching || selected) && (
          <ProgressTrend marks={marks} work={data.work} memberId={selected} />
        )}
        <Table
          rowKey="id"
          dataSource={rows}
          scroll={{ x: 780 }}
          pagination={{ hideOnSinglePage: true }}
          columns={[
            {
              title: 'Buổi học',
              render: (_, row) => (
                <>
                  {row.session.gymClass.name}
                  <br />
                  {formatDateTime(row.session.startAt)}
                </>
              ),
            },
            ...(teaching ? [{ title: 'Học viên', render: (_, row) => row.member.fullName }] : []),
            {
              title: 'Đánh giá',
              render: (_, row) => <Rate style={{ fontSize: 14 }} disabled value={row.rating} />,
            },
            { title: 'Kết quả', dataIndex: 'result' },
            { title: 'Nhận xét', dataIndex: 'note' },
          ]}
        />
      </Flex>
    </Card>
  );
}

export default function TrainingPage() {
  const { can } = usePermission();
  const teaching = can(P.TRAINING_MANAGE_ASSIGNED);
  const [item, setItem] = useState();
  const query = useResource(teaching ? '/training/assigned' : '/training/mine');
  const data = query.data?.data;
  return (
    <>
      <PageHeader
        title="Kế hoạch và tiến độ"
        subtitle={
          teaching
            ? 'Giao bài cho từng học viên hoặc cả lớp và theo dõi kết quả.'
            : 'Xem hướng dẫn của HLV và cập nhật bài tập đã hoàn thành.'
        }
        extra={
          teaching && (
            <Button type="primary" disabled={!data} onClick={() => setItem({ kind: 'PLAN' })}>
              Giao bài / Thông báo
            </Button>
          )
        }
      />
      <ClassQueryState query={query}>
        {data && (
          <Tabs
            items={[
              {
                key: 'work',
                label: 'Kế hoạch và bài tập',
                children: <WorkList data={data} teaching={teaching} edit={setItem} />,
              },
              {
                key: 'progress',
                label: 'Tiến độ từng buổi',
                children: <ProgressHistory data={data} teaching={teaching} />,
              },
            ]}
          />
        )}
      </ClassQueryState>
      {item && <WorkEditor item={item} classes={data.classes} close={() => setItem(null)} />}
    </>
  );
}
