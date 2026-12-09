import { beforeEach, describe, expect, it, vi } from 'vitest';
import { http } from './http';
import { confirmPasswordReset, requestPasswordReset, validatePasswordReset } from './auth.service';

vi.mock('./http', () => ({
  http: { get: vi.fn(), post: vi.fn() },
}));

beforeEach(() => vi.clearAllMocks());

describe('auth.service password reset endpoints', () => {
  it('requests a password reset link via POST /auth/password-resets', () => {
    requestPasswordReset({ email: 'member1@scms.local' });
    expect(http.post).toHaveBeenCalledWith('/auth/password-resets', {
      email: 'member1@scms.local',
    });
  });

  it('validates a reset token via POST /auth/password-resets/validate', () => {
    const token = 'a'.repeat(64);
    validatePasswordReset(token);
    expect(http.post).toHaveBeenCalledWith('/auth/password-resets/validate', { token });
  });

  it('confirms a password reset via POST /auth/password-resets/confirm', () => {
    const payload = { token: 'b'.repeat(64), password: 'NewPassword@123' };
    confirmPasswordReset(payload);
    expect(http.post).toHaveBeenCalledWith('/auth/password-resets/confirm', payload);
  });
});
