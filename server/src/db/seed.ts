import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import {
  followUps,
  maternalCases,
  referralEvents,
  referrals,
  type NewMaternalCaseRow,
} from './schema.js';
import type * as schema from './schema.js';

export const SYNTHETIC_DEMO_CASES: NewMaternalCaseRow[] = [
  {
    caseId: 'MTH-2026-014',
    maternalStage: 'pregnancy',
    gestationalWeek: 32,
    postpartumDay: null,
    ageBand: '25_29',
    parityLabel: 'Multigravida',
    assignedWorker: 'Worker A. (ASHA-04)',
    workerRole: 'ASHA',
    caseStatus: 'referral_in_progress',
    urgencyLevel: 'emergency_immediate',
    referralStage: 'shared_with_facility',
    primaryConcern: 'Severe headache with blurred vision reported',
    destinationFacility: 'District Hospital — Maternal Emergency Unit (Simulated)',
    isSynthetic: true,
    createdAt: '2026-12-03T15:20:00.000Z',
    updatedAt: '2026-12-03T15:40:00.000Z',
  },
  {
    caseId: 'MTH-2026-013',
    maternalStage: 'postpartum',
    gestationalWeek: null,
    postpartumDay: 3,
    ageBand: '20_24',
    parityLabel: 'Primigravida',
    assignedWorker: 'Worker M. (ANM-11)',
    workerRole: 'ANM',
    caseStatus: 'referral_in_progress',
    urgencyLevel: 'emergency_immediate',
    referralStage: 'facility_acknowledged',
    primaryConcern: 'Heavy vaginal bleeding after birth',
    destinationFacility: 'CHC First Referral Unit (Simulated)',
    isSynthetic: true,
    createdAt: '2026-12-03T14:30:00.000Z',
    updatedAt: '2026-12-03T14:55:00.000Z',
  },
  {
    caseId: 'MTH-2026-012',
    maternalStage: 'labour_delivery',
    gestationalWeek: 39,
    postpartumDay: null,
    ageBand: '25_29',
    parityLabel: 'Multigravida',
    assignedWorker: 'Worker S. (CHO-02)',
    workerRole: 'CHO',
    caseStatus: 'referral_in_progress',
    urgencyLevel: 'human_review_required',
    referralStage: 'referral_created',
    primaryConcern: 'Uncertain report of reduced fetal movement and fever',
    destinationFacility: 'Block PHC Labour Room (Simulated)',
    isSynthetic: true,
    createdAt: '2026-12-03T13:55:00.000Z',
    updatedAt: '2026-12-03T14:10:00.000Z',
  },
  {
    caseId: 'MTH-2026-011',
    maternalStage: 'postpartum',
    gestationalWeek: null,
    postpartumDay: 6,
    ageBand: '30_34',
    parityLabel: 'Multigravida',
    assignedWorker: 'Worker K. (ASHA-09)',
    workerRole: 'ASHA',
    caseStatus: 'referral_in_progress',
    urgencyLevel: 'urgent_same_day',
    referralStage: 'transport_arranged',
    primaryConcern: 'Foul-smelling discharge and persistent fever',
    destinationFacility: 'Sub-District Hospital (Simulated)',
    isSynthetic: true,
    createdAt: '2026-12-03T11:50:00.000Z',
    updatedAt: '2026-12-03T12:25:00.000Z',
  },
  {
    caseId: 'MTH-2026-010',
    maternalStage: 'pregnancy',
    gestationalWeek: 26,
    postpartumDay: null,
    ageBand: '20_24',
    parityLabel: 'Primigravida',
    assignedWorker: 'Worker R. (ANM-07)',
    workerRole: 'ANM',
    caseStatus: 'follow_up_pending',
    urgencyLevel: 'routine_monitoring',
    referralStage: 'follow_up_pending',
    primaryConcern: 'Mild ankle swelling; headache and visual changes denied',
    destinationFacility: null,
    isSynthetic: true,
    createdAt: '2026-12-03T09:45:00.000Z',
    updatedAt: '2026-12-03T10:15:00.000Z',
  },
  {
    caseId: 'MTH-2026-009',
    maternalStage: 'postpartum',
    gestationalWeek: null,
    postpartumDay: 14,
    ageBand: '25_29',
    parityLabel: 'Multigravida',
    assignedWorker: 'Worker D. (ASHA-03)',
    workerRole: 'ASHA',
    caseStatus: 'follow_up_completed',
    urgencyLevel: 'routine_monitoring',
    referralStage: 'follow_up_completed',
    primaryConcern: 'Routine postnatal visit completed; no danger signs reported',
    destinationFacility: null,
    isSynthetic: true,
    createdAt: '2026-12-02T16:45:00.000Z',
    updatedAt: '2026-12-02T17:30:00.000Z',
  },
];

