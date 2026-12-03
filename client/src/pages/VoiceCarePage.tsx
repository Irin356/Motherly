import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Languages,
  Sparkles,
} from 'lucide-react';
import type {
  AiExtractionResult,
  ClinicalAssessmentRecord,
  LanguageCode,
  MaternalCase,
  MaternalStage,
  SymptomPolarity,
} from '@motherly/shared';
import {
  evaluateDangerSignsApi,
  extractSymptomsApi,
  listMaternalCases,
} from '../api/client';
import { Badge, UrgencyBadge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { ErrorState } from '../components/ui/StateNotice';
import { formatMaternalStage } from '../utils/formatters';

const SAMPLE_INPUTS: { label: string; lang: LanguageCode; text: string }[] = [
  {
    label: 'English (Pregnancy + Negation)',
    lang: 'en',
    text: 'Mother is 30 weeks pregnant. Severe headache and blurred vision since morning, but no vaginal bleeding and no fever.',
  },
  {
    label: 'Malayalam (Postpartum)',
    lang: 'ml',
    text: 'പ്രസവശേഷം ഇന്ന് രാവിലെ മുതൽ അമിത രക്തസ്രാവം ഉണ്ട്. പനി ഇല്ല, തലവേദന ഉറപ്പില്ല.',
  },
  {
    label: 'Hindi (Pregnancy + Uncertainty)',
    lang: 'hi',
    text: '32 सप्ताह गर्भवती है। सुबह से तेज सिरदर्द है, बुखार नहीं है, शायद बच्चे की हलचल कम लग रही है।',
  },
];

export function VoiceCarePage() {
  const [cases, setCases] = useState<MaternalCase[]>([]);
  const [caseId, setCaseId] = useState<string>('');
  const [language, setLanguage] = useState<LanguageCode>('auto');
  const [text, setText] = useState<string>(SAMPLE_INPUTS[0].text);

  const [extracting, setExtracting] = useState(false);
  const [extraction, setExtraction] = useState<AiExtractionResult | null>(null);

  // Layer B: Worker-confirmed editable state
  const [confirmedStage, setConfirmedStage] = useState<MaternalStage>('unknown');
  const [confirmedPolarities, setConfirmedPolarities] = useState<
    Record<string, SymptomPolarity>
  >({});

  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState<ClinicalAssessmentRecord | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listMaternalCases()
      .then((res) => setCases(res.cases))
      .catch(() => {});
  }, []);

  const handleExtract = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setEvaluation(null);
    setExtracting(true);

    try {
      const res = await extractSymptomsApi({
        text,
        language,
        ...(caseId ? { caseId } : {}),
      });
      setExtraction(res);
      setConfirmedStage(res.maternalStage);
      const map: Record<string, SymptomPolarity> = {};
      for (const s of res.extractedSymptoms) {
        map[s.code] = s.polarity;
      }
      setConfirmedPolarities(map);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed.');
    } finally {
      setExtracting(false);
    }
  };

  const handleConfirmAndEvaluate = async () => {
    if (!extraction) return;
    setError(null);
    setEvaluating(true);
    try {
      const symptomsPayload = Object.entries(confirmedPolarities).map(
        ([code, polarity]) => ({ code, polarity })
      );
      const evalRes = await evaluateDangerSignsApi({
        ...(caseId ? { caseId } : {}),
        maternalStage: confirmedStage,
        symptoms: symptomsPayload,
        workerNotes: `Confirmed from AI VoiceCare (${extraction.detectedLanguage.toUpperCase()})`,
      });
      setEvaluation(evalRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Clinical rule evaluation failed.');
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-[#15282B]">
            AI VoiceCare — Multilingual Symptom Capture
          </h1>
          <Badge variant="teal">Layer A Extraction + Layer B Confirmation</Badge>
        </div>
        <p className="mt-1 text-sm text-[#52676B]">
          Enter symptom notes in English, Malayalam, or Hindi. AI extracts structured
          findings only; healthcare-worker confirmation is required before Layer C
          DangerSign rules run.
        </p>
      </div>

      {error && <ErrorState title="VoiceCare Error" message={error} />}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Layer A Input */}
        <Card>
          <CardHeader
            title="Step 1 (Layer A): Multilingual Narrative Input"
            subtitle="Supports English, Malayalam (മലയാളം), and Hindi (हिन्दी)"
          />
          <form onSubmit={handleExtract} className="space-y-4 p-5">
            <div className="flex flex-wrap gap-2">
              {SAMPLE_INPUTS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setText(sample.text);
                    setLanguage(sample.lang);
                  }}
                  className="rounded-lg border border-[#D8D0C1] bg-[#FAF8F4] px-2.5 py-1 text-[11px] font-medium text-[#0F4C5C] hover:bg-[#E6F1F3]"
                >
                  {sample.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#15282B]">
                  Link Synthetic Case (optional)
                </label>
                <select
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                >
                  <option value="">Standalone Intake</option>
                  {cases.map((c) => (
                    <option key={c.caseId} value={c.caseId}>
                      {c.caseId} · {formatMaternalStage(c.maternalStage)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#15282B]">
                  Input Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                  className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                >
                  <option value="auto">Auto-Detect (EN / ML / HI)</option>
                  <option value="en">English</option>
                  <option value="ml">Malayalam (മലയാളം)</option>
                  <option value="hi">Hindi (हिन्दी)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="voicecare-text"
                className="block text-xs font-semibold text-[#15282B]"
              >
                Symptom Narrative (Editable Transcript)
              </label>
              <textarea
                id="voicecare-text"
                rows={4}
                required
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Describe maternal symptoms, timing, and stage in English, Malayalam, or Hindi..."
                className="mt-1.5 w-full rounded-xl border border-[#D8D0C1] bg-white p-3 text-sm text-[#15282B] focus:border-[#0F4C5C] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={extracting}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0A3743] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                {extracting ? 'Extracting...' : 'Extract Structured Findings'}
              </button>
            </div>
          </form>
        </Card>

        {/* Layer B Human Confirmation */}
        <Card>
          <CardHeader
            title="Step 2 (Layer B): Healthcare-Worker Confirmation"
            subtitle="Verify stage and symptom polarities before deterministic rule evaluation."
          />
          <div className="space-y-4 p-5">
            {!extraction ? (
              <p className="text-xs text-[#52676B]">
                Run extraction on the left to review detected language, maternal stage,
                onset, negation, and uncertainty flags.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F4C5C]">
                    <Languages className="h-4 w-4" />
                    {extraction.providerLabel}
                  </span>
                  <Badge variant="ivory">
                    {`Detected: ${extraction.detectedLanguage.toUpperCase()}`}
                  </Badge>
                </div>

                <p className="text-[11px] text-[#52676B]">{extraction.disclaimer}</p>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#15282B]">
                      Confirm Maternal Stage
                    </label>
                    <select
                      value={confirmedStage}
                      onChange={(e) =>
                        setConfirmedStage(e.target.value as MaternalStage)
                      }
                      className="mt-1 w-full rounded-xl border border-[#D8D0C1] bg-white px-3 py-2 text-sm"
                    >
                      <option value="pregnancy">Pregnancy</option>
                      <option value="labour_delivery">Labour &amp; Delivery</option>
                      <option value="postpartum">Postpartum</option>
                      <option value="unknown">Stage Unclear</option>
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#15282B]">
                      Detected Onset / Timing
                    </span>
                    <div className="mt-1 rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] px-3 py-2 text-sm text-[#15282B]">
                      {extraction.onsetSummary ?? 'Not specified'}
                    </div>
                  </div>
                </div>

                {extraction.uncertaintyFlags.length > 0 && (
                  <div className="rounded-xl border border-[#F4DDA9] bg-[#FEF6E6] p-3 text-xs text-[#8F5A0B]">
                    <strong>Uncertainty Flags:</strong>{' '}
                    {extraction.uncertaintyFlags.join(' · ')}
                  </div>
                )}

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#15282B]">
                    Extracted Symptoms ({extraction.extractedSymptoms.length})
                  </div>
                  {extraction.extractedSymptoms.length === 0 ? (
                    <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-3 text-xs text-[#52676B]">
                      No catalog symptoms matched automatically. You can still confirm
                      and evaluate in DangerSign Engine.
                    </div>
                  ) : (
                    extraction.extractedSymptoms.map((item) => {
                      const current = confirmedPolarities[item.code] ?? item.polarity;
                      return (
                        <div
                          key={item.code}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-[#E4DDD0] bg-white p-3 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="text-xs font-semibold text-[#15282B]">
                              {item.label}
                            </div>
                            <div className="text-[11px] text-[#52676B]">
                              &ldquo;{item.evidencePhrase}&rdquo;
                            </div>
                          </div>
                          <select
                            aria-label={`Confirm polarity for ${item.label}`}
                            value={current}
                            onChange={(e) =>
                              setConfirmedPolarities((prev) => ({
                                ...prev,
                                [item.code]: e.target.value as SymptomPolarity,
                              }))
                            }
                            className="rounded-lg border border-[#D8D0C1] bg-[#FAF8F4] px-2.5 py-1 text-xs font-semibold text-[#15282B]"
                          >
                            <option value="present">Present</option>
                            <option value="denied">Denied</option>
                            <option value="uncertain">Uncertain</option>
                            <option value="not_reported">Not Reported</option>
                          </select>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex justify-end border-t border-[#EFEAE0] pt-3">
                  <button
                    type="button"
                    onClick={handleConfirmAndEvaluate}
                    disabled={evaluating}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#5F8D7E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4B7567] disabled:opacity-50"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {evaluating
                      ? 'Evaluating...'
                      : 'Confirm & Run DangerSign Rules'}
                  </button>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>

      {/* Layer C Evaluation Output */}
      {evaluation && (
        <Card>
          <CardHeader
            title="Step 3 (Layer C): Deterministic DangerSign Evaluation"
            subtitle={`Protocol ${evaluation.protocolVersion} · Assessment ${evaluation.assessmentId}`}
            action={<UrgencyBadge urgency={evaluation.overallUrgency} />}
          />
          <div className="space-y-4 p-5 text-xs">
            {evaluation.emergencyBannerRequired ? (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-[#F6C8C1] bg-[#FDF0EE] p-4 text-[#8A2619]"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#DC5442]" />
                <div>
                  <div className="font-bold">Immediate Emergency Action</div>
                  <p className="mt-1">{evaluation.summaryNotice}</p>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#E4DDD0] bg-[#FAF8F4] p-4 text-[#15282B]">
                {evaluation.summaryNotice}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-[#52676B]">
                Matched Rules:{' '}
                <strong>
                  {evaluation.matchedRules.map((r) => r.ruleId).join(', ') || 'None'}
                </strong>
              </div>
              <Link
                to="/referral"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0A3743]"
              >
                Proceed to Smart Referral
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
