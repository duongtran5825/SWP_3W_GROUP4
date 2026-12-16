import {
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FormOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Card, Empty, Flex, Select, Tag } from 'antd';
import { useState } from 'react';
import { formatDateTime } from '@/utils/format';
import { kinds } from './operations';
import { WorkProgress } from './WorkProgress';

const kindIcons = {
  PLAN: <FormOutlined />,
  HOMEWORK: <CheckCircleOutlined />,
  NOTICE: <BellOutlined />,
};
const kindColorNames = { PLAN: 'plan', HOMEWORK: 'homework', NOTICE: 'notice' };

function WorkCardHeader({ work }) {
  return (
    <Flex justify="space-between" align="center" wrap gap={8}>
      <Tag
        className={`scms-work-kind scms-work-kind--${kindColorNames[work.kind]}`}
        icon={kindIcons[work.kind]}
        style={{ margin: 0, borderRadius: 12, fontWeight: 600, fontSize: 12 }}
      >
        {kinds[work.kind]}
      </Tag>
      <Tag
        style={{
          margin: 0,
          borderRadius: 12,
          background: 'var(--scms-soft-blue)',
          border: '1px solid var(--scms-blue-border)',
          color: 'var(--scms-blue)',
          fontSize: 12,
          fontWeight: 500,
        }}
      >
        {work.gymClass.name}
      </Tag>
    </Flex>
  );
}

function WorkCardMeta({ work }) {
  return (
    <Flex align="center" gap={6} style={{ fontSize: 12, color: 'var(--scms-muted)' }}>
      <UserOutlined />
      <span>{work.author.fullName}</span>
      <span>·</span>
      <ClockCircleOutlined />
      <span>{formatDateTime(work.createdAt)}</span>
    </Flex>
  );
}

function WorkCard({ work, teaching, edit }) {
  return (
    <Card className="scms-work-card">
      <Flex vertical gap={12} justify="space-between" style={{ height: '100%' }}>
        <Flex vertical gap={10}>
          <WorkCardHeader work={work} />
          <h3 className="scms-work-title">{work.title}</h3>
          <WorkCardMeta work={work} />
          <div className="scms-work-instructions">{work.instructions}</div>
          {work.dueAt && (
            <Flex
              align="center"
              gap={6}
              style={{ fontSize: 13, color: 'var(--scms-blue)', fontWeight: 500, marginTop: 2 }}
            >
              <ClockCircleOutlined />
              <span>Hạn hoàn thành: {formatDateTime(work.dueAt)}</span>
            </Flex>
          )}
        </Flex>
        <WorkProgress item={work} teaching={teaching} edit={edit} />
      </Flex>
    </Card>
  );
}

export function WorkList({ data, teaching, edit }) {
  const [filter, setFilter] = useState();
  const rows = data.work.filter((work) => !filter || work.kind === filter);
  return (
    <Flex vertical gap="middle">
      <Select
        aria-label="Loại nội dung"
        style={{ width: 220 }}
        allowClear
        placeholder="Tất cả nội dung"
        value={filter}
        onChange={setFilter}
        options={Object.entries(kinds).map(([value, label]) => ({
          value,
          label: (
            <span
              className={`scms-work-kind-option scms-work-kind-option--${kindColorNames[value]}`}
            >
              {label}
            </span>
          ),
        }))}
      />
      {!rows.length && <Empty description="Chưa có nội dung bài tập" />}
      <div className="scms-op-grid">
        {rows.map((work) => (
          <WorkCard key={work.id} work={work} teaching={teaching} edit={edit} />
        ))}
      </div>
    </Flex>
  );
}
