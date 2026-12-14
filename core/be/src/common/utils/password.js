import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';

const BCRYPT_COST_DIGITS = 2;
const DUMMY_BCRYPT_DIGEST = 'DOv0BcnQg8CjJt/2p4/ad.bZjXPMJ0okqnda68a5tU35iKIDSYBmq';
const configuredCost = String(env.BCRYPT_SALT_ROUNDS).padStart(BCRYPT_COST_DIGITS, '0');

/** Dùng cùng chi phí kiểm tra khi định danh không khớp tài khoản. */
export const DUMMY_PASSWORD_HASH = `$2b$${configuredCost}$${DUMMY_BCRYPT_DIGEST}`;

/**
 * @param {string} plain
 * @returns {Promise<string>}
 */
export const hashPassword = (plain) => bcrypt.hash(plain, env.BCRYPT_SALT_ROUNDS);

/**
 * @param {string} plain
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);
