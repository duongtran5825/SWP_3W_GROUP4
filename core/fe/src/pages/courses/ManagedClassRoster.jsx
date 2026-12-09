import { Card } from 'antd';
import { PERMISSIONS as P } from '@scms/shared';
import { ClassRosterPanel } from '@/components/courses/ClassRosterPanel';
import { usePermission } from '@/hooks/usePermission';

/** Lấy danh sách học viên riêng, API kiểm tra quyền và phạm vi lớp. */
export function ManagedClassRoster({ classId }) {
  const { can } = usePermission();
  const allowed = can(P.CLASS_READ_ALL, P.CLASS_VIEW_ROSTER, P.SCHEDULE_VIEW_TEACHING);
  if (!allowed) return null;

  return (
    <Card title="Danh sách học viên">
      <ClassRosterPanel classId={classId} enabled={allowed} />
    </Card>
  );
}
