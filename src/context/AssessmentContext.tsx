import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearDraft,
  deleteSavedAssessment,
  getSavedAssessments,
  loadDraft,
  saveAssessment,
  saveDraft,
} from '../services/assessmentService';
import { AssessmentData, createInitialAssessmentData } from '../types/assessment';
import { isBlockedStudentName } from '../utils/studentNameValidator';

interface AssessmentContextValue {
  assessmentData: AssessmentData;
  updateAssessment: (updater: (prev: AssessmentData) => AssessmentData) => void;
  currentStep: number;
  goToStep: (step: number) => void;
  nextStep: () => void;
  prevStep: () => void;
  isStep1Valid: boolean;
  showStep1Validation: boolean;
  isStep2Valid: boolean;
  showStep2Validation: boolean;
  isStep3Valid: boolean;
  showStep3Validation: boolean;
  isSaving: boolean;
  saveWarning: string | null;
  clearSaveWarning: () => void;
  completedRecord: AssessmentData | null;
  setCompletedRecord: (record: AssessmentData | null) => void;
  completeAssessment: () => Promise<void>;
  startNewPatient: () => void;
  resetAssessment: () => void;
  savedAssessments: AssessmentData[];
  loadSavedRecord: (record: AssessmentData) => void;
  removeSavedRecord: (id: string) => void;
}

const AssessmentContext = createContext<AssessmentContextValue | null>(null);

const STEP_STORAGE_KEY = 'uor_adult_clinic_step_v1';

export function isCaseSetupValid(caseSetup: AssessmentData['caseSetup']): boolean {
  return Boolean(
    caseSetup.supervisor.trim() &&
      caseSetup.studentName.trim() &&
      !isBlockedStudentName(caseSetup.studentName) &&
      caseSetup.date.trim()
  );
}

export function isHistoryTemplateValid(
  ht: AssessmentData['historyTemplate']
): boolean {
  return Boolean(
    ht.patientName.trim() &&
      ht.gender &&
      ht.age.trim() &&
      ht.maritalStatus &&
      ht.educationLevel.trim() &&
      ht.occupation.trim() &&
      ht.residence.trim() &&
      ht.bloodGroup &&
      ht.admissionDate.trim() &&
      ht.hospitalWard.trim() &&
      ht.admittingPhysician.trim() &&
      ht.chiefComplaint.trim()
  );
}

export function isMedicalDrugHistoryValid(
  mdh: AssessmentData['medicalDrugHistory']
): boolean {
  return mdh.psychiatricConditions.length > 0;
}

