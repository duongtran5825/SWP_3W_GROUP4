import { PERMISSIONS as P } from '@scms/shared';
import { Segmented, Space } from 'antd';
import { useState } from 'react';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermission } from '@/hooks/usePermission';
import { SPACING } from '@/theme/theme';
import { ScheduleCalendar } from './ScheduleCalendar';

/** Lịch theo tuần/ngày, với phạm vi lấy từ quyền của tài khoản. */
export default function SchedulePage() {
  const { can } = usePermission();
  const options = [
    ...(can(P.SCHEDULE_VIEW_OWN) ? [{ label: 'Lịch tập', value: 'own' }] : []),
    ...(can(P.SCHEDULE_VIEW_TEACHING) ? [{ label: 'Lịch dạy', value: 'teaching' }] : []),
    ...(can(P.CLASS_READ_ALL) ? [{ label: 'Lịch trung tâm', value: 'management' }] : []),
  ];
  const [selected, setSelected] = useState(null);
  const kind = options.some((option) => option.value === selected) ? selected : options[0]?.value;

  return (
    <Space orientation="vertical" size={SPACING.LG} style={{ width: '100%' }}>
      <PageHeader
        title="Lịch học và giảng dạy"
        subtitle="Theo dõi các buổi học theo ngày và tuần (giờ Việt Nam)."
        extra={
          options.length > 1 && (
            <Segmented
              aria-label="Phạm vi lịch"
              options={options}
              value={kind}
              onChange={setSelected}
            />
          )
        }
      />
      {kind && <ScheduleCalendar kind={kind} />}
    </Space>
  );
}
