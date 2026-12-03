# AGENTS.md — MOTHERLY Engineering & Clinical Safety Instructions

> **Brand:** MOTHERLY | **Product:** MOTHERLY AI | **Tagline:** *From First Signs to Timely Care.*
> **Scope:** AI-powered maternal safety and referral coordination platform (Hackathon Prototype — NOT a clinically validated medical device).

## 1. Core Architectural Principle: Three-Layer Clinical AI Separation
Every clinical assessment pipeline in MOTHERLY MUST strictly separate three independent layers:

1. **Layer A — AI Extraction (`server/src/ai/`):**
   - Converts natural-language text or voice transcripts (English, Malayalam, Hindi) into structured symptom candidates, symptom polarity (`present`, `denied`, `uncertain`), maternal stage (`pregnancy`, `labour_delivery`, `postpartum`, `unknown`), onset/timing, and uncertainty flags.
   - **Prohibited:** The LLM or extraction model must NEVER independently determine clinical urgency, assign a diagnosis, prescribe medication, or declare a mother safe.

2. **Layer B — Human Confirmation (`client/` + confirmation API):**
   - Presents extracted symptoms, polarity, stage, onset, and editable transcript to the healthcare worker (ASHA, ANM, CHO) for explicit review and confirmation before final clinical rule evaluation (except when an immediate emergency notice must be surfaced alongside review).

3. **Layer C — Deterministic Clinical Rules (`server/src/clinical/`):**
   - Evaluates confirmed structured inputs against a versioned, source-backed deterministic protocol derived from authoritative WHO and Indian Ministry of Health / NHM guidance.
   - Every rule MUST store: `ruleId`, `version`, `stage`, `sourceTitle`, `sourceUrl`, `sourceSectionOrPage`, `urgencyLevel`, and `referralAction`.
   - **Prohibited:** Do NOT invent medical thresholds or unsupported referral categories. Do NOT allow AI confidence scores to override positive danger-sign rules.

## 2. Non-Negotiable Clinical Safety Rules
- **NEVER** label a mother "100% safe", "completely safe", or "risk-free".
- **NEVER** diagnose diseases or prescribe medicines.
- **Missing information is NOT a negative symptom:** Unmentioned symptoms must remain `unknown`/`not_reported`, never `denied`.
- **Polarity awareness:** Distinguish explicitly between `present`, `denied` (explicitly negated), and `uncertain`.
- **Immediate emergency instructions:** Positive emergency danger signs must trigger immediate emergency-care and referral instructions without waiting for secondary optional questions.
- **Human review for uncertainty:** Any uncertain symptom report or unclear stage must trigger human clinical review.
- **Handoff Guardian non-blocking rule:** Handoff Guardian flags missing referral documentation and lets workers complete fields, but MUST NEVER block or delay an emergency referral due to missing optional fields.
- **Simulated facility relay:** Facility acknowledgement and transport updates are simulated for demonstration; never claim live hospital, ambulance, or EHR integration.
- **Prototype transparency:** Surface clearly in UI and documentation that MOTHERLY is a hackathon prototype, not a clinically validated medical device.

## 3. Privacy & Security Rules
- Use **synthetic maternal data only** (`MTH-XXXX` synthetic case IDs). Never collect names, phone numbers, Aadhaar IDs, addresses, or real patient identifiers.
- Keep all AI provider API keys in server-side environment variables only (`server` process). Never expose secrets in `VITE_*` variables or frontend bundles.
- Never commit `.env` files to Git. Only commit `.env.example`.

## 4. Storage & Replaceability
- Use SQLite + Drizzle ORM behind repository interfaces (`server/src/storage/interfaces.ts`) so PostgreSQL or Supabase can replace SQLite without rewriting routes or clinical logic.
- Validate all API payloads with Zod schemas shared via `shared/`.

## 5. Development & Quality Standards
- Implement incrementally following the 8-phase roadmap.
- Run `npm run typecheck`, `npm test`, and verify the running app at the end of each phase.
- Never fabricate test results, benchmark accuracy, clinical effectiveness, or mortality reduction.
- Report actual calculated metrics and honest remaining gaps.
- Maintain clean modular TypeScript, loading/empty/error states, and responsive UI (deep teal, sage green, warm ivory, white, coral for emergency notices).