export async function seedSyntheticCases(
  db: BetterSQLite3Database<typeof schema>
): Promise<void> {
  await db
    .insert(maternalCases)
    .values(SYNTHETIC_DEMO_CASES)
    .onConflictDoNothing({ target: maternalCases.caseId });

  await db
    .insert(referrals)
    .values([
      {
        referralId: 'REF-2026-001',
        caseId: 'MTH-2026-014',
        assessmentId: null,
        maternalStage: 'pregnancy',
        urgencyLevel: 'emergency_immediate',
        currentStage: 'shared_with_facility',
        reportedSymptomsJson: JSON.stringify(['severe_headache_blurred_vision']),
        referralReason: 'Severe headache with blurred vision at 32 weeks gestation',
        guidelineReference:
          'PREG-EMG-003 · WHO PCPNC 3rd Ed. (Section B1–B3)',
        referringWorker: 'Worker A. (ASHA-04)',
        destinationFacility: 'District Hospital — Maternal Emergency Unit (Simulated)',
        transportMode: null,
        clinicalNotes: 'Immediate emergency referral initiated; transport arrangement pending.',
        assessmentTimestamp: '2026-12-03T15:35:00.000Z',
        createdAt: '2026-12-03T15:36:00.000Z',
        updatedAt: '2026-12-03T15:40:00.000Z',
      },
      {
        referralId: 'REF-2026-002',
        caseId: 'MTH-2026-013',
        assessmentId: null,
        maternalStage: 'postpartum',
        urgencyLevel: 'emergency_immediate',
        currentStage: 'facility_acknowledged',
        reportedSymptomsJson: JSON.stringify(['vaginal_bleeding_heavy']),
        referralReason: 'Heavy vaginal bleeding on Day 3 postpartum',
        guidelineReference:
          'PP-EMG-001 · WHO MCPC 2nd Ed. (Section S-27 to S-36)',
        referringWorker: 'Worker M. (ANM-11)',
        destinationFacility: 'CHC First Referral Unit (Simulated)',
        transportMode: '108 Ambulance (Simulated)',
        clinicalNotes: 'Emergency obstetric unit alerted.',
        assessmentTimestamp: '2026-12-03T14:40:00.000Z',
        createdAt: '2026-12-03T14:42:00.000Z',
        updatedAt: '2026-12-03T14:55:00.000Z',
      },
    ])
    .onConflictDoNothing({ target: referrals.referralId });

  await db
    .insert(referralEvents)
    .values([
      {
        eventId: 'EVT-2026-001',
        referralId: 'REF-2026-001',
        stage: 'referral_created',
        actor: 'Worker A. (ASHA-04)',
        note: 'Emergency referral summary generated.',
        isSimulatedRelay: false,
        createdAt: '2026-12-03T15:36:00.000Z',
      },
      {
        eventId: 'EVT-2026-002',
        referralId: 'REF-2026-001',
        stage: 'shared_with_facility',
        actor: 'MOTHERLY Relay (Simulated)',
        note: 'Shared with District Hospital — Maternal Emergency Unit (Simulated).',
        isSimulatedRelay: true,
        createdAt: '2026-12-03T15:40:00.000Z',
      },
      {
        eventId: 'EVT-2026-003',
        referralId: 'REF-2026-002',
        stage: 'referral_created',
        actor: 'Worker M. (ANM-11)',
        note: 'Postpartum emergency referral created.',
        isSimulatedRelay: false,
        createdAt: '2026-12-03T14:42:00.000Z',
      },
      {
        eventId: 'EVT-2026-004',
        referralId: 'REF-2026-002',
        stage: 'facility_acknowledged',
        actor: 'CHC Duty Officer (Simulated)',
        note: 'Facility acknowledged emergency readiness.',
        isSimulatedRelay: true,
        createdAt: '2026-12-03T14:55:00.000Z',
      },
    ])
    .onConflictDoNothing({ target: referralEvents.eventId });

  await db
    .insert(followUps)
    .values([
      {
        followUpId: 'FUP-2026-001',
        caseId: 'MTH-2026-010',
        scheduledDate: '2026-12-05',
        completedDate: null,
        status: 'pending',
        assignedWorker: 'Worker R. (ANM-07)',
        notes: 'Check swelling, blood pressure follow-up, and danger-sign awareness.',
        newSymptomsReported: false,
        linkedAssessmentId: null,
        createdAt: '2026-12-03T10:15:00.000Z',
        updatedAt: '2026-12-03T10:15:00.000Z',
      },
      {
        followUpId: 'FUP-2026-002',
        caseId: 'MTH-2026-009',
        scheduledDate: '2026-12-02',
        completedDate: '2026-12-02',
        status: 'completed',
        assignedWorker: 'Worker D. (ASHA-03)',
        notes: 'Day 14 postnatal visit completed; no danger signs reported.',
        newSymptomsReported: false,
        linkedAssessmentId: null,
        createdAt: '2026-12-02T16:45:00.000Z',
        updatedAt: '2026-12-02T17:30:00.000Z',
      },
    ])
    .onConflictDoNothing({ target: followUps.followUpId });
}
