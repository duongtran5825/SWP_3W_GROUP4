import { EditOutlined } from '@ant-design/icons';
import { Button, Flex, Progress, Tag, Typography } from 'antd';
import { formatDateTime } from '@/utils/format';
import { useSave } from './operations';

function MemberCompletionButton({ item, doneCount, save }) {
  return (
    <Button
      loading={save.isPending}
      type={doneCount ? 'default' : 'primary'}
      style={{
        borderRadius: 8,
        fontWeight: 600,
        marginTop: 6,
        ...(!doneCount && {
          background: 'var(--scms-action)',
          borderColor: 'var(--scms-action)',
        }),
      }}
      onClick={() =>
        save.mutate({
          method: 'patch',
          path: '/training/work/' + item.id + '/completion',
          values: { done: !doneCount },
        })
      }
    >
      {doneCount ? 'Đã hoàn thành · Hoàn tác' : 'Đánh dấu hoàn thành'}
    </Button>
  );
}

function TeachingProgress({ item, recipients, doneCount, totalCount, percent, edit }) {
  return (
    <Flex vertical gap={8} className="scms-work-progress-block">
      <Flex align="center" justify="space-between">
        <Typography.Text type="secondary" style={{ fontSize: 13 }}>
          Tiến độ hoàn thành
        </Typography.Text>
        <Typography.Text strong style={{ fontSize: 13, color: 'var(--scms-blue)' }}>
          {doneCount}/{totalCount} ({percent}%)
        </Typography.Text>
      </Flex>
      <Progress percent={percent} showInfo={false} strokeColor="var(--scms-blue)" size="small" />
      <details className="scms-work-details">
        <summary
          style={{ cursor: 'pointer', fontSize: 13, color: 'var(--scms-muted)', fontWeight: 500 }}
        >
          {doneCount}/{totalCount} học viên đã hoàn thành
        </summary>
        <div className="scms-work-recipients-list">
          {recipients.map((recipient) => (
            <Flex
              key={recipient.memberId}
              align="center"
              justify="space-between"
              style={{ padding: '4px 0', fontSize: 13 }}
            >
              <span>{recipient.member.fullName}</span>
              <Tag
                color={recipient.completedAt ? 'blue' : 'default'}
                style={{ margin: 0, borderRadius: 10, fontSize: 11 }}
              >
                {recipient.completedAt
                  ? 'Đã xong · ' + formatDateTime(recipient.completedAt)
                  : 'Chưa xong'}
              </Tag>
            </Flex>
          ))}
        </div>
      </details>
      {!doneCount && (
        <Button
          size="small"
          icon={<EditOutlined />}
          onClick={() => edit(item)}
          style={{ alignSelf: 'flex-start', borderRadius: 6, marginTop: 2 }}
        >
          Chỉnh sửa
        </Button>
      )}
    </Flex>
  );
}

export function WorkProgress({ item, teaching, edit }) {
  const save = useSave();
  const recipients = item.recipients || [];
  const doneCount = recipients.filter((recipient) => recipient.completedAt).length;
  const totalCount = recipients.length || 1;
  const percent = Math.round((doneCount * 100) / totalCount);
  if (item.kind === 'NOTICE') return null;
  if (!teaching) return <MemberCompletionButton item={item} doneCount={doneCount} save={save} />;
  return (
    <TeachingProgress
      item={item}
      recipients={recipients}
      doneCount={doneCount}
      totalCount={totalCount}
      percent={percent}
      edit={edit}
    />
  );
}
