import React from 'react';
import {
  ARRIVAL_MODES,
  BLOOD_GROUPS,
  EDUCATION_OPTIONS,
  MARITAL_STATUS_OPTIONS,
  SOCRATES_FIELDS,
} from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';
import type { BloodGroup, Gender, MaritalStatus, ModeOfArrival } from '../../types/assessment';

export function Step2HistoryTemplate() {
  const {
    assessmentData,
    updateAssessment,
    showStep2Validation,
    isStep2Valid,
  } = useAssessment();
  const ht = assessmentData.historyTemplate;
  const socrates = ht.socrates;

  const missingPatientName = showStep2Validation && !ht.patientName.trim();
  const missingGender = showStep2Validation && !ht.gender;
  const missingAge = showStep2Validation && !ht.age.trim();
  const missingMaritalStatus = showStep2Validation && !ht.maritalStatus;
  const missingEducation = showStep2Validation && !ht.educationLevel.trim();
  const missingOccupation = showStep2Validation && !ht.occupation.trim();
  const missingResidence = showStep2Validation && !ht.residence.trim();
  const missingBloodGroup = showStep2Validation && !ht.bloodGroup;
  const missingAdmissionDate = showStep2Validation && !ht.admissionDate.trim();
  const missingHospitalWard = showStep2Validation && !ht.hospitalWard.trim();
  const missingAdmittingPhysician = showStep2Validation && !ht.admittingPhysician.trim();
  const missingChiefComplaint = showStep2Validation && !ht.chiefComplaint.trim();

  const updateHt = <K extends keyof typeof ht>(field: K, value: (typeof ht)[K]) => {
    updateAssessment((prev) => ({
      ...prev,
      historyTemplate: {
        ...prev.historyTemplate,
        [field]: value,
      },
    }));
  };

  const updateSocratesField = (
    key: (typeof SOCRATES_FIELDS)[number]['key'],
    value: string
  ) => {
    updateAssessment((prev) => ({
      ...prev,
      historyTemplate: {
        ...prev.historyTemplate,
        socrates: {
          ...prev.historyTemplate.socrates,
          [key]: value,
        },
      },
    }));
  };

  const addExtraNote = () => {
    updateAssessment((prev) => ({
      ...prev,
      historyTemplate: {
        ...prev.historyTemplate,
        socrates: {
          ...prev.historyTemplate.socrates,
          extraNotes: [...prev.historyTemplate.socrates.extraNotes, ''],
        },
      },
    }));
  };

  const updateExtraNote = (idx: number, val: string) => {
    updateAssessment((prev) => {
      const next = [...prev.historyTemplate.socrates.extraNotes];
      next[idx] = val;
      return {
        ...prev,
        historyTemplate: {
          ...prev.historyTemplate,
          socrates: {
            ...prev.historyTemplate.socrates,
            extraNotes: next,
          },
        },
      };
    });
  };

  const removeExtraNote = (idx: number) => {
    updateAssessment((prev) => ({
      ...prev,
      historyTemplate: {
        ...prev.historyTemplate,
        socrates: {
          ...prev.historyTemplate.socrates,
          extraNotes: prev.historyTemplate.socrates.extraNotes.filter((_, i) => i !== idx),
        },
      },
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Protocol Reminder Banner */}
      <button
        type="button"
        aria-pressed={ht.hygieneConfirmed}
        onClick={() => updateHt('hygieneConfirmed', !ht.hygieneConfirmed)}
        className={`w-full text-left rounded-[18px] p-3 border shadow-[0_4px_16px_rgba(13,148,136,0.06)] flex items-center gap-3 transition-colors ${
          ht.hygieneConfirmed
            ? 'bg-primary-container border-clinical-teal'
            : 'bg-primary-container/75 border-outline-variant hover:border-clinical-teal'
        } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal`}
      >
        <div className="w-9 h-9 rounded-full bg-surface-container-lowest border border-outline-variant/70 flex items-center justify-center text-primary shrink-0">
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            clean_hands
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[13px] leading-[18px] text-on-primary-container text-pretty">
            Wash your hands. Introduce yourself, and ask permission to take a history.
          </p>
        </div>
        <span
          className="material-symbols-outlined text-[22px] text-primary shrink-0"
          aria-hidden="true"
        >
          {ht.hygieneConfirmed ? 'check_circle' : 'radio_button_unchecked'}
        </span>
      </button>

      {showStep2Validation && !isStep2Valid && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-error/10 border border-error/30 px-3.5 py-2.5 text-[12px] leading-[17px] font-medium text-error"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            error
          </span>
          <span>
            Please fill in all required Patient Demographics, Admission Information, and Chief Complaint fields before continuing. (Mode of Arrival, Arrival Notes, and History of Presenting Complaint are optional.)
          </span>
        </div>
      )}

      {/* Demographics & Admission grid on larger screens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Card 1: Patient Demographics */}
        <section
          aria-labelledby="demographics-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              badge
            </span>
            <h2
              id="demographics-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Patient Demographics
            </h2>
          </header>

          {/* Patient Name */}
          <label className="w-full flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Patient Name <span className="text-error" aria-hidden="true">*</span>
            </span>
            <input
              type="text"
              required
              aria-invalid={missingPatientName}
              value={ht.patientName}
              onChange={(e) => updateHt('patientName', e.target.value)}
              placeholder="Enter patient full name"
              className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                missingPatientName
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
              }`}
            />
            {missingPatientName && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                Patient name is required.
              </span>
            )}
          </label>

          {/* 2-col row: Gender & Age */}
          <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] gap-3 items-start">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Gender <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div
                className={`grid grid-cols-2 gap-1 bg-surface-container-low p-1 rounded-xl border ${
                  missingGender ? 'border-error' : 'border-outline-variant'
                }`}
                role="radiogroup"
                aria-label="Gender"
              >
                {(['male', 'female'] as Gender[]).map((g) => {
                  const active = ht.gender === g;
                  return (
                    <button
                      key={g}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => updateHt('gender', g)}
                      className={`flex items-center justify-center gap-1 py-2 px-1 min-w-0 min-h-[38px] rounded-lg text-[12px] font-medium transition-colors ${
                        active
                          ? 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant/60'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          active ? 'bg-clinical-teal' : 'border border-outline'
                        }`}
                      />
                      <span className="capitalize truncate">{g}</span>
                    </button>
                  );
                })}
              </div>
              {missingGender && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Gender is required.
                </span>
              )}
            </div>

            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Age <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div className="relative flex items-center">
                <input
                  type="number"
                  required
                  aria-invalid={missingAge}
                  inputMode="numeric"
                  min={0}
                  max={120}
                  value={ht.age}
                  onChange={(e) => updateHt('age', e.target.value)}
                  placeholder="45"
                  className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] tabular-nums pl-3.5 pr-10 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                    missingAge
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                  }`}
                />
                <span className="text-[12px] font-medium text-on-surface-variant absolute right-3 pointer-events-none">
                  yrs
                </span>
              </div>
              {missingAge && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Age is required.
                </span>
              )}
            </label>
          </div>

          {/* Marital Status */}
          <div className="flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Marital Status <span className="text-error" aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Marital Status">
              {MARITAL_STATUS_OPTIONS.map((status: MaritalStatus) => {
                const active = ht.maritalStatus === status;
                return (
                  <button
                    key={status}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateHt('maritalStatus', status)}
                    className={`flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-primary-container border-clinical-teal text-on-primary-container'
                        : missingMaritalStatus
                          ? 'bg-surface-container-low border-error text-on-surface-variant'
                          : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        active ? 'bg-clinical-teal' : 'border border-outline'
                      }`}
                    />
                    <span className="text-[13px]">{status}</span>
                  </button>
                );
              })}
            </div>
            {missingMaritalStatus && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                Marital status is required.
              </span>
            )}
          </div>

          {/* 2-col row: Education Level & Occupation */}
          <div className="grid grid-cols-2 gap-3 items-start">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Education Level <span className="text-error" aria-hidden="true">*</span>
              </span>
              <select
                required
                aria-invalid={missingEducation}
                value={ht.educationLevel}
                onChange={(e) => updateHt('educationLevel', e.target.value)}
                className={`w-full bg-surface-container-low text-on-surface text-[14px] px-3 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                  missingEducation
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                }`}
              >
                {EDUCATION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {missingEducation && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Education level is required.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Occupation <span className="text-error" aria-hidden="true">*</span>
              </span>
              <input
                type="text"
                required
                aria-invalid={missingOccupation}
                value={ht.occupation}
                onChange={(e) => updateHt('occupation', e.target.value)}
                placeholder="e.g., Teacher"
                className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                  missingOccupation
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                }`}
              />
              {missingOccupation && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Occupation is required.
                </span>
              )}
            </label>
          </div>

          {/* Residence */}
          <label className="w-full flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Residence <span className="text-error" aria-hidden="true">*</span>
            </span>
            <input
              type="text"
              required
              aria-invalid={missingResidence}
              value={ht.residence}
              onChange={(e) => updateHt('residence', e.target.value)}
              placeholder="City / District (e.g., Ranya, Sulaymaniyah)"
              className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                missingResidence
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
              }`}
            />
            {missingResidence && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                Residence is required.
              </span>
            )}
          </label>

          {/* Blood Group */}
          <div className="flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Blood Group <span className="text-error" aria-hidden="true">*</span>
            </span>
            <div className="grid grid-cols-4 gap-1.5" role="radiogroup" aria-label="Blood Group">
              {BLOOD_GROUPS.map((bg: BloodGroup) => {
                const active = ht.bloodGroup === bg;
                return (
                  <button
                    key={bg}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateHt('bloodGroup', bg)}
                    className={`py-2 min-h-[40px] rounded-full border text-center text-[12px] font-semibold transition-colors ${
                      active
                        ? 'bg-primary border-primary text-on-primary'
                        : missingBloodGroup
                          ? 'bg-surface-container-low border-error text-on-surface-variant hover:border-clinical-teal'
                          : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-clinical-teal'
                    }`}
                  >
                    {bg}
                  </button>
                );
              })}
            </div>
            {missingBloodGroup && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                Blood group is required.
              </span>
            )}
          </div>
        </section>

        {/* Card 2: Admission Information */}
        <section
          aria-labelledby="admission-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
            <span
              className="material-symbols-outlined text-[20px] text-secondary"
              aria-hidden="true"
            >
              local_hospital
            </span>
            <h2
              id="admission-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Admission Information
            </h2>
          </header>

          {/* 2-col row: Date of Admission & Hospital Ward */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Date of Admission <span className="text-error" aria-hidden="true">*</span>
              </span>
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className={`material-symbols-outlined text-[18px] absolute left-3 pointer-events-none ${
                    missingAdmissionDate ? 'text-error' : 'text-primary'
                  }`}
                >
                  calendar_today
                </span>
                <input
                  type="date"
                  required
                  aria-invalid={missingAdmissionDate}
                  value={ht.admissionDate}
                  onChange={(e) => updateHt('admissionDate', e.target.value)}
                  className={`w-full bg-surface-container-low text-on-surface text-[13px] tabular-nums pl-9 pr-2.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                    missingAdmissionDate
                      ? 'border-error focus:border-error focus:ring-error/20'
                      : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                  }`}
                />
              </div>
              {missingAdmissionDate && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Admission date is required.
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1 min-w-0">
              <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
                Hospital Ward <span className="text-error" aria-hidden="true">*</span>
              </span>
              <input
                type="text"
                required
                aria-invalid={missingHospitalWard}
                value={ht.hospitalWard}
                onChange={(e) => updateHt('hospitalWard', e.target.value)}
                placeholder="e.g., Medical B"
                className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                  missingHospitalWard
                    ? 'border-error focus:border-error focus:ring-error/20'
                    : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
                }`}
              />
              {missingHospitalWard && (
                <span className="text-[12px] leading-[16px] text-error font-medium">
                  Hospital ward is required.
                </span>
              )}
            </label>
          </div>

          {/* Admitting Physician */}
          <label className="w-full flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Admitting Physician <span className="text-error" aria-hidden="true">*</span>
            </span>
            <input
              type="text"
              required
              aria-invalid={missingAdmittingPhysician}
              value={ht.admittingPhysician}
              onChange={(e) => updateHt('admittingPhysician', e.target.value)}
              placeholder="Dr. Name"
              className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors ${
                missingAdmittingPhysician
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
              }`}
            />
            {missingAdmittingPhysician && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                Admitting physician is required.
              </span>
            )}
          </label>

          {/* Mode of Arrival (Optional) */}
          <div className="flex flex-col gap-1.5">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Mode of Arrival{' '}
              <span className="text-[12px] font-normal text-on-surface-variant">(Optional)</span>
            </span>
            <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Mode of Arrival">
              {ARRIVAL_MODES.map((mode: ModeOfArrival) => {
                const active = ht.modeOfArrival === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => updateHt('modeOfArrival', mode)}
                    className={`flex items-center justify-center gap-1 px-1.5 py-2 min-w-0 min-h-[40px] rounded-xl border text-[11px] sm:text-[12px] font-medium transition-colors ${
                      active
                        ? 'bg-primary-container border-clinical-teal text-on-primary-container'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-outline'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        active ? 'bg-clinical-teal' : 'border border-outline'
                      }`}
                    />
                    <span className="truncate">{mode}</span>
                  </button>
                );
              })}
            </div>
            <input
              type="text"
              value={ht.arrivalNotes}
              onChange={(e) => updateHt('arrivalNotes', e.target.value)}
              placeholder="Optional arrival notes (e.g., wheelchair, referred)"
              className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none transition-colors"
            />
          </div>

          {/* History of Chief Complaint & Duration */}
          <label className="w-full flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              History of Chief Complaint &amp; Duration{' '}
              <span className="text-error" aria-hidden="true">*</span>
            </span>
            <textarea
              rows={3}
              required
              aria-invalid={missingChiefComplaint}
              value={ht.chiefComplaint}
              onChange={(e) => updateHt('chiefComplaint', e.target.value)}
              placeholder="Summarize primary complaint and duration in patient's own words..."
              className={`w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[14px] px-3.5 py-2.5 rounded-xl border focus:bg-surface-container-lowest focus:ring-2 focus:outline-none transition-colors resize-y ${
                missingChiefComplaint
                  ? 'border-error focus:border-error focus:ring-error/20'
                  : 'border-outline-variant focus:border-clinical-teal focus:ring-clinical-teal/20'
              }`}
            />
            {missingChiefComplaint && (
              <span className="text-[12px] leading-[16px] text-error font-medium">
                History of chief complaint &amp; duration is required.
              </span>
            )}
          </label>
        </section>
      </div>

      {/* Card 3: History of Presenting Complaint (SOCRATES) - Optional */}
      <section
        aria-labelledby="socrates-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
          <h2
            id="socrates-title"
            className="text-[17px] leading-[22px] font-semibold text-on-surface text-balance"
          >
            History of Presenting Complaint{' '}
            <span className="text-[13px] font-normal text-on-surface-variant">(Optional)</span>
          </h2>
          <span className="text-[12px] font-semibold text-on-secondary-container bg-secondary-container px-2.5 py-0.5 rounded-full border border-outline-variant/60">
            Mnemonic: SOCRATES
          </span>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {SOCRATES_FIELDS.map((field) => (
            <label key={field.key} className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 text-[12px] font-semibold">
                {field.letter}
              </span>
              <input
                type="text"
                aria-label={field.label}
                value={socrates[field.key]}
                onChange={(e) => updateSocratesField(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="flex-1 min-w-0 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none transition-colors"
              />
            </label>
          ))}

          {/* S - Severity (0-10) */}
          <div className="md:col-span-2 flex items-center gap-2 pt-1">
            <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 text-[12px] font-semibold">
              S
            </span>
            <div className="flex-1 min-w-0 bg-surface-container-low px-3 py-2.5 rounded-xl border border-outline-variant flex items-center gap-3">
              <span className="text-[13px] text-on-surface-variant shrink-0">Severity</span>
              <input
                type="range"
                min={0}
                max={10}
                value={socrates.severity}
                onChange={(e) =>
                  updateAssessment((prev) => ({
                    ...prev,
                    historyTemplate: {
                      ...prev.historyTemplate,
                      socrates: {
                        ...prev.historyTemplate.socrates,
                        severity: Number(e.target.value),
                      },
                    },
                  }))
                }
                aria-label="Severity scale 0 to 10"
                className="flex-1 accent-clinical-teal cursor-pointer"
              />
              <span className="text-[13px] font-semibold text-primary tabular-nums shrink-0">
                {socrates.severity} / 10
              </span>
            </div>
          </div>
        </div>

        {/* Extra bullet / notes */}
        {socrates.extraNotes.length > 0 && (
          <div className="flex flex-col gap-2">
            {socrates.extraNotes.map((note, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={note}
                  onChange={(e) => updateExtraNote(idx, e.target.value)}
                  placeholder="Additional clinical note..."
                  className="flex-1 min-w-0 bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => removeExtraNote(idx)}
                  aria-label="Remove extra note"
                  className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-error shrink-0"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={addExtraNote}
          className="self-start inline-flex items-center gap-1 text-primary hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal rounded-md py-1.5 px-1 transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="text-[13px] font-semibold">Add extra bullet / note</span>
        </button>
      </section>
    </div>
  );
}
