import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { DashboardResponse, MaternalStage } from '@motherly/shared';
import { getDashboardSummary } from '../api/client';
import { KpiGrid } from '../components/dashboard/KpiGrid';
import { RecentCasesTable } from '../components/dashboard/RecentCasesTable';
import { ReferralActivityChart } from '../components/dashboard/ReferralActivityChart';
import { ReferralLifecycleTimeline } from '../components/dashboard/ReferralLifecycleTimeline';
import { UrgentAttentionQueue } from '../components/dashboard/UrgentAttentionQueue';
import { Badge } from '../components/ui/Badge';
import { DashboardSkeleton, ErrorState } from '../components/ui/StateNotice';

type StageOption = MaternalStage | 'all';

const STAGE_OPTIONS: { value: StageOption; label: string }[] = [
  { value: 'all', label: 'All Stages' },
  { value: 'pregnancy', label: 'Pregnancy' },
  { value: 'labour_delivery', label: 'Labour & Delivery' },
  { value: 'postpartum', label: 'Postpartum' },
];

export function DashboardPage() {
  const [stageFilter, setStageFilter] = useState<StageOption>('all');
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async (stage: StageOption) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getDashboardSummary(stage);
      setData(response);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to fetch dashboard data.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard(stageFilter);
  }, [stageFilter, loadDashboard]);

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Maternal Safety &amp; Referral Dashboard
            </h1>
            <Badge variant="sage">Synthetic Demo Data</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Real-time overview of structured assessments, urgent danger-sign notices, and
            simulated referral relay status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by maternal stage"
            className="inline-flex rounded-xl border border-[#E4DDD0] bg-white p-1"
          >
            {STAGE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setStageFilter(option.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  stageFilter === option.value
                    ? 'bg-[#0F4C5C] text-white'
                    : 'text-[#52676B] hover:bg-[#FAF8F4] hover:text-[#15282B]'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard(stageFilter)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-3 py-2 text-xs font-semibold text-[#0F4C5C] transition hover:bg-[#FAF8F4] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <ErrorState
          message={error}
          onRetry={() => void loadDashboard(stageFilter)}
        />
      )}

      {loading && !data ? (
        <DashboardSkeleton />
      ) : (
        data && (
          <>
            <KpiGrid metrics={data.metrics} />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ReferralActivityChart data={data.activitySeries} />
              </div>
              <div>
                <UrgentAttentionQueue items={data.urgentQueue} />
              </div>
            </div>

            <ReferralLifecycleTimeline steps={data.lifecycleTimeline} />

            <RecentCasesTable cases={data.recentCases} />
          </>
        )
      )}
    </div>
  );
}
