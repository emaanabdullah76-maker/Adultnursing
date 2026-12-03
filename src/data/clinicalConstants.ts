import type { BloodGroup, MaritalStatus, MedicationRoute, ModeOfArrival } from '../types/assessment';

export interface StepMeta {
  step: number;
  shortTitle: string;
  headerLabel: string;
  percent: number;
}

export const ASSESSMENT_STEPS: StepMeta[] = [
  { step: 1, shortTitle: 'Case Setup', headerLabel: 'Case Setup', percent: 11 },
  { step: 2, shortTitle: 'Demographics & SOCRATES', headerLabel: 'History Taking Template', percent: 22 },
  { step: 3, shortTitle: 'Medical & Drug History', headerLabel: 'Medical & Drug History', percent: 33 },
  { step: 4, shortTitle: 'Social, Vaccines & Vitals', headerLabel: 'Social, Immunization & Vitals', percent: 44 },
  { step: 5, shortTitle: 'Systems Enquiry', headerLabel: 'Systems Enquiry', percent: 56 },
  { step: 6, shortTitle: 'GCS & Pain Scales', headerLabel: 'GCS & Pain Assessment', percent: 67 },
  { step: 7, shortTitle: 'mRS & Edema Chart', headerLabel: 'Functional Status & Edema', percent: 78 },
  { step: 8, shortTitle: 'NEWS2 Chart', headerLabel: 'NEWS2 Scoring & Observation Chart', percent: 89 },
  { step: 9, shortTitle: 'Nursing Care Plan', headerLabel: 'Nursing Student Care Plan', percent: 100 },
];

export const CASE_WORKFLOW_SECTIONS = [
  'Medical Check Up',
  'Introduction (WIIPP)',
  'History of Presenting Illness',
  'Past Medical History',
  'Drug History',
  'Family History',
];

export const MARITAL_STATUS_OPTIONS: MaritalStatus[] = ['Single', 'Married', 'Divorced', 'Widowed'];

export const EDUCATION_OPTIONS = [
  { value: '', label: 'Select' },
  { value: 'none', label: 'No formal' },
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'bachelor', label: "Bachelor's" },
  { value: 'postgrad', label: 'Postgraduate' },
];

export const BLOOD_GROUPS: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const ARRIVAL_MODES: ModeOfArrival[] = ['Walk-in', 'Family', 'Ambulance'];

export const SOCRATES_FIELDS = [
  { key: 'site', letter: 'S', label: 'Site', placeholder: 'Site — Where is the symptom?' },
  { key: 'onset', letter: 'O', label: 'Onset', placeholder: 'Onset — Sudden or gradual?' },
  { key: 'character', letter: 'C', label: 'Character', placeholder: 'Character — Sharp, dull, aching?' },
  { key: 'radiation', letter: 'R', label: 'Radiation', placeholder: 'Radiation — Does it spread?' },
  { key: 'associations', letter: 'A', label: 'Associations', placeholder: 'Associations — Nausea, fever, etc.' },
  { key: 'time', letter: 'T', label: 'Time course', placeholder: 'Time course — Pattern over time' },
  { key: 'exacerbating', letter: 'E', label: 'Exacerbating factors', placeholder: 'Exacerbating — What worsens it?' },
  { key: 'relieving', letter: 'R', label: 'Relieving factors', placeholder: 'Relieving — What eases it?' },
] as const;

export const PMH_JAM_THREADS = [
  'Jaundice',
  'Anemia',
  'MI',
  'TB',
  'HTN',
  'Rheumatic fever',
  'Epilepsy',
  'Asthma & COPD',
  'D.M',
  'Stroke',
];

export const PSYCHIATRIC_CONDITIONS = [
  'Depression',
  'Bipolar disorder',
  'Schizophrenia',
  'Anxiety',
  'Substance use',
];

export const MEDICATION_ROUTES: MedicationRoute[] = ['Oral', 'IV Infusion', 'IM', 'SC', 'Other'];

