import { z } from 'zod';

export const MaternalStageSchema = z.enum([
  'pregnancy',
  'labour_delivery',
  'postpartum',
  'unknown',
]);
export type MaternalStage = z.infer<typeof MaternalStageSchema>;

export const UrgencyLevelSchema = z.enum([
  'emergency_immediate',
  'urgent_same_day',
  'human_review_required',
  'routine_monitoring',
]);
export type UrgencyLevel = z.infer<typeof UrgencyLevelSchema>;

export const ReferralStageSchema = z.enum([
  'referral_created',
  'shared_with_facility',
  'facility_acknowledged',
  'transport_arranged',
  'arrival_recorded',
  'follow_up_pending',
  'follow_up_completed',
]);
export type ReferralStage = z.infer<typeof ReferralStageSchema>;

export const WorkerRoleSchema = z.enum([
  'ASHA',
  'ANM',
  'CHO',
  'Facility_Medical_Officer',
]);
export type WorkerRole = z.infer<typeof WorkerRoleSchema>;

export const DashboardMetricsSchema = z.object({
  totalAssessments: z.number().int().nonnegative(),
  activeReferrals: z.number().int().nonnegative(),
  awaitingAcknowledgement: z.number().int().nonnegative(),
  pendingFollowUps: z.number().int().nonnegative(),
});
export type DashboardMetrics = z.infer<typeof DashboardMetricsSchema>;

export const ReferralActivityPointSchema = z.object({
  day: z.string(),
  assessments: z.number().int().nonnegative(),
  referrals: z.number().int().nonnegative(),
  emergencyCount: z.number().int().nonnegative(),
});
export type ReferralActivityPoint = z.infer<typeof ReferralActivityPointSchema>;

export const DashboardCaseItemSchema = z.object({
  caseId: z.string(),
  maternalStage: MaternalStageSchema,
  gestationOrPostpartumLabel: z.string(),
  assignedWorker: z.string(),
  workerRole: WorkerRoleSchema,
  urgencyLevel: UrgencyLevelSchema,
  referralStage: ReferralStageSchema.nullable(),
  primaryConcern: z.string(),
  updatedAt: z.string(),
  isSynthetic: z.literal(true),
});
export type DashboardCaseItem = z.infer<typeof DashboardCaseItemSchema>;

export const UrgentQueueItemSchema = z.object({
  caseId: z.string(),
  maternalStage: MaternalStageSchema,
  warningSignSummary: z.string(),
  urgencyLevel: UrgencyLevelSchema,
  recommendedAction: z.string(),
  destinationFacility: z.string(),
  referralStage: ReferralStageSchema.nullable(),
  flaggedAt: z.string(),
  requiresHumanReview: z.boolean(),
});
export type UrgentQueueItem = z.infer<typeof UrgentQueueItemSchema>;

export const ReferralLifecycleStepSchema = z.object({
  stage: ReferralStageSchema,
  label: z.string(),
  count: z.number().int().nonnegative(),
  description: z.string(),
  isSimulatedRelay: z.boolean(),
});
export type ReferralLifecycleStep = z.infer<typeof ReferralLifecycleStepSchema>;

export const DashboardResponseSchema = z.object({
  generatedAt: z.string(),
  dataMode: z.literal('synthetic_demo'),
  stageFilter: z.union([MaternalStageSchema, z.literal('all')]),
  metrics: DashboardMetricsSchema,
  activitySeries: z.array(ReferralActivityPointSchema),
  recentCases: z.array(DashboardCaseItemSchema),
  urgentQueue: z.array(UrgentQueueItemSchema),
  lifecycleTimeline: z.array(ReferralLifecycleStepSchema),
});
export type DashboardResponse = z.infer<typeof DashboardResponseSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.literal('motherly-api'),
  version: z.string(),
  aiProviderMode: z.enum(['fallback', 'gemini', 'openai']),
  storageBackend: z.enum(['memory-phase1', 'sqlite-drizzle']),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;

