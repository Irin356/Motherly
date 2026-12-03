import {
  BenchmarkReportSchema,
  type BenchmarkFailureExample,
  type BenchmarkReport,
  type BenchmarkScenario,
  type ConfusionMatrixRow,
  type ModelEvaluationResult,
  type SymptomEntry,
  type UrgencyLevel,
} from '@motherly/shared';
import { extractSymptoms } from '../ai/extractor.js';
import { evaluateDangerSigns } from '../clinical/engine.js';
import type { AppConfig } from '../config/env.js';
import { SYNTHETIC_BENCHMARK_SCENARIOS } from './benchmarkDataset.js';

const URGENCY_CLASSES: UrgencyLevel[] = [
  'emergency_immediate',
  'urgent_same_day',
  'human_review_required',
  'routine_monitoring',
];

interface ScenarioPrediction {
  predictedUrgency: UrgencyLevel;
  predictedSymptoms: SymptomEntry[];
}

const KEYWORD_EMERGENCY_RULES: { code: string; rx: RegExp }[] = [
  { code: 'vaginal_bleeding_heavy', rx: /bleeding|രക്തസ്രാവം|ब्लीडिंग|खून/iu },
  { code: 'convulsions_fits', rx: /convulsions?|fits|അപസ്മാരം|दौरे/iu },
  { code: 'unconscious_or_lethargic', rx: /unconscious|faint|wake|बेहोश/iu },
  { code: 'severe_headache_blurred_vision', rx: /headache|blurred\s+vision|തലവേദന|सिरदर्द/iu },
  { code: 'difficulty_breathing', rx: /breathing|ശ്വാസം|सांस/iu },
  { code: 'severe_abdominal_pain', rx: /abdominal\s+pain|വയറുവേദന|पेट\s*दर्द/iu },
  { code: 'prolonged_labour', rx: /prolonged\s+labou?r|ദീർഘനേരത്തെ/iu },
  { code: 'retained_placenta', rx: /retained\s+placenta|placenta\s+not\s+delivered/iu },
];

const KEYWORD_URGENT_RULES: { code: string; rx: RegExp }[] = [
  { code: 'high_fever', rx: /fever|പനി|बुखार/iu },
  { code: 'foul_smelling_discharge', rx: /foul[- ]smelling|ദുർഗന്ധമുള്ള/iu },
  { code: 'reduced_fetal_movement', rx: /fetal\s+movement|അനക്കം|हलचल/iu },
  { code: 'water_broke_no_contractions', rx: /water\s+broke/iu },
  { code: 'calf_pain_swelling', rx: /calf\s+pain|leg\s+swelling/iu },
  { code: 'facial_hand_swelling', rx: /swelling|നീര്/iu },
];

/**
 * Simple keyword baseline: matches keywords without negation,
 * uncertainty, or stage-aware deterministic clinical rules.
 */
function runKeywordBaseline(scenario: BenchmarkScenario): ScenarioPrediction {
  const predictedSymptoms: SymptomEntry[] = [];
  let hasEmergency = false;
  let hasUrgent = false;

  for (const rule of KEYWORD_EMERGENCY_RULES) {
    if (rule.rx.test(scenario.text)) {
      hasEmergency = true;
      predictedSymptoms.push({ code: rule.code, polarity: 'present' });
    }
  }
  for (const rule of KEYWORD_URGENT_RULES) {
    if (rule.rx.test(scenario.text)) {
      hasUrgent = true;
      predictedSymptoms.push({ code: rule.code, polarity: 'present' });
    }
  }

  const predictedUrgency: UrgencyLevel = hasEmergency
    ? 'emergency_immediate'
    : hasUrgent
      ? 'urgent_same_day'
      : 'routine_monitoring';

  return { predictedUrgency, predictedSymptoms };
}

async function runMotherlyPipeline(
  scenario: BenchmarkScenario,
  config: AppConfig
): Promise<ScenarioPrediction> {
  const extracted = await extractSymptoms(
    { text: scenario.text, language: scenario.language },
    config
  );
  const evaluated = evaluateDangerSigns({
    maternalStage: extracted.maternalStage,
    symptoms: extracted.extractedSymptoms.map((s) => ({
      code: s.code,
      polarity: s.polarity,
      onset: s.onset,
    })),
  });

  return {
    predictedUrgency: evaluated.overallUrgency,
    predictedSymptoms: extracted.extractedSymptoms.map((s) => ({
      code: s.code,
      polarity: s.polarity,
    })),
  };
}

