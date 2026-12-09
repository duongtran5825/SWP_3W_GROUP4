import { describe, expect, it } from 'vitest';
import {
  buildReportExportParams,
  buildReportFileName,
  buildReportQueryParams,
  countInclusiveDays,
  formatCompareChange,
  getPresetRange,
  normalizeDashboardReport,
  REPORT_PRESETS,
  validateReportFilter,
} from './report';

describe('report helpers', () => {
  it('computes Vietnam timezone preset ranges and default groupBy', () => {
    const now = new Date('2026-12-09T10:00:00+07:00');
    expect(getPresetRange(REPORT_PRESETS.THIS_MONTH, now)).toEqual({
      from: '2026-12-01',
      to: '2026-12-09',
      defaultGroupBy: 'day',
    });
    expect(getPresetRange(REPORT_PRESETS.LAST_7_DAYS, now)).toEqual({
      from: '2026-12-03',
      to: '2026-12-09',
      defaultGroupBy: 'day',
    });
    expect(getPresetRange(REPORT_PRESETS.THIS_QUARTER, now)).toEqual({
      from: '2026-10-01',
      to: '2026-12-09',
      defaultGroupBy: 'month',
    });
    expect(getPresetRange(REPORT_PRESETS.THIS_YEAR, now)).toEqual({
      from: '2026-01-01',
      to: '2026-12-09',
      defaultGroupBy: 'month',
    });
  });

  it('validates date ordering and max days per groupBy', () => {
    expect(countInclusiveDays('2026-12-01', '2026-12-09')).toBe(9);
    expect(
      validateReportFilter({ from: '2026-12-10', to: '2026-12-09', groupBy: 'day' }),
    ).toContain('nhỏ hơn hoặc bằng');
    expect(
      validateReportFilter({ from: '2026-01-01', to: '2026-12-31', groupBy: 'day' }),
    ).toContain('vượt giới hạn');
    expect(
      validateReportFilter({ from: '2026-01-01', to: '2026-12-31', groupBy: 'month' }),
    ).toBeNull();
  });

  it('omits compare when disabled and includes export format cleanly', () => {
    expect(
      buildReportQueryParams({
        from: '2026-12-01',
        to: '2026-12-09',
        groupBy: 'week',
        compare: false,
      }),
    ).toEqual({
      from: '2026-12-01',
      to: '2026-12-09',
      groupBy: 'week',
    });

    expect(
      buildReportExportParams({
        from: '2026-12-01',
        to: '2026-12-09',
        groupBy: 'month',
        compare: true,
        format: 'pdf',
      }),
    ).toEqual({
      from: '2026-12-01',
      to: '2026-12-09',
      groupBy: 'month',
      compare: 'previous',
      format: 'pdf',
    });

    expect(buildReportFileName({ from: '2026-12-01', to: '2026-12-09', format: 'csv' })).toBe(
      'revenue-2026-12-01-2026-12-09.csv',
    );
  });

  it('formats comparison percentage and normalizes dashboard payload', () => {
    expect(formatCompareChange(null)).toBe('—');
    expect(formatCompareChange(12.34)).toBe('+12.3%');
    expect(formatCompareChange(-5)).toBe('-5%');

    const normalized = normalizeDashboardReport({
      data: {
        received: 2000000,
        refunded: 500000,
        net: 1500000,
        previousNet: 1000000,
        rows: [
          {
            period: '2026-12',
            received: 2000000,
            refunded: 500000,
            net: 1500000,
            previousNet: 1000000,
          },
        ],
      },
    });

    expect(normalized.summary).toEqual({
      received: 2000000,
      refunded: 500000,
      net: 1500000,
      previousNet: 1000000,
      changePercent: 50,
    });
    expect(normalized.rows).toHaveLength(1);
    expect(normalized.rows[0].changePercent).toBe(50);
  });
});
