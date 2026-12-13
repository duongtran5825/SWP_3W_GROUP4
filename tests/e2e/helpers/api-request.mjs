import { expect } from '@playwright/test';
import { env } from '../../../core/be/src/config/env.js';

export const apiRoot = `http://127.0.0.1:${process.env.E2E_API_PORT || '3100'}${env.API_PREFIX}`;

export async function call(request, method, path, { data, headers, status = 200 } = {}) {
  const response = await request.fetch(apiRoot + path, { method, data, headers });
  const body = await response.json();
  expect(response.status(), `${method} ${path}: ${body.message ?? ''}`).toBe(status);
  return body.data;
}

export const authenticated = (request, token) => (method, path, data, status) =>
  call(request, method, path, { data, status, headers: { Authorization: `Bearer ${token}` } });

export async function login(request, email, password) {
  const session = await call(request, 'POST', '/auth/login', { data: { email, password } });
  return session.accessToken;
}
