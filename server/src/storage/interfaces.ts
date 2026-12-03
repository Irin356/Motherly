import type {
  AdvanceReferralInput,
  ClinicalAssessmentRecord,
  CompleteFollowUpInput,
  CreateFollowUpInput,
  CreateMaternalCaseInput,
  CreateReferralInput,
  DangerSignEvaluationResult,
  DashboardResponse,
  EvaluateDangerSignsInput,
  FollowUpRecord,
  MaternalCase,
  MaternalCasesQuery,
  MaternalStage,
  ReferralRecord,
  UpdateMaternalCaseInput,
} from '@motherly/shared';

export type StageFilter = MaternalStage | 'all';

export interface IDashboardRepository {
  getDashboardSummary(stageFilter: StageFilter): Promise<DashboardResponse>;
}

export interface IMaternalCaseRepository {
  listCases(query: MaternalCasesQuery): Promise<MaternalCase[]>;
  getCaseById(caseId: string): Promise<MaternalCase | null>;
  createCase(input: CreateMaternalCaseInput): Promise<MaternalCase>;
  updateCase(caseId: string, input: UpdateMaternalCaseInput): Promise<MaternalCase | null>;
}

export interface IClinicalAssessmentRepository {
  saveAssessment(
    input: EvaluateDangerSignsInput,
    evaluation: DangerSignEvaluationResult
  ): Promise<ClinicalAssessmentRecord>;
  listAssessmentsByCaseId(caseId: string): Promise<ClinicalAssessmentRecord[]>;
}

export interface IReferralRepository {
  listReferrals(caseId?: string): Promise<ReferralRecord[]>;
  getReferralById(referralId: string): Promise<ReferralRecord | null>;
  createReferral(input: CreateReferralInput): Promise<ReferralRecord>;
  advanceReferral(
    referralId: string,
    input: AdvanceReferralInput
  ): Promise<ReferralRecord | null>;
}

export interface IFollowUpRepository {
  listFollowUps(caseId?: string): Promise<FollowUpRecord[]>;
  createFollowUp(input: CreateFollowUpInput): Promise<FollowUpRecord>;
  completeFollowUp(
    followUpId: string,
    input: CompleteFollowUpInput
  ): Promise<FollowUpRecord | null>;
}

export interface IStorageContainer {
  readonly backendName: 'memory-phase1' | 'sqlite-drizzle';
  dashboard: IDashboardRepository;
  cases: IMaternalCaseRepository;
  assessments: IClinicalAssessmentRepository;
  referrals: IReferralRepository;
  followUps: IFollowUpRepository;
  close(): void;
}
