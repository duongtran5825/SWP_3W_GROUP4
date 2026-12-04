import { describe, expect, it, vi } from 'vitest';
import supertest from 'supertest';

vi.mock('../src/config/db.js', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    prisma: {
      ...actual.prisma,
      $queryRaw: vi.fn().mockResolvedValue([{ 1: 1 }]),
    },
  };
});

import { app } from '../src/app.js';

describe('GET /api/v1/health', () => {
  it('should return 200 OK with health status', async () => {
    const response = await supertest(app).get('/api/v1/health');
    expect(response.status).toBe(200);
    expect(response.body.data.status).toBe('ok');
  });
});