export const VACCINE_LIST = [
  { key: 'influenza', label: 'Influenza vaccine (current season)' },
  { key: 'covid19', label: 'COVID-19 vaccine' },
  { key: 'dtap', label: 'DTaP / Tdap (Diphtheria, Tetanus, Pertussis)' },
  { key: 'mmr', label: 'MMR (Measles, Mumps, Rubella)' },
  { key: 'hepB', label: 'Hepatitis B (Hep B)' },
  { key: 'hepA', label: 'Hepatitis A (Hep A)' },
  { key: 'pneumococcal', label: 'PCV13 / PPSV23 (Pneumococcal vaccines)' },
  { key: 'varicella', label: 'Varicella (Chickenpox)' },
];

export interface SystemGroup {
  id: string;
  title: string;
  layout: 'half' | 'full';
  items: string[];
}

export const SYSTEMS_ENQUIRY_GROUPS: SystemGroup[] = [
  {
    id: 'cardiovascular',
    title: 'CARDIOVASCULAR',
    layout: 'half',
    items: ['Chest pain', 'Palpitations', 'SOB', 'Orthopnoea', 'PND', 'Cyanosis', 'Oedema', 'Fatigue'],
  },
  {
    id: 'respiratory',
    title: 'RESPIRATORY',
    layout: 'half',
    items: ['SOB', 'Cough', 'Sputum production', 'Chest pain', 'Haemoptysis', 'Wheeze'],
  },
  {
    id: 'gastrointestinal',
    title: 'GASTROINTESTINAL',
    layout: 'full',
    items: [
      'Abdominal pain',
      'Diarrhoea / Constipation',
      'Dyspepsia / heartburn',
      'Dysphagia',
      'Haematemesis / melaena',
      'Rectal bleeding',
      'Jaundice',
    ],
  },
  {
    id: 'genitourinary',
    title: 'GENITOURINARY',
    layout: 'full',
    items: [
      'Haematuria',
      'Dysuria',
      'Increased freq micturition',
      'Nocturia',
      'Hesitancy / dribbling',
      'Polyuria',
      'Vaginal discharge',
      'Intermenstrual bleeding',
      'Menstrual cycle',
    ],
  },
  {
    id: 'neurological',
    title: 'NEUROLOGICAL',
    layout: 'full',
    items: [
      'Headache',
      'Dizziness',
      'Visual disturbance / diplopia',
      'Speech disturbance',
      'Hearing disturbance',
      'Weakness',
      'Paraesthesia',
      'Numbness',
      'Cramps',
    ],
  },
  {
    id: 'locomotor',
    title: 'LOCOMOTOR',
    layout: 'half',
    items: ['Falls', 'Arthralgia', 'Joint stiffness', 'Rashes', 'Mobility', 'Functional deficit'],
  },
  {
    id: 'head',
    title: 'HEAD ABNORMALITY',
    layout: 'half',
    items: ['Hydrocephalus', 'Enlarged nose/lips', 'Moon face', 'Facial plethora', 'Asymmetric', 'Lesions'],
  },
  {
    id: 'mouth',
    title: 'MOUTH & ORAL CAVITY',
    layout: 'half',
    items: ['Stomatitis', 'Cyanosis', 'Herpes Simplex Labialis', 'Fordyce Spots', 'Petechiae', 'Gingival Hyperplasia'],
  },
  {
    id: 'nose',
    title: 'NOSE',
    layout: 'half',
    items: ['Saddle Nose Deformity', 'Fracture/Deviation', 'Epistaxis', 'Rhinitis', 'Purulent Discharge'],
  },
];

export const GCS_EYE_OPTIONS = [
  { score: 4, label: 'Spontaneous' },
  { score: 3, label: 'To voice' },
  { score: 2, label: 'To pain' },
  { score: 1, label: 'None' },
];

export const GCS_VERBAL_OPTIONS = [
  { score: 5, label: 'Oriented' },
  { score: 4, label: 'Confused' },
  { score: 3, label: 'Inappropriate' },
  { score: 2, label: 'Incomprehensible sounds' },
  { score: 1, label: 'None' },
];

