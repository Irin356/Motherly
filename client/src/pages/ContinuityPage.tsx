import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Clock,
  HeartPulse,
} from 'lucide-react';
import type {
  ClinicalAssessmentRecord,
  FollowUpRecord,
  MaternalCase,
  ReferralRecord,
} from '@motherly/shared';
import {
  completeFollowUpApi,
  createFollowUpApi,
  listCaseAssessmentsApi,
  listFollowUpsApi,
  listMaternalCases,
  listReferralsApi,
} from '../api/client';
import { Badge, UrgencyBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/StateNotice';
import {
  formatMaternalStage,
  formatReferralStage,
  formatRelativeTime,
} from '../utils/formatters';

export function ContinuityPage() {
  const [cases, setCases] = useState<MaternalCase[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [caseAssessments, setCaseAssessments] = useState<ClinicalAssessmentRecord[]>([]);
  const [caseReferrals, setCaseReferrals] = useState<ReferralRecord[]>([]);

  // Schedule form
  const [scheduledDate, setScheduledDate] = useState<string>('2026-12-07');
  const [assignedWorker, setAssignedWorker] = useState<string>('Worker D. (ASHA-03)');
  const [scheduleNotes, setScheduleNotes] = useState<string>('');

  // Complete modal/inline state
  const [completingId, setCompletingId] = useState<string | null>(null);
  const [completeNotes, setCompleteNotes] = useState<string>('');
  const [newSymptoms, setNewSymptoms] = useState<boolean>(false);

  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setError(null);
    try {
      const [caseRes, fupList] = await Promise.all([
        listMaternalCases(),
        listFollowUpsApi(),
      ]);
      setCases(caseRes.cases);
      setFollowUps(fupList);
      if (!selectedCaseId && caseRes.cases[0]) {
        setSelectedCaseId(caseRes.cases[0].caseId);
        setAssignedWorker(caseRes.cases[0].assignedWorker);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load continuity data.');
    }
  }, [selectedCaseId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedCaseId) return;
    Promise.all([
      listCaseAssessmentsApi(selectedCaseId),
      listReferralsApi(selectedCaseId),
    ])
      .then(([asms, refs]) => {
        setCaseAssessments(asms);
        setCaseReferrals(refs);
      })
      .catch(() => {});
  }, [selectedCaseId]);

  const handleSchedule = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCaseId) return;
    setError(null);
    setStatusMsg(null);
    try {
      const created = await createFollowUpApi({
        caseId: selectedCaseId,
        scheduledDate,
        assignedWorker: assignedWorker.trim(),
        ...(scheduleNotes.trim() ? { notes: scheduleNotes.trim() } : {}),
      });
      setScheduleNotes('');
      setStatusMsg(`Scheduled follow-up ${created.followUpId} for ${created.caseId}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to schedule follow-up.');
    }
  };

  const handleComplete = async (e: FormEvent) => {
    e.preventDefault();
    if (!completingId) return;
    setError(null);
    setStatusMsg(null);
    try {
      const updated = await completeFollowUpApi(completingId, {
        notes: completeNotes.trim(),
        newSymptomsReported: newSymptoms,
      });
      setCompletingId(null);
      setCompleteNotes('');
      setNewSymptoms(false);
      setStatusMsg(`Completed follow-up ${updated.followUpId}.`);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete follow-up.');
    }
  };

  const pendingOrOverdue = followUps.filter((f) => f.status !== 'completed');
  const completed = followUps.filter((f) => f.status === 'completed');

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
            Care Continuity &amp; Postnatal Follow-Up
          </h1>
          <Badge variant="sage">{`${pendingOrOverdue.length} pending / overdue`}</Badge>
        </div>
        <p className="mt-1 text-sm text-[#52676B]">
          Track postnatal visits, record follow-up notes, trigger new assessments when
          symptoms emerge, and inspect longitudinal maternal care history.
        </p>
      </div>

      {error && <ErrorState message={error} />}

      {statusMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] px-4 py-2.5 text-xs font-medium text-[#24483C]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5F8D7E]" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Schedule Follow-up */}
        <Card>
          <CardHeader
            title="Schedule Postnatal Follow-Up"
            subtitle="Persisted in SQLite follow_ups table"
          />
          <form onSubmit={handleSchedule} className="space-y-3 p-5 text-xs">
            <div>
              <label className="block font-semibold text-[#15282B]">
                Synthetic Case
              </label>
              <select
                value={selectedCaseId}
                onChange={(e) => {
                  const id = e.target.value;
                  setSelectedCaseId(id);
                  const found = cases.find((c) => c.caseId === id);
                  if (found) setAssignedWorker(found.assignedWorker);
                }}
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
              >
                {cases.map((c) => (
                  <option key={c.caseId} value={c.caseId}>
                    {c.caseId} · {formatMaternalStage(c.maternalStage)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#15282B]">
                Scheduled Date
              </label>
              <input
                type="date"
                required
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#15282B]">
                Assigned Worker
              </label>
              <input
                type="text"
                required
                value={assignedWorker}
                onChange={(e) => setAssignedWorker(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#15282B]">
                Follow-Up Plan Notes
              </label>
              <textarea
                rows={2}
                value={scheduleNotes}
                onChange={(e) => setScheduleNotes(e.target.value)}
                placeholder="Postnatal check items..."
                className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!selectedCaseId}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A3743]"
            >
              <CalendarPlus className="h-4 w-4" />
              Schedule Follow-Up
            </button>
          </form>
        </Card>

        {/* Pending & Completed Follow-Ups */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Follow-Up Queue & Completion"
            subtitle="Record completed visits or escalate new symptoms to DangerSign Engine."
          />
          <div className="space-y-4 p-5 text-xs">
            <h3 className="font-semibold uppercase tracking-wider text-[#52676B]">
              Pending &amp; Overdue ({pendingOrOverdue.length})
            </h3>
            {pendingOrOverdue.length === 0 ? (
              <EmptyState
                title="No pending follow-ups"
                description="Schedule a follow-up visit on the left."
              />
            ) : (
              pendingOrOverdue.map((fup) => (
                <div
                  key={fup.followUpId}
                  className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-[#0F4C5C]" />
                      <span className="font-bold text-[#0F4C5C]">{fup.caseId}</span>
                      <span className="text-[#52676B]">· Due {fup.scheduledDate}</span>
                    </div>
                    <Badge variant={fup.status === 'overdue' ? 'coral' : 'amber'}>
                      {fup.status === 'overdue' ? 'Overdue' : 'Pending'}
                    </Badge>
                  </div>
                  <p className="mt-2 text-[#15282B]">
                    {fup.notes ?? 'Routine postnatal continuity check.'}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[#52676B]">Worker: {fup.assignedWorker}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setCompletingId(fup.followUpId);
                        setCompleteNotes('');
                        setNewSymptoms(false);
                      }}
                      className="rounded-lg bg-[#5F8D7E] px-3 py-1.5 font-semibold text-white hover:bg-[#4B7567]"
                    >
                      Record Completion
                    </button>
                  </div>

                  {completingId === fup.followUpId && (
                    <form
                      onSubmit={handleComplete}
                      className="mt-3 space-y-3 border-t border-[#E4DDD0] pt-3"
                    >
                      <textarea
                        rows={2}
                        required
                        value={completeNotes}
                        onChange={(e) => setCompleteNotes(e.target.value)}
                        placeholder="Enter follow-up findings and visit notes..."
                        className="w-full rounded-xl border border-[#D8D0C1] bg-white p-2.5 text-xs"
                      />
                      <label className="flex items-center gap-2 font-medium text-[#15282B]">
                        <input
                          type="checkbox"
                          checked={newSymptoms}
                          onChange={(e) => setNewSymptoms(e.target.checked)}
                        />
                        New symptoms reported (requires DangerSign / VoiceCare assessment)
                      </label>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="rounded-lg bg-[#0F4C5C] px-3 py-1.5 font-semibold text-white"
                        >
                          Save Follow-Up
                        </button>
                        <Link
                          to="/dangersign"
                          className="inline-flex items-center gap-1 rounded-lg border border-[#F6C8C1] bg-[#FDF0EE] px-3 py-1.5 font-semibold text-[#A83223]"
                        >
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Open DangerSign Engine
                        </Link>
                      </div>
                    </form>
                  )}
                </div>
              ))
            )}

            <h3 className="pt-2 font-semibold uppercase tracking-wider text-[#52676B]">
              Completed Follow-Ups ({completed.length})
            </h3>
            {completed.map((fup) => (
              <div
                key={fup.followUpId}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC]/60 p-3.5"
              >
                <div>
                  <div className="font-semibold text-[#15282B]">
                    {fup.caseId} · Completed {fup.completedDate}
                  </div>
                  <div className="mt-0.5 text-[#52676B]">{fup.notes}</div>
                </div>
                {fup.newSymptomsReported ? (
                  <Badge variant="coral">New Symptoms Escalated</Badge>
                ) : (
                  <Badge variant="sage">Completed</Badge>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Longitudinal Care History for Selected Case */}
      {selectedCaseId && (
        <Card>
          <CardHeader
            title={`Maternal Care History — ${selectedCaseId}`}
            subtitle="Combined clinical assessments and referral history"
            action={<HeartPulse className="h-5 w-5 text-[#0F4C5C]" />}
          />
          <div className="grid grid-cols-1 gap-4 p-5 text-xs md:grid-cols-2">
            <div className="space-y-2">
              <h3 className="font-semibold text-[#15282B]">
                Assessments ({caseAssessments.length})
              </h3>
              {caseAssessments.length === 0 ? (
                <p className="text-[#52676B]">No saved assessments for this case yet.</p>
              ) : (
                caseAssessments.map((a) => (
                  <div
                    key={a.assessmentId}
                    className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F4C5C]">{a.assessmentId}</span>
                      <UrgencyBadge urgency={a.overallUrgency} />
                    </div>
                    <div className="mt-1 text-[#52676B]">
                      {formatRelativeTime(a.evaluatedAt)} · Matched:{' '}
                      {a.matchedRules.map((r) => r.ruleId).join(', ') || 'None'}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-[#15282B]">
                Referrals ({caseReferrals.length})
              </h3>
              {caseReferrals.length === 0 ? (
                <p className="text-[#52676B]">No referrals logged for this case yet.</p>
              ) : (
                caseReferrals.map((r) => (
                  <div
                    key={r.referralId}
                    className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0F4C5C]">{r.referralId}</span>
                      <Badge variant="ivory">
                        {formatReferralStage(r.currentStage)}
                      </Badge>
                    </div>
                    <div className="mt-1 text-[#52676B]">{r.destinationFacility}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
