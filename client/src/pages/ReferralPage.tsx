import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Printer,
  Radio,
  Send,
  ShieldAlert,
} from 'lucide-react';
import type {
  MaternalCase,
  ReferralRecord,
  ReferralStage,
} from '@motherly/shared';
import {
  advanceReferralApi,
  createReferralApi,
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

const NEXT_STAGE_FLOW: { stage: ReferralStage; label: string; defaultActor: string }[] = [
  {
    stage: 'shared_with_facility',
    label: 'Share with Facility (Simulated)',
    defaultActor: 'MOTHERLY Relay (Simulated)',
  },
  {
    stage: 'facility_acknowledged',
    label: 'Simulate Facility Acknowledgement',
    defaultActor: 'Receiving Facility Duty Officer (Simulated)',
  },
  {
    stage: 'transport_arranged',
    label: 'Log Transport Arranged (Simulated)',
    defaultActor: '108 / Block Transport Coordinator (Simulated)',
  },
  {
    stage: 'arrival_recorded',
    label: 'Record Arrival at Facility',
    defaultActor: 'Receiving Labour Room Nurse (Simulated)',
  },
  {
    stage: 'follow_up_pending',
    label: 'Move to Follow-up Pending',
    defaultActor: 'CHO / ANM Continuity Desk',
  },
  {
    stage: 'follow_up_completed',
    label: 'Mark Follow-up Completed',
    defaultActor: 'Assigned ASHA / ANM',
  },
];

export function ReferralPage() {
  const [cases, setCases] = useState<MaternalCase[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [selected, setSelected] = useState<ReferralRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Create referral form
  const [caseId, setCaseId] = useState<string>('');
  const [referringWorker, setReferringWorker] = useState<string>('Worker A. (ASHA-04)');
  const [destinationFacility, setDestinationFacility] = useState<string>(
    'District Hospital — Maternal Emergency Unit (Simulated)'
  );
  const [transportMode, setTransportMode] = useState<string>('');
  const [clinicalNotes, setClinicalNotes] = useState<string>('');
  const [creating, setCreating] = useState(false);

  // Advance relay state
  const [relayNote, setRelayNote] = useState<string>('');
  const [advancing, setAdvancing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [caseRes, refList] = await Promise.all([
        listMaternalCases(),
        listReferralsApi(),
      ]);
      setCases(caseRes.cases);
      if (!caseId && caseRes.cases[0]) {
        setCaseId(caseRes.cases[0].caseId);
        setReferringWorker(caseRes.cases[0].assignedWorker);
      }
      setReferrals(refList);
      setSelected((prev) => {
        if (!prev) return refList[0] ?? null;
        return refList.find((r) => r.referralId === prev.referralId) ?? refList[0] ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load referrals.');
    } finally {
      setLoading(false);
    }
  }, [caseId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleCreateReferral = async (e: FormEvent) => {
    e.preventDefault();
    if (!caseId) return;
    setCreating(true);
    setError(null);
    setStatusMsg(null);
    try {
      const created = await createReferralApi({
        caseId,
        referringWorker: referringWorker.trim(),
        destinationFacility: destinationFacility.trim(),
        ...(transportMode.trim() ? { transportMode: transportMode.trim() } : {}),
        ...(clinicalNotes.trim() ? { clinicalNotes: clinicalNotes.trim() } : {}),
      });
      setStatusMsg(`Created Smart Referral ${created.referralId}.`);
      setTransportMode('');
      setClinicalNotes('');
      await loadData();
      setSelected(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create referral.');
    } finally {
      setCreating(false);
    }
  };

  const handleAdvanceStage = async (
    nextStage: ReferralStage,
    defaultActor: string
  ) => {
    if (!selected) return;
    setAdvancing(true);
    setError(null);
    setStatusMsg(null);
    try {
      const updated = await advanceReferralApi(selected.referralId, {
        nextStage,
        actor: defaultActor,
        note:
          relayNote.trim() ||
          `Status updated to ${formatReferralStage(nextStage)}.`,
        ...(transportMode.trim() ? { transportMode: transportMode.trim() } : {}),
      });
      setSelected(updated);
      setRelayNote('');
      setStatusMsg(
        `Referral ${updated.referralId} advanced to ${formatReferralStage(updated.currentStage)}.`
      );
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to advance referral.');
    } finally {
      setAdvancing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Smart Referral, Relay &amp; Handoff Guardian
            </h1>
            <Badge variant="teal">Simulated Facility Relay</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Generate printable referral summaries, verify completeness with Handoff
            Guardian, and track simulated facility acknowledgement in SQLite.
          </p>
        </div>

        {selected && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8D0C1] bg-white px-4 py-2 text-xs font-semibold text-[#0F4C5C] hover:bg-[#FAF8F4]"
          >
            <Printer className="h-4 w-4" />
            Print Referral Summary
          </button>
        )}
      </div>

      {error && <ErrorState message={error} />}

      {statusMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] px-4 py-2.5 text-xs font-medium text-[#24483C] print:hidden"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5F8D7E]" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Create + List */}
        <div className="space-y-6 print:hidden">
          <Card>
            <CardHeader
              title="Generate Smart Referral"
              subtitle="Links latest clinical assessment & guideline source."
            />
            <form onSubmit={handleCreateReferral} className="space-y-3 p-4 text-xs">
              <div>
                <label className="block font-semibold text-[#15282B]">
                  Synthetic Case
                </label>
                <select
                  value={caseId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setCaseId(nextId);
                    const found = cases.find((c) => c.caseId === nextId);
                    if (found) setReferringWorker(found.assignedWorker);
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
                  Referring Worker *
                </label>
                <input
                  type="text"
                  required
                  value={referringWorker}
                  onChange={(e) => setReferringWorker(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#15282B]">
                  Destination Facility (Simulated) *
                </label>
                <input
                  type="text"
                  required
                  value={destinationFacility}
                  onChange={(e) => setDestinationFacility(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#15282B]">
                  Transport Mode (optional)
                </label>
                <input
                  type="text"
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value)}
                  placeholder="e.g. 108 Ambulance (Simulated)"
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#15282B]">
                  Handoff Notes (optional)
                </label>
                <textarea
                  rows={2}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={creating || !caseId}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#0A3743] disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {creating ? 'Creating Referral...' : 'Create Smart Referral'}
              </button>
            </form>
          </Card>

          <Card>
            <CardHeader title={`Active & Past Referrals (${referrals.length})`} />
            <div className="space-y-2 p-4">
              {loading ? (
                <div className="h-20 animate-pulse rounded-xl bg-[#F4EFE6]" />
              ) : referrals.length === 0 ? (
                <EmptyState
                  title="No referrals yet"
                  description="Create a Smart Referral above."
                />
              ) : (
                referrals.map((ref) => (
                  <button
                    key={ref.referralId}
                    type="button"
                    onClick={() => setSelected(ref)}
                    className={`w-full rounded-xl border p-3 text-left text-xs transition ${
                      selected?.referralId === ref.referralId
                        ? 'border-[#0F4C5C] bg-[#E6F1F3]/60 ring-1 ring-[#0F4C5C]'
                        : 'border-[#E4DDD0] bg-[#FAF8F4] hover:bg-[#F4EFE6]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#0F4C5C]">{ref.referralId}</span>
                      <UrgencyBadge urgency={ref.urgencyLevel} />
                    </div>
                    <div className="mt-1 font-medium text-[#15282B]">
                      {ref.caseId} · {formatReferralStage(ref.currentStage)}
                    </div>
                  </button>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Right 2 columns: Printable Summary, Guardian, Relay & Timeline */}
        <div className="space-y-6 lg:col-span-2">
          {!selected ? (
            <Card className="p-6">
              <EmptyState
                title="Select a referral"
                description="Choose a referral on the left to inspect its printable summary, Handoff Guardian check, and timeline."
              />
            </Card>
          ) : (
            <>
              {/* Printable Referral Document */}
              <Card>
                <CardHeader
                  title={`Smart Referral Summary — ${selected.referralId}`}
                  subtitle={`Case ${selected.caseId} · ${formatMaternalStage(selected.maternalStage)} · Simulated Relay`}
                  action={<UrgencyBadge urgency={selected.urgencyLevel} />}
                />
                <div className="space-y-4 p-5 text-xs">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <div className="text-[11px] text-[#52676B]">Referring Worker</div>
                      <div className="mt-0.5 font-semibold text-[#15282B]">
                        {selected.referringWorker}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <div className="text-[11px] text-[#52676B]">
                        Destination Facility
                      </div>
                      <div className="mt-0.5 font-semibold text-[#15282B]">
                        {selected.destinationFacility}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <div className="text-[11px] text-[#52676B]">
                        Assessment Timestamp
                      </div>
                      <div className="mt-0.5 font-semibold text-[#15282B]">
                        {formatRelativeTime(selected.assessmentTimestamp)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#FAF8F4] p-3">
                      <div className="text-[11px] text-[#52676B]">Transport Mode</div>
                      <div className="mt-0.5 font-semibold text-[#15282B]">
                        {selected.transportMode ?? 'Not yet logged'}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#E4DDD0] p-3.5">
                    <div className="font-semibold text-[#15282B]">Referral Reason</div>
                    <p className="mt-1 text-[#52676B]">{selected.referralReason}</p>
                    <div className="mt-2 font-semibold text-[#15282B]">
                      Reported Symptoms
                    </div>
                    <p className="mt-0.5 text-[#52676B]">
                      {selected.reportedSymptoms.length > 0
                        ? selected.reportedSymptoms.join(', ')
                        : 'Recorded in referral reason'}
                    </p>
                    <div className="mt-2 font-semibold text-[#0F4C5C]">
                      Guideline Source
                    </div>
                    <p className="mt-0.5 text-[#52676B]">{selected.guidelineReference}</p>
                  </div>
                </div>
              </Card>

              {/* Handoff Guardian */}
              <Card className="print:hidden">
                <CardHeader
                  title="Handoff Guardian — Completeness Check"
                  subtitle="Highlights missing documentation without ever blocking emergency referrals."
                  action={
                    selected.guardianCheck.isComplete ? (
                      <Badge variant="sage">Complete</Badge>
                    ) : (
                      <Badge variant="amber">
                        {`${selected.guardianCheck.missingFields.length} missing field(s)`}
                      </Badge>
                    )
                  }
                />
                <div className="space-y-3 p-5 text-xs">
                  {selected.guardianCheck.emergencyOverrideActive && (
                    <div className="flex items-start gap-2.5 rounded-xl border border-[#F6C8C1] bg-[#FDF0EE] p-3 text-[#8A2619]">
                      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DC5442]" />
                      <div>
                        <strong>Non-Blocking Emergency Guarantee:</strong> Emergency
                        referral proceeds immediately even though optional documentation
                        fields remain incomplete.
                      </div>
                    </div>
                  )}

                  {selected.guardianCheck.isComplete ? (
                    <div className="flex items-center gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] p-3 text-[#24483C]">
                      <ClipboardCheck className="h-4 w-4 shrink-0 text-[#5F8D7E]" />
                      All recommended referral handoff fields are documented.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {selected.guardianCheck.missingFields.map((mf) => (
                        <div
                          key={mf.field}
                          className="flex items-start justify-between gap-2 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3"
                        >
                          <div>
                            <div className="font-semibold text-[#15282B]">
                              {mf.label}
                            </div>
                            <div className="text-[#52676B]">{mf.message}</div>
                          </div>
                          <Badge
                            variant={
                              mf.severity === 'required_non_emergency'
                                ? 'coral'
                                : 'ivory'
                            }
                          >
                            {mf.severity === 'required_non_emergency'
                              ? 'Required'
                              : 'Recommended'}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              {/* Simulated Facility Relay & Audit Timeline */}
              <Card className="print:hidden">
                <CardHeader
                  title="Referral Relay & Chronological Timeline"
                  subtitle="Facility acknowledgement and transport updates are simulated for demonstration."
                  action={
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#E6F1F3] px-2.5 py-1 text-[11px] font-medium text-[#0F4C5C]">
                      <Radio className="h-3 w-3" />
                      {formatReferralStage(selected.currentStage)}
                    </span>
                  }
                />
                <div className="space-y-4 p-5 text-xs">
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={relayNote}
                      onChange={(e) => setRelayNote(e.target.value)}
                      placeholder="Optional relay update note..."
                      className="w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      {NEXT_STAGE_FLOW.map((step) => (
                        <button
                          key={step.stage}
                          type="button"
                          disabled={advancing || selected.currentStage === step.stage}
                          onClick={() =>
                            void handleAdvanceStage(step.stage, step.defaultActor)
                          }
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                            selected.currentStage === step.stage
                              ? 'border-[#5F8D7E] bg-[#E7F0EC] text-[#2F5D4E]'
                              : 'border-[#D8D0C1] bg-white text-[#0F4C5C] hover:bg-[#FAF8F4]'
                          }`}
                        >
                          {step.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 border-t border-[#EFEAE0] pt-4">
                    <h3 className="font-semibold uppercase tracking-wider text-[#52676B]">
                      Audit Timeline ({selected.events.length})
                    </h3>
                    {selected.events.map((ev) => (
                      <div
                        key={ev.eventId}
                        className="flex items-start justify-between gap-3 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-[#15282B]">
                              {formatReferralStage(ev.stage)}
                            </span>
                            {ev.isSimulatedRelay && (
                              <Badge variant="teal">Simulated</Badge>
                            )}
                          </div>
                          <p className="mt-1 text-[#52676B]">{ev.note}</p>
                          <div className="mt-1 text-[11px] text-[#52676B]">
                            Actor: {ev.actor}
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] text-[#52676B]">
                          {formatRelativeTime(ev.createdAt)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
