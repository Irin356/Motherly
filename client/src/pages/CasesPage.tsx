import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Edit3, Plus, Search, X } from 'lucide-react';
import type {
  CaseStatus,
  MaternalCase,
  MaternalStage,
  WorkerRole,
} from '@motherly/shared';
import { listMaternalCases, updateMaternalCase } from '../api/client';
import { Badge, UrgencyBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { EmptyState, ErrorState } from '../components/ui/StateNotice';
import {
  formatAgeBand,
  formatCaseStatus,
  formatCaseTiming,
  formatMaternalStage,
  formatReferralStage,
  formatRelativeTime,
} from '../utils/formatters';

type StageFilter = MaternalStage | 'all';
type StatusFilter = CaseStatus | 'all';

export function CasesPage() {
  const [stageFilter, setStageFilter] = useState<StageFilter>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchInput, setSearchInput] = useState<string>('');
  const [cases, setCases] = useState<MaternalCase[]>([]);
  const [selectedCase, setSelectedCase] = useState<MaternalCase | null>(null);
  const [editing, setEditing] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // Edit form state
  const [editStage, setEditStage] = useState<MaternalStage>('pregnancy');
  const [editWeek, setEditWeek] = useState<string>('');
  const [editDay, setEditDay] = useState<string>('');
  const [editWorker, setEditWorker] = useState<string>('');
  const [editRole, setEditRole] = useState<WorkerRole>('ASHA');
  const [editStatus, setEditStatus] = useState<CaseStatus>('active_monitoring');
  const [editConcern, setEditConcern] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const loadCases = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listMaternalCases({
        stage: stageFilter,
        status: statusFilter,
        search: searchInput,
      });
      setCases(res.cases);
      setSelectedCase((prev) => {
        if (!prev) return res.cases[0] ?? null;
        return res.cases.find((c) => c.caseId === prev.caseId) ?? res.cases[0] ?? null;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load maternal cases.');
    } finally {
      setLoading(false);
    }
  }, [stageFilter, statusFilter, searchInput]);

  useEffect(() => {
    void loadCases();
  }, [loadCases]);

  const startEditing = (c: MaternalCase) => {
    setEditStage(c.maternalStage);
    setEditWeek(c.gestationalWeek !== null ? String(c.gestationalWeek) : '');
    setEditDay(c.postpartumDay !== null ? String(c.postpartumDay) : '');
    setEditWorker(c.assignedWorker);
    setEditRole(c.workerRole);
    setEditStatus(c.caseStatus);
    setEditConcern(c.primaryConcern);
    setSaveMessage(null);
    setEditing(true);
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    setSaving(true);
    setError(null);
    setSaveMessage(null);

    try {
      const updated = await updateMaternalCase(selectedCase.caseId, {
        maternalStage: editStage,
        gestationalWeek:
          (editStage === 'pregnancy' || editStage === 'labour_delivery') &&
          editWeek.trim() !== ''
            ? Number(editWeek)
            : null,
        postpartumDay:
          editStage === 'postpartum' && editDay.trim() !== '' ? Number(editDay) : null,
        assignedWorker: editWorker.trim(),
        workerRole: editRole,
        caseStatus: editStatus,
        primaryConcern: editConcern.trim(),
      });
      setSelectedCase(updated);
      setEditing(false);
      setSaveMessage(`Updated ${updated.caseId} successfully.`);
      await loadCases();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update case.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Maternal Cases
            </h1>
            <Badge variant="teal">{`${cases.length} shown`}</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Search, filter, inspect, and update persisted synthetic maternal cases.
          </p>
        </div>

        <Link
          to="/registration"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0A3743]"
        >
          <Plus className="h-4 w-4" />
          Register New Case
        </Link>
      </div>

      {/* Filters Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#52676B]" />
            <input
              type="search"
              aria-label="Search maternal cases"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search case ID, worker, or note..."
              className="w-full rounded-xl border border-[#D8D0C1] bg-[#FAF8F4] py-2 pr-3 pl-9 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by maternal stage"
            value={stageFilter}
            onChange={(e) => setStageFilter(e.target.value as StageFilter)}
            className="rounded-xl border border-[#D8D0C1] bg-[#FAF8F4] px-3 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:bg-white focus:outline-none"
          >
            <option value="all">All Maternal Stages</option>
            <option value="pregnancy">Pregnancy</option>
            <option value="labour_delivery">Labour &amp; Delivery</option>
            <option value="postpartum">Postpartum</option>
            <option value="unknown">Stage Unclear</option>
          </select>

          <select
            aria-label="Filter by case status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            className="rounded-xl border border-[#D8D0C1] bg-[#FAF8F4] px-3 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:bg-white focus:outline-none"
          >
            <option value="all">All Case Statuses</option>
            <option value="active_monitoring">Active Monitoring</option>
            <option value="referral_in_progress">Referral in Progress</option>
            <option value="follow_up_pending">Follow-up Pending</option>
            <option value="follow_up_completed">Follow-up Completed</option>
            <option value="closed">Closed</option>
          </select>
        </div>
      </Card>

      {error && <ErrorState message={error} onRetry={() => void loadCases()} />}

      {saveMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#C6DDD3] bg-[#E7F0EC] px-4 py-2.5 text-xs font-medium text-[#24483C]"
        >
          <CheckCircle2 className="h-4 w-4 text-[#5F8D7E]" />
          {saveMessage}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Cases List */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Synthetic Case Directory"
            subtitle="Select a case to view details or edit registration fields."
          />
          <div className="p-5">
            {loading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-16 rounded-xl bg-[#F4EFE6]" />
                ))}
              </div>
            ) : cases.length === 0 ? (
              <EmptyState
                title="No cases match your filters"
                description="Adjust your search term, stage filter, or status filter, or register a new synthetic case."
              />
            ) : (
              <div className="space-y-2.5">
                {cases.map((item) => {
                  const isSelected = selectedCase?.caseId === item.caseId;
                  return (
                    <button
                      key={item.caseId}
                      type="button"
                      onClick={() => {
                        setSelectedCase(item);
                        setEditing(false);
                        setSaveMessage(null);
                      }}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        isSelected
                          ? 'border-[#0F4C5C] bg-[#E6F1F3]/50 ring-1 ring-[#0F4C5C]'
                          : 'border-[#E4DDD0] bg-[#FAF8F4]/60 hover:bg-[#FAF8F4]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#0F4C5C]">
                            {item.caseId}
                          </span>
                          <Badge variant="ivory">
                            {formatMaternalStage(item.maternalStage)}
                          </Badge>
                          <span className="text-xs text-[#52676B]">
                            {formatCaseTiming(item)}
                          </span>
                        </div>
                        <UrgencyBadge urgency={item.urgencyLevel} />
                      </div>
                      <p className="mt-2 text-xs text-[#15282B]">{item.primaryConcern}</p>
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52676B]">
                        <span>
                          {item.assignedWorker} ({item.workerRole})
                        </span>
                        <span>
                          {formatCaseStatus(item.caseStatus)} ·{' '}
                          {formatRelativeTime(item.updatedAt)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Details / Edit Panel */}
        <Card>
          <CardHeader
            title={selectedCase ? selectedCase.caseId : 'Case Details'}
            subtitle={
              selectedCase
                ? 'Non-identifying synthetic record'
                : 'Select a case from the list'
            }
            action={
              selectedCase && !editing ? (
                <button
                  type="button"
                  onClick={() => startEditing(selectedCase)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#D8D0C1] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F4C5C] hover:bg-[#FAF8F4]"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit
                </button>
              ) : undefined
            }
          />
          <div className="p-5">
            {!selectedCase ? (
              <EmptyState
                title="No case selected"
                description="Choose a maternal case on the left to view or update its details."
              />
            ) : editing ? (
              <form onSubmit={handleSaveEdit} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-[#15282B]">
                    Maternal Stage
                  </label>
                  <select
                    value={editStage}
                    onChange={(e) => setEditStage(e.target.value as MaternalStage)}
                    className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                  >
                    <option value="pregnancy">Pregnancy</option>
                    <option value="labour_delivery">Labour &amp; Delivery</option>
                    <option value="postpartum">Postpartum</option>
                    <option value="unknown">Stage Unclear</option>
                  </select>
                </div>

                {(editStage === 'pregnancy' || editStage === 'labour_delivery') && (
                  <div>
                    <label className="block font-semibold text-[#15282B]">
                      Gestational Week
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={45}
                      value={editWeek}
                      onChange={(e) => setEditWeek(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                )}

                {editStage === 'postpartum' && (
                  <div>
                    <label className="block font-semibold text-[#15282B]">
                      Postpartum Day
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={365}
                      value={editDay}
                      onChange={(e) => setEditDay(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-[#15282B]">
                    Case Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as CaseStatus)}
                    className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                  >
                    <option value="active_monitoring">Active Monitoring</option>
                    <option value="referral_in_progress">Referral in Progress</option>
                    <option value="follow_up_pending">Follow-up Pending</option>
                    <option value="follow_up_completed">Follow-up Completed</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#15282B]">
                    Assigned Worker
                  </label>
                  <input
                    type="text"
                    required
                    value={editWorker}
                    onChange={(e) => setEditWorker(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#15282B]">
                    Worker Role
                  </label>
                  <select
                    value={editRole}
                    onChange={(e) => setEditRole(e.target.value as WorkerRole)}
                    className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                  >
                    <option value="ASHA">ASHA</option>
                    <option value="ANM">ANM</option>
                    <option value="CHO">CHO</option>
                    <option value="Facility_Medical_Officer">
                      Facility Medical Officer
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-[#15282B]">
                    Intake Note
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={editConcern}
                    onChange={(e) => setEditConcern(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#D8D0C1] px-3 py-2 text-xs font-semibold text-[#52676B]"
                  >
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3743] disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <dl className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Stage</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {formatMaternalStage(selectedCase.maternalStage)}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Timing</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {formatCaseTiming(selectedCase)}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Case Status</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {formatCaseStatus(selectedCase.caseStatus)}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Age Band &amp; Parity</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {formatAgeBand(selectedCase.ageBand)} · {selectedCase.parityLabel}
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Assigned Worker</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {selectedCase.assignedWorker} ({selectedCase.workerRole})
                  </dd>
                </div>
                <div className="flex justify-between border-b border-[#F3EFE6] pb-2">
                  <dt className="text-[#52676B]">Referral Relay</dt>
                  <dd className="font-semibold text-[#15282B]">
                    {formatReferralStage(selectedCase.referralStage)}
                  </dd>
                </div>
                <div className="pt-1">
                  <dt className="text-[#52676B]">Intake Note</dt>
                  <dd className="mt-1 rounded-xl bg-[#FAF8F4] p-3 text-[#15282B]">
                    {selectedCase.primaryConcern}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
