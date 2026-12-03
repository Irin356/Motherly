import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  DashboardResponseSchema,
  MaternalCaseSchema,
  MaternalCasesListResponseSchema,
} from '@motherly/shared';
import { createApp, createSqliteStorageContainer } from '../src/app.js';
import type { AppConfig } from '../src/config/env.js';
import { createDatabase } from '../src/db/client.js';
import { seedSyntheticCases } from '../src/db/seed.js';

const testConfig: AppConfig = {
  PORT: 4000,
  NODE_ENV: 'test',
  DATABASE_PATH: ':memory:',
  AI_PROVIDER_MODE: 'fallback',
};

describe('Phase 2 — Database Persistence & Maternal Cases API', () => {
  it('seeds the 6 synthetic demo cases idempotently without duplication', async () => {
    const { db, sqlite } = createDatabase(':memory:');
    await seedSyntheticCases(db);
    await seedSyntheticCases(db);

    const storage = await createSqliteStorageContainer(':memory:');
    const list = await storage.cases.listCases({
      stage: 'all',
      status: 'all',
      search: '',
    });
    expect(list).toHaveLength(6);

    const countRow = sqlite
      .prepare('SELECT COUNT(*) as count FROM maternal_cases')
      .get() as { count: number };
    expect(countRow.count).toBe(6);
    sqlite.close();
  });

  it('persists newly registered cases across file-backed SQLite restarts', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'motherly-db-'));
    const dbPath = path.join(tmpDir, 'test.db');

    try {
      const storage1 = await createSqliteStorageContainer(dbPath);
      const created = await storage1.cases.createCase({
        maternalStage: 'pregnancy',
        gestationalWeek: 28,
        ageBand: '25_29',
        parityLabel: 'Primigravida',
        assignedWorker: 'Worker T. (ASHA-12)',
        workerRole: 'ASHA',
        primaryConcern: 'Routine antenatal registration for third trimester check',
      });
      expect(created.caseId).toBe('MTH-2026-015');
      storage1.close();

      const storage2 = await createSqliteStorageContainer(dbPath);
      const fetched = await storage2.cases.getCaseById('MTH-2026-015');
      expect(fetched).not.toBeNull();
      expect(fetched?.assignedWorker).toBe('Worker T. (ASHA-12)');
      expect(fetched?.gestationalWeek).toBe(28);
      storage2.close();
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('supports registration, listing, filtering, searching, viewing, editing, and dashboard sync', async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    const app = createApp(testConfig, storage);

    // Register a new postpartum case
    const createRes = await request(app).post('/api/cases').send({
      maternalStage: 'postpartum',
      postpartumDay: 5,
      ageBand: '20_24',
      parityLabel: 'Primigravida',
      assignedWorker: 'Worker L. (ANM-05)',
      workerRole: 'ANM',
      primaryConcern: 'Postnatal home visit registration',
    });
    expect(createRes.status).toBe(201);
    const created = MaternalCaseSchema.parse(createRes.body);
    expect(created.caseId).toBe('MTH-2026-015');
    expect(created.postpartumDay).toBe(5);
    expect(created.gestationalWeek).toBeNull();

    // Reject PII-like unexpected fields via strict schema
    const piiRejectRes = await request(app).post('/api/cases').send({
      maternalStage: 'pregnancy',
      assignedWorker: 'Worker L. (ANM-05)',
      workerRole: 'ANM',
      primaryConcern: 'Antenatal check',
      patientName: 'Real Name Not Allowed',
    });
    expect(piiRejectRes.status).toBe(400);

    // Filter by stage and search
    const filterRes = await request(app).get(
      '/api/cases?stage=postpartum&search=MTH-2026-015'
    );
    expect(filterRes.status).toBe(200);
    const filtered = MaternalCasesListResponseSchema.parse(filterRes.body);
    expect(filtered.total).toBe(1);
    expect(filtered.cases[0].caseId).toBe('MTH-2026-015');

    // View individual case
    const getRes = await request(app).get('/api/cases/MTH-2026-015');
    expect(getRes.status).toBe(200);
    expect(MaternalCaseSchema.parse(getRes.body).caseId).toBe('MTH-2026-015');

    // Edit case
    const patchRes = await request(app).patch('/api/cases/MTH-2026-015').send({
      caseStatus: 'follow_up_pending',
      postpartumDay: 7,
      primaryConcern: 'Updated Day 7 postnatal follow-up scheduled',
    });
    expect(patchRes.status).toBe(200);
    const updated = MaternalCaseSchema.parse(patchRes.body);
    expect(updated.caseStatus).toBe('follow_up_pending');
    expect(updated.postpartumDay).toBe(7);

    // Dashboard reflects newly persisted case
    const dashRes = await request(app).get('/api/dashboard');
    expect(dashRes.status).toBe(200);
    const dash = DashboardResponseSchema.parse(dashRes.body);
    expect(dash.metrics.totalAssessments).toBe(7);
    expect(dash.recentCases.some((c) => c.caseId === 'MTH-2026-015')).toBe(true);

    // 404 on unknown case
    const missingRes = await request(app).get('/api/cases/MTH-9999');
    expect(missingRes.status).toBe(404);
  });
});
