import React from 'react';
import {
  MEDICATION_ROUTES,
  PMH_JAM_THREADS,
  PSYCHIATRIC_CONDITIONS,
} from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';
import { createId, type MedicationRoute } from '../../types/assessment';

export function Step3MedicalDrugHistory() {
  const {
    assessmentData,
    updateAssessment,
    showStep3Validation,
    isStep3Valid,
  } = useAssessment();
  const mdh = assessmentData.medicalDrugHistory;
  const missingPsych = showStep3Validation && !isStep3Valid;

  const togglePmh = (condition: string) => {
    updateAssessment((prev) => {
      const current = prev.medicalDrugHistory.pmhConditions;
      const exists = current.includes(condition);
      return {
        ...prev,
        medicalDrugHistory: {
          ...prev.medicalDrugHistory,
          pmhConditions: exists
            ? current.filter((c) => c !== condition)
            : [...current, condition],
        },
      };
    });
  };

  const togglePsych = (condition: string) => {
    updateAssessment((prev) => {
      const current = prev.medicalDrugHistory.psychiatricConditions;
      if (condition === 'None') {
        return {
          ...prev,
          medicalDrugHistory: {
            ...prev.medicalDrugHistory,
            psychiatricConditions: current.includes('None') ? [] : ['None'],
          },
        };
      }
      const withoutNone = current.filter((c) => c !== 'None');
      const exists = withoutNone.includes(condition);
      return {
        ...prev,
        medicalDrugHistory: {
          ...prev.medicalDrugHistory,
          psychiatricConditions: exists
            ? withoutNone.filter((c) => c !== condition)
            : [...withoutNone, condition],
        },
      };
    });
  };

  const addHospitalization = () => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        hospitalizations: [
          ...prev.medicalDrugHistory.hospitalizations,
          { id: createId('hosp'), when: '', reason: '' },
        ],
      },
    }));
  };

  const updateHospitalization = (id: string, field: 'when' | 'reason', val: string) => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        hospitalizations: prev.medicalDrugHistory.hospitalizations.map((h) =>
          h.id === id ? { ...h, [field]: val } : h
        ),
      },
    }));
  };

  const removeHospitalization = (id: string) => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        hospitalizations: prev.medicalDrugHistory.hospitalizations.filter((h) => h.id !== id),
      },
    }));
  };

  const addMedication = () => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        medications: [
          ...prev.medicalDrugHistory.medications,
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
    }));
  };

  const updateMedication = (
    id: string,
    field: 'name' | 'group' | 'dosage' | 'frequency' | 'route' | 'note',
    val: string
  ) => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        medications: prev.medicalDrugHistory.medications.map((m) =>
          m.id === id ? { ...m, [field]: val } : m
        ),
      },
    }));
  };

  const removeMedication = (id: string) => {
    updateAssessment((prev) => ({
      ...prev,
      medicalDrugHistory: {
        ...prev.medicalDrugHistory,
        medications: prev.medicalDrugHistory.medications.filter((m) => m.id !== id),
      },
    }));
  };

  return (
    <div className="flex flex-col gap-4">
      {missingPsych && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-error/10 border border-error/30 px-3.5 py-2.5 text-[12px] leading-[17px] font-medium text-error"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5" aria-hidden="true">
            error
          </span>
          <span>
            Please complete Psychiatric History before continuing (select applicable conditions or None).
          </span>
        </div>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Card 1: Past Medical History (PMH) */}
        <section
          aria-labelledby="pmh-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
            <h2 id="pmh-title" className="text-[17px] leading-[22px] font-semibold text-on-surface">
              Past Medical History
            </h2>
            <span className="text-[12px] font-semibold text-on-secondary-container bg-secondary-container px-2.5 py-0.5 rounded-full border border-outline-variant/60">
              Mnemonic: JAM THREADS
            </span>
          </header>

          <div
            className="grid grid-cols-2 gap-1.5"
            role="group"
            aria-label="Past Medical History Conditions"
          >
            {PMH_JAM_THREADS.map((condition) => {
              const active = mdh.pmhConditions.includes(condition);
              return (
                <button
                  key={condition}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePmh(condition)}
                  className={`flex items-center justify-between gap-1.5 px-3 py-2.5 min-w-0 min-h-[42px] rounded-xl border text-left transition-colors ${
                    active
                      ? 'bg-primary-container border-clinical-teal text-on-primary-container'
                      : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-outline'
                  }`}
                >
                  <span className="text-[13px] min-w-0 leading-tight break-words">{condition}</span>
                  <span
                    className={`material-symbols-outlined text-[18px] shrink-0 ${
                      active ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>

          {(mdh.showPmhExtra || mdh.pmhExtraNote.length > 0) && (
            <input
              type="text"
              value={mdh.pmhExtraNote}
              onChange={(e) =>
                updateAssessment((prev) => ({
                  ...prev,
                  medicalDrugHistory: {
                    ...prev.medicalDrugHistory,
                    pmhExtraNote: e.target.value,
                  },
                }))
              }
              placeholder="Other chronic condition or note..."
              className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
            />
          )}

          {!mdh.showPmhExtra && (
            <button
              type="button"
              onClick={() =>
                updateAssessment((prev) => ({
                  ...prev,
                  medicalDrugHistory: {
                    ...prev.medicalDrugHistory,
                    showPmhExtra: true,
                  },
                }))
              }
              className="self-start inline-flex items-center gap-1 text-primary hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal rounded-md py-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="text-[13px] font-semibold">Add extra note / condition</span>
            </button>
          )}
        </section>

        {/* Card 2: Surgical & Hospitalization */}
        <section
          aria-labelledby="psh-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
            <span
              className="material-symbols-outlined text-[20px] text-secondary"
              aria-hidden="true"
            >
              medical_services
            </span>
            <h2 id="psh-title" className="text-[17px] leading-[22px] font-semibold text-on-surface">
              Surgical &amp; Hospitalization
            </h2>
          </header>

          <label className="w-full flex flex-col gap-1">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Past Surgical History (PSH)
            </span>
            <textarea
              rows={2}
              value={mdh.pshNotes}
              onChange={(e) =>
                updateAssessment((prev) => ({
                  ...prev,
                  medicalDrugHistory: {
                    ...prev.medicalDrugHistory,
                    pshNotes: e.target.value,
                  },
                }))
              }
              placeholder="List previous surgeries, procedures, and year (e.g., Appendectomy – 2019)..."
              className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none transition-colors resize-y"
            />
          </label>

          <div className="pt-3 border-t border-outline-variant/60 flex flex-col gap-2.5">
            <span className="text-[13px] leading-[18px] font-semibold text-on-surface">
              Hospitalization History
            </span>

            <div className="flex flex-col gap-2.5">
              {mdh.hospitalizations.map((hosp, idx) => (
                <div
                  key={hosp.id}
                  className={`grid gap-1.5 items-end ${
                    mdh.hospitalizations.length > 1
                      ? 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)_auto]'
                      : 'grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]'
                  }`}
                >
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="text-[12px] font-medium text-on-surface-variant">When</span>
                    <input
                      type="text"
                      value={hosp.when}
                      onChange={(e) => updateHospitalization(hosp.id, 'when', e.target.value)}
                      placeholder="Month / Year"
                      className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1 min-w-0">
                    <span className="text-[12px] font-medium text-on-surface-variant">Reason</span>
                    <input
                      type="text"
                      value={hosp.reason}
                      onChange={(e) => updateHospitalization(hosp.id, 'reason', e.target.value)}
                      placeholder="Diagnosis or reason"
                      className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                    />
                  </label>
                  {mdh.hospitalizations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeHospitalization(hosp.id)}
                      aria-label={`Remove hospitalization entry ${idx + 1}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container hover:text-error shrink-0"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addHospitalization}
              className="self-start inline-flex items-center gap-1 text-primary hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal rounded-md py-1 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                add
              </span>
              <span className="text-[13px] font-semibold">Add another hospitalization</span>
            </button>
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Card 3: Psychiatric History */}
        <section
          aria-labelledby="psych-title"
          className={`bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border flex flex-col gap-3 transition-colors ${
            missingPsych ? 'border-error ring-2 ring-error/15' : 'border-outline-variant/60'
          }`}
        >
          <header className="flex flex-col gap-0.5 pb-2 border-b border-outline-variant/60">
            <h2
              id="psych-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Psychiatric History <span className="text-error" aria-hidden="true">*</span>
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              Mental health condition (select at least one or None)
            </p>
          </header>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Psychiatric History">
            {['None', ...PSYCHIATRIC_CONDITIONS].map((cond) => {
              const active = mdh.psychiatricConditions.includes(cond);
              return (
                <button
                  key={cond}
                  type="button"
                  aria-pressed={active}
                  onClick={() => togglePsych(cond)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-full border text-[13px] transition-colors ${
                    active
                      ? 'bg-primary-container border-clinical-teal text-on-primary-container'
                      : missingPsych
                        ? 'bg-surface-container-low border-error text-on-surface hover:border-clinical-teal'
                        : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-outline'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[16px] shrink-0 ${
                      active ? 'text-primary' : missingPsych ? 'text-error' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {active ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                  <span>{cond}</span>
                </button>
              );
            })}
          </div>
          {missingPsych && (
            <span className="text-[12px] leading-[16px] text-error font-medium">
              Psychiatric history is required (choose a condition or select None).
            </span>
          )}
        </section>

        {/* Card 4: Family & Allergy History */}
        <section
          aria-labelledby="family-allergy-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <h2 id="family-allergy-title" className="sr-only">
            Family &amp; Allergy History
          </h2>

          {/* Family History */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-on-surface">Family History</span>
              <div
                className="grid grid-cols-2 gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant"
                role="radiogroup"
                aria-label="Family History"
              >
                {[
                  { label: 'No', val: false },
                  { label: 'Yes', val: true },
                ].map((opt) => {
                  const active = mdh.familyHistoryHas === opt.val;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() =>
                        updateAssessment((prev) => ({
                          ...prev,
                          medicalDrugHistory: {
                            ...prev.medicalDrugHistory,
                            familyHistoryHas: opt.val,
                          },
                        }))
                      }
                      className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors ${
                        active
                          ? 'bg-surface-container-lowest text-primary shadow-sm border border-outline-variant/60'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {mdh.familyHistoryHas && (
              <textarea
                rows={2}
                value={mdh.familyHistoryDetail}
                onChange={(e) =>
                  updateAssessment((prev) => ({
                    ...prev,
                    medicalDrugHistory: {
                      ...prev.medicalDrugHistory,
                      familyHistoryDetail: e.target.value,
                    },
                  }))
                }
                placeholder="Specify hereditary or family conditions (e.g., Diabetes in father, HTN in mother)..."
                className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none resize-y"
              />
            )}
          </div>

          {/* Allergy History */}
          <div className="pt-3 border-t border-outline-variant/60 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-on-surface">Allergy History</span>
              <span className="inline-flex items-center gap-1 bg-error/10 text-error border border-error/30 px-2.5 py-0.5 rounded-full text-[12px] font-semibold">
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  warning
                </span>
                <span>Safety Check</span>
              </span>
            </div>

            {/* Food Allergy */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="food-allergy-input"
                  className="text-[13px] font-semibold text-on-surface"
                >
                  Food Allergy
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateAssessment((prev) => ({
                      ...prev,
                      medicalDrugHistory: {
                        ...prev.medicalDrugHistory,
                        foodAllergy: prev.medicalDrugHistory.foodAllergy === 'None' ? '' : 'None',
                      },
                    }))
                  }
                  className={`px-3 py-1 min-h-[32px] rounded-full border text-[12px] font-semibold transition-colors ${
                    mdh.foodAllergy === 'None'
                      ? 'bg-primary border-primary text-on-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-clinical-teal'
                  }`}
                >
                  None
                </button>
              </div>
              <input
                id="food-allergy-input"
                type="text"
                value={mdh.foodAllergy}
                onChange={(e) =>
                  updateAssessment((prev) => ({
                    ...prev,
                    medicalDrugHistory: {
                      ...prev.medicalDrugHistory,
                      foodAllergy: e.target.value,
                    },
                  }))
                }
                placeholder="e.g., Shellfish, Nuts, or None"
                className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
              />
            </div>

            {/* Drug Allergy */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="drug-allergy-input"
                  className="text-[13px] font-semibold text-on-surface"
                >
                  Drug Allergy
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateAssessment((prev) => ({
                      ...prev,
                      medicalDrugHistory: {
                        ...prev.medicalDrugHistory,
                        drugAllergy: prev.medicalDrugHistory.drugAllergy === 'None' ? '' : 'None',
                      },
                    }))
                  }
                  className={`px-3 py-1 min-h-[32px] rounded-full border text-[12px] font-semibold transition-colors ${
                    mdh.drugAllergy === 'None'
                      ? 'bg-primary border-primary text-on-primary'
                      : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-clinical-teal'
                  }`}
                >
                  None
                </button>
              </div>
              <input
                id="drug-allergy-input"
                type="text"
                value={mdh.drugAllergy}
                onChange={(e) =>
                  updateAssessment((prev) => ({
                    ...prev,
                    medicalDrugHistory: {
                      ...prev.medicalDrugHistory,
                      drugAllergy: e.target.value,
                    },
                  }))
                }
                placeholder="e.g., Penicillin, NSAIDs, or NKDA"
                className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
              />
            </div>
          </div>
        </section>
      </div>

      {/* Card 5: Drug History */}
      <section
        aria-labelledby="drug-history-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
          <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
            medication
          </span>
          <h2
            id="drug-history-title"
            className="text-[17px] leading-[22px] font-semibold text-on-surface"
          >
            Drug History
          </h2>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {mdh.medications.map((med, idx) => (
            <div
              key={med.id}
              className="bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col gap-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-primary">
                  Medication #{idx + 1}
                </span>
                {mdh.medications.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeMedication(med.id)}
                    className="text-[12px] font-semibold text-error hover:bg-error/10 px-2.5 py-1 min-h-[32px] rounded-md transition-colors"
                  >
                    Remove
                  </button>
                )}
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">Name of drug</span>
                <input
                  type="text"
                  value={med.name}
                  onChange={(e) => updateMedication(med.id, 'name', e.target.value)}
                  placeholder="e.g., Lisinopril"
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">Group</span>
                <input
                  type="text"
                  value={med.group}
                  onChange={(e) => updateMedication(med.id, 'group', e.target.value)}
                  placeholder="e.g., ACE Inhibitor"
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Dosage</span>
                  <input
                    type="text"
                    value={med.dosage}
                    onChange={(e) => updateMedication(med.id, 'dosage', e.target.value)}
                    placeholder="e.g., 10 mg"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Frequency</span>
                  <input
                    type="text"
                    value={med.frequency}
                    onChange={(e) => updateMedication(med.id, 'frequency', e.target.value)}
                    placeholder="e.g., Once daily"
                    className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">
                  Route of administration
                </span>
                <div
                  className="flex flex-wrap gap-1.5"
                  role="radiogroup"
                  aria-label={`Route of administration for Medication ${idx + 1}`}
                >
                  {MEDICATION_ROUTES.map((route: MedicationRoute) => {
                    const active = med.route === route;
                    return (
                      <button
                        key={route}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => updateMedication(med.id, 'route', route)}
                        className={`px-2.5 py-1.5 rounded-full border text-[12px] font-medium transition-colors ${
                          active
                            ? 'bg-primary border-primary text-on-primary'
                            : 'bg-surface-container-lowest border-outline-variant text-on-surface-variant hover:border-clinical-teal'
                        }`}
                      >
                        {route}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">
                  Description / Note
                </span>
                <input
                  type="text"
                  value={med.note ?? ''}
                  onChange={(e) => updateMedication(med.id, 'note', e.target.value)}
                  placeholder="e.g., After meals, adherence or clinical note..."
                  className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                />
              </label>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={addMedication}
          className="w-full inline-flex items-center justify-center gap-1.5 bg-primary-container text-on-primary-container border border-outline-variant font-semibold py-3 rounded-[14px] hover:border-clinical-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            add
          </span>
          <span className="text-[13px]">Add Another Drug</span>
        </button>
      </section>
    </div>
  );
}
