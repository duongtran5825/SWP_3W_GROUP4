import { Tooltip } from 'antd';
import './managementTiles.css';

/** Summary values for all matching records across pages. */
export function ManagementTiles({ tiles }) {
  return (
    <div className="scms-management-stats">
      {tiles.map(([label, value, Icon, tone, hint]) => (
        <Tooltip key={label} title={hint}>
          <div data-tone={tone}>
            <Icon aria-hidden />
            <div>
              {label}
              <strong>{value ?? '—'}</strong>
            </div>
          </div>
        </Tooltip>
      ))}
    </div>
  );
}
