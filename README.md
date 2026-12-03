# MOTHERLY — From First Signs to Timely Care

**An AI-assisted maternal danger-sign identification and referral-coordination prototype.**

> **Hackathon Prototype Notice:** MOTHERLY is an early-stage clinical workflow and referral-coordination prototype developed for hackathon evaluation. It is not a clinically validated medical device. It uses synthetic maternal scenarios for demonstration and evaluation. It does not diagnose diseases, prescribe medication, or declare a mother "100% safe". It must not replace qualified healthcare professionals or established emergency-care pathways.

## 1. The Problem

Pregnancy, labour, delivery and the postpartum period can involve warning signs that require timely assessment and referral. However, identifying these signs is only one part of the challenge. Information must also be interpreted, documented, communicated and transferred between frontline healthcare workers and receiving facilities.

Frontline maternal healthcare workers, including ASHA workers, ANMs and CHOs, may need to manage symptom reports expressed in different languages and varying levels of detail. Incomplete symptom descriptions, misunderstood negations, uncertainty and fragmented referral communication can make coordination more difficult.

**Who experiences this problem?**

- Pregnant and postpartum women who need timely recognition and escalation of warning signs.
- Frontline healthcare workers who collect maternal health information and coordinate referrals.
- Receiving healthcare facilities that need structured referral information.
- Caregivers who need visibility into referral and postnatal follow-up progress.

MOTHERLY explores how structured symptom extraction, deterministic clinical rules and referral coordination can support this workflow.

## 2. What MOTHERLY Does

MOTHERLY converts maternal symptom narratives into structured information and helps organize the subsequent referral workflow.

Its main capabilities include:

- Multilingual symptom intake for English, Malayalam and Hindi.
- Symptom extraction with explicit polarity: `present`, `denied`, `uncertain` and `not_reported`.
- Maternal-stage identification across pregnancy, labour/delivery and postpartum.
- Stage-aware, versioned deterministic danger-sign rules.
- Healthcare-worker confirmation before clinical evaluation.
- Structured referral summaries and referral lifecycle tracking.
- Handoff Guardian checks for referral completeness without delaying emergency referrals.
- Postnatal follow-up tracking and continuity-of-care history.
- Research Lab with a reproducible synthetic benchmark and model evaluation results.

## 3. Our Method

MOTHERLY follows a three-layer architecture that separates AI extraction from clinical decision logic.

### Layer A — AI-assisted symptom extraction

A configurable AI extractor structures the submitted maternal narrative into:

- Maternal stage.
- Symptom identifiers.
- Symptom polarity.
- Evidence phrases.
- Uncertainty and onset information.

A deterministic multilingual fallback extractor is available when an external AI provider is not configured.

The extraction layer does not assign clinical urgency, diagnose conditions or prescribe medication.

### Layer B — Human healthcare-worker confirmation

A healthcare worker reviews and confirms the extracted symptoms before the clinical rules engine evaluates them.

This separates automated text interpretation from clinical evaluation and provides an opportunity to correct extraction errors.

Missing information is not automatically interpreted as a denied symptom.

### Layer C — Deterministic clinical rules

The confirmed symptoms are evaluated against stage-specific, versioned rules referencing WHO and Indian MoHFW/NHM maternal-care guidance.

The engine produces an urgency category:

- `emergency_immediate`
- `urgent_same_day`
- `human_review_required`
- `routine_monitoring`

Positive emergency rules take priority. Uncertain symptoms and unclear maternal stages can require human review. AI confidence does not override deterministic emergency rules.

The engine does not diagnose or prescribe treatment.

### Referral and continuity workflow

After assessment, MOTHERLY supports structured referral documentation, referral-event tracking, simulated facility acknowledgement and postnatal follow-up management.

Handoff Guardian checks for missing referral information, but emergency referrals can proceed without waiting for optional administrative fields.

Facility acknowledgement and transport integrations are simulated in this prototype.

## 4. Architecture and Technology Stack

| Component | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Database | SQLite |
| ORM and migrations | Drizzle ORM |
| Validation | Zod |
| Charts | Recharts |
| Styling | Tailwind CSS |
| Icons | Lucide |
| Testing | Vitest |
| AI extraction | Configurable Gemini/OpenAI provider with deterministic fallback |

### Project structure

```text
Motherly/
├── client/
│   └── src/
│       ├── components/
│       └── pages/
├── server/
│   ├── src/
│   │   ├── ai/
│   │   ├── clinical/
│   │   ├── research/
│   │   ├── routes/
│   │   ├── db/
│   │   └── storage/
│   └── tests/
├── shared/
│   └── src/
├── docs/
│   ├── ARCHITECTURE.md
│   └── benchmark-results.json
├── AGENTS.md
├── package.json
└── README.md
```

The application uses typed repository interfaces with SQLite and Drizzle ORM, allowing the storage implementation to be replaced in a future deployment.

## 5. Evaluation

MOTHERLY includes a manually labelled synthetic regression benchmark to evaluate symptom extraction and referral-action alignment.

### Evaluation dataset

