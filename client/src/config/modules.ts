import {
  Activity,
  AlertTriangle,
  ClipboardCheck,
  FileHeart,
  FlaskConical,
  FolderKanban,
  HeartPulse,
  LayoutDashboard,
  Mic,
  Route,
  ShieldCheck,
  UserPlus,
  type LucideIcon,
} from 'lucide-react';

export interface ModuleConfig {
  id: string;
  path: string;
  name: string;
  shortLabel: string;
  phase: number;
  status: 'active' | 'planned';
  icon: LucideIcon;
  description: string;
  plannedDeliverables: string[];
}

export const MOTHERLY_MODULES: ModuleConfig[] = [
  {
    id: 'dashboard',
    path: '/',
    name: 'Dashboard',
    shortLabel: 'Dashboard',
    phase: 1,
    status: 'active',
    icon: LayoutDashboard,
    description:
      'Operational overview of maternal assessments, active referrals, facility acknowledgements, urgent queue, and continuity follow-ups.',
    plannedDeliverables: [
      'Assessment & referral metrics',
      'Urgent attention queue',
      '7-stage referral lifecycle timeline',
    ],
  },
  {
    id: 'registration',
    path: '/registration',
    name: 'Maternal Registration',
    shortLabel: 'Registration',
    phase: 2,
    status: 'active',
    icon: UserPlus,
    description:
      'Register synthetic maternal cases (MTH-XXXX) with maternal stage, gestation week or postpartum day, and assigned frontline worker.',
    plannedDeliverables: [
      'SQLite + Drizzle persistence behind replaceable repository interface',
      'Synthetic non-identifying case ID generator (MTH-XXXX)',
      'ASHA / ANM / CHO worker assignment',
    ],
  },
  {
    id: 'cases',
    path: '/cases',
    name: 'Maternal Cases',
    shortLabel: 'Maternal Cases',
    phase: 2,
    status: 'active',
    icon: FolderKanban,
    description:
      'Search, filter, inspect, and update persisted synthetic maternal cases across stages and statuses.',
    plannedDeliverables: [
      'Search by case ID, concern, or worker',
      'Stage and case status filters',
      'Case detail view and edit workflow',
    ],
  },
  {
    id: 'voicecare',
    path: '/voicecare',
    name: 'AI VoiceCare',
    shortLabel: 'AI VoiceCare',
    phase: 4,
    status: 'active',
    icon: Mic,
    description:
      'Multilingual (English, Malayalam, Hindi) text and voice capture with structured symptom, polarity, stage, onset, and uncertainty extraction plus worker confirmation.',
    plannedDeliverables: [
      'Editable transcript & optional Web Speech voice input',
      'Layer A AI extraction (present / denied / uncertain)',
      'Layer B mandatory healthcare-worker confirmation',
    ],
  },
  {
    id: 'dangersign',
    path: '/dangersign',
    name: 'DangerSign Engine',
    shortLabel: 'DangerSign',
    phase: 3,
    status: 'active',
    icon: AlertTriangle,
    description:
      'Deterministic, versioned clinical rule evaluation aligned with WHO and MoHFW/NHM maternal safety protocols.',
    plannedDeliverables: [
      'Pregnancy, labour/delivery, and postpartum rules',
      'Traceable source title, URL, section/page, and ruleId',
      'Immediate emergency action & human review routing',
    ],
  },
  {
    id: 'referral',
    path: '/referral',
    name: 'Smart Referral',
    shortLabel: 'Smart Referral',
    phase: 5,
    status: 'active',
    icon: FileHeart,
    description:
      'Structured printable referral summary linking confirmed symptoms, stage, guideline source, referring worker, and destination facility.',
    plannedDeliverables: [
      'Structured clinical referral packet',
      'Printable emergency referral view',
      'Guideline citation block',
    ],
  },
  {
    id: 'relay',
    path: '/relay',
    name: 'Referral Relay',
    shortLabel: 'Referral Relay',
    phase: 5,
    status: 'active',
    icon: Route,
    description:
      'Simulated 7-stage referral coordination timeline from creation and facility acknowledgement through arrival and follow-up.',
    plannedDeliverables: [
      'Simulated facility acknowledgement & transport updates',
      'Chronological immutable audit trail',
      'Clear non-live-EHR simulation notice',
    ],
  },
  {
    id: 'guardian',
    path: '/guardian',
    name: 'Handoff Guardian',
    shortLabel: 'Guardian',
    phase: 5,
    status: 'active',
    icon: ClipboardCheck,
    description:
      'Pre-handoff completeness check highlighting missing referral documentation without ever blocking or delaying emergency care.',
    plannedDeliverables: [
      'Missing documentation checklist',
      'Inline field completion workflow',
      'Non-blocking emergency override guarantee',
    ],
  },
  {
    id: 'continuity',
    path: '/continuity',
    name: 'Care Continuity',
    shortLabel: 'Continuity',
    phase: 6,
    status: 'active',
    icon: HeartPulse,
    description:
      'Postnatal follow-up scheduling, overdue alerts, new symptom logging, and longitudinal care timeline.',
    plannedDeliverables: [
      'Pending & overdue postnatal visit tracker',
      'New postpartum symptom re-entry',
      'Referral and visit history timeline',
    ],
  },
  {
    id: 'research',
    path: '/research',
    name: 'Research Lab',
    shortLabel: 'Research Lab',
    phase: 7,
    status: 'planned',
    icon: FlaskConical,
    description:
      'Synthetic maternal danger-sign benchmark comparing keyword baseline, AI extraction, and combined MOTHERLY pipeline across 60+ labelled scenarios.',
    plannedDeliverables: [
      'Separate dev and held-out test splits',
      'Precision, recall, macro F1, negation, stage & rule accuracy',
      'Confusion matrices and actual failure analysis',
    ],
  },
  {
    id: 'safety',
    path: '/safety',
    name: 'Safety Centre',
    shortLabel: 'Safety Centre',
    phase: 8,
    status: 'planned',
    icon: ShieldCheck,
    description:
      'Clinical guideline references, rule versions, prototype safety boundaries, privacy posture, audit log, and active AI provider mode.',
    plannedDeliverables: [
      'WHO & NHM source registry',
      'Three-layer AI safety boundaries & audit history',
      'Server-side AI provider mode status',
    ],
  },
];

export const BRAND_ICON = Activity;
