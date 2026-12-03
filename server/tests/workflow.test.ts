import request from 'supertest';
import { describe, expect, it } from 'vitest';
import {
  AiExtractionResultSchema,
  FollowUpRecordSchema,
  ReferralRecordSchema,
} from '@motherly/shared';
import { createApp, createSqliteStorageContainer } from '../src/app.js';
import { evaluateHandoffGuardian } from '../src/clinical/guardian.js';
import type { AppConfig } from '../src/config/env.js';

const testConfig: AppConfig = {
  PORT: 4000,
  NODE_ENV: 'test',
  DATABASE_PATH: ':memory:',
  AI_PROVIDER_MODE: 'fallback',
};

describe('Phases 4–6 — AI Extraction, Smart Referral, Guardian & Continuity', () => {
  it('extracts English, Malayalam, and Hindi symptoms with polarity, stage, and timing in demo fallback mode', async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    const app = createApp(testConfig, storage);

    // English
    const enRes = await request(app).post('/api/ai/extract').send({
      text: '30 weeks pregnant. Severe headache and blurred vision since morning, but no vaginal bleeding.',
      language: 'auto',
    });
    expect(enRes.status).toBe(200);
    const enParsed = AiExtractionResultSchema.parse(enRes.body);
    expect(enParsed.extractorMode).toBe('demo_fallback');
    expect(enParsed.maternalStage).toBe('pregnancy');
    expect(enParsed.onsetSummary).toContain('since morning');
    expect(
      enParsed.extractedSymptoms.find((s) => s.code === 'severe_headache_blurred_vision')
        ?.polarity
    ).toBe('present');
    expect(
      enParsed.extractedSymptoms.find((s) => s.code === 'vaginal_bleeding_any_pregnancy')
        ?.polarity
    ).toBe('denied');
    expect(JSON.stringify(enRes.body)).not.toContain('urgencyLevel');

    // Malayalam
    const mlRes = await request(app).post('/api/ai/extract').send({
      text: 'പ്രസവശേഷം ഇന്ന് രാവിലെ മുതൽ അമിത രക്തസ്രാവം ഉണ്ട്. പനി ഇല്ല, തലവേദന ഉറപ്പില്ല.',
      language: 'auto',
    });
    expect(mlRes.status).toBe(200);
    const mlParsed = AiExtractionResultSchema.parse(mlRes.body);
    expect(mlParsed.detectedLanguage).toBe('ml');
    expect(mlParsed.maternalStage).toBe('postpartum');
    expect(
      mlParsed.extractedSymptoms.find((s) => s.code === 'vaginal_bleeding_heavy')
        ?.polarity
    ).toBe('present');
    expect(
      mlParsed.extractedSymptoms.find((s) => s.code === 'high_fever')?.polarity
    ).toBe('denied');
    expect(
      mlParsed.extractedSymptoms.find((s) => s.code === 'severe_headache_blurred_vision')
        ?.polarity
    ).toBe('uncertain');

    // Hindi
    const hiRes = await request(app).post('/api/ai/extract').send({
      text: '32 सप्ताह गर्भवती है। सुबह से तेज सिरदर्द है, बुखार नहीं है, शायद बच्चे की हलचल कम लग रही है।',
      language: 'auto',
    });
    expect(hiRes.status).toBe(200);
    const hiParsed = AiExtractionResultSchema.parse(hiRes.body);
    expect(hiParsed.detectedLanguage).toBe('hi');
    expect(hiParsed.maternalStage).toBe('pregnancy');
    expect(
      hiParsed.extractedSymptoms.find((s) => s.code === 'severe_headache_blurred_vision')
        ?.polarity
    ).toBe('present');
    expect(
      hiParsed.extractedSymptoms.find((s) => s.code === 'high_fever')?.polarity
    ).toBe('denied');
    expect(
      hiParsed.extractedSymptoms.find((s) => s.code === 'reduced_fetal_movement')
        ?.polarity
    ).toBe('uncertain');

    storage.close();
  });

  it('never blocks emergency referrals in Handoff Guardian even when optional fields are missing', () => {
    const emergencyCheck = evaluateHandoffGuardian({
      urgencyLevel: 'emergency_immediate',
      referringWorker: 'Worker A. (ASHA-04)',
      destinationFacility: 'District Hospital (Simulated)',
      referralReason: 'Heavy bleeding',
      transportMode: null,
      clinicalNotes: null,
    });
    expect(emergencyCheck.isComplete).toBe(false);
    expect(emergencyCheck.canProceedImmediately).toBe(true);
    expect(emergencyCheck.emergencyOverrideActive).toBe(true);
    expect(emergencyCheck.missingFields.map((f) => f.field)).toContain('transportMode');
  });

  it('creates Smart Referral, advances Relay stages with chronological SQLite events, and manages Follow-Ups', async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    const app = createApp(testConfig, storage);

    // 1. Create referral for emergency case MTH-2026-014
    const createRefRes = await request(app).post('/api/referrals').send({
      caseId: 'MTH-2026-014',
      referringWorker: 'Worker A. (ASHA-04)',
      destinationFacility: 'District Hospital — Maternal Emergency Unit (Simulated)',
    });
    expect(createRefRes.status).toBe(201);
    const createdRef = ReferralRecordSchema.parse(createRefRes.body);
    expect(createdRef.currentStage).toBe('referral_created');
    expect(createdRef.guardianCheck.canProceedImmediately).toBe(true);
    expect(createdRef.events).toHaveLength(1);

    // 2. Advance through facility acknowledgement & transport
    const ackRes = await request(app)
      .patch(`/api/referrals/${createdRef.referralId}/advance`)
      .send({
        nextStage: 'facility_acknowledged',
        actor: 'District Hospital Duty Officer (Simulated)',
        note: 'Emergency bed ready',
      });
    expect(ackRes.status).toBe(200);
    const acked = ReferralRecordSchema.parse(ackRes.body);
    expect(acked.currentStage).toBe('facility_acknowledged');
    expect(acked.events).toHaveLength(2);
    expect(acked.events[1].isSimulatedRelay).toBe(true);

    // 3. Schedule & complete a postnatal follow-up with new symptoms reported
    const createFupRes = await request(app).post('/api/followups').send({
      caseId: 'MTH-2026-009',
      scheduledDate: '2026-12-10',
      assignedWorker: 'Worker D. (ASHA-03)',
      notes: 'Day 21 postnatal check',
    });
    expect(createFupRes.status).toBe(201);
    const createdFup = FollowUpRecordSchema.parse(createFupRes.body);
    expect(createdFup.status).toBe('pending');

    const completeFupRes = await request(app)
      .patch(`/api/followups/${createdFup.followUpId}/complete`)
      .send({
        notes: 'Mother reported new fever; referred to DangerSign Engine.',
        newSymptomsReported: true,
      });
    expect(completeFupRes.status).toBe(200);
    const completedFup = FollowUpRecordSchema.parse(completeFupRes.body);
    expect(completedFup.status).toBe('completed');
    expect(completedFup.newSymptomsReported).toBe(true);

    storage.close();
  });
});
