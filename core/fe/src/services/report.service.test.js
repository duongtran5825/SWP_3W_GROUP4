import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './http';
import { exportRevenueReport, getDashboardReport } from './report.service';

vi.mock('./http', () => ({ http: { get: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

describe('report service', () => {
  it('requests dashboard report with query params and abort signal', () => {
    const params = { from: '2026-12-01', to: '2026-12-09', groupBy: 'day', compare: 'previous' };
    const signal = new AbortController().signal;

    getDashboardReport(params, signal);

    expect(http.get).toHaveBeenCalledWith('/reports/dashboard', { params, signal });
  });

  it('requests revenue report export with blob response type', () => {
    const params = {
      from: '2026-12-01',
      to: '2026-12-09',
      groupBy: 'month',
      format: 'xlsx',
    };

    exportRevenueReport(params);

    expect(http.get).toHaveBeenCalledWith('/reports/export', {
      params,
      responseType: 'blob',
    });
  });
});
