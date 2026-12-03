import { and, desc, eq, like, or, type SQL } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type {
  AdvanceReferralInput,
  AgeBand,
  CaseStatus,
  ClinicalAssessmentRecord,
  CompleteFollowUpInput,
  CreateFollowUpInput,
  CreateMaternalCaseInput,
  CreateReferralInput,
  DangerSignEvaluationResult,
  DashboardCaseItem,
  DashboardResponse,
  EvaluateDangerSignsInput,
  FollowUpRecord,
  FollowUpStatus,
  MaternalCase,
  MaternalCasesQuery,
  MaternalStage,
  ReferralActivityPoint,
  ReferralEvent,
  ReferralLifecycleStep,
  ReferralRecord,
  ReferralStage,
  UpdateMaternalCaseInput,
  UrgencyLevel,
  UrgentQueueItem,
  WorkerRole,
} from '@motherly/shared';
import { evaluateHandoffGuardian } from '../clinical/guardian.js';
import {
  clinicalAssessments,
  followUps,
  maternalCases,
  referralEvents,
  referrals,
  type MaternalCaseRow,
} from '../db/schema.js';
import type * as schema from '../db/schema.js';
import type {
  IClinicalAssessmentRepository,
  IDashboardRepository,
  IFollowUpRepository,
  IMaternalCaseRepository,
  IReferralRepository,
  StageFilter,
} from './interfaces.js';

export class DuplicateCaseError extends Error {
  constructor(caseId: string) {
    super(`Synthetic case ID ${caseId} already exists.`);
    this.name = 'DuplicateCaseError';
  }
}

