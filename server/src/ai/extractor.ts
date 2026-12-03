import {
  AiExtractionResultSchema,
  SYMPTOM_CATALOG,
  type AiExtractionResult,
  type ExtractSymptomsInput,
  type ExtractedSymptomCandidate,
  type MaternalStage,
  type SymptomPolarity,
} from '@motherly/shared';
import type { AppConfig } from '../config/env.js';

interface SymptomPattern {
  code: string;
  patterns: RegExp[];
}

const SYMPTOM_PATTERNS: SymptomPattern[] = [
  {
    code: 'vaginal_bleeding_heavy',
    patterns: [
      /heavy\s+(?:vaginal\s+)?bleeding/i,
      /soaking\s+pads?/i,
      /bleeding\s+heavily/i,
      /അമിത\s*രക്തസ്രാവം/u,
      /കനത്ത\s*രക്തസ്രാവം/u,
      /ധാരാളം\s*രക്തം/u,
      /ज्यादा\s*खून/u,
      /अधिक\s*रक्तस्राव/u,
      /तेज\s*ब्लीडिंग/u,
      /भारी\s*ब्लीडिंग/u,
    ],
  },
  {
    code: 'vaginal_bleeding_any_pregnancy',
    patterns: [
      /(?:vaginal\s+)?bleeding/i,
      /spotting/i,
      /രക്തസ്രാവം/u,
      /രക്തം\s*പോകുന്നു/u,
      /खून\s*(?:आ|बह|जा)/u,
      /रक्तस्राव/u,
      /ब्लीडिंग/u,
    ],
  },
  {
    code: 'convulsions_fits',
    patterns: [
      /convulsions?/i,
      /seizures?/i,
      /\bfits\b/i,
      /അപസ്മാരം/u,
      /വിറയൽ/u,
      /दौरे/u,
      /झटके/u,
      /मिर्गी/u,
    ],
  },
  {
    code: 'severe_headache_blurred_vision',
    patterns: [
      /severe\s+headache/i,
      /blurred\s+vision/i,
      /headache/i,
      /കഠിനമായ\s*തലവേദന/u,
      /കാഴ്ച\s*മങ്ങ/u,
      /തലവേദന/u,
      /तेज\s*सिरदर्द/u,
      /सिर\s*दर्द/u,
      /धुंधला\s*दिख/u,
    ],
  },
  {
    code: 'unconscious_or_lethargic',
    patterns: [
      /unconscious/i,
      /faint(?:ed|ing)?/i,
      /difficult\s+to\s+wake/i,
      /ബോധം\s*കെട്ട/u,
      /ബോധക്ഷയം/u,
      /बेहोश/u,
      /होश\s*नहीं/u,
    ],
  },
  {
    code: 'difficulty_breathing',
    patterns: [
      /difficulty\s+breathing/i,
      /shortness\s+of\s+breath/i,
      /breathless(?:ness)?/i,
      /ശ്വാസം\s*മുട്ട/u,
      /സാസ്\s*ലെനെ/u,
      /सांस\s*(?:लेने\s*में\s*तकलीफ|फूल)/u,
    ],
  },
  {
    code: 'severe_abdominal_pain',
    patterns: [
      /severe\s+abdominal\s+pain/i,
      /severe\s+stomach\s+pain/i,
      /abdominal\s+pain/i,
      /കഠിനമായ\s*വയറുവേദന/u,
      /വയറുവേദന/u,
      /तेज\s*पेट\s*दर्द/u,
      /पेट\s*में\s*(?:तेज\s*)?दर्द/u,
    ],
  },
  {
    code: 'high_fever',
    patterns: [
      /high\s+fever/i,
      /\bfever\b/i,
      /കടുത്ത\s*പനി/u,
      /പനി/u,
      /तेज\s*बुखार/u,
      /बुखार/u,
    ],
  },
  {
    code: 'reduced_fetal_movement',
    patterns: [
      /reduced\s+fetal\s+movement/i,
      /baby\s+(?:not|stopped|less)\s+moving/i,
      /decreased\s+movement/i,
      /കുഞ്ഞിന്റെ\s*അനക്കം\s*കുറ/u,
      /അനക്കം\s*ഇല്ല/u,
      /बच्चे\s*की\s*हलचल\s*कम/u,
      /हलचल\s*नहीं/u,
    ],
  },
  {
    code: 'water_broke_no_contractions',
    patterns: [
      /water\s+broke/i,
      /leaking\s+fluid/i,
      /വെള്ളം\s*പൊട്ടി/u,
      /पानी\s*(?:की\s*थैली|बहा)/u,
    ],
  },
  {
    code: 'prolonged_labour',
    patterns: [
      /prolonged\s+labou?r/i,
      /labou?r\s+(?:for\s+)?(?:more\s+than\s+)?12\s+hours/i,
      /ദീർഘനേരത്തെ\s*പ്രസവവേദന/u,
      /लंबे\s*समय\s*से\s*प्रसव/u,
    ],
  },
  {
    code: 'retained_placenta',
    patterns: [
      /retained\s+placenta/i,
      /placenta\s+not\s+delivered/i,
      /മറുപിള്ള\s*പുറത്തുവന്നിട്ടില്ല/u,
      /नाल\s*(?:नहीं\s*निकली|अटकी)/u,
    ],
  },
  {
    code: 'foul_smelling_discharge',
    patterns: [
      /foul[- ]smelling\s+(?:vaginal\s+)?discharge/i,
      /bad\s+smell\s+discharge/i,
      /ദുർഗന്ധമുള്ള\s*സ്രവം/u,
      /बदबूदार\s*स्राव/u,
    ],
  },
  {
    code: 'calf_pain_swelling',
    patterns: [
      /calf\s+pain/i,
      /leg\s+swelling/i,
      /കാലിൽ\s*വേദന/u,
      /पैर\s*में\s*(?:सूजन|दर्द)/u,
    ],
  },
  {
    code: 'facial_hand_swelling',
    patterns: [
      /(?:face|facial|hands?)\s+swelling/i,
      /swelling\s+of\s+(?:face|hands)/i,
      /മുഖത്തും\s*കൈകളിലും\s*നീര്/u,
      /चेहरे\s*(?:या\s*हाथों\s*)?पर\s*सूजन/u,
    ],
  },
];

