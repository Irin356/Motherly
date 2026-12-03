import { Activity, BellRing, Clock, Send } from 'lucide-react';
import type { DashboardMetrics } from '@motherly/shared';
import { Card } from '../ui/Card';

interface KpiGridProps {
  metrics: DashboardMetrics;
}

export function KpiGrid({ metrics }: KpiGridProps) {
  const items = [
    {
      label: 'Total Maternal Assessments',
      value: metrics.totalAssessments,
      note: 'Synthetic cases evaluated',
      icon: Activity,
      accent: 'bg-[#E6F1F3] text-[#0F4C5C]',
    },
    {
      label: 'Active Referrals',
      value: metrics.activeReferrals,
      note: 'In relay prior to completion',
      icon: Send,
      accent: 'bg-[#E7F0EC] text-[#2F5D4E]',
    },
    {
      label: 'Awaiting Acknowledgement',
      value: metrics.awaitingAcknowledgement,
      note: 'Pending simulated facility receipt',
      icon: BellRing,
      accent: 'bg-[#FDF0EE] text-[#A83223]',
    },
    {
      label: 'Pending Follow-ups',
      value: metrics.pendingFollowUps,
      note: 'Postnatal continuity checks due',
      icon: Clock,
      accent: 'bg-[#F4EFE6] text-[#5C4E38]',
    },
  ];

  return (
    <section aria-label="Key maternal safety metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Card key={item.label} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-[#52676B]">{item.label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-[#15282B]">
                  {item.value}
                </p>
              </div>
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-[11px] text-[#52676B]">{item.note}</p>
          </Card>
        );
      })}
    </section>
  );
}
