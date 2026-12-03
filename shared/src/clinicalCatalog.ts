import type { MaternalStage } from './types.js';

export interface SymptomCatalogItem {
  code: string;
  label: string;
  stages: MaternalStage[];
  description: string;
}

export const SYMPTOM_CATALOG: SymptomCatalogItem[] = [
  {
    code: 'vaginal_bleeding_heavy',
    label: 'Heavy vaginal bleeding',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Soaking pads/clothes or passing large clots',
  },
  {
    code: 'vaginal_bleeding_any_pregnancy',
    label: 'Any vaginal bleeding in pregnancy',
    stages: ['pregnancy'],
    description: 'Any spotting or bleeding during pregnancy',
  },
  {
    code: 'convulsions_fits',
    label: 'Convulsions or fits',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Seizures or loss of consciousness with shaking',
  },
  {
    code: 'severe_headache_blurred_vision',
    label: 'Severe headache with blurred vision',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Persistent severe headache, visual disturbances, or epigastric pain',
  },
  {
    code: 'unconscious_or_lethargic',
    label: 'Unconscious or difficult to wake',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Unresponsive, fainting, or extreme lethargy',
  },
  {
    code: 'difficulty_breathing',
    label: 'Difficulty breathing',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Severe breathlessness at rest or chest tightness',
  },
  {
    code: 'severe_abdominal_pain',
    label: 'Severe abdominal pain',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Constant, severe, or worsening abdominal pain',
  },
  {
    code: 'high_fever',
    label: 'High fever',
    stages: ['pregnancy', 'labour_delivery', 'postpartum'],
    description: 'Elevated body temperature with or without chills',
  },
  {
    code: 'reduced_fetal_movement',
    label: 'Reduced or absent fetal movement',
    stages: ['pregnancy', 'labour_delivery'],
    description: 'Noticeably decreased or absent baby movements',
  },
  {
    code: 'water_broke_no_contractions',
    label: 'Water broke without contractions',
    stages: ['pregnancy', 'labour_delivery'],
    description: 'Fluid leakage before regular labour contractions',
  },
  {
    code: 'prolonged_labour',
    label: 'Prolonged labour',
    stages: ['labour_delivery'],
    description: 'Labour lasting >12 hours without progress',
  },
  {
    code: 'retained_placenta',
    label: 'Placenta not delivered',
    stages: ['labour_delivery', 'postpartum'],
    description: 'Placenta retained after delivery of baby',
  },
  {
    code: 'foul_smelling_discharge',
    label: 'Foul-smelling vaginal discharge',
    stages: ['postpartum'],
    description: 'Offensive-smelling lochia or postpartum discharge',
  },
  {
    code: 'calf_pain_swelling',
    label: 'Severe calf pain or leg swelling',
    stages: ['pregnancy', 'postpartum'],
    description: 'Painful, warm, or swollen unilateral calf/leg',
  },
  {
    code: 'facial_hand_swelling',
    label: 'Sudden swelling of face or hands',
    stages: ['pregnancy', 'postpartum'],
    description: 'New or worsening facial/hand edema',
  },
];

export function getSymptomsForStage(stage: MaternalStage): SymptomCatalogItem[] {
  if (stage === 'unknown') return SYMPTOM_CATALOG;
  return SYMPTOM_CATALOG.filter((s) => s.stages.includes(stage));
}
