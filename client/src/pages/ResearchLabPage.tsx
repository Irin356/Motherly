import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  FlaskConical,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import type {
  BenchmarkReport,
  ModelEvaluationResult,
  UrgencyLevel,
} from '@motherly/shared';
import { getBenchmarkReportApi } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { DashboardSkeleton, ErrorState } from '../components/ui/StateNotice';
import { formatUrgencyLabel } from '../utils/formatters';

const URGENCY_ORDER: UrgencyLevel[] = [
  'emergency_immediate',
  'urgent_same_day',
  'human_review_required',
  'routine_monitoring',
];

function pct(val: number): string {
  return `${(val * 100).toFixed(1)}%`;
}

export function ResearchLabPage() {
  const [report, setReport] = useState<BenchmarkReport | null>(null);
  const [selectedModelId, setSelectedModelId] = useState<
    ModelEvaluationResult['modelId']
  >('motherly_combined');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getBenchmarkReportApi();
      setReport(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to run benchmark evaluation.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReport();
  }, [loadReport]);

  const activeModel =
    report?.models.find((m) => m.modelId === selectedModelId) ??
    report?.models[0] ??
    null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Research Lab — Held-Out Benchmark Evaluation
            </h1>
            <Badge variant="teal">Synthetic Held-Out Dataset (N=30)</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Actual calculated comparison of Keyword Baseline, External LLM Extractor
            (when configured), and the combined MOTHERLY pipeline.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadReport()}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F4C5C] hover:bg-[#FAF8F4] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Re-run Benchmark
        </button>
      </div>

      {/* Limitations / Non-Validation Notice */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#E4DDD0] bg-[#F4EFE6] px-4 py-3 text-xs text-[#443C31]">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C5C]" />
        <div>
          <strong>Research &amp; Prototype Boundary:</strong> All scenarios are synthetic
          held-out vignettes. Results measure rule-alignment on synthetic text only and
          do <strong>not</strong> constitute clinical validation or evidence of reduced
          maternal mortality.
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={() => void loadReport()} />}

      {loading && !report ? (
        <DashboardSkeleton />
      ) : (
        report && (
          <>
            {/* Dataset Composition */}
            <Card>
              <CardHeader
                title={`Dataset Composition (${report.totalScenarios} Held-Out Synthetic Scenarios)`}
                subtitle={`Dataset ID: ${report.datasetLabel}`}
                action={<FlaskConical className="h-5 w-5 text-[#0F4C5C]" />}
              />
              <div className="grid grid-cols-1 gap-4 p-5 text-xs md:grid-cols-3">
                <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                  <div className="font-semibold text-[#15282B]">By Maternal Stage</div>
                  <dl className="mt-2 space-y-1 text-[#52676B]">
                    {Object.entries(report.composition.byStage).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <dt>{k}</dt>
                        <dd className="font-semibold text-[#15282B]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                  <div className="font-semibold text-[#15282B]">By Language</div>
                  <dl className="mt-2 space-y-1 text-[#52676B]">
                    {Object.entries(report.composition.byLanguage).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <dt>{k.toUpperCase()}</dt>
                        <dd className="font-semibold text-[#15282B]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4">
                  <div className="font-semibold text-[#15282B]">By Scenario Category</div>
                  <dl className="mt-2 space-y-1 text-[#52676B]">
                    {Object.entries(report.composition.byCategory).map(([k, v]) => (
                      <div key={k} className="flex justify-between">
                        <dt>{k}</dt>
                        <dd className="font-semibold text-[#15282B]">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </Card>

            {/* Model Comparison Table */}
            <Card>
              <CardHeader
                title="Model Comparison (Actual Calculated Metrics)"
                subtitle="Select a model row to inspect its confusion matrix and failed scenarios."
              />
              <div className="overflow-x-auto p-5">
                <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#EFEAE0] text-[11px] font-semibold uppercase tracking-wider text-[#52676B]">
                      <th className="pb-3 pr-4">Model</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 pr-4">Precision</th>
                      <th className="pb-3 pr-4">Recall</th>
                      <th className="pb-3 pr-4">Macro F1</th>
                      <th className="pb-3 pr-4">Negation Acc.</th>
                      <th className="pb-3 pr-4">Referral Acc.</th>
                      <th className="pb-3">Critical FN</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F3EFE6]">
                    {report.models.map((m) => (
                      <tr
                        key={m.modelId}
                        onClick={() => setSelectedModelId(m.modelId)}
                        className={`cursor-pointer transition ${
                          selectedModelId === m.modelId
                            ? 'bg-[#E6F1F3]/50'
                            : 'hover:bg-[#FAF8F4]'
                        }`}
                      >
                        <td className="py-3.5 pr-4 font-semibold text-[#0F4C5C]">
                          <div>{m.modelName}</div>
                          <div className="mt-0.5 text-[11px] font-normal text-[#52676B]">
                            {m.statusNote}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          {m.evaluated ? (
                            <Badge variant="sage">Evaluated</Badge>
                          ) : (
                            <Badge variant="ivory">Not Evaluated</Badge>
                          )}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {m.evaluated ? pct(m.precision) : '—'}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {m.evaluated ? pct(m.recall) : '—'}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {m.evaluated ? pct(m.macroF1) : '—'}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {m.evaluated ? pct(m.negationAccuracy) : '—'}
                        </td>
                        <td className="py-3.5 pr-4 font-semibold">
                          {m.evaluated ? pct(m.referralActionAccuracy) : '—'}
                        </td>
                        <td className="py-3.5 font-bold text-[#A83223]">
                          {m.evaluated ? m.criticalFalseNegatives : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Confusion Matrix & Failures for Selected Model */}
            {activeModel && (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                  <CardHeader
                    title={`Confusion Matrix — ${activeModel.modelName}`}
                    subtitle="Rows = Expected Urgency · Columns = Predicted Urgency"
                  />
                  <div className="overflow-x-auto p-5">
                    {!activeModel.evaluated ? (
                      <div className="flex items-center gap-2 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4 text-xs text-[#52676B]">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {activeModel.statusNote}
                      </div>
                    ) : (
                      <table className="w-full border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-[#EFEAE0] text-[10px] uppercase text-[#52676B]">
                            <th className="pb-2 pr-2 text-left">Actual \ Pred</th>
                            {URGENCY_ORDER.map((u) => (
                              <th key={u} className="pb-2 px-1 text-center">
                                {formatUrgencyLabel(u).split(' ')[0]}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F3EFE6]">
                          {activeModel.confusionMatrix.map((row) => (
                            <tr key={row.actual}>
                              <td className="py-2.5 pr-2 font-medium text-[#15282B]">
                                {formatUrgencyLabel(row.actual)}
                              </td>
                              {URGENCY_ORDER.map((predCol) => {
                                const val = row.predicted[predCol] ?? 0;
                                const isDiag = row.actual === predCol;
                                return (
                                  <td
                                    key={predCol}
                                    className={`py-2.5 px-1 text-center font-semibold ${
                                      isDiag && val > 0
                                        ? 'bg-[#E7F0EC] text-[#2F5D4E]'
                                        : !isDiag && val > 0
                                          ? 'bg-[#FDF0EE] text-[#A83223]'
                                          : 'text-[#52676B]'
                                    }`}
                                  >
                                    {val}
                                  </td>
                                );
                              })}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </Card>

                <Card>
                  <CardHeader
                    title={`Failed Scenarios (${activeModel.failures.length})`}
                    subtitle="Held-out scenarios where predicted urgency differed from expected"
                  />
                  <div className="max-h-96 space-y-2.5 overflow-y-auto p-5 text-xs">
                    {!activeModel.evaluated ? (
                      <p className="text-[#52676B]">{activeModel.statusNote}</p>
                    ) : activeModel.failures.length === 0 ? (
                      <div className="rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] p-4 text-[#24483C]">
                        0 failed scenarios on this synthetic held-out set.
                      </div>
                    ) : (
                      activeModel.failures.map((f) => (
                        <div
                          key={f.scenarioId}
                          className="rounded-xl border border-[#F6C8C1] bg-[#FDF0EE] p-3"
                        >
                          <div className="flex items-center justify-between gap-2 font-bold text-[#8A2619]">
                            <span>
                              {f.scenarioId} ({f.language.toUpperCase()} · {f.categoryTag})
                            </span>
                            <span>
                              {f.expectedUrgency} → {f.predictedUrgency}
                            </span>
                          </div>
                          <p className="mt-1 text-[#15282B]">{f.text}</p>
                          <p className="mt-1 text-[11px] text-[#A83223]">{f.reason}</p>
                        </div>
                      ))
                    )}
                  </div>
                </Card>
              </div>
            )}

            {/* Evaluation Limitations */}
            <Card>
              <CardHeader title="Evaluation Limitations" />
              <ul className="list-disc space-y-1.5 px-9 py-4 text-xs text-[#52676B]">
                {report.limitations.map((lim) => (
                  <li key={lim}>{lim}</li>
                ))}
              </ul>
            </Card>
          </>
        )
      )}
    </div>
  );
}
