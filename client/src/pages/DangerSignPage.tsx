import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Eye,
  ShieldCheck,
} from 'lucide-react';
import {
  getSymptomsForStage,
  type ClinicalAssessmentRecord,
  type MaternalCase,
  type MaternalStage,
  type SymptomPolarity,
} from '@motherly/shared';
import {
  evaluateDangerSignsApi,
  listCaseAssessmentsApi,
  listMaternalCases,
} from '../api/client';
import { Badge, UrgencyBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { ErrorState } from '../components/ui/StateNotice';
import { formatMaternalStage, formatRelativeTime } from '../utils/formatters';

const POLARITY_OPTIONS: { value: SymptomPolarity; label: string }[] = [
  { value: 'present', label: 'Present' },
  { value: 'denied', label: 'Denied' },
  { value: 'uncertain', label: 'Uncertain' },
  { value: 'not_reported', label: 'Not Reported' },
];

export function DangerSignPage() {
  const [cases, setCases] = useState<MaternalCase[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [maternalStage, setMaternalStage] = useState<MaternalStage>('pregnancy');
  const [polarities, setPolarities] = useState<Record<string, SymptomPolarity>>({});
  const [workerNotes, setWorkerNotes] = useState<string>('');

  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClinicalAssessmentRecord | null>(null);
  const [history, setHistory] = useState<ClinicalAssessmentRecord[]>([]);

  useEffect(() => {
    listMaternalCases()
      .then((res) => setCases(res.cases))
      .catch(() => {
        // Non-blocking: standalone evaluation still works
      });
  }, []);

  useEffect(() => {
    if (!selectedCaseId) {
      setHistory([]);
      return;
    }
    const found = cases.find((c) => c.caseId === selectedCaseId);
    if (found) {
      setMaternalStage(found.maternalStage);
    }
    listCaseAssessmentsApi(selectedCaseId)
      .then(setHistory)
      .catch(() => setHistory([]));
  }, [selectedCaseId, cases]);

  const stageSymptoms = getSymptomsForStage(maternalStage);

  const setSymptomPolarity = (code: string, polarity: SymptomPolarity) => {
    setPolarities((prev) => ({ ...prev, [code]: polarity }));
  };

  const handleReset = () => {
    setPolarities({});
    setWorkerNotes('');
    setResult(null);
    setError(null);
  };

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    setEvaluating(true);
    setError(null);

    try {
      const symptomsPayload = stageSymptoms.map((item) => ({
        code: item.code,
        polarity: polarities[item.code] ?? 'not_reported',
      }));

      const evaluated = await evaluateDangerSignsApi({
        ...(selectedCaseId ? { caseId: selectedCaseId } : {}),
        maternalStage,
        symptoms: symptomsPayload,
        ...(workerNotes.trim() ? { workerNotes: workerNotes.trim() } : {}),
      });

      setResult(evaluated);
      if (selectedCaseId) {
        const updatedHistory = await listCaseAssessmentsApi(selectedCaseId);
        setHistory(updatedHistory);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to evaluate clinical danger signs.'
      );
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Clinical DangerSign Engine
            </h1>
            <Badge variant="teal">Deterministic Layer C · WHO / NHM</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Versioned, source-backed symptom evaluation distinguishing present,
            explicitly denied, uncertain, and not-reported findings.
          </p>
        </div>
      </div>

      {/* Safety Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#C5DFE4] bg-[#E6F1F3] px-4 py-3 text-xs text-[#0C3B47]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F4C5C]" />
        <div>
          <strong>Clinical Safety Rule:</strong> Missing or &ldquo;Not Reported&rdquo;
          symptoms are never counted as denied. Uncertain symptoms or unclear stages
          trigger human clinical review. Never diagnoses or labels a mother &ldquo;No
          Risk&rdquo; or &ldquo;100% Safe&rdquo;.
        </div>
      </div>

      {error && <ErrorState title="Evaluation Error" message={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left: Assessment Form */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Maternal Danger-Sign Checklist"
            subtitle="Link to a synthetic case (optional) and mark each observed or reported symptom."
            action={
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-[#D8D0C1] bg-white px-2.5 py-1 text-xs font-medium text-[#52676B] hover:bg-[#FAF8F4]"
              >
                Clear Checklist
              </button>
            }
          />
          <form onSubmit={handleEvaluate} className="space-y-5 p-5">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="linkedCase"
                  className="block text-xs font-semibold text-[#15282B]"
                >
                  Link to Synthetic Case (optional)
                </label>
                <select
                  id="linkedCase"
                  value={selectedCaseId}
                  onChange={(e) => setSelectedCaseId(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
                >
                  <option value="">Standalone Assessment (Not linked)</option>
                  {cases.map((c) => (
                    <option key={c.caseId} value={c.caseId}>
                      {c.caseId} · {formatMaternalStage(c.maternalStage)} ({c.assignedWorker})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="assessmentStage"
                  className="block text-xs font-semibold text-[#15282B]"
                >
                  Maternal Stage
                </label>
                <select
                  id="assessmentStage"
                  value={maternalStage}
                  onChange={(e) => setMaternalStage(e.target.value as MaternalStage)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
                >
                  <option value="pregnancy">Pregnancy</option>
                  <option value="labour_delivery">Labour &amp; Delivery</option>
                  <option value="postpartum">Postpartum</option>
                  <option value="unknown">Stage Unclear (Triggers Human Review)</option>
                </select>
              </div>
            </div>

            {/* Symptom Rows */}
            <div className="space-y-2.5">
              {stageSymptoms.map((symptom) => {
                const current = polarities[symptom.code] ?? 'not_reported';
                return (
                  <div
                    key={symptom.code}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4]/70 p-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#15282B]">
                        {symptom.label}
                      </div>
                      <div className="text-[11px] text-[#52676B]">
                        {symptom.description}
                      </div>
                    </div>
                    <div
                      role="group"
                      aria-label={`Polarity for ${symptom.label}`}
                      className="inline-flex shrink-0 flex-wrap gap-1"
                    >
                      {POLARITY_OPTIONS.map((opt) => {
                        const active = current === opt.value;
                        let activeClass = 'bg-[#0F4C5C] text-white border-[#0F4C5C]';
                        if (opt.value === 'present') {
                          activeClass = 'bg-[#DC5442] text-white border-[#DC5442]';
                        } else if (opt.value === 'denied') {
                          activeClass = 'bg-[#5F8D7E] text-white border-[#5F8D7E]';
                        } else if (opt.value === 'uncertain') {
                          activeClass = 'bg-[#D98218] text-white border-[#D98218]';
                        }
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setSymptomPolarity(symptom.code, opt.value)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                              active
                                ? activeClass
                                : 'border-[#D8D0C1] bg-white text-[#52676B] hover:bg-[#F4EFE6]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="workerNotes"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Worker Observation Notes (optional, non-identifying)
              </label>
              <textarea
                id="workerNotes"
                rows={2}
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                placeholder="Context noted during visit (no names or personal identifiers)."
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>

            <div className="flex justify-end border-t border-[#EFEAE0] pt-4">
              <button
                type="submit"
                disabled={evaluating}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A3743] disabled:opacity-50"
              >
                <AlertTriangle className="h-4 w-4" />
                {evaluating ? 'Evaluating Rules...' : 'Evaluate Clinical Danger Signs'}
              </button>
            </div>
          </form>
        </Card>

        {/* Right: Evaluation Output & History */}
        <div className="space-y-6">
          <Card>
            <CardHeader
              title="Rule Evaluation Result"
              subtitle="Traceable WHO & NHM protocol output"
            />
            <div className="space-y-4 p-5">
              {!result ? (
                <p className="text-xs text-[#52676B]">
                  Complete the symptom checklist and click{' '}
                  <strong>Evaluate Clinical Danger Signs</strong> to run deterministic
                  rules.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <UrgencyBadge urgency={result.overallUrgency} />
                    <span className="text-[11px] font-medium text-[#52676B]">
                      Protocol {result.protocolVersion}
                    </span>
                  </div>

                  {result.emergencyBannerRequired && (
                    <div
                      role="alert"
                      className="rounded-xl border border-[#F6C8C1] bg-[#FDF0EE] p-3.5 text-xs text-[#8A2619]"
                    >
                      <div className="flex items-center gap-1.5 font-bold">
                        <AlertTriangle className="h-4 w-4 shrink-0 text-[#DC5442]" />
                        Immediate Emergency Notice
                      </div>
                      <p className="mt-1 leading-relaxed">{result.summaryNotice}</p>
                    </div>
                  )}

                  {!result.emergencyBannerRequired && (
                    <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3.5 text-xs text-[#15282B]">
                      {result.summaryNotice}
                    </div>
                  )}

                  {result.requiresHumanReview && (
                    <div className="rounded-xl border border-[#C5DFE4] bg-[#E6F1F3] p-3 text-xs text-[#0C3B47]">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <Eye className="h-4 w-4 shrink-0" />
                        Human Clinical Review Flagged
                      </div>
                      <ul className="mt-1 list-disc pl-4">
                        {result.humanReviewReasons.map((reason) => (
                          <li key={reason}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Matched Rules */}
                  <div className="space-y-2.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#52676B]">
                      Matched Rules ({result.matchedRules.length})
                    </h3>
                    {result.matchedRules.length === 0 ? (
                      <div className="flex items-center gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] p-3 text-xs text-[#24483C]">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5F8D7E]" />
                        No emergency or urgent danger-sign rules matched.
                      </div>
                    ) : (
                      result.matchedRules.map((rule) => (
                        <div
                          key={rule.ruleId}
                          className="rounded-xl border border-[#E4DDD0] bg-white p-3.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0F4C5C]">{rule.ruleId}</span>
                            <UrgencyBadge urgency={rule.urgencyLevel} />
                          </div>
                          <div className="mt-1 font-semibold text-[#15282B]">
                            {rule.title}
                          </div>
                          <div className="mt-1 text-[11px] text-[#52676B]">
                            Matched: {rule.matchedSymptoms.join(', ')}
                          </div>
                          <p className="mt-2 font-medium text-[#15282B]">
                            {rule.referralAction}
                          </p>
                          <p className="mt-1 text-[#52676B]">
                            {rule.immediateInstructions}
                          </p>
                          <div className="mt-2.5 border-t border-[#F3EFE6] pt-2 text-[11px] text-[#52676B]">
                            <div className="flex items-center gap-1 font-medium text-[#0F4C5C]">
                              <BookOpen className="h-3 w-3 shrink-0" />
                              {rule.sourceTitle}
                            </div>
                            <div className="mt-0.5">{rule.sourceSectionOrPage}</div>
                            <a
                              href={rule.sourceUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="mt-1 inline-flex items-center gap-1 font-semibold text-[#0F4C5C] underline"
                            >
                              View Guideline Source
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Polarity Breakdown */}
                  <div className="space-y-1.5 border-t border-[#EFEAE0] pt-3 text-[11px] text-[#52676B]">
                    <div>
                      <strong>Present:</strong>{' '}
                      {result.presentSymptoms.length > 0
                        ? result.presentSymptoms.join(', ')
                        : 'None'}
                    </div>
                    <div>
                      <strong>Denied:</strong>{' '}
                      {result.deniedSymptoms.length > 0
                        ? result.deniedSymptoms.join(', ')
                        : 'None'}
                    </div>
                    <div>
                      <strong>Uncertain:</strong>{' '}
                      {result.uncertainSymptoms.length > 0
                        ? result.uncertainSymptoms.join(', ')
                        : 'None'}
                    </div>
                    <div>
                      <strong>Not Reported:</strong> {result.notReportedSymptoms.length}{' '}
                      symptom(s)
                    </div>
                  </div>
                </>
              )}
            </div>
          </Card>

          {selectedCaseId && history.length > 0 && (
            <Card>
              <CardHeader
                title={`Saved Assessments (${selectedCaseId})`}
                subtitle="Persisted evaluation history"
              />
              <div className="space-y-2.5 p-4">
                {history.map((item) => (
                  <div
                    key={item.assessmentId}
                    className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#0F4C5C]">
                        {item.assessmentId}
                      </span>
                      <UrgencyBadge urgency={item.overallUrgency} />
                    </div>
                    <div className="mt-1 text-[11px] text-[#52676B]">
                      {formatRelativeTime(item.evaluatedAt)} · {item.matchedRules.length}{' '}
                      rule(s) matched
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
