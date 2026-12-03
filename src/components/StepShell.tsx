import React from 'react';
import { ASSESSMENT_STEPS, calculateNews2Summary } from '../data/clinicalConstants';
import { useAssessment } from '../context/AssessmentContext';
import {
  isBlockedStudentName,
  STUDENT_NAME_ERROR,
} from '../utils/studentNameValidator';

interface StepShellProps {
  children: React.ReactNode;
  onOpenSaved: () => void;
}

export function StepShell({ children, onOpenSaved }: StepShellProps) {
  const {
    assessmentData,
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
    completeAssessment,
    isSaving,
    startNewPatient,
    savedAssessments,
  } = useAssessment();

  const meta = ASSESSMENT_STEPS[currentStep - 1] || ASSESSMENT_STEPS[0];
  const gcsTotal =
    assessmentData.gcsPain.eye + assessmentData.gcsPain.verbal + assessmentData.gcsPain.motor;
  const newsSummary = calculateNews2Summary(assessmentData.news2.selectedIndices);
  const studentNameError = isBlockedStudentName(assessmentData.caseSetup.studentName)
    ? STUDENT_NAME_ERROR
    : '';

  return (
    <div className="min-h-screen w-full bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Step Navigation Rail (visible on lg+, keeps 1440px viewport well-composed) */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:justify-between bg-surface-container-lowest border-r border-outline-variant/80 p-4 sticky top-0 h-screen">
        <div className="flex flex-col gap-4 overflow-y-auto">
          {/* University Wordmark */}
          <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant/60">
            <div className="w-9 h-9 rounded-full bg-secondary-container border border-outline-variant flex items-center justify-center text-secondary shrink-0">
              <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
                school
              </span>
            </div>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-secondary truncate">
                University of Raparin
              </div>
              <div className="text-[12px] text-on-surface-variant truncate">
                Adult Clinic · Nursing
              </div>
            </div>
          </div>

          {/* 9-Step Navigation */}
          <nav aria-label="Assessment Steps" className="flex flex-col gap-1">
            {ASSESSMENT_STEPS.map((s) => {
              const isCurrent = s.step === currentStep;
              const isCompleted = s.step < currentStep;
              const lockedByStep1 = s.step > 1 && !isStep1Valid;
              const lockedByStep2 = s.step > 2 && !isStep2Valid;
              const lockedByStep3 = s.step > 3 && !isStep3Valid;
              const isLocked = lockedByStep1 || lockedByStep2 || lockedByStep3;
              return (
                <button
                  key={s.step}
                  type="button"
                  aria-disabled={isLocked}
                  title={
                    lockedByStep1
                      ? 'Enter Supervisor, Student Name, and Date in Step 1 first'
                      : lockedByStep2
                        ? 'Complete required fields in Step 2 (History Taking Template) first'
                        : lockedByStep3
                          ? 'Complete Psychiatric History in Step 3 (Medical & Drug History) first'
                          : undefined
                  }
                  onClick={() => goToStep(s.step)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isCurrent
                      ? 'bg-primary-container text-on-primary-container font-semibold'
                      : isLocked
                        ? 'text-on-surface-variant/60 hover:bg-surface-container-low/70'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums shrink-0 ${
                      isCurrent
                        ? 'bg-primary text-on-primary'
                        : isCompleted
                          ? 'bg-clinical-teal/15 text-primary'
                          : 'bg-surface-container text-on-surface-variant'
                    }`}
                  >
                    {s.step}
                  </span>
                  <span className="text-[13px] truncate flex-1">{s.shortTitle}</span>
                  {isLocked && (
                    <span
                      className="material-symbols-outlined text-[15px] text-on-surface-variant/60 shrink-0"
                      aria-hidden="true"
                    >
                      lock
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Compact Live Clinical Snapshot */}
          <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant text-[12px] flex flex-col gap-1.5">
            <div className="font-semibold text-on-surface truncate">
              {assessmentData.historyTemplate.patientName || 'Active Patient Draft'}
            </div>
            <div className="text-on-surface-variant tabular-nums flex items-center justify-between">
              <span>GCS: {gcsTotal}/15</span>
              <span>Pain: {assessmentData.gcsPain.painScore}/10</span>
              <span>NEWS2: {newsSummary.total}</span>
            </div>
          </div>
        </div>

        {/* Sidebar Footer Actions */}
        <div className="pt-3 border-t border-outline-variant/60 flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenSaved}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-surface-container-low border border-outline-variant text-[12px] font-semibold text-on-surface hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              folder_open
            </span>
            <span>Saved Records ({savedAssessments.length})</span>
          </button>
          <button
            type="button"
            onClick={startNewPatient}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[12px] font-semibold text-primary hover:bg-primary-container/60 transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              restart_alt
            </span>
            <span>New Patient Draft</span>
          </button>
        </div>
      </aside>

      {/* Main Content + Sticky Bottom Navigation */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <main className="w-full max-w-[440px] md:max-w-3xl lg:max-w-4xl mx-auto flex flex-col gap-3 px-4 pt-4 pb-6 flex-1">
          {/* Top Step Progress Bar (faithful to Stitch header) */}
          <header className="flex flex-col gap-1">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] leading-[18px] font-semibold text-primary tabular-nums">
                Step {meta.step} of 9 • {meta.headerLabel}
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums shrink-0">
                {meta.percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={meta.step}
              aria-valuemin={1}
              aria-valuemax={9}
              aria-label={`History taking progress: Step ${meta.step} of 9`}
              className="w-full h-1.5 bg-outline-variant rounded-full overflow-hidden"
            >
              <div
                style={{ width: `${(meta.step / 9) * 100}%` }}
                className="h-full bg-clinical-teal rounded-full transition-all duration-200"
              />
            </div>
          </header>

          {/* Active Step View */}
          {children}
        </main>

        {/* Sticky Bottom Action Bar */}
        <footer className="sticky bottom-0 z-20 bg-surface-container-lowest/90 backdrop-blur-xl border-t border-outline-variant/80 px-4 pt-3 pb-4">
          <div className="w-full max-w-[440px] md:max-w-3xl lg:max-w-4xl mx-auto">
            {currentStep === 1 ? (
              <div className="flex flex-col gap-2">
                {showStep1Validation && !isStep1Valid && (
                  <p
                    role="status"
                    className="text-center text-[12px] leading-[16px] font-medium text-error"
                  >
                    {studentNameError || 'Enter Supervisor, Student Name, and Date to continue.'}
                  </p>
                )}
                <button
                  type="button"
                  disabled={Boolean(studentNameError)}
                  onClick={() => {
                    if (studentNameError) return;
                    nextStep();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold px-6 py-3.5 rounded-[14px] shadow-[0_6px_20px_rgba(0,106,97,0.22)] hover:bg-on-primary-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal focus-visible:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  <span className="text-[16px]">Save &amp; Next →</span>
                </button>
              </div>
            ) : currentStep === 9 ? (
              <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={prevStep}
                  className="inline-flex items-center justify-center gap-1 bg-surface-container-low text-on-surface border border-outline-variant font-semibold px-3.5 sm:px-4 py-3.5 rounded-[14px] hover:bg-surface-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal transition-colors"
                >
                  <span className="text-[14px] whitespace-nowrap">← Back</span>
                </button>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={completeAssessment}
                  className="w-full min-w-0 inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold px-3 sm:px-4 py-3.5 rounded-[14px] shadow-[0_6px_20px_rgba(0,106,97,0.22)] hover:bg-on-primary-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal focus-visible:ring-offset-2 transition-colors disabled:opacity-70"
                >
                  {isSaving && (
                    <span
                      aria-hidden="true"
                      className="w-4 h-4 border-2 border-on-primary/35 border-t-on-primary rounded-full animate-spin shrink-0"
                    />
                  )}
                  <span className="text-[13px] sm:text-[15px] leading-tight text-center">
                    {isSaving ? 'Saving...' : 'Save & Complete Assessment ✓'}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {currentStep === 2 && showStep2Validation && !isStep2Valid && (
                  <p
                    role="status"
                    className="text-center text-[12px] leading-[16px] font-medium text-error"
                  >
                    Complete all required demographics, admission, and chief complaint fields to continue.
                  </p>
                )}
                {currentStep === 3 && showStep3Validation && !isStep3Valid && (
                  <p
                    role="status"
                    className="text-center text-[12px] leading-[16px] font-medium text-error"
                  >
                    Please complete Psychiatric History to continue.
                  </p>
                )}
                <div className="grid grid-cols-[auto_1fr] gap-3">
                  <button
                    type="button"
                    onClick={prevStep}
                    className="inline-flex items-center justify-center gap-1 bg-surface-container-low text-on-surface border border-outline-variant font-semibold px-5 py-3.5 rounded-[14px] hover:bg-surface-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal transition-colors"
                  >
                    <span className="text-[15px] whitespace-nowrap">← Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={nextStep}
                    className="w-full inline-flex items-center justify-center gap-2 bg-primary text-on-primary font-semibold px-6 py-3.5 rounded-[14px] shadow-[0_6px_20px_rgba(0,106,97,0.22)] hover:bg-on-primary-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal focus-visible:ring-offset-2 transition-colors"
                  >
                    <span className="text-[15px] sm:text-[16px] whitespace-nowrap">
                      Save &amp; Next →
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}
