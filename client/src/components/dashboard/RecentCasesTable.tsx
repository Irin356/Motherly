import type { DashboardCaseItem } from '@motherly/shared';
import {
  formatMaternalStage,
  formatReferralStage,
  formatRelativeTime,
} from '../../utils/formatters';
import { Badge, UrgencyBadge } from '../ui/Badge';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/StateNotice';

interface RecentCasesTableProps {
  cases: DashboardCaseItem[];
}

export function RecentCasesTable({ cases }: RecentCasesTableProps) {
  return (
    <Card>
      <CardHeader
        title="Recent Maternal Cases"
        subtitle="Synthetic case registry (MTH-XXXX) — no real patient identifiers"
      />
      <div className="p-5">
        {cases.length === 0 ? (
          <EmptyState
            title="No synthetic cases match this filter"
            description="Try selecting All Stages or register a new synthetic case in Phase 2."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#EFEAE0] text-[11px] font-semibold uppercase tracking-wider text-[#52676B]">
                  <th className="pb-3 pr-4">Case ID</th>
                  <th className="pb-3 pr-4">Stage & Timing</th>
                  <th className="pb-3 pr-4">Reported Concern</th>
                  <th className="pb-3 pr-4">Urgency</th>
                  <th className="pb-3 pr-4">Relay Status</th>
                  <th className="pb-3">Worker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EFE6] text-xs">
                {cases.map((item) => (
                  <tr key={item.caseId} className="hover:bg-[#FAF8F4]/70">
                    <td className="py-3.5 pr-4 font-semibold text-[#0F4C5C]">
                      <div>{item.caseId}</div>
                      <div className="mt-0.5 text-[10px] font-normal text-[#52676B]">
                        {formatRelativeTime(item.updatedAt)}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4">
                      <div className="font-medium text-[#15282B]">
                        {formatMaternalStage(item.maternalStage)}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#52676B]">
                        {item.gestationOrPostpartumLabel}
                      </div>
                    </td>
                    <td className="max-w-xs py-3.5 pr-4 text-[#15282B]">
                      {item.primaryConcern}
                    </td>
                    <td className="py-3.5 pr-4">
                      <UrgencyBadge urgency={item.urgencyLevel} />
                    </td>
                    <td className="py-3.5 pr-4">
                      <Badge variant="ivory">{formatReferralStage(item.referralStage)}</Badge>
                    </td>
                    <td className="py-3.5 text-[#52676B]">
                      <div className="font-medium text-[#15282B]">{item.assignedWorker}</div>
                      <div className="text-[11px]">{item.workerRole}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Card>
  );
}
