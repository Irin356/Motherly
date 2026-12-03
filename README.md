# MOTHERLY — From First Signs to Timely Care

> **Hackathon Prototype Notice:** MOTHERLY is an early-stage clinical workflow and referral-coordination prototype built for hackathon evaluation. It is **not** a clinically validated medical device and uses **synthetic maternal data only**. It never diagnoses, prescribes medication, or declares a mother "100% safe".

## Architecture Highlights
- **Three-Layer Clinical AI Separation:**
  1. **AI Extraction:** Multilingual text/voice structuring into symptoms, polarity (`present`, `denied`, `uncertain`), maternal stage, and onset.
  2. **Human Confirmation:** Healthcare worker (ASHA / ANM / CHO) verifies extracted findings before clinical evaluation.
  3. **Deterministic Clinical Rules:** Versioned, source-backed WHO and MoHFW/NHM rules evaluate confirmed findings.
- **Replaceable Storage Layer:** Typed repository interfaces backing SQLite + Drizzle ORM (replaceable with PostgreSQL/Supabase).

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) and [AGENTS.md](./AGENTS.md) for complete architecture and clinical safety rules.

## Quick Start

1. Copy `.env.example` to `.env` if configuring optional server-side AI keys (optional; runs locally in `fallback` mode by default).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run development servers (Express API on `:4000`, Vite UI on `:5173`):
   ```bash
   npm run dev
   ```
4. Run typecheck and tests:
   ```bash
   npm run typecheck
   npm test
   ```