export function AssessmentProvider({ children }: { children: React.ReactNode }) {
  const [assessmentData, setAssessmentData] = useState<AssessmentData>(() => loadDraft());
  const [currentStep, setCurrentStep] = useState<number>(() => {
    try {
      const draft = loadDraft();
      if (!isCaseSetupValid(draft.caseSetup)) {
        return 1;
      }
      const saved = Number(localStorage.getItem(STEP_STORAGE_KEY));
      const clamped = saved >= 1 && saved <= 9 ? saved : 1;
      if (clamped > 2 && !isHistoryTemplateValid(draft.historyTemplate)) {
        return 2;
      }
      if (clamped > 3 && !isMedicalDrugHistoryValid(draft.medicalDrugHistory)) {
        return 3;
      }
      return clamped;
    } catch {
      return 1;
    }
  });
  const [showStep1Validation, setShowStep1Validation] = useState(false);
  const [showStep2Validation, setShowStep2Validation] = useState(false);
  const [showStep3Validation, setShowStep3Validation] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveWarning, setSaveWarning] = useState<string | null>(null);
  const [completedRecord, setCompletedRecord] = useState<AssessmentData | null>(null);
  const [savedAssessments, setSavedAssessments] = useState<AssessmentData[]>(() =>
    getSavedAssessments()
  );

  const isStep1Valid = isCaseSetupValid(assessmentData.caseSetup);
  const isStep2Valid = isHistoryTemplateValid(assessmentData.historyTemplate);
  const isStep3Valid = isMedicalDrugHistoryValid(assessmentData.medicalDrugHistory);

  useEffect(() => {
    if (isStep1Valid && showStep1Validation) {
      setShowStep1Validation(false);
    }
  }, [isStep1Valid, showStep1Validation]);

  useEffect(() => {
    if (isStep2Valid && showStep2Validation) {
      setShowStep2Validation(false);
    }
  }, [isStep2Valid, showStep2Validation]);

  useEffect(() => {
    if (isStep3Valid && showStep3Validation) {
      setShowStep3Validation(false);
    }
  }, [isStep3Valid, showStep3Validation]);

  // Auto-save draft to localStorage on every change
  useEffect(() => {
    saveDraft(assessmentData);
  }, [assessmentData]);

  useEffect(() => {
    try {
      localStorage.setItem(STEP_STORAGE_KEY, String(currentStep));
    } catch {
      // Ignore
    }
  }, [currentStep]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const updateAssessment = useCallback((updater: (prev: AssessmentData) => AssessmentData) => {
    setAssessmentData((prev) => {
      const next = updater(prev);
      return {
        ...next,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const goToStep = useCallback(
    (step: number) => {
      const clamped = Math.max(1, Math.min(9, step));
      if (clamped > 1 && !isCaseSetupValid(assessmentData.caseSetup)) {
        setShowStep1Validation(true);
        setCompletedRecord(null);
        setCurrentStep(1);
        scrollToTop();
        return;
      }
      if (clamped > 2 && !isHistoryTemplateValid(assessmentData.historyTemplate)) {
        setShowStep2Validation(true);
        setCompletedRecord(null);
        setCurrentStep(2);
        scrollToTop();
        return;
      }
      if (clamped > 3 && !isMedicalDrugHistoryValid(assessmentData.medicalDrugHistory)) {
        setShowStep3Validation(true);
        setCompletedRecord(null);
        setCurrentStep(3);
        scrollToTop();
        return;
      }
      if (clamped > 2) {
        setAssessmentData((prev) => {
          const syncedNews2 = { ...prev.news2 };
          if (!syncedNews2.fullName.trim() && prev.historyTemplate.patientName.trim()) {
            syncedNews2.fullName = prev.historyTemplate.patientName;
          }
          if (
            prev.historyTemplate.admissionDate &&
            !syncedNews2.dateOfAdmissionNotApplicable &&
            !syncedNews2.dateOfAdmission
          ) {
            syncedNews2.dateOfAdmission = prev.historyTemplate.admissionDate;
          }
          if (
            syncedNews2.fullName === prev.news2.fullName &&
            syncedNews2.dateOfAdmission === prev.news2.dateOfAdmission
          ) {
            return prev;
          }
          return { ...prev, news2: syncedNews2, updatedAt: new Date().toISOString() };
        });
      }
      setCompletedRecord(null);
      setCurrentStep(clamped);
      scrollToTop();
    },
    [
      assessmentData.caseSetup,
      assessmentData.historyTemplate,
      assessmentData.medicalDrugHistory,
      scrollToTop,
    ]
  );

  const nextStep = useCallback(() => {
    if (currentStep === 1 && !isCaseSetupValid(assessmentData.caseSetup)) {
      setShowStep1Validation(true);
      scrollToTop();
      return;
    }
    if (currentStep === 2 && !isHistoryTemplateValid(assessmentData.historyTemplate)) {
      setShowStep2Validation(true);
      scrollToTop();
      return;
    }
    if (currentStep === 3 && !isMedicalDrugHistoryValid(assessmentData.medicalDrugHistory)) {
      setShowStep3Validation(true);
      scrollToTop();
      return;
    }
    setAssessmentData((prev) => {
      // Sync patient full name & admission date to NEWS2 chart if NEWS2 fields are still blank
      const syncedNews2 = { ...prev.news2 };
      if (!syncedNews2.fullName.trim() && prev.historyTemplate.patientName.trim()) {
        syncedNews2.fullName = prev.historyTemplate.patientName;
      }
      if (
        prev.historyTemplate.admissionDate &&
        !syncedNews2.dateOfAdmissionNotApplicable &&
        !syncedNews2.dateOfAdmission
      ) {
        syncedNews2.dateOfAdmission = prev.historyTemplate.admissionDate;
      }
      return { ...prev, news2: syncedNews2, updatedAt: new Date().toISOString() };
    });
    setCurrentStep((prev) => {
      const next = Math.min(9, prev + 1);
      return next;
    });
    scrollToTop();
  }, [
    assessmentData.caseSetup,
    assessmentData.historyTemplate,
    assessmentData.medicalDrugHistory,
    currentStep,
    scrollToTop,
  ]);

  const prevStep = useCallback(() => {
    setCurrentStep((prev) => Math.max(1, prev - 1));
    scrollToTop();
  }, [scrollToTop]);

  const completeAssessment = useCallback(async () => {
    if (!isCaseSetupValid(assessmentData.caseSetup)) {
      setShowStep1Validation(true);
      setCurrentStep(1);
      scrollToTop();
      return;
    }
    if (!isHistoryTemplateValid(assessmentData.historyTemplate)) {
      setShowStep2Validation(true);
      setCurrentStep(2);
      scrollToTop();
      return;
    }
    if (!isMedicalDrugHistoryValid(assessmentData.medicalDrugHistory)) {
      setShowStep3Validation(true);
      setCurrentStep(3);
      scrollToTop();
      return;
    }
    setIsSaving(true);
    setSaveWarning(null);
    try {
      const result = await saveAssessment(assessmentData);
      setCompletedRecord(result.record);
      setSaveWarning(result.saveWarning ?? null);
      setSavedAssessments(getSavedAssessments());
      scrollToTop();
    } catch {
      const fallbackNow = new Date().toISOString();
      setCompletedRecord({
        ...assessmentData,
        updatedAt: fallbackNow,
        completedAt: fallbackNow,
      });
      setSaveWarning(
        'Saved locally on this device. Cloud backup failed, but you can still download the PDF.'
      );
      scrollToTop();
    } finally {
      setIsSaving(false);
    }
  }, [assessmentData, scrollToTop]);

  const clearSaveWarning = useCallback(() => {
    setSaveWarning(null);
  }, []);

  const startNewPatient = useCallback(() => {
    clearDraft();
    const fresh = createInitialAssessmentData();
    setAssessmentData(fresh);
    setShowStep1Validation(false);
    setShowStep2Validation(false);
    setShowStep3Validation(false);
    setSaveWarning(null);
    setCompletedRecord(null);
    setCurrentStep(1);
    scrollToTop();
  }, [scrollToTop]);

  const resetAssessment = useCallback(() => {
    startNewPatient();
  }, [startNewPatient]);

  const loadSavedRecord = useCallback(
    (record: AssessmentData) => {
      setAssessmentData(record);
      saveDraft(record);
      setShowStep1Validation(false);
      setShowStep2Validation(false);
      setShowStep3Validation(false);
      setSaveWarning(null);
      setCompletedRecord(null);
      setCurrentStep(1);
      scrollToTop();
    },
    [scrollToTop]
  );

  const removeSavedRecord = useCallback((id: string) => {
    const remaining = deleteSavedAssessment(id);
    setSavedAssessments(remaining);
  }, []);

  return (
    <AssessmentContext.Provider
      value={{
        assessmentData,
        updateAssessment,
        currentStep,
        goToStep,
        nextStep,
        prevStep,
        isStep1Valid,
        showStep1Validation,
        isStep2Valid,
        showStep2Validation,
        isStep3Valid,
        showStep3Validation,
        isSaving,
        saveWarning,
        clearSaveWarning,
        completedRecord,
        setCompletedRecord,
        completeAssessment,
        startNewPatient,
        resetAssessment,
        savedAssessments,
        loadSavedRecord,
        removeSavedRecord,
      }}
    >
      {children}
    </AssessmentContext.Provider>
  );
}

export function useAssessment() {
  const ctx = useContext(AssessmentContext);
  if (!ctx) {
    throw new Error('useAssessment must be used within an AssessmentProvider');
  }
  return ctx;
}
