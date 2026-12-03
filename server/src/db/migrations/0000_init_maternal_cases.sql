CREATE TABLE IF NOT EXISTS maternal_cases (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  case_id TEXT NOT NULL,
  maternal_stage TEXT NOT NULL,
  gestational_week INTEGER,
  postpartum_day INTEGER,
  age_band TEXT NOT NULL DEFAULT 'unknown',
  parity_label TEXT NOT NULL DEFAULT 'Not specified',
  assigned_worker TEXT NOT NULL,
  worker_role TEXT NOT NULL,
  case_status TEXT NOT NULL DEFAULT 'active_monitoring',
  urgency_level TEXT NOT NULL DEFAULT 'routine_monitoring',
  referral_stage TEXT,
  primary_concern TEXT NOT NULL,
  destination_facility TEXT,
  is_synthetic INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_maternal_cases_case_id ON maternal_cases (case_id);
CREATE INDEX IF NOT EXISTS idx_maternal_cases_stage ON maternal_cases (maternal_stage);
CREATE INDEX IF NOT EXISTS idx_maternal_cases_status ON maternal_cases (case_status);
CREATE INDEX IF NOT EXISTS idx_maternal_cases_updated_at ON maternal_cases (updated_at);
