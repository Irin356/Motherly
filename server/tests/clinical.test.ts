import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { ClinicalAssessmentRecordSchema } from '@motherly/shared';
import { createApp, createSqliteStorageContainer } from '../src/app.js';
import { evaluateDangerSigns } from '../src/clinical/engine.js';
import type { AppConfig } from '../src/config/env.js';

const testConfig: AppConfig = {
  PORT: 4000,
  NODE_ENV: 'test',
  DATABASE_PATH: ':memory:',
  AI_PROVIDER_MODE: 'fallback',
};

describe('Phase 3 — Deterministic Clinical DangerSign Engine', () => {
  it('detects positive pregnancy emergency signs and cites WHO/NHM rules', () => {
    const result = evaluateDangerSigns({
      maternalStage: 'pregnancy',
      symptoms: [
        { code: 'severe_headache_blurred_vision', polarity: 'present' },
        { code: 'vaginal_bleeding_heavy', polarity: 'denied' },
      ],
    });

    expect(result.overallUrgency).toBe('emergency_immediate');
    expect(result.emergencyBannerRequired).toBe(true);
    expect(result.matchedRules.some((r) => r.ruleId === 'PREG-EMG-003')).toBe(true);
    expect(result.matchedRules[0].sourceUrl).toContain('who.int');
    expect(result.presentSymptoms).toEqual(['severe_headache_blurred_vision']);
    expect(result.deniedSymptoms).toEqual(['vaginal_bleeding_heavy']);
    expect(result.notReportedSymptoms.length).toBeGreaterThan(0);
  });

  it('detects postpartum and labour emergency signs accurately', () => {
    const postpartumRes = evaluateDangerSigns({
      maternalStage: 'postpartum',
      symptoms: [{ code: 'vaginal_bleeding_heavy', polarity: 'present' }],
    });
    expect(postpartumRes.overallUrgency).toBe('emergency_immediate');
    expect(postpartumRes.matchedRules.some((r) => r.ruleId === 'PP-EMG-001')).toBe(true);

    const labourRes = evaluateDangerSigns({
      maternalStage: 'labour_delivery',
      symptoms: [{ code: 'prolonged_labour', polarity: 'present' }],
    });
    expect(labourRes.overallUrgency).toBe('emergency_immediate');
    expect(labourRes.matchedRules.some((r) => r.ruleId === 'LAB-EMG-002')).toBe(true);
  });

  it('treats missing symptoms as not_reported (never denied) and never labels "No Risk" or "100% Safe"', () => {
    const result = evaluateDangerSigns({
      maternalStage: 'pregnancy',
      symptoms: [{ code: 'high_fever', polarity: 'denied' }],
    });

    expect(result.overallUrgency).toBe('routine_monitoring');
    expect(result.emergencyBannerRequired).toBe(false);
    expect(result.deniedSymptoms).toEqual(['high_fever']);
    expect(result.notReportedSymptoms).toContain('convulsions_fits');
    expect(result.notReportedSymptoms).not.toContain('high_fever');
    expect(result.summaryNotice.toLowerCase()).not.toContain('100% safe');
    expect(result.summaryNotice.toLowerCase()).not.toContain('no risk');
  });

  it('flags uncertain symptoms and unknown stage for human review', () => {
    const uncertainOnly = evaluateDangerSigns({
      maternalStage: 'postpartum',
      symptoms: [{ code: 'foul_smelling_discharge', polarity: 'uncertain' }],
    });
    expect(uncertainOnly.overallUrgency).toBe('human_review_required');
    expect(uncertainOnly.requiresHumanReview).toBe(true);
    expect(uncertainOnly.uncertainSymptoms).toEqual(['foul_smelling_discharge']);

    const unknownStage = evaluateDangerSigns({
      maternalStage: 'unknown',
      symptoms: [],
    });
    expect(unknownStage.overallUrgency).toBe('human_review_required');
    expect(unknownStage.requiresHumanReview).toBe(true);
  });

  it('never allows AI confidence scores to override positive emergency rules', () => {
    const result = evaluateDangerSigns({
      maternalStage: 'postpartum',
      symptoms: [
        { code: 'convulsions_fits', polarity: 'present' },
        { code: 'high_fever', polarity: 'uncertain' },
      ],
      aiConfidenceScore: 0.05,
    });

    expect(result.overallUrgency).toBe('emergency_immediate');
    expect(result.emergencyBannerRequired).toBe(true);
    expect(result.requiresHumanReview).toBe(true);
  });

  it('persists assessment via /api/clinical/evaluate and updates linked maternal case', async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    const app = createApp(testConfig, storage);

    // Evaluate an emergency sign on existing routine case MTH-2026-010
    const evalRes = await request(app)
      .post('/api/clinical/evaluate')
      .send({
        caseId: 'MTH-2026-010',
        maternalStage: 'pregnancy',
        symptoms: [
          { code: 'vaginal_bleeding_any_pregnancy', polarity: 'present' },
          { code: 'convulsions_fits', polarity: 'denied' },
        ],
        workerNotes: 'Reported spotting during antenatal check',
      });

    expect(evalRes.status).toBe(201);
    const saved = ClinicalAssessmentRecordSchema.parse(evalRes.body);
    expect(saved.overallUrgency).toBe('emergency_immediate');
    expect(saved.matchedRules.some((r) => r.ruleId === 'PREG-EMG-001')).toBe(true);

    // Linked case urgencyLevel is updated in SQLite
    const updatedCase = await storage.cases.getCaseById('MTH-2026-010');
    expect(updatedCase?.urgencyLevel).toBe('emergency_immediate');

    // Assessment history endpoint returns the saved record
    const historyRes = await request(app).get('/api/clinical/assessments/MTH-2026-010');
    expect(historyRes.status).toBe(200);
    expect(historyRes.body.total).toBe(1);
    expect(historyRes.body.assessments[0].assessmentId).toBe(saved.assessmentId);

    storage.close();
  });
});