The benchmark contains 30 synthetic maternal scenarios.

| Dataset characteristic | Composition |
|---|---:|
| Pregnancy | 10 |
| Labour and delivery | 10 |
| Postpartum | 10 |
| English | 18 |
| Malayalam | 6 |
| Hindi | 6 |
| Positive emergency scenarios | 13 |
| Positive urgent scenarios | 5 |
| Negation scenarios | 5 |
| Uncertainty scenarios | 4 |
| Missing-information scenarios | 3 |

Each scenario contains a maternal stage, symptom identifiers, expected symptom polarity and expected referral urgency.

### Evaluation methodology

Three approaches are represented in the evaluator:

1. **Keyword-only baseline:** A simple keyword-matching approach that does not adequately model negation, uncertainty or stage-aware clinical rules.
2. **Configured external AI extractor:** An optional provider-based evaluation. It was not evaluated in the reported run because no external LLM API key was configured.
3. **MOTHERLY combined pipeline:** The deterministic multilingual fallback extractor followed by the existing stage-aware clinical rules engine.

The evaluator compares extracted symptoms and polarity against manually assigned labels and compares predicted referral urgency against the expected scenario labels.

Metrics include:

- **Precision:** Correct positive symptom predictions relative to all positive predictions.
- **Recall:** Correct positive symptom predictions relative to all expected positive labels.
- **Macro F1:** Unweighted average of F1 scores across the evaluated classes.
- **Negation accuracy:** Correct interpretation of explicitly denied symptoms.
- **Referral action accuracy:** Agreement between predicted and expected referral urgency.
- **Critical false negatives:** Scenarios where an expected emergency referral is missed or downgraded.

### Reported regression benchmark results

<escape>**Dataset:** `synthetic_regression_v1`  
**Scenarios:** 30</escape>

| Metric | Keyword baseline | MOTHERLY combined |
|---|---:|---:|
| Precision | 51.96% | 95.00% |
| Recall | 49.38% | 96.15% |
| Macro F1 | 45.83% | 100% |
| Negation accuracy | 0% | 94.44% |
| Referral action accuracy | 63.33% | 100% |
| Critical false negatives | 0 | 0 |

**External LLM evaluation:** Not evaluated. The external-provider result is unavailable because the benchmark was run in fallback mode. It is not a zero-performance measurement.

### Important evaluation qualification

The synthetic scenarios were used iteratively during development to identify and correct extraction failures, including false-negation errors involving water breaking without contractions, prolonged labour and retained placenta.

Therefore, this dataset is reported as a **synthetic regression benchmark**, not an independent held-out test set.

The reported 100% macro F1 and referral-action accuracy describe performance on these 30 regression scenarios only. They do not establish independent generalization, clinical accuracy or patient safety.

The complete machine-readable results are available in [`docs/benchmark-results.json`](./docs/benchmark-results.json).

## 6. Who Benefits, and Who Could Be Harmed?

### Who benefits?

- **Pregnant and postpartum women:** May benefit from more structured communication of reported warning signs and referral information.
- **ASHA workers, ANMs and CHOs:** May benefit from organized symptom documentation and a structured referral workflow.
- **Receiving healthcare facilities:** May receive clearer referral summaries and status information.
- **Caregivers:** May benefit from improved visibility into postnatal follow-up workflows.

These are intended benefits, not demonstrated clinical outcomes.

### Who could be harmed?

- **Mothers and babies:** Incorrect symptom extraction or missed danger signs could contribute to delayed referral. Incorrect urgency assignment could also create unnecessary concern or delay.
- **Healthcare workers:** Over-reliance on automated extraction or an incorrect system recommendation could affect judgement.
- **People using different dialects or language variations:** The extractor may misunderstand expressions, accents, abbreviations or culturally specific symptom descriptions.
- **Healthcare facilities:** Incorrect or incomplete referral information could increase workload and disrupt coordination.

### Risk-reduction measures

MOTHERLY separates AI extraction from deterministic rules, requires healthcare-worker confirmation, distinguishes denied symptoms from missing information and gives emergency rules priority.

These design choices reduce certain workflow risks but do not eliminate them. Clinical supervision and established emergency referral pathways remain essential.

## 7. Limitations

MOTHERLY is a hackathon prototype with important limitations:

1. **Synthetic evaluation data:** The benchmark contains only 30 manually authored scenarios and does not represent actual patient populations or clinical prevalence.
2. **No clinical validation:** No prospective study, clinician-led external validation or real-world deployment evaluation has been completed.
3. **Regression benchmark:** The same scenarios were used during iterative development, so the reported performance is not independent test performance.
4. **Limited multilingual coverage:** Eighteen English, six Malayalam and six Hindi scenarios cannot represent all regional expressions, dialects or communication patterns.
5. **External AI evaluation unavailable:** The reported benchmark used the deterministic fallback extractor. External Gemini/OpenAI performance was not measured.
6. **Simulated integrations:** Facility acknowledgement and transport coordination are demonstrations rather than live integrations.
7. **Prototype storage:** SQLite is used for local demonstration and is not a substitute for a production healthcare infrastructure.
8. **Clinical protocol limitations:** Rule coverage and source applicability require continuing review by qualified maternal healthcare professionals and relevant local authorities.

