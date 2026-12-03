import type {
  DashboardCaseItem,
  DashboardResponse,
  ReferralActivityPoint,
  ReferralLifecycleStep,
  UrgentQueueItem,
} from '@motherly/shared';
import type { IDashboardRepository, StageFilter } from './interfaces.js';

const SYNTHETIC_CASES: DashboardCaseItem[] = [
  {
    caseId: 'MTH-2026-014',
    maternalStage: 'pregnancy',
    gestationOrPostpartumLabel: '32 weeks gestation',
    assignedWorker: 'Worker A. (ASHA-04)',
    workerRole: 'ASHA',
    urgencyLevel: 'emergency_immediate',
    referralStage: 'shared_with_facility',
    primaryConcern: 'Severe headache with blurred vision reported',
    updatedAt: '2026-12-03T15:40:00.000Z',
    isSynthetic: true,
  },
  {
    caseId: 'MTH-2026-013',
    maternalStage: 'postpartum',
    gestationOrPostpartumLabel: 'Day 3 postpartum',
    assignedWorker: 'Worker M. (ANM-11)',
    workerRole: 'ANM',
    urgencyLevel: 'emergency_immediate',
    referralStage: 'facility_acknowledged',
    primaryConcern: 'Heavy vaginal bleeding after birth',
    updatedAt: '2026-12-03T14:55:00.000Z',
    isSynthetic: true,
  },
  {
    caseId: 'MTH-2026-012',
    maternalStage: 'labour_delivery',
    gestationOrPostpartumLabel: '39 weeks · Active labour',
    assignedWorker: 'Worker S. (CHO-02)',
    workerRole: 'CHO',
    urgencyLevel: 'human_review_required',
    referralStage: 'referral_created',
    primaryConcern: 'Uncertain report of reduced fetal movement and fever',
    updatedAt: '2026-12-03T14:10:00.000Z',
    isSynthetic: true,
  },
  {
    caseId: 'MTH-2026-011',
    maternalStage: 'postpartum',
    gestationOrPostpartumLabel: 'Day 6 postpartum',
    assignedWorker: 'Worker K. (ASHA-09)',
    workerRole: 'ASHA',
    urgencyLevel: 'urgent_same_day',
    referralStage: 'transport_arranged',
    primaryConcern: 'Foul-smelling discharge and persistent fever',
    updatedAt: '2026-12-03T12:25:00.000Z',
    isSynthetic: true,
  },
  {
    caseId: 'MTH-2026-010',
    maternalStage: 'pregnancy',
    gestationOrPostpartumLabel: '26 weeks gestation',
    assignedWorker: 'Worker R. (ANM-07)',
    workerRole: 'ANM',
    urgencyLevel: 'routine_monitoring',
    referralStage: 'follow_up_pending',
    primaryConcern: 'Mild ankle swelling; headache and visual changes denied',
    updatedAt: '2026-12-03T10:15:00.000Z',
    isSynthetic: true,
  },
  {
    caseId: 'MTH-2026-009',
    maternalStage: 'postpartum',
    gestationOrPostpartumLabel: 'Day 14 postpartum',
    assignedWorker: 'Worker D. (ASHA-03)',
    workerRole: 'ASHA',
    urgencyLevel: 'routine_monitoring',
    referralStage: 'follow_up_completed',
    primaryConcern: 'Routine postnatal visit completed; no danger signs reported',
    updatedAt: '2026-12-02T17:30:00.000Z',
    isSynthetic: true,
  },
];

const SYNTHETIC_URGENT_QUEUE: UrgentQueueItem[] = [
  {
    caseId: 'MTH-2026-014',
    maternalStage: 'pregnancy',
    warningSignSummary: 'Severe headache + blurred vision (present)',
    urgencyLevel: 'emergency_immediate',
    recommendedAction: 'Immediate emergency referral to FRU / CEmOC; do not delay for optional fields.',
    destinationFacility: 'District Hospital — Maternal Emergency Unit (Simulated)',
    referralStage: 'shared_with_facility',
    flaggedAt: '2026-12-03T15:40:00.000Z',
    requiresHumanReview: false,
  },
  {
    caseId: 'MTH-2026-013',
    maternalStage: 'postpartum',
    warningSignSummary: 'Heavy postpartum bleeding (present)',
    urgencyLevel: 'emergency_immediate',
    recommendedAction: 'Immediate emergency obstetric care and urgent transport coordination.',
    destinationFacility: 'CHC First Referral Unit (Simulated)',
    referralStage: 'facility_acknowledged',
    flaggedAt: '2026-12-03T14:55:00.000Z',
    requiresHumanReview: false,
  },
  {
    caseId: 'MTH-2026-012',
    maternalStage: 'labour_delivery',
    warningSignSummary: 'Reduced fetal movement (uncertain) + fever (uncertain)',
    urgencyLevel: 'human_review_required',
    recommendedAction: 'Prompt clinical verification by CHO / Medical Officer required.',
    destinationFacility: 'Block PHC Labour Room (Simulated)',
    referralStage: 'referral_created',
    flaggedAt: '2026-12-03T14:10:00.000Z',
    requiresHumanReview: true,
  },
  {
    caseId: 'MTH-2026-011',
    maternalStage: 'postpartum',
    warningSignSummary: 'Fever + foul-smelling lochia (present)',
    urgencyLevel: 'urgent_same_day',
    recommendedAction: 'Same-day clinical evaluation for suspected postpartum infection.',
    destinationFacility: 'Sub-District Hospital (Simulated)',
    referralStage: 'transport_arranged',
    flaggedAt: '2026-12-03T12:25:00.000Z',
    requiresHumanReview: false,
  },
];

