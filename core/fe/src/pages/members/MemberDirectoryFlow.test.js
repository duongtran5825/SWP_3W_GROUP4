import { describe, expect, it, vi } from 'vitest';
import { getMemberColumns } from './MemberColumns';

describe('Member Directory Table & Assisted Course Booking (S3-49 UI Flow 1)', () => {
  it('generates member table columns with view detail and purchase actions', () => {
    const onViewDetail = vi.fn();
    const onPurchase = vi.fn();
    const columns = getMemberColumns({
      onViewDetail,
      onPurchase,
      canEditInDrawer: true,
    });

    expect(columns).toHaveLength(5);
    const actionsCol = columns.find((col) => col.key === 'actions');
    expect(actionsCol).toBeDefined();
    expect(actionsCol.title).toBe('THAO TÁC');
  });

  it('renders member contact details and latest course information', () => {
    const columns = getMemberColumns({
      onViewDetail: vi.fn(),
      canEditInDrawer: false,
    });
    const contactCol = columns.find((col) => col.key === 'contact');
    const courseCol = columns.find((col) => col.key === 'course');

    expect(contactCol).toBeDefined();
    expect(courseCol).toBeDefined();

    const member = {
      id: 88,
      fullName: 'Phạm Đăng Bảo',
      phone: '0909123456',
      latestCourse: { name: 'Vovinam Cơ Bản' },
    };

    expect(courseCol.render(null, member)).toBe('Vovinam Cơ Bản');
  });
});
