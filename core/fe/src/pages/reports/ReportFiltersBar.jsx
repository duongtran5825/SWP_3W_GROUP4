import { DownloadOutlined } from '@ant-design/icons';
import { Button, Card, DatePicker, Select, Space, Switch, Typography } from 'antd';
import dayjs from 'dayjs';
import { DATE_FORMATS, VIETNAM_TIME_ZONE } from '@/constants';
import {
  getPresetRange,
  ISO_DATE_PATTERN,
  REPORT_EXPORT_FORMATS,
  REPORT_GROUP_OPTIONS,
  REPORT_PRESET_OPTIONS,
  REPORT_PRESETS,
} from '@/utils/report';

const toDayjsRange = (from, to) => [
  dayjs.tz(`${from}T00:00:00`, VIETNAM_TIME_ZONE),
  dayjs.tz(`${to}T00:00:00`, VIETNAM_TIME_ZONE),
];

function ExportControls({ format, exporting, onFormatChange, onExport }) {
  return (
    <Space size="small" wrap>
      <Select
        aria-label="Định dạng báo cáo"
        value={format}
        options={REPORT_EXPORT_FORMATS}
        style={{ width: 104 }}
        onChange={onFormatChange}
      />
      <Button
        icon={<DownloadOutlined />}
        loading={exporting}
        disabled={exporting}
        onClick={onExport}
      >
        Xuất báo cáo
      </Button>
    </Space>
  );
}

/** Thanh lọc khoảng thời gian, nhóm kỳ, so sánh kỳ trước và xuất báo cáo (Màn 17). */
export function ReportFiltersBar({
  draft,
  format,
  loading,
  exporting,
  onDraftChange,
  onApply,
  onFormatChange,
  onExport,
}) {
  const handlePresetChange = (preset) => {
    if (preset === REPORT_PRESETS.CUSTOM) {
      onDraftChange({ ...draft, preset });
      return;
    }
    const { from, to, defaultGroupBy } = getPresetRange(preset);
    onDraftChange({ ...draft, preset, from, to, groupBy: defaultGroupBy });
  };

  const handleRangeChange = (dates) => {
    const [start, end] = dates ?? [];
    if (!start || !end) return;
    onDraftChange({
      ...draft,
      preset: REPORT_PRESETS.CUSTOM,
      from: start.tz(VIETNAM_TIME_ZONE).format(ISO_DATE_PATTERN),
      to: end.tz(VIETNAM_TIME_ZONE).format(ISO_DATE_PATTERN),
    });
  };

  return (
    <Card size="small">
      <div className="scms-report-filters">
        <div className="scms-report-filters__group">
          <Select
            aria-label="Khoảng nhanh"
            value={draft.preset}
            options={REPORT_PRESET_OPTIONS}
            style={{ width: 150 }}
            onChange={handlePresetChange}
          />
          <DatePicker.RangePicker
            aria-label="Khoảng ngày báo cáo"
            allowClear={false}
            format={DATE_FORMATS.DATE}
            value={toDayjsRange(draft.from, draft.to)}
            onChange={handleRangeChange}
          />
          <Select
            aria-label="Nhóm thời gian"
            value={draft.groupBy}
            options={REPORT_GROUP_OPTIONS}
            style={{ width: 120 }}
            onChange={(groupBy) => onDraftChange({ ...draft, groupBy })}
          />
          <label className="scms-report-compare-toggle">
            <Switch
              aria-label="So với khoảng liền trước cùng số ngày"
              checked={draft.compare}
              onChange={(compare) => onDraftChange({ ...draft, compare })}
            />
            <Typography.Text>So với khoảng liền trước cùng số ngày</Typography.Text>
          </label>
          <Button type="primary" loading={loading} onClick={onApply}>
            Áp dụng
          </Button>
        </div>
        <ExportControls
          format={format}
          exporting={exporting}
          onFormatChange={onFormatChange}
          onExport={onExport}
        />
      </div>
    </Card>
  );
}
