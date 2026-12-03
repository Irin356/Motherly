import type { ClinicalRule } from '@motherly/shared';

export const CLINICAL_PROTOCOL_VERSION = '2026.1-WHO-NHM';

const WHO_MCPC_TITLE =
  'WHO Managing Complications in Pregnancy and Childbirth (MCPC), 2nd Ed.';
const WHO_MCPC_URL = 'https://www.who.int/publications/i/item/9789241565493';

const WHO_PCPNC_TITLE =
  'WHO Pregnancy, Childbirth, Postpartum and Newborn Care (PCPNC), 3rd Ed.';
const WHO_PCPNC_URL = 'https://www.who.int/publications/i/item/9789241549356';

const NHM_MH_TITLE =
  'MoHFW / NHM Maternal Health & ASHA Community Danger-Sign Guidance';
const NHM_MH_URL =
  'https://nhm.gov.in/index1.php?lang=1&level=2&sublinkid=822&lid=218';

export const CLINICAL_RULES: ClinicalRule[] = [
  // ================= PREGNANCY RULES =================
  {
    ruleId: 'PREG-EMG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'pregnancy',
    symptomCodes: ['vaginal_bleeding_heavy', 'vaginal_bleeding_any_pregnancy'],
    urgencyLevel: 'emergency_immediate',
    title: 'Vaginal Bleeding During Pregnancy',
    referralAction:
      'Immediate emergency referral to First Referral Unit (FRU) / CEmOC facility.',
    immediateInstructions:
      'Do not perform vaginal examination. Keep the mother lying flat, arrange immediate emergency transport, and notify the receiving facility.',
    sourceTitle: WHO_MCPC_TITLE,
    sourceUrl: WHO_MCPC_URL,
    sourceSectionOrPage: 'Section S-17 to S-26: Vaginal bleeding in early/later pregnancy',
  },
  {
    ruleId: 'PREG-EMG-002',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'pregnancy',
    symptomCodes: ['convulsions_fits', 'unconscious_or_lethargic'],
    urgencyLevel: 'emergency_immediate',
    title: 'Convulsions, Fits, or Unconsciousness in Pregnancy',
    referralAction:
      'Immediate emergency obstetric referral to CEmOC / District Hospital.',
    immediateInstructions:
      'Protect airway, place mother in left lateral position, prevent injury during fits, and initiate urgent transport without waiting for secondary fields.',
    sourceTitle: WHO_MCPC_TITLE,
    sourceUrl: WHO_MCPC_URL,
    sourceSectionOrPage: 'Section S-45 to S-52: Elevated blood pressure, headache, blurred vision, convulsions',
  },
  {
    ruleId: 'PREG-EMG-003',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'pregnancy',
    symptomCodes: ['severe_headache_blurred_vision'],
    urgencyLevel: 'emergency_immediate',
    title: 'Severe Headache with Blurred Vision in Pregnancy',
    referralAction:
      'Immediate emergency referral to FRU / CEmOC for urgent obstetric assessment.',
    immediateInstructions:
      'Arrange urgent transport and keep mother calm in a quiet environment; do not delay referral.',
    sourceTitle: WHO_PCPNC_TITLE,
    sourceUrl: WHO_PCPNC_URL,
    sourceSectionOrPage: 'Section B1–B3: Antenatal danger signs',
  },
  {
    ruleId: 'PREG-EMG-004',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'pregnancy',
    symptomCodes: ['difficulty_breathing', 'severe_abdominal_pain'],
    urgencyLevel: 'emergency_immediate',
    title: 'Severe Abdominal Pain or Difficulty Breathing in Pregnancy',
    referralAction:
      'Immediate emergency referral to FRU / CEmOC facility.',
    immediateInstructions:
      'Assess airway and breathing, arrange immediate emergency transport, and alert the receiving facility.',
    sourceTitle: NHM_MH_TITLE,
    sourceUrl: NHM_MH_URL,
    sourceSectionOrPage: 'ASHA / ANM Antenatal Danger Signs Checklist',
  },
  {
    ruleId: 'PREG-URG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'pregnancy',
    symptomCodes: [
      'high_fever',
      'reduced_fetal_movement',
      'water_broke_no_contractions',
      'facial_hand_swelling',
      'calf_pain_swelling',
    ],
    urgencyLevel: 'urgent_same_day',
    title: 'Urgent Antenatal Warning Sign',
    referralAction:
      'Same-day clinical evaluation by Medical Officer / CHO / PHC or CHC.',
    immediateInstructions:
      'Refer for same-day facility assessment; advise mother to seek emergency care immediately if bleeding, convulsions, or severe pain develops.',
    sourceTitle: WHO_PCPNC_TITLE,
    sourceUrl: WHO_PCPNC_URL,
    sourceSectionOrPage: 'Section B3–B7: Antenatal follow-up and urgent referral signs',
  },

  // ================= LABOUR & DELIVERY RULES =================
  {
    ruleId: 'LAB-EMG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'labour_delivery',
    symptomCodes: [
      'vaginal_bleeding_heavy',
      'convulsions_fits',
      'unconscious_or_lethargic',
      'severe_headache_blurred_vision',
      'difficulty_breathing',
      'severe_abdominal_pain',
    ],
    urgencyLevel: 'emergency_immediate',
    title: 'Intrapartum Emergency Danger Sign',
    referralAction:
      'Immediate emergency referral to CEmOC / FRU labour & emergency unit.',
    immediateInstructions:
      'Initiate immediate emergency transport; keep mother in left lateral position and notify receiving obstetric team.',
    sourceTitle: WHO_MCPC_TITLE,
    sourceUrl: WHO_MCPC_URL,
    sourceSectionOrPage: 'Section S-1 to S-10 & S-63: Rapid initial assessment & intrapartum emergencies',
  },
  {
    ruleId: 'LAB-EMG-002',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'labour_delivery',
    symptomCodes: ['prolonged_labour', 'retained_placenta'],
    urgencyLevel: 'emergency_immediate',
    title: 'Prolonged Labour or Retained Placenta',
    referralAction:
      'Immediate emergency referral to FRU / CEmOC for skilled obstetric intervention.',
    immediateInstructions:
      'Do not attempt forceful traction on cord or unassisted maneuvers. Arrange immediate emergency transfer.',
    sourceTitle: NHM_MH_TITLE,
    sourceUrl: NHM_MH_URL,
    sourceSectionOrPage: 'Dakshata / SBA Intrapartum & Third-Stage Danger Signs',
  },
  {
    ruleId: 'LAB-URG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'labour_delivery',
    symptomCodes: ['high_fever', 'reduced_fetal_movement', 'water_broke_no_contractions'],
    urgencyLevel: 'urgent_same_day',
    title: 'Urgent Intrapartum Assessment Sign',
    referralAction:
      'Urgent same-day transfer to PHC/CHC delivery unit for skilled evaluation.',
    immediateInstructions:
      'Refer promptly to a staffed delivery facility for maternal and fetal assessment.',
    sourceTitle: WHO_PCPNC_TITLE,
    sourceUrl: WHO_PCPNC_URL,
    sourceSectionOrPage: 'Section D2–D6: Labour and childbirth assessment',
  },

  // ================= POSTPARTUM RULES =================
  {
    ruleId: 'PP-EMG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'postpartum',
    symptomCodes: [
      'vaginal_bleeding_heavy',
      'retained_placenta',
      'convulsions_fits',
      'unconscious_or_lethargic',
      'severe_headache_blurred_vision',
      'difficulty_breathing',
      'severe_abdominal_pain',
    ],
    urgencyLevel: 'emergency_immediate',
    title: 'Postpartum Emergency Danger Sign',
    referralAction:
      'Immediate emergency referral to FRU / CEmOC maternal emergency unit.',
    immediateInstructions:
      'Arrange immediate emergency transport without delay; keep mother warm and lying flat (or left lateral if unconscious/convulsing).',
    sourceTitle: WHO_MCPC_TITLE,
    sourceUrl: WHO_MCPC_URL,
    sourceSectionOrPage: 'Section S-27 to S-36: Vaginal bleeding after childbirth & postpartum collapse',
  },
  {
    ruleId: 'PP-URG-001',
    version: CLINICAL_PROTOCOL_VERSION,
    stage: 'postpartum',
    symptomCodes: [
      'high_fever',
      'foul_smelling_discharge',
      'calf_pain_swelling',
      'facial_hand_swelling',
    ],
    urgencyLevel: 'urgent_same_day',
    title: 'Urgent Postpartum Warning Sign',
    referralAction:
      'Same-day clinical evaluation at PHC / CHC / Sub-District Hospital.',
    immediateInstructions:
      'Arrange same-day facility evaluation; escalate to immediate emergency care if heavy bleeding, breathing difficulty, or altered consciousness occurs.',
    sourceTitle: WHO_PCPNC_TITLE,
    sourceUrl: WHO_PCPNC_URL,
    sourceSectionOrPage: 'Section E1–E6: Postnatal maternal danger signs',
  },
];
