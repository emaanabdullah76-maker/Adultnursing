export type Gender = 'male' | 'female';
export type MaritalStatus = 'Single' | 'Married' | 'Divorced' | 'Widowed';
export type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';
export type ModeOfArrival = 'Walk-in' | 'Family' | 'Ambulance';
export type MedicationRoute = 'Oral' | 'IV Infusion' | 'IM' | 'SC' | 'Other';
export type ImmunizationStatus = 'yes' | 'no' | 'unknown';
export type EdemaSelection = 'none' | '1' | '2' | '3' | '4' | null;

export interface HospitalizationEntry {
  id: string;
  when: string;
  reason: string;
}

export interface MedicationEntry {
  id: string;
  name: string;
  group: string;
  dosage: string;
  frequency: string;
  route: MedicationRoute;
  note?: string;
}

export interface CarePlanSectionData {
  bullets: string[];
  note: string;
}

export interface CarePlanEntry {
  id: string;
  kind?: 'standard' | 'custom';
  customTitle?: string;
  customData?: CarePlanSectionData;
  sections: {
    diagnosis: CarePlanSectionData;
    goals: CarePlanSectionData;
    interventions: CarePlanSectionData;
    evaluation: CarePlanSectionData;
  };
}

export interface AssessmentData {
  id: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;

  caseSetup: {
    supervisor: string;
    studentName: string;
    date: string;
    knownCase?: string;
  };

  historyTemplate: {
    hygieneConfirmed: boolean;
    patientName: string;
    gender: Gender;
    age: string;
    maritalStatus: MaritalStatus;
    educationLevel: string;
    occupation: string;
    residence: string;
    bloodGroup: BloodGroup | '';
    admissionDate: string;
    hospitalWard: string;
    admittingPhysician: string;
    modeOfArrival: ModeOfArrival;
    arrivalNotes: string;
    chiefComplaint: string;
    socrates: {
      site: string;
      onset: string;
      character: string;
      radiation: string;
      associations: string;
      time: string;
      exacerbating: string;
      relieving: string;
      severity: number;
      extraNotes: string[];
    };
  };

  medicalDrugHistory: {
    pmhConditions: string[];
    pmhExtraNote: string;
    showPmhExtra: boolean;
    pshNotes: string;
    hospitalizations: HospitalizationEntry[];
    psychiatricConditions: string[];
    familyHistoryHas: boolean;
    familyHistoryDetail: string;
    foodAllergy: string;
    drugAllergy: string;
    medications: MedicationEntry[];
  };

  socialImmunizationVitals: {
    smoking: boolean;
    cigarettesPerDay: string;
    vapes: boolean;
    vapesNotes?: string;
    hookah: boolean;
    hookahNotes?: string;
    alcohol: boolean;
    alcoholNotes?: string;
    illicitDrugUse: boolean;
    illicitDrugNotes: string;
    immunizations: Record<string, ImmunizationStatus>;
    vitals: {
      bp: string;
      pr: string;
      temp: string;
      spo2: string;
      rr: string;
    };
  };

  systemsEnquiry: {
    checkedSymptoms: Record<string, boolean>;
    extraFindings: string;
    showExtraFindings: boolean;
  };

  gcsPain: {
    eye: number;
    verbal: number;
    motor: number;
    painScore: number;
  };

  functionalEdema: {
    mrs: number | null;
    edema: EdemaSelection;
    edemaLocation: string;
    showEdemaLocation: boolean;
  };

  news2: {
    fullName: string;
    dob: string;
    dobNotApplicable: boolean;
    dateOfAdmission: string;
    dateOfAdmissionNotApplicable: boolean;
    observationDate: string;
    observationTime: string;
    selectedIndices: {
      rr: number;
      air: number;
      bp: number;
      pulse: number;
      avpu: number;
      temp: number;
    };
    o2FlowRate: string;
    o2Device: string;
  };

