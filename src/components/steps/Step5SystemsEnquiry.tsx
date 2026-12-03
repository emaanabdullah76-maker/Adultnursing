import React from 'react';
import { SYSTEMS_ENQUIRY_GROUPS, type SystemGroup } from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';

export function Step5SystemsEnquiry() {
  const { assessmentData, updateAssessment } = useAssessment();
  const se = assessmentData.systemsEnquiry;

  const toggleSymptom = (systemId: string, item: string) => {
    const key = `${systemId}:${item}`;
    updateAssessment((prev) => ({
      ...prev,
      systemsEnquiry: {
        ...prev.systemsEnquiry,
        checkedSymptoms: {
          ...prev.systemsEnquiry.checkedSymptoms,
          [key]: !prev.systemsEnquiry.checkedSymptoms[key],
        },
      },
    }));
  };

  const renderCell = (systemId: string, label: string) => {
    const key = `${systemId}:${label}`;
    const active = Boolean(se.checkedSymptoms[key]);
    return (
      <button
        key={key}
        type="button"
        aria-pressed={active}
        onClick={() => toggleSymptom(systemId, label)}
        className={`w-full min-h-[38px] px-2.5 py-1.5 flex items-center justify-between gap-1.5 text-left transition-colors ${
          active
            ? 'bg-primary-container/60 text-on-primary-container'
            : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
        }`}
      >
        <span className="text-[12px] sm:text-[13px] leading-tight min-w-0 break-words">{label}</span>
        <span
          aria-hidden="true"
          className={`material-symbols-outlined text-[16px] shrink-0 ${
            active ? 'text-primary' : 'text-outline'
          }`}
        >
          {active ? 'check_circle' : 'radio_button_unchecked'}
        </span>
      </button>
    );
  };

  const renderHalfCard = (group: SystemGroup) => (
    <section
      key={group.id}
      aria-label={group.title}
      className="h-full min-w-0 bg-surface-container-lowest rounded-[18px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-outline-variant overflow-hidden flex flex-col"
    >
      <div className="bg-primary-container px-2.5 py-2 border-b border-outline-variant flex items-center justify-between gap-1">
        <span className="text-[11px] sm:text-[12px] font-semibold text-on-primary-container tracking-wide min-w-0 break-words">
          {group.title}
        </span>
        <span className="text-[11px] sm:text-[12px] font-semibold text-primary shrink-0">Yes</span>
      </div>
      <div className="divide-y divide-outline-variant flex-1 flex flex-col">
        {group.items.map((item) => renderCell(group.id, item))}
      </div>
    </section>
  );

  const renderFullCard = (group: SystemGroup) => (
    <section
      key={group.id}
      aria-label={group.title}
      className="bg-surface-container-lowest rounded-[18px] shadow-[0_4px_16px_rgba(0,0,0,0.06)] border border-outline-variant overflow-hidden"
    >
      <div className="bg-primary-container px-2.5 py-2 border-b border-outline-variant flex items-center justify-between gap-1">
        <span className="text-[12px] font-semibold text-on-primary-container tracking-wide">
          {group.title}
        </span>
        <span className="text-[12px] font-semibold text-primary shrink-0">Yes</span>
      </div>
      <div className="grid grid-cols-2 gap-px bg-outline-variant">
        {group.items.map((item) => renderCell(group.id, item))}
        {group.items.length % 2 === 1 && (
          <div className="bg-surface-container-low min-h-[38px]" aria-hidden="true" />
        )}
      </div>
    </section>
  );

  const cardio = SYSTEMS_ENQUIRY_GROUPS[0];
  const resp = SYSTEMS_ENQUIRY_GROUPS[1];
  const gi = SYSTEMS_ENQUIRY_GROUPS[2];
  const gu = SYSTEMS_ENQUIRY_GROUPS[3];
  const neuro = SYSTEMS_ENQUIRY_GROUPS[4];
  const locomotor = SYSTEMS_ENQUIRY_GROUPS[5];
  const head = SYSTEMS_ENQUIRY_GROUPS[6];
  const mouth = SYSTEMS_ENQUIRY_GROUPS[7];
  const nose = SYSTEMS_ENQUIRY_GROUPS[8];

  return (
    <div className="flex flex-col gap-2.5">
      {/* Row 1: Cardiovascular + Respiratory */}
      <div className="grid grid-cols-2 gap-2 items-stretch">
        {renderHalfCard(cardio)}
        {renderHalfCard(resp)}
      </div>

      {/* Table 3: Gastrointestinal */}
      {renderFullCard(gi)}

      {/* Table 4: Genitourinary */}
      {renderFullCard(gu)}

      {/* Table 5: Neurological */}
      {renderFullCard(neuro)}

      {/* Row: Locomotor + Head Abnormality */}
      <div className="grid grid-cols-2 gap-2 items-stretch">
        {renderHalfCard(locomotor)}
        {renderHalfCard(head)}
      </div>

      {/* Row: Mouth & Oral Cavity + Nose */}
      <div className="grid grid-cols-2 gap-2 items-stretch">
        {renderHalfCard(mouth)}
        {renderHalfCard(nose)}
      </div>

      {/* Compact "+ Add extra note" */}
      {(se.showExtraFindings || se.extraFindings.length > 0) && (
        <div className="pt-1">
          <textarea
            rows={2}
            value={se.extraFindings}
            onChange={(e) =>
              updateAssessment((prev) => ({
                ...prev,
                systemsEnquiry: {
                  ...prev.systemsEnquiry,
                  extraFindings: e.target.value,
                },
              }))
            }
            placeholder="Additional systems enquiry findings..."
            className="w-full bg-surface-container-lowest text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3 py-2 rounded-xl border border-outline-variant focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none resize-y"
          />
        </div>
      )}

      {!se.showExtraFindings && (
        <button
          type="button"
          onClick={() =>
            updateAssessment((prev) => ({
              ...prev,
              systemsEnquiry: {
                ...prev.systemsEnquiry,
                showExtraFindings: true,
              },
            }))
          }
          className="self-start inline-flex items-center gap-1 text-primary hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal rounded-md py-1.5 px-1 transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
            add
          </span>
          <span className="text-[13px] font-semibold">Add extra note</span>
        </button>
      )}
    </div>
  );
}