export const DashboardQuerySchema = z.object({
  stage: z.enum(['all', 'pregnancy', 'labour_delivery', 'postpartum', 'unknown']).optional().default('all'),
});
export type DashboardQuery = z.infer<typeof DashboardQuerySchema>;

export const CaseStatusSchema = z.enum([
  'active_monitoring',
  'referral_in_progress',
  'follow_up_pending',
  'follow_up_completed',
  'closed',
]);
export type CaseStatus = z.infer<typeof CaseStatusSchema>;

export const AgeBandSchema = z.enum([
  'under_20',
  '20_24',
  '25_29',
  '30_34',
  '35_plus',
  'unknown',
]);
export type AgeBand = z.infer<typeof AgeBandSchema>;

export const MaternalCaseSchema = z.object({
  caseId: z.string().regex(/^MTH-[A-Z0-9-]+$/),
  maternalStage: MaternalStageSchema,
  gestationalWeek: z.number().int().min(1).max(45).nullable(),
  postpartumDay: z.number().int().min(0).max(365).nullable(),
  ageBand: AgeBandSchema,
  parityLabel: z.string().min(1).max(60),
  assignedWorker: z.string().min(2).max(80),
  workerRole: WorkerRoleSchema,
  caseStatus: CaseStatusSchema,
  urgencyLevel: UrgencyLevelSchema,
  referralStage: ReferralStageSchema.nullable(),
  primaryConcern: z.string().min(3).max(500),
  destinationFacility: z.string().max(120).nullable(),
  isSynthetic: z.literal(true),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type MaternalCase = z.infer<typeof MaternalCaseSchema>;

export const CreateMaternalCaseInputSchema = z
  .object({
    caseId: z
      .string()
      .trim()
      .regex(/^MTH-[A-Z0-9-]+$/, 'Case ID must follow synthetic MTH-XXXX format')
      .optional(),
    maternalStage: MaternalStageSchema,
    gestationalWeek: z.number().int().min(1).max(45).nullable().optional(),
    postpartumDay: z.number().int().min(0).max(365).nullable().optional(),
    ageBand: AgeBandSchema.default('unknown'),
    parityLabel: z.string().trim().min(1).max(60).default('Not specified'),
    assignedWorker: z.string().trim().min(2, 'Assigned worker reference is required').max(80),
    workerRole: WorkerRoleSchema,
    primaryConcern: z
      .string()
      .trim()
      .min(3, 'Please provide a brief non-identifying intake note')
      .max(500),
    destinationFacility: z.string().trim().max(120).nullable().optional(),
  })
  .strict();
export type CreateMaternalCaseInput = z.infer<typeof CreateMaternalCaseInputSchema>;

export const UpdateMaternalCaseInputSchema = z
  .object({
    maternalStage: MaternalStageSchema.optional(),
    gestationalWeek: z.number().int().min(1).max(45).nullable().optional(),
    postpartumDay: z.number().int().min(0).max(365).nullable().optional(),
    ageBand: AgeBandSchema.optional(),
    parityLabel: z.string().trim().min(1).max(60).optional(),
    assignedWorker: z.string().trim().min(2).max(80).optional(),
    workerRole: WorkerRoleSchema.optional(),
    caseStatus: CaseStatusSchema.optional(),
    primaryConcern: z.string().trim().min(3).max(500).optional(),
    destinationFacility: z.string().trim().max(120).nullable().optional(),
  })
  .strict();
export type UpdateMaternalCaseInput = z.infer<typeof UpdateMaternalCaseInputSchema>;

export const MaternalCasesQuerySchema = z.object({
  stage: z
    .enum(['all', 'pregnancy', 'labour_delivery', 'postpartum', 'unknown'])
    .optional()
    .default('all'),
  status: z
    .enum([
      'all',
      'active_monitoring',
      'referral_in_progress',
      'follow_up_pending',
      'follow_up_completed',
      'closed',
    ])
    .optional()
    .default('all'),
  search: z.string().trim().max(100).optional().default(''),
});
export type MaternalCasesQuery = z.infer<typeof MaternalCasesQuerySchema>;

export const MaternalCasesListResponseSchema = z.object({
  total: z.number().int().nonnegative(),
  cases: z.array(MaternalCaseSchema),
});
export type MaternalCasesListResponse = z.infer<typeof MaternalCasesListResponseSchema>;

export const SymptomPolaritySchema = z.enum([
  'present',
  'denied',
  'uncertain',
  'not_reported',
]);
export type SymptomPolarity = z.infer<typeof SymptomPolaritySchema>;

export const SymptomEntrySchema = z.object({
  code: z.string().min(1).max(80),
  polarity: SymptomPolaritySchema,
  onset: z.string().max(120).optional(),
});
export type SymptomEntry = z.infer<typeof SymptomEntrySchema>;

export const ClinicalRuleSchema = z.object({
  ruleId: z.string(),
  version: z.string(),
  stage: MaternalStageSchema,
  symptomCodes: z.array(z.string()),
  urgencyLevel: UrgencyLevelSchema,
  title: z.string(),
  referralAction: z.string(),
  immediateInstructions: z.string(),
  sourceTitle: z.string(),
  sourceUrl: z.string().url(),
  sourceSectionOrPage: z.string(),
});
export type ClinicalRule = z.infer<typeof ClinicalRuleSchema>;

export const MatchedRuleSchema = z.object({
  ruleId: z.string(),
  version: z.string(),
  title: z.string(),
  urgencyLevel: UrgencyLevelSchema,
  matchedSymptoms: z.array(z.string()),
  referralAction: z.string(),
  immediateInstructions: z.string(),
  sourceTitle: z.string(),
  sourceUrl: z.string(),
  sourceSectionOrPage: z.string(),
});
export type MatchedRule = z.infer<typeof MatchedRuleSchema>;

export const EvaluateDangerSignsInputSchema = z.object({
  caseId: z
    .string()
    .regex(/^MTH-[A-Z0-9-]+$/)
    .optional(),
  maternalStage: MaternalStageSchema,
  symptoms: z.array(SymptomEntrySchema),
  workerNotes: z.string().max(500).optional(),
  aiConfidenceScore: z.number().min(0).max(1).optional(),
});
export type EvaluateDangerSignsInput = z.infer<typeof EvaluateDangerSignsInputSchema>;

export const DangerSignEvaluationResultSchema = z.object({
  assessmentId: z.string().optional(),
  caseId: z.string().optional(),
  evaluatedAt: z.string(),
  protocolVersion: z.string(),
  maternalStage: MaternalStageSchema,
  overallUrgency: UrgencyLevelSchema,
  requiresHumanReview: z.boolean(),
  humanReviewReasons: z.array(z.string()),
  emergencyBannerRequired: z.boolean(),
  summaryNotice: z.string(),
  matchedRules: z.array(MatchedRuleSchema),
  presentSymptoms: z.array(z.string()),
  deniedSymptoms: z.array(z.string()),
  uncertainSymptoms: z.array(z.string()),
  notReportedSymptoms: z.array(z.string()),
});
export type DangerSignEvaluationResult = z.infer<typeof DangerSignEvaluationResultSchema>;

export const ClinicalAssessmentRecordSchema = DangerSignEvaluationResultSchema.extend({
  assessmentId: z.string(),
  workerNotes: z.string().nullable(),
});
export type ClinicalAssessmentRecord = z.infer<typeof ClinicalAssessmentRecordSchema>;

// ================= PHASE 4+: AI EXTRACTION, REFERRALS, GUARDIAN & CONTINUITY =================

export const LanguageCodeSchema = z.enum(['auto', 'en', 'ml', 'hi']);
export type LanguageCode = z.infer<typeof LanguageCodeSchema>;

export const ExtractSymptomsInputSchema = z.object({
  text: z.string().trim().min(3, 'Please enter symptom description text').max(2000),
  language: LanguageCodeSchema.default('auto'),
  caseId: z
    .string()
    .regex(/^MTH-[A-Z0-9-]+$/)
    .optional(),
});
export type ExtractSymptomsInput = z.infer<typeof ExtractSymptomsInputSchema>;

export const ExtractedSymptomCandidateSchema = z.object({
  code: z.string(),
  label: z.string(),
  polarity: SymptomPolaritySchema,
  evidencePhrase: z.string(),
  onset: z.string().optional(),
});
export type ExtractedSymptomCandidate = z.infer<
  typeof ExtractedSymptomCandidateSchema
>;

export const AiExtractionResultSchema = z.object({
  extractorMode: z.enum(['llm_provider', 'demo_fallback']),
  providerLabel: z.string(),
  detectedLanguage: z.enum(['en', 'ml', 'hi']),
  rawText: z.string(),
  maternalStage: MaternalStageSchema,
  stageEvidence: z.string().optional(),
  onsetSummary: z.string().optional(),
  uncertaintyFlags: z.array(z.string()),
  extractedSymptoms: z.array(ExtractedSymptomCandidateSchema),
  disclaimer: z.string(),
});
export type AiExtractionResult = z.infer<typeof AiExtractionResultSchema>;

export const GuardianMissingFieldSchema = z.object({
  field: z.string(),
  label: z.string(),
  severity: z.enum(['required_non_emergency', 'recommended_optional']),
  message: z.string(),
});
export type GuardianMissingField = z.infer<typeof GuardianMissingFieldSchema>;

export const HandoffGuardianCheckSchema = z.object({
  isComplete: z.boolean(),
  canProceedImmediately: z.boolean(),
  emergencyOverrideActive: z.boolean(),
  missingFields: z.array(GuardianMissingFieldSchema),
});
export type HandoffGuardianCheck = z.infer<typeof HandoffGuardianCheckSchema>;

export const ReferralEventSchema = z.object({
  eventId: z.string(),
  referralId: z.string(),
  stage: ReferralStageSchema,
  actor: z.string(),
  note: z.string(),
  isSimulatedRelay: z.boolean(),
  createdAt: z.string(),
});
export type ReferralEvent = z.infer<typeof ReferralEventSchema>;

export const ReferralRecordSchema = z.object({
  referralId: z.string(),
  caseId: z.string(),
  assessmentId: z.string().nullable(),
  maternalStage: MaternalStageSchema,
  urgencyLevel: UrgencyLevelSchema,
  currentStage: ReferralStageSchema,
  reportedSymptoms: z.array(z.string()),
  referralReason: z.string(),
  guidelineReference: z.string(),
  referringWorker: z.string(),
  destinationFacility: z.string(),
  transportMode: z.string().nullable(),
  clinicalNotes: z.string().nullable(),
  assessmentTimestamp: z.string(),
  createdAt: z.string(),
  updatedAt: z.string(),
  isSimulatedRelay: z.literal(true),
  guardianCheck: HandoffGuardianCheckSchema,
  events: z.array(ReferralEventSchema),
});
export type ReferralRecord = z.infer<typeof ReferralRecordSchema>;

export const CreateReferralInputSchema = z.object({
  caseId: z.string().regex(/^MTH-[A-Z0-9-]+$/),
  assessmentId: z.string().optional(),
  referringWorker: z.string().trim().min(2).max(80),
  destinationFacility: z.string().trim().min(2).max(140),
  referralReason: z.string().trim().min(3).max(500).optional(),
  guidelineReference: z.string().trim().max(300).optional(),
  transportMode: z.string().trim().max(100).optional(),
  clinicalNotes: z.string().trim().max(500).optional(),
});
export type CreateReferralInput = z.infer<typeof CreateReferralInputSchema>;

export const AdvanceReferralInputSchema = z.object({
  nextStage: ReferralStageSchema,
  actor: z.string().trim().min(2).max(80),
  note: z.string().trim().min(2).max(300),
  destinationFacility: z.string().trim().max(140).optional(),
  transportMode: z.string().trim().max(100).optional(),
  clinicalNotes: z.string().trim().max(500).optional(),
});
export type AdvanceReferralInput = z.infer<typeof AdvanceReferralInputSchema>;

export const FollowUpStatusSchema = z.enum(['pending', 'completed', 'overdue']);
export type FollowUpStatus = z.infer<typeof FollowUpStatusSchema>;

export const FollowUpRecordSchema = z.object({
  followUpId: z.string(),
  caseId: z.string(),
  scheduledDate: z.string(),
  completedDate: z.string().nullable(),
  status: FollowUpStatusSchema,
  assignedWorker: z.string(),
  notes: z.string().nullable(),
  newSymptomsReported: z.boolean(),
  linkedAssessmentId: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type FollowUpRecord = z.infer<typeof FollowUpRecordSchema>;

export const CreateFollowUpInputSchema = z.object({
  caseId: z.string().regex(/^MTH-[A-Z0-9-]+$/),
  scheduledDate: z.string().min(4).max(40),
  assignedWorker: z.string().trim().min(2).max(80),
  notes: z.string().trim().max(500).optional(),
});
export type CreateFollowUpInput = z.infer<typeof CreateFollowUpInputSchema>;

export const CompleteFollowUpInputSchema = z.object({
  notes: z.string().trim().min(2).max(500),
  newSymptomsReported: z.boolean().default(false),
  completedDate: z.string().optional(),
  linkedAssessmentId: z.string().optional(),
});
export type CompleteFollowUpInput = z.infer<typeof CompleteFollowUpInputSchema>;

// ================= RESEARCH LAB BENCHMARK =================

export const BenchmarkScenarioSchema = z.object({
  scenarioId: z.string(),
  language: z.enum(['en', 'ml', 'hi']),
  maternalStage: MaternalStageSchema,
  text: z.string(),
  expectedSymptoms: z.array(SymptomEntrySchema),
  expectedUrgency: UrgencyLevelSchema,
  categoryTag: z.enum([
    'positive_emergency',
    'positive_urgent',
    'negation',
    'uncertainty',
    'missing_info',
  ]),
});
export type BenchmarkScenario = z.infer<typeof BenchmarkScenarioSchema>;

export const ConfusionMatrixRowSchema = z.object({
  actual: UrgencyLevelSchema,
  predicted: z.record(UrgencyLevelSchema, z.number().int().nonnegative()),
});
export type ConfusionMatrixRow = z.infer<typeof ConfusionMatrixRowSchema>;

export const BenchmarkFailureExampleSchema = z.object({
  scenarioId: z.string(),
  language: z.enum(['en', 'ml', 'hi']),
  categoryTag: z.string(),
  text: z.string(),
  expectedUrgency: UrgencyLevelSchema,
  predictedUrgency: UrgencyLevelSchema,
  reason: z.string(),
});
export type BenchmarkFailureExample = z.infer<typeof BenchmarkFailureExampleSchema>;

export const ModelEvaluationResultSchema = z.object({
  modelId: z.enum(['keyword_baseline', 'external_llm', 'motherly_combined']),
  modelName: z.string(),
  evaluated: z.boolean(),
  statusNote: z.string(),
  totalScenarios: z.number().int().nonnegative(),
  precision: z.number().min(0).max(1),
  recall: z.number().min(0).max(1),
  macroF1: z.number().min(0).max(1),
  negationAccuracy: z.number().min(0).max(1),
  referralActionAccuracy: z.number().min(0).max(1),
  criticalFalseNegatives: z.number().int().nonnegative(),
  confusionMatrix: z.array(ConfusionMatrixRowSchema),
  failures: z.array(BenchmarkFailureExampleSchema),
});
export type ModelEvaluationResult = z.infer<typeof ModelEvaluationResultSchema>;

export const BenchmarkReportSchema = z.object({
  generatedAt: z.string(),
  datasetLabel: z.enum([
  'synthetic_held_out_v1',
  'synthetic_regression_v1',
]),
  totalScenarios: z.number().int().positive(),
  composition: z.object({
    byStage: z.record(z.string(), z.number().int().nonnegative()),
    byLanguage: z.record(z.string(), z.number().int().nonnegative()),
    byCategory: z.record(z.string(), z.number().int().nonnegative()),
  }),
  models: z.array(ModelEvaluationResultSchema),
  limitations: z.array(z.string()),
});
export type BenchmarkReport = z.infer<typeof BenchmarkReportSchema>;
