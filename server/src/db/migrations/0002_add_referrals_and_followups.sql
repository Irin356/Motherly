CREATE TABLE IF NOT EXISTS referrals (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  referral_id TEXT NOT NULL,
  case_id TEXT NOT NULL,
  assessment_id TEXT,
  maternal_stage TEXT NOT NULL,
  urgency_level TEXT NOT NULL,
  current_stage TEXT NOT NULL,
  reported_symptoms_json TEXT NOT NULL,
  referral_reason TEXT NOT NULL,
  guideline_reference TEXT NOT NULL,
  referring_worker TEXT NOT NULL,
  destination_facility TEXT NOT NULL,
  transport_mode TEXT,
  clinical_notes TEXT,
  assessment_timestamp TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_referrals_referral_id ON referrals (referral_id);
CREATE INDEX IF NOT EXISTS idx_referrals_case_id ON referrals (case_id);
CREATE INDEX IF NOT EXISTS idx_referrals_stage ON referrals (current_stage);

CREATE TABLE IF NOT EXISTS referral_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  event_id TEXT NOT NULL,
  referral_id TEXT NOT NULL,
  stage TEXT NOT NULL,
  actor TEXT NOT NULL,
  note TEXT NOT NULL,
  is_simulated_relay INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_referral_events_event_id ON referral_events (event_id);
CREATE INDEX IF NOT EXISTS idx_referral_events_referral_id ON referral_events (referral_id);

CREATE TABLE IF NOT EXISTS follow_ups (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  follow_up_id TEXT NOT NULL,
  case_id TEXT NOT NULL,
  scheduled_date TEXT NOT NULL,
  completed_date TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  assigned_worker TEXT NOT NULL,
  notes TEXT,
  new_symptoms_reported INTEGER NOT NULL DEFAULT 0,
  linked_assessment_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_follow_ups_follow_up_id ON follow_ups (follow_up_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_case_id ON follow_ups (case_id);
CREATE INDEX IF NOT EXISTS idx_follow_ups_status ON follow_ups (status);