export const GCS_MOTOR_OPTIONS = [
  { score: 6, label: 'Obeys commands' },
  { score: 5, label: 'Localizes pain' },
  { score: 4, label: 'Withdrawal' },
  { score: 3, label: 'Flexion' },
  { score: 2, label: 'Extension' },
  { score: 1, label: 'None' },
];

export const WONG_BAKER_FACES = [
  { score: 0, label: 'NO HURT' },
  { score: 2, label: 'HURTS LITTLE BIT' },
  { score: 4, label: 'HURTS LITTLE MORE' },
  { score: 6, label: 'HURTS EVEN MORE' },
  { score: 8, label: 'HURTS WHOLE LOT' },
  { score: 10, label: 'HURTS WORST' },
];

export const MRS_OPTIONS = [
  { score: 0, label: 'No symptoms', icon: 'directions_run', tone: 'primary' as const },
  { score: 1, label: 'Nonsignificant disability', icon: 'directions_walk', tone: 'primary' as const },
  { score: 2, label: 'Slight disability', icon: 'accessibility_new', tone: 'primary' as const },
  { score: 3, label: 'Moderate disability', icon: 'elderly', tone: 'secondary' as const },
  { score: 4, label: 'Moderately severe disability', icon: 'accessible', tone: 'secondary' as const },
  { score: 5, label: 'Severe disability', icon: 'bed', tone: 'secondary' as const },
  { score: 6, label: 'Dead', icon: 'custom-memorial', tone: 'neutral' as const },
];

export const EDEMA_GRADES = [
  { grade: '1' as const, title: 'Grade 1', depth: '≤ 2 mm indentation', rebound: 'Disappears immediately' },
  { grade: '2' as const, title: 'Grade 2', depth: '2–4 mm indentation', rebound: 'Lasts 10–15 seconds' },
  { grade: '3' as const, title: 'Grade 3', depth: '4–6 mm indentation', rebound: 'More than 1 minute' },
  { grade: '4' as const, title: 'Grade 4', depth: '6–8 mm indentation', rebound: 'Up to 2–5 minutes' },
];

export interface NewsObsRow {
  label: string;
  score: number;
  type?: 'dot' | 'o2flow' | 'o2device';
  placeholder?: string;
}

export interface NewsObsSection {
  id: 'rr' | 'air' | 'bp' | 'pulse' | 'avpu' | 'temp';
  title: string;
  rows: NewsObsRow[];
}

export const NEWS2_OBSERVATION_SECTIONS: NewsObsSection[] = [
  {
    id: 'rr',
    title: 'Respirations (breaths/min)',
    rows: [
      { label: '≥25', score: 3 },
      { label: '21–24', score: 2 },
      { label: '18–20', score: 0 },
      { label: '15–17', score: 0 },
      { label: '12–14', score: 0 },
      { label: '9–11', score: 1 },
      { label: '≤8', score: 3 },
    ],
  },
  {
    id: 'air',
    title: 'Air or oxygen?',
    rows: [
      { label: 'A = Air', score: 0, type: 'dot' },
      { label: 'O2 L/min', score: 2, type: 'o2flow', placeholder: 'e.g., 4 L/min' },
      { label: 'Device', score: 2, type: 'o2device', placeholder: 'e.g., Nasal cannula' },
    ],
  },
  {
    id: 'bp',
    title: 'C — Blood Pressure (Systolic, mmHg)',
    rows: [
      { label: '≥220', score: 3 },
      { label: '201–219', score: 0 },
      { label: '181–200', score: 0 },
      { label: '161–180', score: 0 },
      { label: '141–160', score: 0 },
      { label: '121–140', score: 0 },
      { label: '111–120', score: 0 },
      { label: '101–110', score: 1 },
      { label: '91–100', score: 2 },
      { label: '81–90', score: 3 },
      { label: '71–80', score: 3 },
      { label: '61–70', score: 3 },
      { label: '51–60', score: 3 },
      { label: '≤50', score: 3 },
    ],
  },
  {
    id: 'pulse',
    title: 'C — Pulse (beats/min)',
    rows: [
      { label: '≥131', score: 3 },
      { label: '121–130', score: 2 },
      { label: '111–120', score: 2 },
      { label: '101–110', score: 1 },
      { label: '91–100', score: 1 },
      { label: '81–90', score: 0 },
      { label: '71–80', score: 0 },
      { label: '61–70', score: 0 },
      { label: '51–60', score: 0 },
      { label: '41–50', score: 1 },
      { label: '31–40', score: 3 },
      { label: '≤30', score: 3 },
    ],
  },
  {
    id: 'avpu',
    title: 'D — Consciousness',
    rows: [
      { label: 'Alert', score: 0 },
      { label: 'Confusion', score: 3 },
      { label: 'V', score: 3 },
      { label: 'P', score: 3 },
      { label: 'U', score: 3 },
    ],
  },
  {
    id: 'temp',
    title: 'E — Temperature (°C)',
    rows: [
      { label: '≥39.1°', score: 2 },
      { label: '38.1–39.0°', score: 1 },
      { label: '37.1–38.0°', score: 0 },
      { label: '36.1–37.0°', score: 0 },
      { label: '35.1–36.0°', score: 1 },
      { label: '≤35.0°', score: 3 },
    ],
  },
];

