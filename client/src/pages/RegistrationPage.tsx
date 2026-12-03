import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, UserPlus } from 'lucide-react';
import type {
  AgeBand,
  MaternalCase,
  MaternalStage,
  WorkerRole,
} from '@motherly/shared';
import { createMaternalCase } from '../api/client';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { ErrorState } from '../components/ui/StateNotice';
import { formatCaseTiming, formatMaternalStage } from '../utils/formatters';

const STAGE_CARDS: { value: MaternalStage; label: string; hint: string }[] = [
  { value: 'pregnancy', label: 'Pregnancy', hint: 'Antenatal registration & week tracking' },
  { value: 'labour_delivery', label: 'Labour & Delivery', hint: 'Intrapartum monitoring' },
  { value: 'postpartum', label: 'Postpartum', hint: 'Postnatal day tracking (0–365)' },
  { value: 'unknown', label: 'Stage Unclear', hint: 'Requires worker verification' },
];

export function RegistrationPage() {
  const [maternalStage, setMaternalStage] = useState<MaternalStage>('pregnancy');
  const [gestationalWeek, setGestationalWeek] = useState<string>('28');
  const [postpartumDay, setPostpartumDay] = useState<string>('3');
  const [ageBand, setAgeBand] = useState<AgeBand>('25_29');
  const [parityLabel, setParityLabel] = useState<string>('Multigravida');
  const [assignedWorker, setAssignedWorker] = useState<string>('Worker A. (ASHA-04)');
  const [workerRole, setWorkerRole] = useState<WorkerRole>('ASHA');
  const [destinationFacility, setDestinationFacility] = useState<string>('');
  const [primaryConcern, setPrimaryConcern] = useState<string>('');
  const [customCaseId, setCustomCaseId] = useState<string>('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdCase, setCreatedCase] = useState<MaternalCase | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreatedCase(null);

    if (assignedWorker.trim().length < 2) {
      setError('Please enter an assigned healthcare worker reference.');
      return;
    }
    if (primaryConcern.trim().length < 3) {
      setError('Please enter a brief non-identifying intake note (at least 3 characters).');
      return;
    }

    let parsedWeek: number | null = null;
    if (
      (maternalStage === 'pregnancy' || maternalStage === 'labour_delivery') &&
      gestationalWeek.trim() !== ''
    ) {
      const n = Number(gestationalWeek);
      if (!Number.isInteger(n) || n < 1 || n > 45) {
        setError('Gestational week must be a whole number between 1 and 45.');
        return;
      }
      parsedWeek = n;
    }

    let parsedDay: number | null = null;
    if (maternalStage === 'postpartum' && postpartumDay.trim() !== '') {
      const n = Number(postpartumDay);
      if (!Number.isInteger(n) || n < 0 || n > 365) {
        setError('Postpartum day must be a whole number between 0 and 365.');
        return;
      }
      parsedDay = n;
    }

    setSubmitting(true);
    try {
      const result = await createMaternalCase({
        ...(customCaseId.trim() ? { caseId: customCaseId.trim().toUpperCase() } : {}),
        maternalStage,
        gestationalWeek: parsedWeek,
        postpartumDay: parsedDay,
        ageBand,
        parityLabel: parityLabel.trim() || 'Not specified',
        assignedWorker: assignedWorker.trim(),
        workerRole,
        primaryConcern: primaryConcern.trim(),
        destinationFacility: destinationFacility.trim() || null,
      });
      setCreatedCase(result);
      setPrimaryConcern('');
      setCustomCaseId('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register maternal case.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
              Maternal Registration
            </h1>
            <Badge variant="sage">Synthetic Data Only</Badge>
          </div>
          <p className="mt-1 text-sm text-[#52676B]">
            Register a non-identifying synthetic maternal case (`MTH-XXXX`) and assign a
            frontline healthcare worker.
          </p>
        </div>

        <Link
          to="/cases"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E4DDD0] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F4C5C] transition hover:bg-[#FAF8F4]"
        >
          View All Cases
        </Link>
      </div>

      {/* Privacy Guardrail Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#C6DDD3] bg-[#E7F0EC] px-4 py-3 text-xs text-[#24483C]">
        <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#2F5D4E]" />
        <div>
          <strong>Privacy Guardrail:</strong> Never enter real patient names, phone
          numbers, Aadhaar IDs, or home addresses. Cases are stored in SQLite with
          synthetic identifiers only.
        </div>
      </div>

      {error && <ErrorState title="Registration Error" message={error} />}

      {createdCase && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-2xl border border-[#C6DDD3] bg-white p-5 shadow-xs sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#5F8D7E]" />
            <div>
              <h2 className="text-sm font-bold text-[#15282B]">
                Registered Synthetic Case {createdCase.caseId}
              </h2>
              <p className="mt-0.5 text-xs text-[#52676B]">
                {formatMaternalStage(createdCase.maternalStage)} ·{' '}
                {formatCaseTiming(createdCase)} · Assigned to {createdCase.assignedWorker}
              </p>
            </div>
          </div>
          <Link
            to="/cases"
            className="inline-flex items-center justify-center rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0A3743]"
          >
            Open Maternal Cases
          </Link>
        </div>
      )}

      <Card>
        <CardHeader
          title="Case Intake Form"
          subtitle="Select maternal stage to display relevant gestational or postpartum timing fields."
        />
        <form onSubmit={handleSubmit} className="space-y-6 p-5">
          {/* Stage Selection */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#52676B]">
              Maternal Stage
            </label>
            <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {STAGE_CARDS.map((card) => {
                const selected = maternalStage === card.value;
                return (
                  <button
                    key={card.value}
                    type="button"
                    onClick={() => setMaternalStage(card.value)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-[#0F4C5C] bg-[#E6F1F3] ring-1 ring-[#0F4C5C]'
                        : 'border-[#E4DDD0] bg-[#FAF8F4] hover:border-[#5F8D7E]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#15282B]">
                      {card.label}
                    </div>
                    <div className="mt-1 text-[11px] text-[#52676B]">{card.hint}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stage-specific & Non-identifying Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(maternalStage === 'pregnancy' || maternalStage === 'labour_delivery') && (
              <div>
                <label
                  htmlFor="gestationalWeek"
                  className="block text-xs font-semibold text-[#15282B]"
                >
                  Gestational Week (optional, 1–45)
                </label>
                <input
                  id="gestationalWeek"
                  type="number"
                  min={1}
                  max={45}
                  value={gestationalWeek}
                  onChange={(e) => setGestationalWeek(e.target.value)}
                  placeholder="e.g. 32"
                  className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
                />
              </div>
            )}

            {maternalStage === 'postpartum' && (
              <div>
                <label
                  htmlFor="postpartumDay"
                  className="block text-xs font-semibold text-[#15282B]"
                >
                  Postpartum Day (optional, 0–365)
                </label>
                <input
                  id="postpartumDay"
                  type="number"
                  min={0}
                  max={365}
                  value={postpartumDay}
                  onChange={(e) => setPostpartumDay(e.target.value)}
                  placeholder="e.g. 3"
                  className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="ageBand"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Age Band (non-identifying)
              </label>
              <select
                id="ageBand"
                value={ageBand}
                onChange={(e) => setAgeBand(e.target.value as AgeBand)}
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              >
                <option value="under_20">Under 20</option>
                <option value="20_24">20–24 years</option>
                <option value="25_29">25–29 years</option>
                <option value="30_34">30–34 years</option>
                <option value="35_plus">35+ years</option>
                <option value="unknown">Not specified</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="parityLabel"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Parity Context
              </label>
              <select
                id="parityLabel"
                value={parityLabel}
                onChange={(e) => setParityLabel(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              >
                <option value="Primigravida">Primigravida (First pregnancy)</option>
                <option value="Multigravida">Multigravida</option>
                <option value="Not specified">Not specified</option>
              </select>
            </div>
          </div>

          {/* Worker Assignment */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label
                htmlFor="assignedWorker"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Assigned Healthcare Worker *
              </label>
              <input
                id="assignedWorker"
                type="text"
                required
                value={assignedWorker}
                onChange={(e) => setAssignedWorker(e.target.value)}
                placeholder="e.g. Worker A. (ASHA-04)"
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="workerRole"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Worker Role *
              </label>
              <select
                id="workerRole"
                value={workerRole}
                onChange={(e) => setWorkerRole(e.target.value as WorkerRole)}
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              >
                <option value="ASHA">ASHA</option>
                <option value="ANM">ANM</option>
                <option value="CHO">CHO</option>
                <option value="Facility_Medical_Officer">Facility Medical Officer</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="customCaseId"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Synthetic Case ID (optional)
              </label>
              <input
                id="customCaseId"
                type="text"
                value={customCaseId}
                onChange={(e) => setCustomCaseId(e.target.value)}
                placeholder="Auto-generated (MTH-2026-XXX)"
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div>
              <label
                htmlFor="primaryConcern"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Non-Diagnostic Intake Note *
              </label>
              <textarea
                id="primaryConcern"
                rows={3}
                required
                value={primaryConcern}
                onChange={(e) => setPrimaryConcern(e.target.value)}
                placeholder="Describe non-identifying visit context or reported symptoms (no diagnosis)."
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="destinationFacility"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Linked Facility (optional, simulated)
              </label>
              <input
                id="destinationFacility"
                type="text"
                value={destinationFacility}
                onChange={(e) => setDestinationFacility(e.target.value)}
                placeholder="e.g. Block PHC Labour Room (Simulated)"
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white px-3.5 py-2 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#EFEAE0] pt-4">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0A3743] disabled:opacity-50"
            >
              <UserPlus className="h-4 w-4" />
              {submitting ? 'Saving Case...' : 'Register Maternal Case'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
