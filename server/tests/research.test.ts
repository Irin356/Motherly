import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { BenchmarkReportSchema } from '@motherly/shared';
import { createApp, createSqliteStorageContainer } from '../src/app.js';
import type { AppConfig } from '../src/config/env.js';
import { SYNTHETIC_BENCHMARK_SCENARIOS } from '../src/research/benchmarkDataset.js';
import { runBenchmarkEvaluation } from '../src/research/evaluator.js';

const testConfig: AppConfig = {
  PORT: 4000,
  NODE_ENV: 'test',
  DATABASE_PATH: ':memory:',
  AI_PROVIDER_MODE: 'fallback',
};

describe('Phase 7 — Research Benchmark & Evaluation', () => {
  it('contains 30 manually labelled held-out scenarios across all 3 maternal stages and languages', () => {
    expect(SYNTHETIC_BENCHMARK_SCENARIOS).toHaveLength(30);
    const stages = new Set(SYNTHETIC_BENCHMARK_SCENARIOS.map((s) => s.maternalStage));
    const langs = new Set(SYNTHETIC_BENCHMARK_SCENARIOS.map((s) => s.language));
    const cats = new Set(SYNTHETIC_BENCHMARK_SCENARIOS.map((s) => s.categoryTag));

    expect(stages).toEqual(new Set(['pregnancy', 'labour_delivery', 'postpartum']));
    expect(langs).toEqual(new Set(['en', 'ml', 'hi']));
    expect(cats.has('negation')).toBe(true);
    expect(cats.has('uncertainty')).toBe(true);
    expect(cats.has('missing_info')).toBe(true);
  });

  it('computes actual metrics without fabricating unconfigured LLM results', async () => {
    const report = await runBenchmarkEvaluation(testConfig);
    const parsed = BenchmarkReportSchema.parse(report);

    expect(parsed.totalScenarios).toBe(30);
    expect(parsed.models).toHaveLength(3);

    const baseline = parsed.models.find((m) => m.modelId === 'keyword_baseline')!;
    const llm = parsed.models.find((m) => m.modelId === 'external_llm')!;
    const combined = parsed.models.find((m) => m.modelId === 'motherly_combined')!;

    expect(baseline.evaluated).toBe(true);
    expect(llm.evaluated).toBe(false);
    expect(llm.statusNote).toContain('Not evaluated');
    expect(combined.evaluated).toBe(true);

    // Confusion matrix row sums must equal totalScenarios (30)
    const baselineSum = baseline.confusionMatrix.reduce(
      (acc, r) =>
        acc +
        r.predicted.emergency_immediate +
        r.predicted.urgent_same_day +
        r.predicted.human_review_required +
        r.predicted.routine_monitoring,
      0
    );
    const combinedSum = combined.confusionMatrix.reduce(
      (acc, r) =>
        acc +
        r.predicted.emergency_immediate +
        r.predicted.urgent_same_day +
        r.predicted.human_review_required +
        r.predicted.routine_monitoring,
      0
    );
    expect(baselineSum).toBe(30);
    expect(combinedSum).toBe(30);

    // Combined pipeline should outperform keyword baseline on negation accuracy
    expect(combined.negationAccuracy).toBeGreaterThan(baseline.negationAccuracy);
  });

  it('GET /api/research/benchmark returns validated benchmark report', async () => {
    const storage = await createSqliteStorageContainer(':memory:');
    const app = createApp(testConfig, storage);

    const res = await request(app).get('/api/research/benchmark');
    expect(res.status).toBe(200);
    const parsed = BenchmarkReportSchema.parse(res.body);
    expect(parsed.totalScenarios).toBe(30);

    storage.close();
  });
});