export const CARE_PLAN_SECTION_DEFS = [
  {
    key: 'diagnosis' as const,
    title: '1. Nursing Diagnosis',
    icon: 'stethoscope',
    tone: 'blue' as const,
    bulletPlaceholder: 'e.g., Kidney pain, Headache, Weakness...',
    notePlaceholder: 'Write detailed nursing diagnosis note...',
  },
  {
    key: 'goals' as const,
    title: '2. Goals and Outcome',
    icon: 'flag',
    tone: 'teal' as const,
    bulletPlaceholder: 'e.g., Relieve kidney pain, CBC lab check...',
    notePlaceholder: 'Write expected goals & outcome details...',
  },
  {
    key: 'interventions' as const,
    title: '3. Nursing Interventions',
    icon: 'healing',
    tone: 'blue' as const,
    bulletPlaceholder: 'e.g., Administer IV infusion medication...',
    notePlaceholder: 'Write intervention details...',
  },
  {
    key: 'evaluation' as const,
    title: '4. Outcome Evaluation',
    icon: 'task_alt',
    tone: 'teal' as const,
    bulletPlaceholder: 'e.g., Kidney pain relieved, Temperature low...',
    notePlaceholder: 'Write evaluation summary...',
  },
];

export function calculateNews2Summary(selectedIndices: Record<string, number>) {
  let total = 0;
  let hasRedScore = false;
  for (const sec of NEWS2_OBSERVATION_SECTIONS) {
    const idx = selectedIndices[sec.id];
    if (typeof idx === 'number' && sec.rows[idx]) {
      const sc = sec.rows[idx].score;
      total += sc;
      if (sc === 3) hasRedScore = true;
    }
  }

  let riskLevel: 'Low' | 'Low–Medium' | 'Medium' | 'High' = 'Low';
  let badgeClass = 'news-risk-low';
  let recommendedFreq = 'Minimum 12 hourly';
  let responseSummary = 'Ward-based response';

  if (total >= 7) {
    riskLevel = 'High';
    badgeClass = 'news-risk-high';
    recommendedFreq = 'Continuous monitoring';
    responseSummary = 'Urgent or emergency response';
  } else if (total >= 5) {
    riskLevel = 'Medium';
    badgeClass = 'news-risk-med';
    recommendedFreq = 'Minimum hourly';
    responseSummary = 'Key threshold for urgent response';
  } else if (hasRedScore) {
    riskLevel = 'Low–Medium';
    badgeClass = 'news-risk-lowmed';
    recommendedFreq = 'Minimum hourly';
    responseSummary = 'Urgent ward-based response';
  }

  return { total, hasRedScore, riskLevel, badgeClass, recommendedFreq, responseSummary };
}
