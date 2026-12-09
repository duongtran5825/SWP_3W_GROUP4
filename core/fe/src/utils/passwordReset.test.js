import { describe, expect, it } from 'vitest';
import {
  isRetryableResetError,
  isValidResetTokenFormat,
  normalizeResetEmail,
} from './passwordReset';

describe('passwordReset utilities', () => {
  it('normalizes reset email by trimming and lowercasing', () => {
    expect(normalizeResetEmail('  Member1@SCMS.Local  ')).toBe('member1@scms.local');
    expect(normalizeResetEmail(undefined)).toBe('');
  });

  it('validates 64-character hexadecimal reset tokens', () => {
    const validToken = 'a1b2c3d4'.repeat(8);
    expect(isValidResetTokenFormat(validToken)).toBe(true);
    expect(isValidResetTokenFormat(`  ${validToken.toUpperCase()}  `)).toBe(true);
    expect(isValidResetTokenFormat('')).toBe(false);
    expect(isValidResetTokenFormat('short-token')).toBe(false);
    expect(isValidResetTokenFormat('z'.repeat(64))).toBe(false);
  });

  it('marks network, rate-limit, and server errors as retryable but rejects 400 token errors', () => {
    expect(isRetryableResetError({})).toBe(true);
    expect(isRetryableResetError({ status: 429 })).toBe(true);
    expect(isRetryableResetError({ status: 500 })).toBe(true);
    expect(isRetryableResetError({ status: 400 })).toBe(false);
    expect(isRetryableResetError({ status: 404 })).toBe(false);
  });
});
