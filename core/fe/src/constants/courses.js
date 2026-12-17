export const COURSE_KEYS = Object.freeze({
  SUMMARIES: ['course-summaries'],
  RESULTS: ['course-results'],
  RATINGS: ['course-ratings'],
  REPORT: ['course-report'],
});
export const SUMMARY_STATUS = Object.freeze({ DRAFT: 'DRAFT', PUBLISHED: 'PUBLISHED' });
export const RATING_VISIBILITY = Object.freeze({
  PUBLIC: { label: 'Công khai', color: 'success' },
  HIDDEN: { label: 'Đã ẩn', color: 'default' },
});
export const SUMMARY_LABELS = Object.freeze({ DRAFT: 'Bản nháp', PUBLISHED: 'Đã công bố' });
export const SUMMARY_STATUS_META = Object.freeze({
  DRAFT: { label: SUMMARY_LABELS.DRAFT, color: 'warning' },
  PUBLISHED: { label: SUMMARY_LABELS.PUBLISHED, color: 'success' },
});
export const RESULT_LABELS = Object.freeze({ PASS: 'Đạt', NOT_PASSED: 'Chưa đạt' });
export const COURSE_LIMITS = Object.freeze({
  MAX_PROGRESS: 5,
  TEXT_LENGTH: 2000,
  REASON_LENGTH: 1000,
});
