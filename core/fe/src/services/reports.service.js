import { http } from './http';
const endpoints = {
  revenue: '/reports/revenue',
  members: '/reports/members',
  courses: '/reports/course-summaries',
};
export const getReportData = (tab, params) => http.get(endpoints[tab], { params });
export const courseFilters = () => http.get(endpoints.courses + '/filters');
export const exportData = (tab, params, format) =>
  http.get(tab === 'revenue' ? '/reports/export' : endpoints[tab] + '/export', {
    params: tab === 'courses' ? params : { ...params, format },
    responseType: 'blob',
  });