  carePlan: {
    entries: CarePlanEntry[];
  };
}

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function createId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function createEmptyCarePlanEntry(): CarePlanEntry {
  return {
    id: createId('cp'),
    kind: 'standard',
    sections: {
      diagnosis: { bullets: [''], note: '' },
      goals: { bullets: [''], note: '' },
      interventions: { bullets: [''], note: '' },
      evaluation: { bullets: [''], note: '' },
    },
  };
}

export function createCustomCarePlanEntry(): CarePlanEntry {
  return {
    id: createId('cp'),
    kind: 'custom',
    customTitle: '',
    customData: { bullets: [''], note: '' },
    sections: {
      diagnosis: { bullets: [''], note: '' },
      goals: { bullets: [''], note: '' },
      interventions: { bullets: [''], note: '' },
      evaluation: { bullets: [''], note: '' },
    },
  };
}

export function createInitialAssessmentData(): AssessmentData {
  const today = getTodayIsoDate();
  const nowTime = getCurrentTimeHHMM();
  return {
    id: createId('case'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),

    caseSetup: {
      supervisor: '',
      studentName: '',
      date: today,
      knownCase: '',
    },

    historyTemplate: {
      hygieneConfirmed: false,
      patientName: '',
      gender: 'male',
      age: '',
      maritalStatus: 'Married',
      educationLevel: '',
      occupation: '',
      residence: '',
      bloodGroup: '',
      admissionDate: today,
      hospitalWard: '',
      admittingPhysician: '',
      modeOfArrival: 'Walk-in',
      arrivalNotes: '',
      chiefComplaint: '',
      socrates: {
        site: '',
        onset: '',
        character: '',
        radiation: '',
        associations: '',
        time: '',
        exacerbating: '',
        relieving: '',
        severity: 0,
        extraNotes: [],
      },
    },

    medicalDrugHistory: {
      pmhConditions: [],
      pmhExtraNote: '',
      showPmhExtra: false,
      pshNotes: '',
      hospitalizations: [{ id: createId('hosp'), when: '', reason: '' }],
      psychiatricConditions: [],
      familyHistoryHas: false,
      familyHistoryDetail: '',
      foodAllergy: '',
      drugAllergy: '',
      medications: [
        {
          id: createId('med'),
          name: '',
          group: '',
          dosage: '',
          frequency: '',
          route: 'Oral',
          note: '',
        },
      ],
    },

    socialImmunizationVitals: {
      smoking: false,
      cigarettesPerDay: '',
      vapes: false,
      vapesNotes: '',
      hookah: false,
      hookahNotes: '',
      alcohol: false,
      alcoholNotes: '',
      illicitDrugUse: false,
      illicitDrugNotes: '',
      immunizations: {
        influenza: 'unknown',
        covid19: 'unknown',
        dtap: 'unknown',
        mmr: 'unknown',
        hepB: 'unknown',
        hepA: 'unknown',
        pneumococcal: 'unknown',
        varicella: 'unknown',
      },
      vitals: {
        bp: '',
        pr: '',
        temp: '',
        spo2: '',
        rr: '',
      },
    },

    systemsEnquiry: {
      checkedSymptoms: {},
      extraFindings: '',
      showExtraFindings: false,
    },

    gcsPain: {
      eye: 4,
      verbal: 5,
      motor: 6,
      painScore: 0,
    },

    functionalEdema: {
      mrs: null,
      edema: null,
      edemaLocation: '',
      showEdemaLocation: false,
    },

    news2: {
      fullName: '',
      dob: '',
      dobNotApplicable: false,
      dateOfAdmission: today,
      dateOfAdmissionNotApplicable: false,
      observationDate: today,
      observationTime: nowTime,
      selectedIndices: {
        rr: 4, // 12–20 (Score 0)
        air: 0, // A = Air (Score 0)
        bp: 6, // 111–120 (Score 0)
        pulse: 6, // 71–80 (Score 0)
        avpu: 0, // Alert (Score 0)
        temp: 3, // 36.1–37.0 (Score 0)
      },
      o2FlowRate: '',
      o2Device: '',
    },

    carePlan: {
      entries: [createEmptyCarePlanEntry()],
    },
  };
}
