import React, { useEffect, useMemo, useState } from 'react';
import { CASE_WORKFLOW_SECTIONS } from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';
import {
  isBlockedStudentName,
  STUDENT_NAME_ERROR,
} from '../../utils/studentNameValidator';

interface Step1CaseSetupProps {
  onOpenSaved: () => void;
}

export function Step1CaseSetup({ onOpenSaved }: Step1CaseSetupProps) {
  const {
    assessmentData,
    updateAssessment,
    savedAssessments,
    showStep1Validation,
    resetAssessment,
  } = useAssessment();
  const { caseSetup } = assessmentData;
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  useEffect(() => {
    if (!showResetConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowResetConfirm(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showResetConfirm]);

  const missingSupervisor = showStep1Validation && !caseSetup.supervisor.trim();
  const missingStudent = showStep1Validation && !caseSetup.studentName.trim();
  const studentNameError = useMemo(
    () => (isBlockedStudentName(caseSetup.studentName) ? STUDENT_NAME_ERROR : ''),
    [caseSetup.studentName]
  );
  const studentInvalid = missingStudent || Boolean(studentNameError);
  const missingDate = showStep1Validation && !caseSetup.date.trim();

  const updateField = (field: keyof typeof caseSetup, value: string) => {
    updateAssessment((prev) => ({
      ...prev,
      caseSetup: {
        ...prev.caseSetup,
        [field]: value,
      },
    }));
  };

  return (
    <div className="flex flex-col gap-3">
      {/* Elevated Header Card */}
      <section
        aria-label="Clinic Header"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <div
                className="w-11 h-11 rounded-full bg-secondary-container border border-outline-variant flex items-center justify-center text-secondary"
                aria-label="University of Raparin — College of Nursing Emblem"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  school
                </span>
              </div>
              <div
                className="w-5 h-5 rounded-full bg-clinical-teal text-on-primary flex items-center justify-center border-2 border-surface-container-lowest absolute -bottom-0.5 -right-0.5 shadow-sm"
                aria-hidden="true"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[12px]">
                  add
                </span>
              </div>
            </div>

            <div className="flex flex-col min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-secondary">
                University of Raparin
              </span>
              <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
                College of Nursing
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 ml-auto">
            {savedAssessments.length > 0 && (
              <button
                type="button"
                onClick={onOpenSaved}
                className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[36px] rounded-full bg-surface-container-low border border-outline-variant text-[12px] font-semibold text-primary hover:bg-primary-container transition-colors whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  folder_open
                </span>
                <span>Saved ({savedAssessments.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[36px] rounded-full bg-red-50/80 border border-red-200/80 text-[12px] font-semibold text-red-700 hover:bg-red-100/80 active:scale-[0.98] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <span aria-hidden="true">↻</span>
              <span>New Patient</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1 pt-2 border-t border-outline-variant/60">
          <h1 className="text-[28px] leading-[34px] tracking-[-0.4px] font-bold text-on-surface text-balance">
            Adult Clinic
          </h1>
          <p className="text-[14px] leading-[20px] text-on-surface-variant text-pretty">
            2nd Stage History Taking — Systematic Patient Information
          </p>
        </div>
      </section>

      {/* Clinical Workflow Overview Card + Case Details Form (2-col on desktop) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch">
        <section
          aria-labelledby="assessment-sections-title"
          className="bg-primary-container/70 rounded-[18px] p-4 border border-outline-variant shadow-[0_4px_16px_rgba(13,148,136,0.06)] flex flex-col gap-2.5"
        >
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              checklist
            </span>
            <h2
              id="assessment-sections-title"
              className="text-[15px] leading-[20px] font-semibold text-on-primary-container"
            >
              Assessment Sections
            </h2>
          </div>

          <ul className="grid grid-cols-1 gap-1.5 flex-1">
            {CASE_WORKFLOW_SECTIONS.map((label) => (
              <li
                key={label}
                className="flex items-center bg-surface-container-lowest/85 px-3 py-2 rounded-lg border border-outline-variant/50"
              >
                <span className="text-[13px] leading-[18px] text-on-surface">{label}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Case & Student Details Form Card */}
        <section
          aria-labelledby="case-details-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col justify-between gap-4"
        >
          <header className="flex flex-col gap-1">
            <h2
              id="case-details-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Case &amp; Student Details
            </h2>
            <p className="text-[13px] leading-[18px] text-on-surface-variant">
              Enter supervisor, student name, and date before starting assessment
            </p>
          </header>

          {showStep1Validation && (missingSupervisor || missingStudent || missingDate) && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-error/10 border border-error/30 px-3 py-2.5 text-[12px] leading-[17px] font-medium text-error"
            >
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
                error
              </span>
              <span>
                All three fields (Supervisor, Student Name, and Date) are required before continuing.
              </span>
            </div>
          )}

          <div className="flex flex-col gap-3.5 my-auto">
            {/* Supervisor */}
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Supervisor <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-[20px] absolute left-3.5 pointer-events-none ${
                    missingSupervisor ? 'text-error' : 'text-primary'
                  }`}
                >
                  stethoscope
                </span>
                <input
                  type="text"
                  required
                  aria-invalid={missingSupervisor}
                  value={caseSetup.supervisor}
                  onChange={(e) => updateField('supervisor', e.target.value)}
                  placeholder="Dr. Name"
                  className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] pl-10 pr-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                    missingSupervisor
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                  }`}
                />
              </div>
              {missingSupervisor && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Supervisor name is required.
                </span>
              )}
            </label>

            {/* Student Name */}
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Student Name <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-[20px] absolute left-3.5 pointer-events-none ${
                    studentNameError
                      ? 'text-red-500'
                      : missingStudent
                        ? 'text-error'
                        : 'text-primary'
                  }`}
                >
                  person
                </span>
                <input
                  type="text"
                  required
                  aria-invalid={studentInvalid}
                  value={caseSetup.studentName}
                  onChange={(e) => updateField('studentName', e.target.value)}
                  placeholder="Enter full name"
                  className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] pl-10 pr-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                    studentNameError
                      ? 'border-red-400 focus:border-red-400 focus:ring-red-200 bg-red-50/40'
                      : missingStudent
                        ? 'border-error focus:border-error focus:ring-error/20'
                        : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                  }`}
                />
              </div>
              {studentNameError ? (
                <p role="alert" className="mt-1 text-sm text-red-600 font-medium">
                  {studentNameError}
                </p>
              ) : (
                missingStudent && (
                  <span className="text-[12px] leading-[16px] text-error font-medium">
                    Student name is required.
                  </span>
                )
              )}
            </label>

            {/* Date */}
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Date <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-[20px] absolute left-3.5 pointer-events-none ${
                    missingDate ? 'text-error' : 'text-primary'
                  }`}
                >
                  calendar_today
                </span>
                <input
                  type="date"
                  required
                  aria-invalid={missingDate}
                  value={caseSetup.date}
                  onChange={(e) => updateField('date', e.target.value)}
                  className={`w-full bg-surface-container-low text-on-surface text-[14px] tabular-nums pl-10 pr-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                    missingDate
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                  }`}
                />
              </div>
              {missingDate && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Assessment date is required.
                </span>
              )}
            </label>

            {/* Known Case */}
            <label className="w-full flex flex-col gap-1.5">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Known Case
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="material-symbols-outlined text-[20px] absolute left-3.5 pointer-events-none text-primary"
                >
                  clinical_notes
                </span>
                <input
                  type="text"
                  value={caseSetup.knownCase ?? ''}
                  onChange={(e) => updateField('knownCase', e.target.value)}
                  placeholder="e.g., Known case of HTN, DM (optional)"
                  className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] pl-10 pr-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none transition-colors"
                />
              </div>
            </label>
          </div>
        </section>
      </div>

      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-patient-dialog-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowResetConfirm(false);
          }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[360px] bg-surface-container-lowest rounded-[20px] p-5 shadow-2xl border border-outline-variant flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  restart_alt
                </span>
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <h2
                  id="reset-patient-dialog-title"
                  className="text-[16px] font-semibold text-on-surface"
                >
                  New Patient
                </h2>
                <p className="text-[13px] leading-[19px] text-on-surface-variant">
                  Start a new patient? This will clear all current entries.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className="min-h-[42px] px-4 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-[13px] font-semibold text-on-surface hover:bg-surface-container transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAssessment();
                  setShowResetConfirm(false);
                }}
                className="min-h-[42px] px-4 py-2.5 rounded-xl bg-red-600 text-white text-[13px] font-semibold hover:bg-red-700 active:scale-[0.99] transition-colors"
              >
                Clear &amp; Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
