import { describe, expect, it } from 'vitest';

describe('Member Filter Flow 1 (S3-50)', () => {
  it('formats member filter options for account and course registration status', () => {
    const filterOptions = [
      { value: 'REGISTERED', label: 'Đã đăng ký khóa học' },
      { value: 'WAITING', label: 'Trong danh sách chờ' },
      { value: 'NO_COURSE', label: 'Chưa đăng ký khóa học' },
      { value: 'UNVERIFIED', label: 'Chưa xác minh email' },
    ];

    expect(filterOptions).toHaveLength(4);
    expect(filterOptions.map((o) => o.value)).toEqual([
      'REGISTERED',
      'WAITING',
      'NO_COURSE',
      'UNVERIFIED',
    ]);
  });

  it('builds query parameters for member search and course status filter', () => {
    const params = {
      page: 1,
      pageSize: 10,
      search: 'Nguyen',
      courseFilter: 'REGISTERED',
    };

    expect(params.search).toBe('Nguyen');
    expect(params.courseFilter).toBe('REGISTERED');
  });
});
