export function reportParams(tab, range, filters) {
  const [from, to] = range.map((value) => value.format('YYYY-MM-DD'));
  if (tab === 'courses')
    return { from, to, coachId: filters.coachId, subjectId: filters.subjectId };
  return {
    from,
    to,
    groupBy: filters.groupBy,
    classId: filters.classId,
    memberId: filters.memberId,
    compare: tab === 'revenue' && filters.compare ? 'previous' : undefined,
  };
}
export const percent = (value) =>
  !Number.isFinite(value) ? '—' : value.toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + '%';
export const occupancy = (row) => (row.seats ? percent(row.occupancyPercent) : '—');