function computeMetrics(
  modelId: ModelEvaluationResult['modelId'],
  modelName: string,
  statusNote: string,
  scenarios: BenchmarkScenario[],
  predictions: ScenarioPrediction[]
): ModelEvaluationResult {
  const matrixMap = new Map<UrgencyLevel, Record<UrgencyLevel, number>>();
  for (const actual of URGENCY_CLASSES) {
    matrixMap.set(actual, {
      emergency_immediate: 0,
      urgent_same_day: 0,
      human_review_required: 0,
      routine_monitoring: 0,
    });
  }

  let exactMatches = 0;
  let criticalFalseNegatives = 0;
  let expectedDeniedTotal = 0;
  let expectedDeniedMatched = 0;
  const failures: BenchmarkFailureExample[] = [];

  for (let i = 0; i < scenarios.length; i++) {
    const sc = scenarios[i];
    const pred = predictions[i];

    const row = matrixMap.get(sc.expectedUrgency)!;
    row[pred.predictedUrgency] += 1;

    if (pred.predictedUrgency === sc.expectedUrgency) {
      exactMatches += 1;
    } else {
      failures.push({
        scenarioId: sc.scenarioId,
        language: sc.language,
        categoryTag: sc.categoryTag,
        text: sc.text,
        expectedUrgency: sc.expectedUrgency,
        predictedUrgency: pred.predictedUrgency,
        reason:
          sc.categoryTag === 'negation'
            ? 'Negated symptom misclassified as positive or wrong urgency.'
            : sc.categoryTag === 'uncertainty'
              ? 'Uncertainty cue not routed to human_review_required.'
              : 'Stage or symptom extraction mismatch.',
      });
    }

    if (
      sc.expectedUrgency === 'emergency_immediate' &&
      pred.predictedUrgency !== 'emergency_immediate'
    ) {
      criticalFalseNegatives += 1;
    }

    for (const exp of sc.expectedSymptoms) {
      if (exp.polarity === 'denied') {
        expectedDeniedTotal += 1;
        const hit = pred.predictedSymptoms.find(
          (p) => p.code === exp.code && p.polarity === 'denied'
        );
        if (hit) expectedDeniedMatched += 1;
      }
    }
  }

  // Macro Precision, Recall, F1 across urgency classes present in ground truth
  let precisionSum = 0;
  let recallSum = 0;
  let f1Sum = 0;
  let activeClasses = 0;

  for (const cls of URGENCY_CLASSES) {
    const tp = matrixMap.get(cls)![cls];
    const actualTotal = URGENCY_CLASSES.reduce(
      (sum, predCls) => sum + matrixMap.get(cls)![predCls],
      0
    );
    const predictedTotal = URGENCY_CLASSES.reduce(
      (sum, actCls) => sum + matrixMap.get(actCls)![cls],
      0
    );

    if (actualTotal === 0 && predictedTotal === 0) continue;
    activeClasses += 1;

    const prec = predictedTotal > 0 ? tp / predictedTotal : 0;
    const rec = actualTotal > 0 ? tp / actualTotal : 0;
    const f1 = prec + rec > 0 ? (2 * prec * rec) / (prec + rec) : 0;

    precisionSum += prec;
    recallSum += rec;
    f1Sum += f1;
  }

  const precision = activeClasses > 0 ? Number((precisionSum / activeClasses).toFixed(4)) : 0;
  const recall = activeClasses > 0 ? Number((recallSum / activeClasses).toFixed(4)) : 0;
  const macroF1 = activeClasses > 0 ? Number((f1Sum / activeClasses).toFixed(4)) : 0;
  const negationAccuracy =
    expectedDeniedTotal > 0
      ? Number((expectedDeniedMatched / expectedDeniedTotal).toFixed(4))
      : 1;
  const referralActionAccuracy =
    scenarios.length > 0
      ? Number((exactMatches / scenarios.length).toFixed(4))
      : 0;

  const confusionMatrix: ConfusionMatrixRow[] = URGENCY_CLASSES.map((actual) => ({
    actual,
    predicted: matrixMap.get(actual)!,
  }));

  return {
    modelId,
    modelName,
    evaluated: true,
    statusNote,
    totalScenarios: scenarios.length,
    precision,
    recall,
    macroF1,
    negationAccuracy,
    referralActionAccuracy,
    criticalFalseNegatives,
    confusionMatrix,
    failures,
  };
}

