import { supabase } from '../lib/supabase';
import { AssessmentData, createInitialAssessmentData } from '../types/assessment';

const DRAFT_STORAGE_KEY = 'uor_adult_clinic_draft_v1';
const SAVED_RECORDS_KEY = 'uor_adult_clinic_saved_records_v1';

export interface SaveAssessmentResult {
  success: boolean;
  record: AssessmentData;
  savedAt: string;
  cloudSaved?: boolean;
  saveWarning?: string;
}

/**
 * Loads the active in-progress assessment draft from localStorage.
 * Merges safely with initial defaults so schema additions never break existing drafts.
 */
export function loadDraft(): AssessmentData {
  const fallback = createInitialAssessmentData();
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AssessmentData>;
    return {
      ...fallback,
      ...parsed,
      caseSetup: { ...fallback.caseSetup, ...(parsed.caseSetup || {}) },
      historyTemplate: {
        ...fallback.historyTemplate,
        ...(parsed.historyTemplate || {}),
        socrates: {
          ...fallback.historyTemplate.socrates,
          ...(parsed.historyTemplate?.socrates || {}),
        },
      },
      medicalDrugHistory: {
        ...fallback.medicalDrugHistory,
        ...(parsed.medicalDrugHistory || {}),
      },
      socialImmunizationVitals: {
        ...fallback.socialImmunizationVitals,
        ...(parsed.socialImmunizationVitals || {}),
        immunizations: {
          ...fallback.socialImmunizationVitals.immunizations,
          ...(parsed.socialImmunizationVitals?.immunizations || {}),
        },
        vitals: {
          ...fallback.socialImmunizationVitals.vitals,
          ...(parsed.socialImmunizationVitals?.vitals || {}),
        },
      },
      systemsEnquiry: {
        ...fallback.systemsEnquiry,
        ...(parsed.systemsEnquiry || {}),
      },
      gcsPain: {
        ...fallback.gcsPain,
        ...(parsed.gcsPain || {}),
      },
      functionalEdema: {
        ...fallback.functionalEdema,
        ...(parsed.functionalEdema || {}),
      },
      news2: {
        ...fallback.news2,
        ...(parsed.news2 || {}),
        selectedIndices: {
          ...fallback.news2.selectedIndices,
          ...(parsed.news2?.selectedIndices || {}),
        },
      },
      carePlan: {
        ...fallback.carePlan,
        ...(parsed.carePlan || {}),
      },
    };
  } catch {
    return fallback;
  }
}

export function saveDraft(data: AssessmentData): void {
  try {
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getSavedAssessments(): AssessmentData[] {
  try {
    const raw = localStorage.getItem(SAVED_RECORDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function deleteSavedAssessment(id: string): AssessmentData[] {
  const existing = getSavedAssessments().filter((item) => item.id !== id);
  try {
    localStorage.setItem(SAVED_RECORDS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore
  }
  return existing;
}

/**
 * Persists a completed patient assessment record to localStorage and Supabase.
 * Network or database errors are caught gracefully so PDF export is never blocked.
 */
export async function saveAssessment(data: AssessmentData): Promise<SaveAssessmentResult> {
  const now = new Date().toISOString();
  const completedRecord: AssessmentData = {
    ...data,
    updatedAt: now,
    completedAt: now,
  };

  const existing = getSavedAssessments().filter((item) => item.id !== completedRecord.id);
  const updated = [completedRecord, ...existing];

  try {
    localStorage.setItem(SAVED_RECORDS_KEY, JSON.stringify(updated));
    saveDraft(completedRecord);
  } catch {
    // Ignore storage errors
  }

  let cloudSaved = false;
  let saveWarning: string | undefined;

  if (supabase) {
    try {
      const studentName = completedRecord.caseSetup.studentName.trim();
      const patientName = completedRecord.historyTemplate.patientName.trim();
      const { error } = await supabase.from('assessments').insert([
        {
          student_name: studentName,
          patient_name: patientName,
          data: completedRecord,
        },
      ]);

      if (error) {
        console.warn('Supabase assessment insert failed:', error.message);
        saveWarning =
          'Saved locally on this device. Cloud backup could not be completed, but you can still download the PDF.';
      } else {
        cloudSaved = true;
      }
    } catch (err) {
      console.warn('Supabase network error while saving assessment:', err);
      saveWarning =
        'Saved locally on this device. Cloud backup failed due to a network issue, but you can still download the PDF.';
    }
  }

  return {
    success: true,
    record: completedRecord,
    savedAt: now,
    cloudSaved,
    saveWarning,
  };
}
