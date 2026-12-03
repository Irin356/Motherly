import { AlertTriangle, Building2, Eye } from 'lucide-react';
import type { UrgentQueueItem } from '@motherly/shared';
import { formatMaternalStage, formatReferralStage, formatRelativeTime } from '../../utils/formatters';
import { Badge, UrgencyBadge } from '../ui/Badge';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/StateNotice';

interface UrgentAttentionQueueProps {
  items: UrgentQueueItem[];
}

export function UrgentAttentionQueue({ items }: UrgentAttentionQueueProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title="Urgent Attention Queue"
        subtitle="Immediate emergency notices and uncertain reports requiring human review"
        action={
          items.length > 0 ? (
            <Badge variant="coral">{`${items.length} active`}</Badge>
          ) : undefined
        }
      />
      <div className="flex-1 space-y-3 p-5">
        {items.length === 0 ? (
          <EmptyState
            title="No urgent items in current filter"
            description="Emergency warning signs and uncertain reports needing human review will surface here immediately."
          />
        ) : (
          items.map((item) => {
            const isEmergency = item.urgencyLevel === 'emergency_immediate';
            return (
              <div
                key={item.caseId}
                className={`rounded-xl border p-4 ${
                  isEmergency
                    ? 'border-[#F6C8C1] bg-[#FDF0EE]'
                    : 'border-[#E4DDD0] bg-[#FAF8F4]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {isEmergency ? (
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC5442]" />
                    ) : (
                      <Eye className="h-4 w-4 shrink-0 text-[#0F4C5C]" />
                    )}
                    <span className="text-sm font-bold text-[#15282B]">{item.caseId}</span>
                    <span className="text-xs text-[#52676B]">
                      · {formatMaternalStage(item.maternalStage)}
                    </span>
                  </div>
                  <UrgencyBadge urgency={item.urgencyLevel} />
                </div>

                <p className="mt-2 text-xs font-semibold text-[#15282B]">
                  {item.warningSignSummary}
                </p>
                <p
                  className={`mt-1 text-xs leading-relaxed ${
                    isEmergency ? 'text-[#8A2619]' : 'text-[#52676B]'
                  }`}
                >
                  {item.recommendedAction}
                </p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-black/5 pt-2.5 text-[11px] text-[#52676B]">
                  <span className="inline-flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5" />
                    {item.destinationFacility}
                  </span>
                  <span>
                    {formatReferralStage(item.referralStage)} · {formatRelativeTime(item.flaggedAt)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </Card>
  );
}
