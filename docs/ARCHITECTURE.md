# MOTHERLY — System Architecture

> **Tagline:** *From First Signs to Timely Care.*

## 1. Architectural Overview

MOTHERLY is a modular full-stack maternal safety and referral coordination platform built with React + TypeScript + Vite + Tailwind CSS on the frontend and Node.js + Express + TypeScript + Drizzle ORM + SQLite on the backend, sharing domain contracts and Zod schemas through a `shared/` package.

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CLIENT (React + Vite + TS)                      │
│  Dashboard · Registration · VoiceCare · DangerSign · Smart Referral     │
│  Referral Relay · Handoff Guardian · Care Continuity · Research Lab     │
│  Safety Centre                                                          │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ REST JSON (Zod-validated)
┌───────────────────────────────────▼─────────────────────────────────────┐
│                      SERVER (Node.js + Express + TS)                    │
│                                                                         │
│  ┌────────────────┐  ┌─────────────────────┐  ┌──────────────────────┐  │
│  │ Layer A:       │  │ Layer B:            │  │ Layer C:             │  │
│  │ AI Extraction  │─▶│ Human Confirmation  │─▶│ Deterministic Rules  │  │
│  │ (EN / ML / HI) │  │ & Editable Review   │  │ (WHO / NHM Versioned)│  │
│  └────────────────┘  └─────────────────────┘  └──────────────────────┘  │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │ Domain Services: Referral Relay · Handoff Guardian · Continuity   │  │
│  │                  Research Benchmark Engine · Audit Logger         │  │
│  └─────────────────────────────────┬─────────────────────────────────┘  │
│                                    │ Repository Interface (IStorage)    │
│  ┌─────────────────────────────────▼─────────────────────────────────┐  │
│  │ Persistence Adapter (SQLite + Drizzle ORM -> Replaceable Postgres)│  │
│  └───────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
```

## 2. Three-Layer Clinical AI Separation

1. **Layer A — AI Extraction (`server/src/ai/`)**
   - Accepts text or voice-transcribed narratives in English, Malayalam, or Hindi.
   - Produces structured symptom candidates with explicit `polarity` (`present`, `denied`, `uncertain`), `maternalStage`, `onset`, and `uncertaintyNotes`.
   - Uses optional server-side LLM provider when configured via environment variables, with a deterministic multilingual fallback extractor so the system remains testable offline without keys.
   - **Constraint:** Never assigns clinical urgency, never diagnoses, never overrides rule evaluation.

2. **Layer B — Human Confirmation**
   - Frontline worker (ASHA / ANM / CHO) reviews the editable transcript, extracted symptoms, polarity toggles, and maternal stage before submitting to rule evaluation.
   - Missing symptoms remain `not_reported` (never coerced to `denied`).

3. **Layer C — Deterministic Clinical Rules (`server/src/clinical/`)**
   - Versioned rules mapped directly to WHO and Indian Ministry of Health & Family Welfare (MoHFW / NHM) maternal guidelines.
   - Every rule carries `ruleId`, `ruleVersion`, `stage`, `sourceTitle`, `sourceUrl`, `sourceSection`, `urgencyLevel`, and `referralAction`.
   - Emergency signs trigger immediate emergency instructions regardless of optional documentation completeness.

## 3. Replaceable Storage Layer

All persistence goes through typed repository interfaces (`IMaternalRepository`, `IAssessmentRepository`, `IReferralRepository`, `IFollowUpRepository`, `IAuditRepository`) implemented in Phase 2 with Drizzle ORM + SQLite (`better-sqlite3`). Migrating to PostgreSQL or Supabase only requires swapping the Drizzle driver and schema dialect inside `server/src/storage/`.

## 4. Phased Delivery Plan

- **Phase 1:** Project structure, branding, responsive shell, shared contracts, server API foundation, and live Dashboard module.
- **Phase 2:** SQLite + Drizzle database schema, repository layer, seeding, and Maternal Registration module.
- **Phase 3:** Versioned WHO/NHM DangerSign Engine + unit tests.
- **Phase 4:** AI VoiceCare (text + Web Speech/audio input, EN/ML/HI extraction, polarity/negation/uncertainty, human confirmation).
- **Phase 5:** Smart Referral, Referral Relay (simulated facility acknowledgement & audit timeline), and Handoff Guardian (non-blocking emergency check) + integration tests.
- **Phase 6:** Care Continuity (postnatal follow-ups, overdue tracking, new symptom reporting).
- **Phase 7:** Research Lab (60+ manually labelled synthetic scenarios with dev/test split, keyword baseline vs AI extraction vs MOTHERLY pipeline, real metrics & confusion matrices).
- **Phase 8:** Safety Centre polish, accessibility, full test suite, README & deployment readiness.
