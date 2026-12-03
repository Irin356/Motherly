import type {
  AgeBand,
  CaseStatus,
  MaternalCase,
  MaternalStage,
  ReferralStage,
  UrgencyLevel,
} from '@motherly/shared';

export function formatMaternalStage(stage: MaternalStage): string {
  const labels: Record<MaternalStage, string> = {
    pregnancy: 'Pregnancy',
    labour_delivery: 'Labour & Delivery',
    postpartum: 'Postpartum',
    unknown: 'Stage Unclear',
  };
  return labels[stage];
}

export function formatUrgencyLabel(urgency: UrgencyLevel): string {
  const labels: Record<UrgencyLevel, string> = {
    emergency_immediate: 'Immediate Emergency',
    urgent_same_day: 'Urgent Same-Day',
    human_review_required: 'Human Review Required',
    routine_monitoring: 'Routine Monitoring',
  };
  return labels[urgency];
}

export function formatReferralStage(stage: ReferralStage | null): string {
  if (!stage) return 'No Referral';
  const labels: Record<ReferralStage, string> = {
    referral_created: 'Referral Created',
    shared_with_facility: 'Shared with Facility',
    facility_acknowledged: 'Facility Acknowledged',
    transport_arranged: 'Transport Arranged',
    arrival_recorded: 'Arrival Recorded',
    follow_up_pending: 'Follow-up Pending',
    follow_up_completed: 'Follow-up Completed',
  };
  return labels[stage];
}

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCaseStatus(status: CaseStatus): string {
  const labels: Record<CaseStatus, string> = {
    active_monitoring: 'Active Monitoring',
    referral_in_progress: 'Referral in Progress',
    follow_up_pending: 'Follow-up Pending',
    follow_up_completed: 'Follow-up Completed',
    closed: 'Closed',
  };
  return labels[status];
}

export function formatAgeBand(band: AgeBand): string {
  const labels: Record<AgeBand, string> = {
    under_20: 'Under 20',
    '20_24': '20–24 yrs',
    '25_29': '25–29 yrs',
    '30_34': '30–34 yrs',
    '35_plus': '35+ yrs',
    unknown: 'Not specified',
  };
  return labels[band];
}

export function formatCaseTiming(c: Pick<MaternalCase, 'maternalStage' | 'gestationalWeek' | 'postpartumDay'>): string {
  if (c.maternalStage === 'postpartum' && c.postpartumDay !== null) {
    return `Day ${c.postpartumDay} postpartum`;
  }
  if (c.maternalStage === 'labour_delivery') {
    return c.gestationalWeek !== null
      ? `${c.gestationalWeek} weeks · Active labour`
      : 'Active labour';
  }
  if (c.maternalStage === 'pregnancy' && c.gestationalWeek !== null) {
    return `${c.gestationalWeek} weeks gestation`;
  }
  return 'Timing not specified';
}
