import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { DashboardResponseSchema, HealthResponseSchema } from '@motherly/shared';
import { createApp, createSqliteStorageContainer } from '../src/app.js';
import type { AppConfig } from '../src/config/env.js';
import type { Express } from 'express';

const testConfig: AppConfig = {
  PORT: 4000,
  NODE_ENV: 'test',
  DATABASE_PATH: ':memory:',
  AI_PROVIDER_MODE: 'fallback',
};

describe('Phase 1 & 2 API — Health & Dashboard (SQLite-backed)', () => {
  let app: Express;

  beforeAll(async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    app = createApp(testConfig, storage);
  });

  it('GET /api/health returns service metadata without exposing secrets', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);

    const parsed = HealthResponseSchema.parse(res.body);
    expect(parsed.status).toBe('ok');
    expect(parsed.service).toBe('motherly-api');
    expect(parsed.aiProviderMode).toBe('fallback');
    expect(JSON.stringify(res.body)).not.toContain('GEMINI_API_KEY');
    expect(JSON.stringify(res.body)).not.toContain('OPENAI_API_KEY');
  });

  it('GET /api/dashboard returns validated synthetic dashboard summary', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(200);

    const parsed = DashboardResponseSchema.parse(res.body);
    expect(parsed.dataMode).toBe('synthetic_demo');
    expect(parsed.stageFilter).toBe('all');
    expect(parsed.metrics.totalAssessments).toBe(parsed.recentCases.length);
    expect(parsed.lifecycleTimeline).toHaveLength(7);
    expect(parsed.recentCases.every((c) => c.caseId.startsWith('MTH-') && c.isSynthetic)).toBe(true);
  });

  it('GET /api/dashboard supports maternal stage filtering', async () => {
    const res = await request(app).get('/api/dashboard?stage=postpartum');
    expect(res.status).toBe(200);

    const parsed = DashboardResponseSchema.parse(res.body);
    expect(parsed.stageFilter).toBe('postpartum');
    expect(parsed.recentCases.length).toBeGreaterThan(0);
    expect(parsed.recentCases.every((c) => c.maternalStage === 'postpartum')).toBe(true);
  });

  it('GET /api/dashboard rejects invalid stage filter with 400', async () => {
    const res = await request(app).get('/api/dashboard?stage=invalid_stage');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation Error');
  });

  it('GET /api/unknown returns 404 JSON payload', async () => {
    const res = await request(app).get('/api/unknown');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Not Found');
  });
});
