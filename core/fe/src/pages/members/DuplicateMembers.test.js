import { describe, expect, it } from 'vitest';
import { ApiClientError } from '@/utils/apiClientError';

describe('Duplicate Member Registration Error Handling (UC-UM-05)', () => {
  it('extracts duplicate member records from ApiClientError details', () => {
    const errorResponse = {
      message: 'Đã có hồ sơ dùng email hoặc số điện thoại này',
      code: 'CONFLICT',
      status: 409,
      details: {
        duplicates: [
          {
            id: 101,
            fullName: 'Trần Văn Trùng',
            phone: '*******888',
            status: 'ACTIVE',
            activeCourseCount: 1,
          },
        ],
      },
    };

    const apiError = new ApiClientError(errorResponse);
    expect(apiError.status).toBe(409);
    expect(apiError.details?.duplicates).toHaveLength(1);
    expect(apiError.details.duplicates[0].fullName).toBe('Trần Văn Trùng');
    expect(apiError.details.duplicates[0].id).toBe(101);
  });
});
