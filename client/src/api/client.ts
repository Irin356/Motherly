import {
  AiExtractionResultSchema,
  BenchmarkReportSchema,
  ClinicalAssessmentRecordSchema,
  DashboardResponseSchema,
  FollowUpRecordSchema,
  HealthResponseSchema,
  MaternalCaseSchema,
  MaternalCasesListResponseSchema,
  ReferralRecordSchema,
  type AdvanceReferralInput,
  type AiExtractionResult,
  type BenchmarkReport,
  type ClinicalAssessmentRecord,
  type CompleteFollowUpInput,
  type CreateFollowUpInput,
  type CreateMaternalCaseInput,
  type CreateReferralInput,
  type DashboardResponse,
  type EvaluateDangerSignsInput,
  type ExtractSymptomsInput,
  type FollowUpRecord,
  type HealthResponse,
  type MaternalCase,
  type MaternalCasesListResponse,
  type MaternalCasesQuery,
  type MaternalStage,
  type ReferralRecord,
  type UpdateMaternalCaseInput,
} from '@motherly/shared';
import { z } from 'zod';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const errBody = (await response.json()) as {
        message?: string;
        issues?: Array<{ message?: string }>;
      };
      if (errBody.issues && errBody.issues.length > 0 && errBody.issues[0]?.message) {
        message = errBody.issues[0].message;
      } else if (errBody.message) {
        message = errBody.message;
      }
    } catch {
      // Fallback to status message
    }
    throw new ApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function getHealthStatus(): Promise<HealthResponse> {
  const raw = await fetchJson<unknown>('/api/health');
  return HealthResponseSchema.parse(raw);
}

export async function getDashboardSummary(
  stage: MaternalStage | 'all' = 'all'
): Promise<DashboardResponse> {
  const params = new URLSearchParams({ stage });
  const raw = await fetchJson<unknown>(`/api/dashboard?${params.toString()}`);
  return DashboardResponseSchema.parse(raw);
}

export async function listMaternalCases(
  query: Partial<MaternalCasesQuery> = {}
): Promise<MaternalCasesListResponse> {
  const params = new URLSearchParams();
  if (query.stage) params.set('stage', query.stage);
  if (query.status) params.set('status', query.status);
  if (query.search) params.set('search', query.search);
  const raw = await fetchJson<unknown>(`/api/cases?${params.toString()}`);
  return MaternalCasesListResponseSchema.parse(raw);
}

export async function getMaternalCase(caseId: string): Promise<MaternalCase> {
  const raw = await fetchJson<unknown>(`/api/cases/${encodeURIComponent(caseId)}`);
  return MaternalCaseSchema.parse(raw);
}

export async function createMaternalCase(
  payload: CreateMaternalCaseInput
): Promise<MaternalCase> {
  const raw = await fetchJson<unknown>('/api/cases', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return MaternalCaseSchema.parse(raw);
}

export async function updateMaternalCase(
  caseId: string,
  payload: UpdateMaternalCaseInput
): Promise<MaternalCase> {
  const raw = await fetchJson<unknown>(`/api/cases/${encodeURIComponent(caseId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return MaternalCaseSchema.parse(raw);
}

export async function evaluateDangerSignsApi(
  payload: EvaluateDangerSignsInput
): Promise<ClinicalAssessmentRecord> {
  const raw = await fetchJson<unknown>('/api/clinical/evaluate', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return ClinicalAssessmentRecordSchema.parse(raw);
}

export async function listCaseAssessmentsApi(
  caseId: string
): Promise<ClinicalAssessmentRecord[]> {
  const raw = await fetchJson<{ assessments: unknown }>(
    `/api/clinical/assessments/${encodeURIComponent(caseId)}`
  );
  return z.array(ClinicalAssessmentRecordSchema).parse(raw.assessments);
}

export async function extractSymptomsApi(
  payload: ExtractSymptomsInput
): Promise<AiExtractionResult> {
  const raw = await fetchJson<unknown>('/api/ai/extract', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return AiExtractionResultSchema.parse(raw);
}

export async function listReferralsApi(caseId?: string): Promise<ReferralRecord[]> {
  const qs = caseId ? `?caseId=${encodeURIComponent(caseId)}` : '';
  const raw = await fetchJson<{ referrals: unknown }>(`/api/referrals${qs}`);
  return z.array(ReferralRecordSchema).parse(raw.referrals);
}

export async function createReferralApi(
  payload: CreateReferralInput
): Promise<ReferralRecord> {
  const raw = await fetchJson<unknown>('/api/referrals', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return ReferralRecordSchema.parse(raw);
}

export async function advanceReferralApi(
  referralId: string,
  payload: AdvanceReferralInput
): Promise<ReferralRecord> {
  const raw = await fetchJson<unknown>(
    `/api/referrals/${encodeURIComponent(referralId)}/advance`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  return ReferralRecordSchema.parse(raw);
}

export async function listFollowUpsApi(caseId?: string): Promise<FollowUpRecord[]> {
  const qs = caseId ? `?caseId=${encodeURIComponent(caseId)}` : '';
  const raw = await fetchJson<{ followUps: unknown }>(`/api/followups${qs}`);
  return z.array(FollowUpRecordSchema).parse(raw.followUps);
}

export async function createFollowUpApi(
  payload: CreateFollowUpInput
): Promise<FollowUpRecord> {
  const raw = await fetchJson<unknown>('/api/followups', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return FollowUpRecordSchema.parse(raw);
}

export async function completeFollowUpApi(
  followUpId: string,
  payload: CompleteFollowUpInput
): Promise<FollowUpRecord> {
  const raw = await fetchJson<unknown>(
    `/api/followups/${encodeURIComponent(followUpId)}/complete`,
    {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }
  );
  return FollowUpRecordSchema.parse(raw);
}

export async function getBenchmarkReportApi(): Promise<BenchmarkReport> {
  const raw = await fetchJson<unknown>('/api/research/benchmark');
  return BenchmarkReportSchema.parse(raw);
}