const SYNTHETIC_ACTIVITY: ReferralActivityPoint[] = [
  { day: 'Thu', assessments: 5, referrals: 2, emergencyCount: 1 },
  { day: 'Fri', assessments: 7, referrals: 3, emergencyCount: 1 },
  { day: 'Sat', assessments: 6, referrals: 2, emergencyCount: 0 },
  { day: 'Sun', assessments: 4, referrals: 2, emergencyCount: 1 },
  { day: 'Mon', assessments: 9, referrals: 4, emergencyCount: 2 },
  { day: 'Tue', assessments: 8, referrals: 3, emergencyCount: 1 },
  { day: 'Wed', assessments: 11, referrals: 5, emergencyCount: 2 },
];

const LIFECYCLE_METADATA: Omit<ReferralLifecycleStep, 'count'>[] = [
  {
    stage: 'referral_created',
    label: 'Referral Created',
    description: 'Structured summary prepared by frontline worker',
    isSimulatedRelay: false,
  },
  {
    stage: 'shared_with_facility',
    label: 'Shared with Facility',
    description: 'Referral packet transmitted via simulated relay',
    isSimulatedRelay: true,
  },
  {
    stage: 'facility_acknowledged',
    label: 'Facility Acknowledged',
    description: 'Receiving facility confirmed readiness (simulated)',
    isSimulatedRelay: true,
  },
  {
    stage: 'transport_arranged',
    label: 'Transport Arranged',
    description: 'Referral transport logged by worker (simulated)',
    isSimulatedRelay: true,
  },
  {
    stage: 'arrival_recorded',
    label: 'Arrival Recorded',
    description: 'Mother arrival logged at receiving facility',
    isSimulatedRelay: true,
  },
  {
    stage: 'follow_up_pending',
    label: 'Follow-up Pending',
    description: 'Postnatal / post-referral check scheduled',
    isSimulatedRelay: false,
  },
  {
    stage: 'follow_up_completed',
    label: 'Follow-up Completed',
    description: 'Continuity review documented',
    isSimulatedRelay: false,
  },
];

export class MemoryDashboardRepository implements IDashboardRepository {
  async getDashboardSummary(stageFilter: StageFilter): Promise<DashboardResponse> {
    const filteredCases =
      stageFilter === 'all'
        ? SYNTHETIC_CASES
        : SYNTHETIC_CASES.filter((item) => item.maternalStage === stageFilter);

    const filteredUrgent =
      stageFilter === 'all'
        ? SYNTHETIC_URGENT_QUEUE
        : SYNTHETIC_URGENT_QUEUE.filter((item) => item.maternalStage === stageFilter);

    const activeReferrals = filteredCases.filter(
      (c) => c.referralStage !== null && c.referralStage !== 'follow_up_completed'
    ).length;

    const awaitingAcknowledgement = filteredCases.filter(
      (c) =>
        c.referralStage === 'referral_created' ||
        c.referralStage === 'shared_with_facility'
    ).length;

    const pendingFollowUps = filteredCases.filter(
      (c) => c.referralStage === 'follow_up_pending'
    ).length;

    const lifecycleTimeline: ReferralLifecycleStep[] = LIFECYCLE_METADATA.map((step) => ({
      ...step,
      count: filteredCases.filter((c) => c.referralStage === step.stage).length,
    }));

    return {
      generatedAt: new Date().toISOString(),
      dataMode: 'synthetic_demo',
      stageFilter,
      metrics: {
        totalAssessments: filteredCases.length,
        activeReferrals,
        awaitingAcknowledgement,
        pendingFollowUps,
      },
      activitySeries: SYNTHETIC_ACTIVITY,
      recentCases: filteredCases,
      urgentQueue: filteredUrgent,
      lifecycleTimeline,
    };
  }
}
