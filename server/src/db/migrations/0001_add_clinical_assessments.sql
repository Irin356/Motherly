CREATE TABLE IF NOT EXISTS clinical_assessments (
  id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
  assessment_id TEXT NOT NULL,
  case_id TEXT,
  maternal_stage TEXT NOT NULL,
  protocol_version TEXT NOT NULL,
  overall_urgency TEXT NOT NULL,
  requires_human_review INTEGER NOT NULL DEFAULT 0,
  symptoms_json TEXT NOT NULL,
  matched_rules_json TEXT NOT NULL,
  evaluation_json TEXT NOT NULL,
  worker_notes TEXT,
  created_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_clinical_assessments_assessment_id ON clinical_assessments (assessment_id);
CREATE INDEX IF NOT EXISTS idx_clinical_assessments_case_id ON clinical_assessments (case_id);
CREATE INDEX IF NOT EXISTS idx_clinical_assessments_created_at ON clinical_assessments (created_at);
