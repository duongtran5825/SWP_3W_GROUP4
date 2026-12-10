import { PERMISSIONS as P } from '@scms/shared';
import { Segmented, Select } from 'antd';
import { useLocation, useSearchParams } from 'react-router';
import { PageHeader } from '@/components/common/PageHeader';
import { usePermission } from '@/hooks/usePermission';
import { ClassList } from '@/pages/courses/ClassList';
import { RESOURCE_CATALOGS } from '@/pages/courses/resourceCatalogs';
import { ResourceCatalogPanel } from '@/pages/courses/ResourceCatalogPanel';
import { ScheduleCalendar } from './ScheduleCalendar';
import { ScheduleCatalogPanel } from './ScheduleCatalogPanel';
import { StaffBookingPanel } from './StaffBookingPanel';
import { SCHEDULE_TABS } from './scheduleNavigation';
import './scheduleHub.css';

const calendars = ['management', 'teaching', 'own'];

function TabContent({ tab, initial }) {
  if (calendars.includes(tab)) return <ScheduleCalendar kind={tab} initial={initial} />;
  if (tab === 'manage' || tab === 'open') return <ClassList management={tab === 'manage'} />;
  if (tab === 'staff') return <StaffBookingPanel />;
  if (tab === 'room-types' || tab === 'frames') return <ScheduleCatalogPanel tab={tab} />;
  const catalog = RESOURCE_CATALOGS.find(({ resource }) => resource === tab);
  return <ResourceCatalogPanel catalog={catalog} />;
}

/** Màn lớp học và lịch tập dùng chung, với các tab theo quyền được cấp. */
export default function SchedulePage() {
  const { can, canAll } = usePermission();
  const { state } = useLocation();
  const [params, setParams] = useSearchParams();
  const center = can(P.CLASS_READ_ALL);
  const allowed = SCHEDULE_TABS.filter(({ any, all }) => can(any) && (!all || canAll(all)));
  const visible = allowed.filter(({ value }) => !center || !['teaching', 'own'].includes(value));
  // Link từ chi tiết lớp mang theo phạm vi và ngày đang xem trước khi mở lớp.
  const routeTab = params.get('tab') ?? state?.scheduleKind;
  const tab = routeTab === 'week' ? 'management' : routeTab;
  const requested =
    tab === 'catalog'
      ? allowed.find(({ value }) => value === 'subjects' || value === 'rooms')?.value
      : tab;
  const active = allowed.find(({ value }) => value === requested) ?? visible[0];
  if (!active) return null;
  const options = visible.includes(active) ? visible : [...visible, active];
  const controls = options.map(({ label, value }) => ({ label, value }));

  const select = (tab) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous);
      next.set('tab', tab);
      return next;
    });

  return (
    <div className="scms-schedule-hub">
      <PageHeader
        title="Lớp học và lịch tập"
        subtitle="Chọn lớp phù hợp và theo dõi lịch theo giờ Việt Nam."
      />
      <nav className="scms-schedule-hub__nav" aria-label="Lớp học và lịch tập">
        <Segmented
          aria-label="Chọn mục lớp học và lịch tập"
          options={controls}
          value={active.value}
          onChange={select}
        />
      </nav>
      <Select
        className="scms-schedule-hub__mobile-select"
        aria-label="Chọn mục lớp học và lịch tập"
        options={controls}
        value={active.value}
        onChange={select}
      />
      <TabContent key={active.value} tab={active.value} initial={state ?? {}} />
    </div>
  );
}