function mapRowToMaternalCase(row: MaternalCaseRow): MaternalCase {
  return {
    caseId: row.caseId,
    maternalStage: row.maternalStage as MaternalStage,
    gestationalWeek: row.gestationalWeek ?? null,
    postpartumDay: row.postpartumDay ?? null,
    ageBand: row.ageBand as AgeBand,
    parityLabel: row.parityLabel,
    assignedWorker: row.assignedWorker,
    workerRole: row.workerRole as WorkerRole,
    caseStatus: row.caseStatus as CaseStatus,
    urgencyLevel: row.urgencyLevel as UrgencyLevel,
    referralStage: (row.referralStage as ReferralStage | null) ?? null,
    primaryConcern: row.primaryConcern,
    destinationFacility: row.destinationFacility ?? null,
    isSynthetic: true,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function formatGestationOrPostpartumLabel(row: MaternalCaseRow): string {
  if (row.maternalStage === 'postpartum' && row.postpartumDay !== null) {
    return `Day ${row.postpartumDay} postpartum`;
  }
  if (row.maternalStage === 'labour_delivery') {
    return row.gestationalWeek !== null
      ? `${row.gestationalWeek} weeks · Active labour`
      : 'Active labour';
  }
  if (row.maternalStage === 'pregnancy' && row.gestationalWeek !== null) {
    return `${row.gestationalWeek} weeks gestation`;
  }
  return 'Timing not specified';
}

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

const BASELINE_ACTIVITY: ReferralActivityPoint[] = [
  { day: 'Thu', assessments: 5, referrals: 2, emergencyCount: 1 },
  { day: 'Fri', assessments: 7, referrals: 3, emergencyCount: 1 },
  { day: 'Sat', assessments: 6, referrals: 2, emergencyCount: 0 },
  { day: 'Sun', assessments: 4, referrals: 2, emergencyCount: 1 },
  { day: 'Mon', assessments: 9, referrals: 4, emergencyCount: 2 },
  { day: 'Tue', assessments: 8, referrals: 3, emergencyCount: 1 },
];

export class SqliteMaternalCaseRepository implements IMaternalCaseRepository {
  constructor(private readonly db: BetterSQLite3Database<typeof schema>) {}

  async listCases(query: MaternalCasesQuery): Promise<MaternalCase[]> {
    const conditions: SQL[] = [];

    if (query.stage !== 'all') {
      conditions.push(eq(maternalCases.maternalStage, query.stage));
    }
    if (query.status !== 'all') {
      conditions.push(eq(maternalCases.caseStatus, query.status));
    }
    if (query.search.trim().length > 0) {
      const pattern = `%${query.search.trim()}%`;
      const searchCond = or(
        like(maternalCases.caseId, pattern),
        like(maternalCases.primaryConcern, pattern),
        like(maternalCases.assignedWorker, pattern)
      );
      if (searchCond) conditions.push(searchCond);
    }

    const rows =
      conditions.length > 0
        ? await this.db
            .select()
            .from(maternalCases)
            .where(and(...conditions))
            .orderBy(desc(maternalCases.updatedAt), desc(maternalCases.id))
        : await this.db
            .select()
            .from(maternalCases)
            .orderBy(desc(maternalCases.updatedAt), desc(maternalCases.id));

    return rows.map(mapRowToMaternalCase);
  }

  async getCaseById(caseId: string): Promise<MaternalCase | null> {
    const rows = await this.db
      .select()
      .from(maternalCases)
      .where(eq(maternalCases.caseId, caseId))
      .limit(1);

    return rows[0] ? mapRowToMaternalCase(rows[0]) : null;
  }

  private async generateNextCaseId(): Promise<string> {
    const existing = await this.db
      .select({ caseId: maternalCases.caseId })
      .from(maternalCases);

    let maxSeq = 14;
    for (const row of existing) {
      const match = /^MTH-2026-(\d+)$/.exec(row.caseId);
      if (match) {
        const num = Number.parseInt(match[1], 10);
        if (num > maxSeq) maxSeq = num;
      }
    }
    return `MTH-2026-${String(maxSeq + 1).padStart(3, '0')}`;
  }

  async createCase(input: CreateMaternalCaseInput): Promise<MaternalCase> {
    const caseId = input.caseId ?? (await this.generateNextCaseId());
    const existing = await this.getCaseById(caseId);
    if (existing) {
      throw new DuplicateCaseError(caseId);
    }

    const now = new Date().toISOString();
    const gestationalWeek =
      input.maternalStage === 'pregnancy' || input.maternalStage === 'labour_delivery'
        ? (input.gestationalWeek ?? null)
        : null;
    const postpartumDay =
      input.maternalStage === 'postpartum' ? (input.postpartumDay ?? null) : null;

    const inserted = await this.db
      .insert(maternalCases)
      .values({
        caseId,
        maternalStage: input.maternalStage,
        gestationalWeek,
        postpartumDay,
        ageBand: input.ageBand,
        parityLabel: input.parityLabel,
        assignedWorker: input.assignedWorker,
        workerRole: input.workerRole,
        caseStatus: 'active_monitoring',
        urgencyLevel: 'routine_monitoring',
        referralStage: null,
        primaryConcern: input.primaryConcern,
        destinationFacility: input.destinationFacility ?? null,
        isSynthetic: true,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return mapRowToMaternalCase(inserted[0]);
  }

  async updateCase(
    caseId: string,
    input: UpdateMaternalCaseInput
  ): Promise<MaternalCase | null> {
    const existing = await this.getCaseById(caseId);
    if (!existing) return null;

    const nextStage = input.maternalStage ?? existing.maternalStage;
    const nextGestationalWeek =
      nextStage === 'pregnancy' || nextStage === 'labour_delivery'
        ? input.gestationalWeek !== undefined
          ? input.gestationalWeek
          : existing.gestationalWeek
        : null;
    const nextPostpartumDay =
      nextStage === 'postpartum'
        ? input.postpartumDay !== undefined
          ? input.postpartumDay
          : existing.postpartumDay
        : null;

    const updated = await this.db
      .update(maternalCases)
      .set({
        maternalStage: nextStage,
        gestationalWeek: nextGestationalWeek,
        postpartumDay: nextPostpartumDay,
        ageBand: input.ageBand ?? existing.ageBand,
        parityLabel: input.parityLabel ?? existing.parityLabel,
        assignedWorker: input.assignedWorker ?? existing.assignedWorker,
        workerRole: input.workerRole ?? existing.workerRole,
        caseStatus: input.caseStatus ?? existing.caseStatus,
        primaryConcern: input.primaryConcern ?? existing.primaryConcern,
        destinationFacility:
          input.destinationFacility !== undefined
            ? input.destinationFacility
            : existing.destinationFacility,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(maternalCases.caseId, caseId))
      .returning();

    return updated[0] ? mapRowToMaternalCase(updated[0]) : null;
  }
}

export class SqliteDashboardRepository implements IDashboardRepository {
  constructor(private readonly db: BetterSQLite3Database<typeof schema>) {}

  async getDashboardSummary(stageFilter: StageFilter): Promise<DashboardResponse> {
    const rows =
      stageFilter === 'all'
        ? await this.db
            .select()
            .from(maternalCases)
            .orderBy(desc(maternalCases.updatedAt), desc(maternalCases.id))
        : await this.db
            .select()
            .from(maternalCases)
            .where(eq(maternalCases.maternalStage, stageFilter))
            .orderBy(desc(maternalCases.updatedAt), desc(maternalCases.id));

    const recentCases: DashboardCaseItem[] = rows.map((row) => ({
      caseId: row.caseId,
      maternalStage: row.maternalStage as MaternalStage,
      gestationOrPostpartumLabel: formatGestationOrPostpartumLabel(row),
      assignedWorker: row.assignedWorker,
      workerRole: row.workerRole as WorkerRole,
      urgencyLevel: row.urgencyLevel as UrgencyLevel,
      referralStage: (row.referralStage as ReferralStage | null) ?? null,
      primaryConcern: row.primaryConcern,
      updatedAt: row.updatedAt,
      isSynthetic: true,
    }));

    const urgentQueue: UrgentQueueItem[] = rows
      .filter(
        (row) =>
          row.urgencyLevel === 'emergency_immediate' ||
          row.urgencyLevel === 'urgent_same_day' ||
          row.urgencyLevel === 'human_review_required'
      )
      .map((row) => ({
        caseId: row.caseId,
        maternalStage: row.maternalStage as MaternalStage,
        warningSignSummary: row.primaryConcern,
        urgencyLevel: row.urgencyLevel as UrgencyLevel,
        recommendedAction:
          row.urgencyLevel === 'emergency_immediate'
            ? 'Immediate emergency referral to FRU / CEmOC; do not delay for optional fields.'
            : row.urgencyLevel === 'human_review_required'
              ? 'Prompt clinical verification by CHO / Medical Officer required.'
              : 'Same-day clinical evaluation recommended.',
        destinationFacility:
          row.destinationFacility ?? 'Designated Referral Facility (Simulated)',
        referralStage: (row.referralStage as ReferralStage | null) ?? null,
        flaggedAt: row.updatedAt,
        requiresHumanReview: row.urgencyLevel === 'human_review_required',
      }));

    const activeReferrals = rows.filter(
      (r) => r.referralStage !== null && r.referralStage !== 'follow_up_completed'
    ).length;

    const awaitingAcknowledgement = rows.filter(
      (r) =>
        r.referralStage === 'referral_created' ||
        r.referralStage === 'shared_with_facility'
    ).length;

    const pendingFollowUps = rows.filter(
      (r) =>
        r.caseStatus === 'follow_up_pending' ||
        r.referralStage === 'follow_up_pending'
    ).length;

    const lifecycleTimeline: ReferralLifecycleStep[] = LIFECYCLE_METADATA.map((step) => ({
      ...step,
      count: rows.filter((r) => r.referralStage === step.stage).length,
    }));

    const emergencyCount = rows.filter(
      (r) => r.urgencyLevel === 'emergency_immediate'
    ).length;

    const activitySeries: ReferralActivityPoint[] = [
      ...BASELINE_ACTIVITY,
      {
        day: 'Today',
        assessments: rows.length,
        referrals: activeReferrals,
        emergencyCount,
      },
    ];

    return {
      generatedAt: new Date().toISOString(),
      dataMode: 'synthetic_demo',
      stageFilter,
      metrics: {
        totalAssessments: rows.length,
        activeReferrals,
        awaitingAcknowledgement,
        pendingFollowUps,
      },
      activitySeries,
      recentCases,
      urgentQueue,
      lifecycleTimeline,
    };
  }
}

export class SqliteClinicalAssessmentRepository
  implements IClinicalAssessmentRepository
{
  constructor(private readonly db: BetterSQLite3Database<typeof schema>) {}

  async saveAssessment(
    input: EvaluateDangerSignsInput,
    evaluation: DangerSignEvaluationResult
  ): Promise<ClinicalAssessmentRecord> {
    const assessmentId = `ASM-${Date.now()}-${Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0')}`;
    const now = evaluation.evaluatedAt;

    const record: ClinicalAssessmentRecord = {
      ...evaluation,
      assessmentId,
      workerNotes: input.workerNotes ?? null,
    };

    await this.db.insert(clinicalAssessments).values({
      assessmentId,
      caseId: input.caseId ?? null,
      maternalStage: input.maternalStage,
      protocolVersion: evaluation.protocolVersion,
      overallUrgency: evaluation.overallUrgency,
      requiresHumanReview: evaluation.requiresHumanReview,
      symptomsJson: JSON.stringify(input.symptoms),
      matchedRulesJson: JSON.stringify(evaluation.matchedRules),
      evaluationJson: JSON.stringify(record),
      workerNotes: input.workerNotes ?? null,
      createdAt: now,
    });

    if (input.caseId) {
      const existing = await this.db
        .select()
        .from(maternalCases)
        .where(eq(maternalCases.caseId, input.caseId))
        .limit(1);

      if (existing[0]) {
        const matchedTitles = evaluation.matchedRules
          .map((r) => r.title)
          .join('; ');
        const updatedConcern = matchedTitles
          ? `${matchedTitles} (${evaluation.presentSymptoms.join(', ')})`
          : existing[0].primaryConcern;

        await this.db
          .update(maternalCases)
          .set({
            urgencyLevel: evaluation.overallUrgency,
            primaryConcern: updatedConcern,
            updatedAt: now,
          })
          .where(eq(maternalCases.caseId, input.caseId));
      }
    }

    return record;
  }

  async listAssessmentsByCaseId(
    caseId: string
  ): Promise<ClinicalAssessmentRecord[]> {
    const rows = await this.db
      .select()
      .from(clinicalAssessments)
      .where(eq(clinicalAssessments.caseId, caseId))
      .orderBy(desc(clinicalAssessments.createdAt), desc(clinicalAssessments.id));

    return rows.map(
      (row) => JSON.parse(row.evaluationJson) as ClinicalAssessmentRecord
    );
  }
}

export class SqliteReferralRepository implements IReferralRepository {
  constructor(private readonly db: BetterSQLite3Database<typeof schema>) {}

  private async hydrateReferral(
    row: typeof referrals.$inferSelect
  ): Promise<ReferralRecord> {
    const eventsRows = await this.db
      .select()
      .from(referralEvents)
      .where(eq(referralEvents.referralId, row.referralId))
      .orderBy(referralEvents.createdAt, referralEvents.id);

    const events: ReferralEvent[] = eventsRows.map((ev) => ({
      eventId: ev.eventId,
      referralId: ev.referralId,
      stage: ev.stage as ReferralStage,
      actor: ev.actor,
      note: ev.note,
      isSimulatedRelay: ev.isSimulatedRelay,
      createdAt: ev.createdAt,
    }));

    const urgencyLevel = row.urgencyLevel as UrgencyLevel;
    const guardianCheck = evaluateHandoffGuardian({
      urgencyLevel,
      referringWorker: row.referringWorker,
      destinationFacility: row.destinationFacility,
      referralReason: row.referralReason,
      transportMode: row.transportMode,
      clinicalNotes: row.clinicalNotes,
    });

    return {
      referralId: row.referralId,
      caseId: row.caseId,
      assessmentId: row.assessmentId ?? null,
      maternalStage: row.maternalStage as MaternalStage,
      urgencyLevel,
      currentStage: row.currentStage as ReferralStage,
      reportedSymptoms: JSON.parse(row.reportedSymptomsJson) as string[],
      referralReason: row.referralReason,
      guidelineReference: row.guidelineReference,
      referringWorker: row.referringWorker,
      destinationFacility: row.destinationFacility,
      transportMode: row.transportMode ?? null,
      clinicalNotes: row.clinicalNotes ?? null,
      assessmentTimestamp: row.assessmentTimestamp,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      isSimulatedRelay: true,
      guardianCheck,
      events,
    };
  }

  async listReferrals(caseId?: string): Promise<ReferralRecord[]> {
    const rows = caseId
      ? await this.db
          .select()
          .from(referrals)
          .where(eq(referrals.caseId, caseId))
          .orderBy(desc(referrals.updatedAt), desc(referrals.id))
      : await this.db
          .select()
          .from(referrals)
          .orderBy(desc(referrals.updatedAt), desc(referrals.id));

    return Promise.all(rows.map((r) => this.hydrateReferral(r)));
  }

  async getReferralById(referralId: string): Promise<ReferralRecord | null> {
    const rows = await this.db
      .select()
      .from(referrals)
      .where(eq(referrals.referralId, referralId))
      .limit(1);

    if (!rows[0]) return null;
    return this.hydrateReferral(rows[0]);
  }

  async createReferral(input: CreateReferralInput): Promise<ReferralRecord> {
    const caseRows = await this.db
      .select()
      .from(maternalCases)
      .where(eq(maternalCases.caseId, input.caseId))
      .limit(1);

    const targetCase = caseRows[0];
    if (!targetCase) {
      throw new Error(`Case ${input.caseId} was not found.`);
    }

    let linkedAssessment: ClinicalAssessmentRecord | null = null;
    if (input.assessmentId) {
      const asmRows = await this.db
        .select()
        .from(clinicalAssessments)
        .where(eq(clinicalAssessments.assessmentId, input.assessmentId))
        .limit(1);
      if (asmRows[0]) {
        linkedAssessment = JSON.parse(
          asmRows[0].evaluationJson
        ) as ClinicalAssessmentRecord;
      }
    } else {
      const latestAsm = await this.db
        .select()
        .from(clinicalAssessments)
        .where(eq(clinicalAssessments.caseId, input.caseId))
        .orderBy(desc(clinicalAssessments.createdAt), desc(clinicalAssessments.id))
        .limit(1);
      if (latestAsm[0]) {
        linkedAssessment = JSON.parse(
          latestAsm[0].evaluationJson
        ) as ClinicalAssessmentRecord;
      }
    }

    const now = new Date().toISOString();
    const referralId = `REF-${Date.now()}-${Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0')}`;

    const reportedSymptoms = linkedAssessment
      ? linkedAssessment.presentSymptoms
      : [];
    const urgencyLevel = (linkedAssessment?.overallUrgency ??
      targetCase.urgencyLevel) as UrgencyLevel;
    const maternalStage = (linkedAssessment?.maternalStage ??
      targetCase.maternalStage) as MaternalStage;
    const guidelineReference =
      input.guidelineReference ??
      (linkedAssessment && linkedAssessment.matchedRules.length > 0
        ? linkedAssessment.matchedRules
            .map((r) => `${r.ruleId} · ${r.sourceTitle} (${r.sourceSectionOrPage})`)
            .join('; ')
        : 'WHO MCPC / MoHFW NHM Maternal Safety Protocol');
    const referralReason =
      input.referralReason ??
      (linkedAssessment && linkedAssessment.matchedRules.length > 0
        ? linkedAssessment.matchedRules.map((r) => r.title).join('; ')
        : targetCase.primaryConcern);
    const assessmentTimestamp = linkedAssessment?.evaluatedAt ?? targetCase.updatedAt;

    await this.db.insert(referrals).values({
      referralId,
      caseId: input.caseId,
      assessmentId: linkedAssessment?.assessmentId ?? input.assessmentId ?? null,
      maternalStage,
      urgencyLevel,
      currentStage: 'referral_created',
      reportedSymptomsJson: JSON.stringify(reportedSymptoms),
      referralReason,
      guidelineReference,
      referringWorker: input.referringWorker,
      destinationFacility: input.destinationFacility,
      transportMode: input.transportMode ?? null,
      clinicalNotes: input.clinicalNotes ?? null,
      assessmentTimestamp,
      createdAt: now,
      updatedAt: now,
    });

    await this.db.insert(referralEvents).values({
      eventId: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, '0')}`,
      referralId,
      stage: 'referral_created',
      actor: input.referringWorker,
      note: `Smart referral summary created for ${input.destinationFacility}.`,
      isSimulatedRelay: false,
      createdAt: now,
    });

    await this.db
      .update(maternalCases)
      .set({
        referralStage: 'referral_created',
        caseStatus: 'referral_in_progress',
        destinationFacility: input.destinationFacility,
        updatedAt: now,
      })
      .where(eq(maternalCases.caseId, input.caseId));

    const created = await this.getReferralById(referralId);
    if (!created) throw new Error('Failed to load created referral.');
    return created;
  }

  async advanceReferral(
    referralId: string,
    input: AdvanceReferralInput
  ): Promise<ReferralRecord | null> {
    const existingRows = await this.db
      .select()
      .from(referrals)
      .where(eq(referrals.referralId, referralId))
      .limit(1);
    const existing = existingRows[0];
    if (!existing) return null;

    const now = new Date().toISOString();
    const isSimulatedRelay =
      input.nextStage === 'shared_with_facility' ||
      input.nextStage === 'facility_acknowledged' ||
      input.nextStage === 'transport_arranged' ||
      input.nextStage === 'arrival_recorded';

    await this.db
      .update(referrals)
      .set({
        currentStage: input.nextStage,
        destinationFacility: input.destinationFacility ?? existing.destinationFacility,
        transportMode:
          input.transportMode !== undefined
            ? input.transportMode
            : existing.transportMode,
        clinicalNotes:
          input.clinicalNotes !== undefined
            ? input.clinicalNotes
            : existing.clinicalNotes,
        updatedAt: now,
      })
      .where(eq(referrals.referralId, referralId));

    await this.db.insert(referralEvents).values({
      eventId: `EVT-${Date.now()}-${Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, '0')}`,
      referralId,
      stage: input.nextStage,
      actor: input.actor,
      note: input.note,
      isSimulatedRelay,
      createdAt: now,
    });

    const nextCaseStatus: CaseStatus =
      input.nextStage === 'follow_up_completed'
        ? 'follow_up_completed'
        : input.nextStage === 'follow_up_pending'
          ? 'follow_up_pending'
          : 'referral_in_progress';

    await this.db
      .update(maternalCases)
      .set({
        referralStage: input.nextStage,
        caseStatus: nextCaseStatus,
        updatedAt: now,
      })
      .where(eq(maternalCases.caseId, existing.caseId));

    return this.getReferralById(referralId);
  }
}

export class SqliteFollowUpRepository implements IFollowUpRepository {
  constructor(private readonly db: BetterSQLite3Database<typeof schema>) {}

  private mapRow(row: typeof followUps.$inferSelect): FollowUpRecord {
    const today = new Date().toISOString().slice(0, 10);
    const computedStatus: FollowUpStatus =
      row.status === 'completed'
        ? 'completed'
        : row.scheduledDate < today
          ? 'overdue'
          : 'pending';

    return {
      followUpId: row.followUpId,
      caseId: row.caseId,
      scheduledDate: row.scheduledDate,
      completedDate: row.completedDate ?? null,
      status: computedStatus,
      assignedWorker: row.assignedWorker,
      notes: row.notes ?? null,
      newSymptomsReported: row.newSymptomsReported,
      linkedAssessmentId: row.linkedAssessmentId ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  async listFollowUps(caseId?: string): Promise<FollowUpRecord[]> {
    const rows = caseId
      ? await this.db
          .select()
          .from(followUps)
          .where(eq(followUps.caseId, caseId))
          .orderBy(desc(followUps.scheduledDate), desc(followUps.id))
      : await this.db
          .select()
          .from(followUps)
          .orderBy(desc(followUps.scheduledDate), desc(followUps.id));

    return rows.map((r) => this.mapRow(r));
  }

  async createFollowUp(input: CreateFollowUpInput): Promise<FollowUpRecord> {
    const caseRows = await this.db
      .select()
      .from(maternalCases)
      .where(eq(maternalCases.caseId, input.caseId))
      .limit(1);
    if (!caseRows[0]) {
      throw new Error(`Case ${input.caseId} was not found.`);
    }

    const now = new Date().toISOString();
    const followUpId = `FUP-${Date.now()}-${Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0')}`;

    const inserted = await this.db
      .insert(followUps)
      .values({
        followUpId,
        caseId: input.caseId,
        scheduledDate: input.scheduledDate,
        completedDate: null,
        status: 'pending',
        assignedWorker: input.assignedWorker,
        notes: input.notes ?? null,
        newSymptomsReported: false,
        linkedAssessmentId: null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    await this.db
      .update(maternalCases)
      .set({
        caseStatus: 'follow_up_pending',
        updatedAt: now,
      })
      .where(eq(maternalCases.caseId, input.caseId));

    return this.mapRow(inserted[0]);
  }

  async completeFollowUp(
    followUpId: string,
    input: CompleteFollowUpInput
  ): Promise<FollowUpRecord | null> {
    const rows = await this.db
      .select()
      .from(followUps)
      .where(eq(followUps.followUpId, followUpId))
      .limit(1);
    const existing = rows[0];
    if (!existing) return null;

    const now = new Date().toISOString();
    const completedDate = input.completedDate ?? now.slice(0, 10);

    const updated = await this.db
      .update(followUps)
      .set({
        status: 'completed',
        completedDate,
        notes: input.notes,
        newSymptomsReported: input.newSymptomsReported,
        linkedAssessmentId: input.linkedAssessmentId ?? existing.linkedAssessmentId,
        updatedAt: now,
      })
      .where(eq(followUps.followUpId, followUpId))
      .returning();

    await this.db
      .update(maternalCases)
      .set({
        caseStatus: input.newSymptomsReported
          ? 'active_monitoring'
          : 'follow_up_completed',
        updatedAt: now,
      })
      .where(eq(maternalCases.caseId, existing.caseId));

    return this.mapRow(updated[0]);
  }
}
