import { Button, Tabs } from 'antd';
import { useState } from 'react';
import { PERMISSIONS as P } from '@scms/shared';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermission } from '@/hooks/usePermission';
import { ClassQueryState } from '../courses/ClassQueryState';
import { useResource } from './operations';
import { ProgressHistory } from './ProgressHistory';
import { WorkEditor } from './WorkEditor';
import { WorkList } from './WorkList';
import './operations.css';

function TrainingTabs({ data, teaching, edit }) {
  return (
    <Tabs
      items={[
        {
          key: 'work',
          label: 'Kế hoạch và bài tập',
          children: <WorkList data={data} teaching={teaching} edit={edit} />,
        },
        {
          key: 'progress',
          label: 'Tiến độ từng buổi',
          children: <ProgressHistory data={data} teaching={teaching} />,
        },
      ]}
    />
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
        {data && <TrainingTabs data={data} teaching={teaching} edit={setItem} />}
      </ClassQueryState>
      {item && <WorkEditor item={item} classes={data.classes} close={() => setItem(null)} />}
    </>
  );
}
