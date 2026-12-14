import { describe, expect, it, vi } from 'vitest';
vi.mock('../../config/db.js', () => ({
  Enums: { WorkKind: { PLAN: 'PLAN', NOTICE: 'NOTICE', HOMEWORK: 'HOMEWORK' } },
}));
import { create, details, feedback, completion } from './training.validation.js';
const lesson = {
  classId: 2,
  title: 'Lịch tuần',
  instructions: 'Thứ hai',
  kind: 'PLAN',
  dueAt: null,
};
describe('Phạm vi giao bài và nhận xét', () => {
  it('cho phép giao bài cá nhân hoặc cả lớp', () => {
    expect(create.parse(lesson)).toEqual(lesson);
    expect(create.parse({ ...lesson, memberId: 8 }).memberId).toBe(8);
  });
  it('không nhận tác giả giả mạo và không đổi lớp khi sửa', () => {
    expect(create.safeParse({ ...lesson, authorId: 4 }).success).toBe(false);
    expect(details.safeParse(lesson).success).toBe(false);
  });
  it('chỉ cho phép xác nhận hoàn thành của chính người dùng', () => {
    expect(completion.safeParse({ done: true, memberId: 4 }).success).toBe(false);
    expect(completion.parse({ done: false })).toEqual({ done: false });
  });
  it('kiểm tra điểm, nhận xét và phiên bản', () => {
    const entry = { memberId: 4, version: 0, result: '3 hiệp', note: 'Tốt', rating: 4 };
    expect(feedback.parse(entry)).toEqual(entry);
    for (const bad of [{ version: -1 }, { rating: 6 }, { rating: 0 }, { note: '  ' }])
      expect(feedback.safeParse({ ...entry, ...bad }).success).toBe(false);
  });
});
