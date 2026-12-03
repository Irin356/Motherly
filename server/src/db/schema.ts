import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

export const maternalCases = sqliteTable(
  'maternal_cases',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    caseId: text('case_id').notNull(),
    maternalStage: text('maternal_stage').notNull(),
    gestationalWeek: integer('gestational_week'),
    postpartumDay: integer('postpartum_day'),
    ageBand: text('age_band').notNull().default('unknown'),
    parityLabel: text('parity_label').notNull().default('Not specified'),
    assignedWorker: text('assigned_worker').notNull(),
    workerRole: text('worker_role').notNull(),
    caseStatus: text('case_status').notNull().default('active_monitoring'),
    urgencyLevel: text('urgency_level').notNull().default('routine_monitoring'),
    referralStage: text('referral_stage'),
    primaryConcern: text('primary_concern').notNull(),
    destinationFacility: text('destination_facility'),
    isSynthetic: integer('is_synthetic', { mode: 'boolean' }).notNull().default(true),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_maternal_cases_case_id').on(table.caseId),
    index('idx_maternal_cases_stage').on(table.maternalStage),
    index('idx_maternal_cases_status').on(table.caseStatus),
    index('idx_maternal_cases_updated_at').on(table.updatedAt),
  ]
);

export type MaternalCaseRow = typeof maternalCases.$inferSelect;
export type NewMaternalCaseRow = typeof maternalCases.$inferInsert;

export const clinicalAssessments = sqliteTable(
  'clinical_assessments',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    assessmentId: text('assessment_id').notNull(),
    caseId: text('case_id'),
    maternalStage: text('maternal_stage').notNull(),
    protocolVersion: text('protocol_version').notNull(),
    overallUrgency: text('overall_urgency').notNull(),
    requiresHumanReview: integer('requires_human_review', { mode: 'boolean' })
      .notNull()
      .default(false),
    symptomsJson: text('symptoms_json').notNull(),
    matchedRulesJson: text('matched_rules_json').notNull(),
    evaluationJson: text('evaluation_json').notNull(),
    workerNotes: text('worker_notes'),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_clinical_assessments_assessment_id').on(table.assessmentId),
    index('idx_clinical_assessments_case_id').on(table.caseId),
    index('idx_clinical_assessments_created_at').on(table.createdAt),
  ]
);

export type ClinicalAssessmentRow = typeof clinicalAssessments.$inferSelect;

export const referrals = sqliteTable(
  'referrals',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    referralId: text('referral_id').notNull(),
    caseId: text('case_id').notNull(),
    assessmentId: text('assessment_id'),
    maternalStage: text('maternal_stage').notNull(),
    urgencyLevel: text('urgency_level').notNull(),
    currentStage: text('current_stage').notNull(),
    reportedSymptomsJson: text('reported_symptoms_json').notNull(),
    referralReason: text('referral_reason').notNull(),
    guidelineReference: text('guideline_reference').notNull(),
    referringWorker: text('referring_worker').notNull(),
    destinationFacility: text('destination_facility').notNull(),
    transportMode: text('transport_mode'),
    clinicalNotes: text('clinical_notes'),
    assessmentTimestamp: text('assessment_timestamp').notNull(),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_referrals_referral_id').on(table.referralId),
    index('idx_referrals_case_id').on(table.caseId),
    index('idx_referrals_stage').on(table.currentStage),
  ]
);

export const referralEvents = sqliteTable(
  'referral_events',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    eventId: text('event_id').notNull(),
    referralId: text('referral_id').notNull(),
    stage: text('stage').notNull(),
    actor: text('actor').notNull(),
    note: text('note').notNull(),
    isSimulatedRelay: integer('is_simulated_relay', { mode: 'boolean' })
      .notNull()
      .default(true),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_referral_events_event_id').on(table.eventId),
    index('idx_referral_events_referral_id').on(table.referralId),
  ]
);

export const followUps = sqliteTable(
  'follow_ups',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    followUpId: text('follow_up_id').notNull(),
    caseId: text('case_id').notNull(),
    scheduledDate: text('scheduled_date').notNull(),
    completedDate: text('completed_date'),
    status: text('status').notNull().default('pending'),
    assignedWorker: text('assigned_worker').notNull(),
    notes: text('notes'),
    newSymptomsReported: integer('new_symptoms_reported', { mode: 'boolean' })
      .notNull()
      .default(false),
    linkedAssessmentId: text('linked_assessment_id'),
    createdAt: text('created_at').notNull(),
    updatedAt: text('updated_at').notNull(),
  },
  (table) => [
    uniqueIndex('idx_follow_ups_follow_up_id').on(table.followUpId),
    index('idx_follow_ups_case_id').on(table.caseId),
    index('idx_follow_ups_status').on(table.status),
  ]
);
