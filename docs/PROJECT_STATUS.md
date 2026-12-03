# MOTHERLY — Project Status

> **Tagline:** *From First Signs to Timely Care.*
> **Last Updated:** 2026-12-03

## Phase Status

| Phase | Scope | Status | Notes |
| --- | --- | --- | --- |
| Phase 1 | Project structure, branding, safety shell, live Dashboard | Complete | Monorepo (`shared`, `server`, `client`), Express + Vite + Tailwind CSS v4 + Recharts |
| Phase 2 | Database (SQLite + Drizzle) & Maternal Registration / Cases | Complete | `maternal_cases` table, idempotent 6-case seed, `/api/cases` CRUD + filters, Registration & Cases pages, live Dashboard integration |
| Phase 3 | Clinical DangerSign Engine | Complete | Versioned WHO/NHM rules (`2026.1-WHO-NHM`), 4-state polarity (`present`, `denied`, `uncertain`, `not_reported`), `clinical_assessments` persistence, DangerSign UI |
| Phase 4 | AI VoiceCare (Extraction + Human Confirmation) | Complete | Multilingual EN/ML/HI text extraction, configurable LLM/demo fallback, Layer B worker confirmation |
| Phase 5 | Smart Referral, Referral Relay & Handoff Guardian | Complete | Printable referral summaries, simulated 7-stage relay persisted in SQLite, non-blocking Handoff Guardian |
| Phase 6 | Care Continuity | Complete | Postnatal follow-ups (`follow_ups` table), completion notes, new-symptom escalation, care history |
| Phase 7 | Research Lab | Pending | 60+ synthetic benchmark scenarios |
| Phase 8 | Safety Centre, UI polish, testing & deployment docs | Pending | Final verification |

## Phase 2 Highlights
- **Database:** SQLite (`better-sqlite3`) + Drizzle ORM (`server/src/db/schema.ts`, `0000_init_maternal_cases.sql`) with indexes on `case_id` (unique), `maternal_stage`, `case_status`, and `updated_at`.
- **Idempotent Seeding:** Preserves the 6 synthetic demo cases (`MTH-2026-009` through `MTH-2026-014`) on startup without duplication.
- **Privacy Guardrails:** Strict Zod schemas reject unexpected/PII fields; only synthetic `MTH-XXXX` identifiers, age bands, and parity labels are stored.
- **Dashboard Integration:** `GET /api/dashboard` aggregates live persisted records from SQLite.