function hasConfiguredLlm(config: AppConfig): boolean {
  if (config.AI_PROVIDER_MODE === 'gemini' && Boolean(config.GEMINI_API_KEY)) {
    return true;
  }
  if (config.AI_PROVIDER_MODE === 'openai' && Boolean(config.OPENAI_API_KEY)) {
    return true;
  }
  return false;
}

export async function runBenchmarkEvaluation(
  config: AppConfig
): Promise<BenchmarkReport> {
  const scenarios = SYNTHETIC_BENCHMARK_SCENARIOS;

  const byStage: Record<string, number> = {};
  const byLanguage: Record<string, number> = {};
  const byCategory: Record<string, number> = {};

  for (const s of scenarios) {
    byStage[s.maternalStage] = (byStage[s.maternalStage] ?? 0) + 1;
    byLanguage[s.language] = (byLanguage[s.language] ?? 0) + 1;
    byCategory[s.categoryTag] = (byCategory[s.categoryTag] ?? 0) + 1;
  }

  // 1. Keyword Baseline
  const baselinePreds = scenarios.map(runKeywordBaseline);
  const baselineResult = computeMetrics(
    'keyword_baseline',
    'Keyword-Only Baseline',
    'Evaluated on 30 synthetic regression scenarios. The keyword-only baseline does not model negation, uncertainty, or stage-aware rules.',
    scenarios,
    baselinePreds
  );

  // 2. External LLM Provider (only if actually configured)
  let llmResult: ModelEvaluationResult;
  if (hasConfiguredLlm(config)) {
    const llmPreds = await Promise.all(
      scenarios.map((s) => runMotherlyPipeline(s, config))
    );
    llmResult = computeMetrics(
      'external_llm',
      `Configured AI Extractor (${config.AI_PROVIDER_MODE}) + Rules`,
      `Evaluated live using configured ${config.AI_PROVIDER_MODE} provider.`,
      scenarios,
      llmPreds
    );
  } else {
    llmResult = {
      modelId: 'external_llm',
      modelName: 'External LLM Extractor (Optional)',
      evaluated: false,
      statusNote:
        'Not evaluated: No external LLM API key configured (server running in fallback mode). No results fabricated.',
      totalScenarios: scenarios.length,
      precision: 0,
      recall: 0,
      macroF1: 0,
      negationAccuracy: 0,
      referralActionAccuracy: 0,
      criticalFalseNegatives: 0,
      confusionMatrix: URGENCY_CLASSES.map((actual) => ({
        actual,
        predicted: {
          emergency_immediate: 0,
          urgent_same_day: 0,
          human_review_required: 0,
          routine_monitoring: 0,
        },
      })),
      failures: [],
    };
  }

  // 3. Combined MOTHERLY Pipeline (Fallback Multilingual Extractor + Deterministic Clinical Rules)
  const fallbackConfig: AppConfig = { ...config, AI_PROVIDER_MODE: 'fallback' };
  const combinedPreds = await Promise.all(
    scenarios.map((s) => runMotherlyPipeline(s, fallbackConfig))
  );
  const combinedResult = computeMetrics(
    'motherly_combined',
    'MOTHERLY Combined Pipeline (Multilingual Extractor + WHO/NHM Rules)',
    'Evaluated on 30 synthetic regressionscenarios using Layer A fallback extractor + Layer C deterministic rules.',
    scenarios,
    combinedPreds
  );

  return BenchmarkReportSchema.parse({
    generatedAt: new Date().toISOString(),
    datasetLabel: 'synthetic_regression_v1',
    totalScenarios: scenarios.length,
    composition: {
      byStage,
      byLanguage,
      byCategory,
    },
    models: [baselineResult, llmResult, combinedResult],
    limitations: [
      'All 30 scenarios are manually authored synthetic vignettes; they do not represent real clinical prevalence or patient populations.',
      'Small sample size (N=30) means single-scenario errors shift percentages by ~3.3 percentage points.',
      'Evaluation measures text-to-referral-rule alignment only; it does NOT establish clinical validation, diagnostic accuracy, or maternal mortality reduction.',
      'When no external LLM API key is configured, only the keyword baseline and MOTHERLY deterministic fallback pipeline are evaluated.',
    ],
  });
}