MOTHERLY must not be used to independently determine clinical care or delay emergency assessment.

## 8. What We Would Do With Another Month

With an additional month of development, we would focus on validating and strengthening the system rather than simply adding more features.

**Week 1 — Clinical review and protocol validation**
- Work with qualified maternal healthcare professionals to review symptom categories, stage-specific rules and referral actions.
- Verify source references and their applicability to local maternal-care workflows.
- Review false-positive and false-negative cases.

**Week 2 — Larger and more representative evaluation**
- Expand the synthetic dataset with additional scenarios and language variations.
- Have independent reviewers label the scenarios.
- Create a separate, untouched evaluation set.
- Evaluate extraction quality, negation handling and referral-action performance.

**Week 3 — Realistic workflow and integration testing**
- Test referral handoffs with representative healthcare-worker workflows.
- Explore secure facility acknowledgement and transport-service integrations.
- Improve accessibility and language coverage.

**Week 4 — Security, usability and supervised pilot preparation**
- Review privacy, access control and audit logging.
- Conduct usability testing with healthcare workers.
- Establish clinical oversight and safety procedures before considering any supervised pilot.

Any real-world evaluation would require appropriate approvals, safeguards and qualified clinical supervision.

## 9. Getting Started

### Prerequisites

- Node.js and npm.
- A Windows, macOS or Linux development environment.

### Installation

Clone the repository and open its root directory:

```bash
git clone <GITHUB-REPOSITORY-URL>
cd Motherly
```

Install the workspace dependencies:

```bash
npm install
```

Copy the environment example:

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS/Linux:**

```bash
cp .env.example .env
```

The default configuration uses the deterministic fallback extractor. External AI credentials are optional.

### Configuration

The server supports these environment settings:

| Variable | Purpose | Default |
|---|---|---|
| `PORT` | Express API port | `4000` |
| `NODE_ENV` | Application environment | `development` |
| `DATABASE_PATH` | SQLite database location | `./server/data/motherly.db` |
| `AI_PROVIDER_MODE` | `fallback`, `gemini` or `openai` | `fallback` |
| `GEMINI_API_KEY` | Optional Gemini API key | Not configured |
| `OPENAI_API_KEY` | Optional OpenAI API key | Not configured |
| `AI_MODEL` | Optional model selection | Provider default |

Keep API credentials server-side. Never commit `.env` or expose provider keys in frontend code.

### Run the application

Start the development servers:

```bash
npm run dev
```

Open the application:

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000

### Verification commands

Build all workspaces:

```bash
npm run build
```

Run TypeScript checks:

```bash
npm run typecheck
```

Run automated tests:

```bash
npm test
```

The latest reported test run completed with 20 passing tests across five test files.

## 10. Reproducing the Evaluation

The reported benchmark can be reproduced locally using the existing evaluator.

First, ensure the project dependencies are installed and the `.env` configuration is available.

Run the evaluator explicitly in fallback mode so that no external LLM API calls are required:

```bash
npx tsx -e "import('./server/src/config/env.ts').then(async (env) => { const evaluator = await import('./server/src/research/evaluator.ts'); const config = { ...env.loadConfig(), AI_PROVIDER_MODE: 'fallback' as const }; const report = await evaluator.runBenchmarkEvaluation(config); const fs = await import('node:fs'); fs.writeFileSync('docs/benchmark-results.json', JSON.stringify(report, null, 2)); console.log('Benchmark results saved.'); }).catch((error) => { console.error(error); process.exitCode = 1; });"
```

The command:
1. Loads the application configuration.
2. Forces deterministic fallback mode.
3. Evaluates the fixed 30-scenario synthetic regression dataset.
4. Calculates the benchmark metrics.
5. Saves the results to `docs/benchmark-results.json`.

The evaluator does not require an external Gemini or OpenAI API key in fallback mode.

To inspect the saved results, open:

```text
docs/benchmark-results.json
```

The benchmark results should be interpreted using the evaluation qualifications and limitations described above.

## 11. Project Documentation

- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — architecture and implementation overview.
- [`docs/benchmark-results.json`](./docs/benchmark-results.json) — machine-readable regression benchmark results.
- [`AGENTS.md`](./AGENTS.md) — project development and clinical-safety constraints.

---
## Attribution & Acknowledgements

MOTHERLY was developed with assistance from AI coding tools,
including Google Antigravity and ChatGPT.

The project uses open-source libraries and frameworks,
and references maternal healthcare guidance from WHO
and India's MoHFW/NHM.

All 30 benchmark scenarios are manually labelled synthetic
scenarios created for this project. No real patient records
or external clinical datasets were used.

For complete attribution of AI tools, models, clinical
references, datasets, third-party libraries and their
licences, see [docs/ATTRIBUTION.md](./docs/ATTRIBUTION.md).

**MOTHERLY — From First Signs to Timely Care**

*Supporting clearer maternal symptom communication and more structured referral coordination.*