const NEGATION_CUES = [
  /\bno\b/i,
  /\bnot\b/i,
  /\bdenies?\b/i,
  /\bwithout\b/i,
  /\babsent\b/i,
  /\bnone\b/i,
  /ഇല്ല/u,
  /അല്ല/u,
  /नहीं/u,
  /नही/u,
  /बिना/u,
];

const UNCERTAINTY_CUES = [
  /\bmaybe\b/i,
  /\bunsure\b/i,
  /\bnot\s+sure\b/i,
  /\bpossibly\b/i,
  /\bmight\s+be\b/i,
  /\bunclear\b/i,
  /\bthink\s+so\b/i,
  /ഉറപ്പില്ല/u,
  /തോന്നുന്നു/u,
  /സംശയം/u,
  /शायद/u,
  /पता\s*नहीं/u,
  /लगता\s*है/u,
  /हो\s*सकता/u,
];

function detectLanguage(text: string, requested: ExtractSymptomsInput['language']): 'en' | 'ml' | 'hi' {
  if (requested === 'en' || requested === 'ml' || requested === 'hi') {
    return requested;
  }
  if (/[\u0D00-\u0D7F]/u.test(text)) return 'ml';
  if (/[\u0900-\u097F]/u.test(text)) return 'hi';
  return 'en';
}

