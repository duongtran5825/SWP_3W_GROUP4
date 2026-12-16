import { usePermission } from '@/hooks/usePermission';
import { DashboardKpiCard, MemberStats } from './DashboardWidgetParts';
import { buildDashboardKpiItems } from './dashboardKpiItems';
import { useDashboardKpiQueries } from './dashboardQueries';

/** Chỉ gọi API cho chỉ số có quyền; không suy luận bằng tên vai trò. */
export function DashboardWidgets({ overview, userId }) {
  const { can } = usePermission();
  const state = useDashboardKpiQueries(can, userId);
  const widgets = buildDashboardKpiItems(state, can);

  return (
    <>
      {state.personal && <MemberStats state={state} overview={overview} />}
      <div className="scms-kpi-grid">
        {widgets
          .filter((item) => item.visible)
          .map(({ key, visible: _visible, ...props }) => (
            <DashboardKpiCard key={key} {...props} />
          ))}
      </div>
    </>
  );
}