function detectStage(text: string): { stage: MaternalStage; evidence?: string } {
  if (
    /postpartum|after\s+delivery|after\s+birth|postnatal|day\s+\d+\s+after|പ്രസവശേഷം|പ്രസവിച്ച|डिलीवरी\s*के\s*बाद|प्रसव\s*के\s*बाद/iu.test(
      text
    )
  ) {
    return { stage: 'postpartum', evidence: 'Postpartum / post-delivery context detected' };
  }
  if (
    /in\s+labou?r|contractions|active\s+labou?r|delivery\s+pain|പ്രസവവേദന|प्रसव\s*पीड़ा|लेबर/iu.test(
      text
    )
  ) {
    return { stage: 'labour_delivery', evidence: 'Labour / delivery context detected' };
  }
  if (
    /pregnan(?:t|cy)|weeks?\s+(?:pregnant|gestation)|antenatal|ഗർഭിണി|ഗർഭാവസ്ഥ|गर्भवती|गर्भावस्था|महीने\s*का\s*गर्भ/iu.test(
      text
    )
  ) {
    return { stage: 'pregnancy', evidence: 'Pregnancy / antenatal context detected' };
  }
  return { stage: 'unknown' };
}

function detectOnset(text: string): string | undefined {
  const match =
    /(?:since\s+(?:morning|yesterday|last\s+night|\d+\s+(?:hours?|days?))|for\s+\d+\s+(?:hours?|days?)|today|yesterday|ഇന്ന്|ഇന്നലെ|രാവിലെ|आज|कल|सुबह\s*से|\d+\s*(?:घंटे|दिन)\s*से)/iu.exec(
      text
    );
  return match ? match[0] : undefined;
}

function splitClauses(text: string): string[] {
  return text
    .split(/[.;,।\n]+|\b(?:but|and|also|however|പക്ഷേ|എന്നാൽ|लेकिन|और)\b/iu)
    .map((c) => c.trim())
    .filter(Boolean);
}

function runFallbackExtraction(input: ExtractSymptomsInput): AiExtractionResult {
  const detectedLanguage = detectLanguage(input.text, input.language);
  const { stage, evidence } = detectStage(input.text);
  const onsetSummary = detectOnset(input.text);
  const clauses = splitClauses(input.text);
  const uncertaintyFlags: string[] = [];

  if (stage === 'unknown') {
    uncertaintyFlags.push('Maternal stage not clearly stated in text.');
  }

  const extractedByCode = new Map<string, ExtractedSymptomCandidate>();
  const labelMap = new Map(SYMPTOM_CATALOG.map((s) => [s.code, s.label]));

  for (const clause of clauses) {
    const hasNegation = NEGATION_CUES.some((rx) => rx.test(clause));
    const hasUncertainty = UNCERTAINTY_CUES.some((rx) => rx.test(clause));

    for (const sp of SYMPTOM_PATTERNS) {
      // Avoid double-matching heavy bleeding as general pregnancy bleeding in the same clause
      if (
        sp.code === 'vaginal_bleeding_any_pregnancy' &&
        extractedByCode.has('vaginal_bleeding_heavy')
      ) {
        continue;
      }
      const hit = sp.patterns.find((rx) => rx.test(clause));
if (!hit) continue;

// "Water broke without contractions" confirms water breaking.
// The word "without" describes the absence of contractions,
// not the absence of water breaking.
const positiveClinicalPhrase =
  (sp.code === 'water_broke_no_contractions' &&
    /\bwater\s+broke\s+without\s+contractions\b/i.test(clause)) ||
  (sp.code === 'prolonged_labour' &&
    /\bprolonged\s+labou?r\b.*\b(?:without|no)\s+progress\b/i.test(clause)) ||
  (sp.code === 'retained_placenta' &&
    /\bplacenta\s+not\s+delivered\b/i.test(clause));

let polarity: SymptomPolarity = 'present';
if (hasUncertainty) {
  polarity = 'uncertain';
  uncertaintyFlags.push(`Uncertain report for ${labelMap.get(sp.code) ?? sp.code}`);
} else if (hasNegation && !positiveClinicalPhrase) {
  polarity = 'denied';
}

      // Preserve 'present' or 'uncertain' over 'denied' if multiple clauses mention same symptom
      const existing = extractedByCode.get(sp.code);
      if (!existing || existing.polarity === 'denied') {
        extractedByCode.set(sp.code, {
          code: sp.code,
          label: labelMap.get(sp.code) ?? sp.code,
          polarity,
          evidencePhrase: clause.slice(0, 140),
          ...(onsetSummary ? { onset: onsetSummary } : {}),
        });
      }
    }
  }

  return AiExtractionResultSchema.parse({
    extractorMode: 'demo_fallback',
    providerLabel: 'Demo Fallback Extractor (No LLM API Key Configured)',
    detectedLanguage,
    rawText: input.text,
    maternalStage: stage,
    ...(evidence ? { stageEvidence: evidence } : {}),
    ...(onsetSummary ? { onsetSummary } : {}),
    uncertaintyFlags: Array.from(new Set(uncertaintyFlags)),
    extractedSymptoms: Array.from(extractedByCode.values()),
    disclaimer:
      'Layer A Extraction Only: AI never determines clinical urgency or diagnosis. Healthcare-worker confirmation is required before running deterministic DangerSign rules.',
  });
}

async function callOptionalLlm(
  input: ExtractSymptomsInput,
  config: AppConfig
): Promise<AiExtractionResult | null> {
  const catalogList = SYMPTOM_CATALOG.map((s) => `${s.code}: ${s.label}`).join('\n');
  const systemPrompt = `You are Layer A clinical symptom extractor for MOTHERLY.
Convert the input (English, Malayalam, or Hindi) into JSON matching:
{
  "detectedLanguage": "en" | "ml" | "hi",
  "maternalStage": "pregnancy" | "labour_delivery" | "postpartum" | "unknown",
  "stageEvidence": string | undefined,
  "onsetSummary": string | undefined,
  "uncertaintyFlags": string[],
  "extractedSymptoms": [{ "code": string, "label": string, "polarity": "present" | "denied" | "uncertain", "evidencePhrase": string, "onset"?: string }]
}
Rules:
- ONLY use symptom codes from this catalog:\n${catalogList}
- Distinguish present, explicitly denied, and uncertain symptoms.
- NEVER assign clinical urgency, diagnose diseases, or recommend medicines.
- Return valid JSON only.`;

  if (config.AI_PROVIDER_MODE === 'gemini' && config.GEMINI_API_KEY) {
    const model = config.AI_MODEL || 'gemini-2.0-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(config.GEMINI_API_KEY)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\nInput text:\n${input.text}` }],
          },
        ],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const rawJson = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawJson) return null;
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    return AiExtractionResultSchema.parse({
      ...parsed,
      extractorMode: 'llm_provider',
      providerLabel: `Gemini (${model})`,
      rawText: input.text,
      disclaimer:
        'Layer A Extraction Only: AI never determines clinical urgency or diagnosis. Healthcare-worker confirmation is required before running deterministic DangerSign rules.',
    });
  }

  if (config.AI_PROVIDER_MODE === 'openai' && config.OPENAI_API_KEY) {
    const model = config.AI_MODEL || 'gpt-4o-mini';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: input.text },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawJson = data.choices?.[0]?.message?.content;
    if (!rawJson) return null;
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    return AiExtractionResultSchema.parse({
      ...parsed,
      extractorMode: 'llm_provider',
      providerLabel: `OpenAI (${model})`,
      rawText: input.text,
      disclaimer:
        'Layer A Extraction Only: AI never determines clinical urgency or diagnosis. Healthcare-worker confirmation is required before running deterministic DangerSign rules.',
    });
  }

  return null;
}

export async function extractSymptoms(
  input: ExtractSymptomsInput,
  config: AppConfig
): Promise<AiExtractionResult> {
  if (config.AI_PROVIDER_MODE !== 'fallback') {
    try {
      const llmResult = await callOptionalLlm(input, config);
      if (llmResult) return llmResult;
    } catch {
      // Fall back safely to deterministic multilingual extractor
    }
  }
  return runFallbackExtraction(input);
}
