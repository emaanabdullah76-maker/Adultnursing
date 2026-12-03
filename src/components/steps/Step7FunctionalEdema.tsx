import React from 'react';
import { EDEMA_GRADES, MRS_OPTIONS } from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';

export function Step7FunctionalEdema() {
  const { assessmentData, updateAssessment } = useAssessment();
  const fe = assessmentData.functionalEdema;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Card 1: Modified Rankin Scale (mRS) */}
      <section
        aria-labelledby="mrs-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
          <h2 id="mrs-title" className="text-[15px] leading-[20px] font-semibold text-on-surface">
            Modified Rankin Scale (mRS)
          </h2>
          <span className="px-2.5 py-1 rounded-full bg-primary text-on-primary shadow-sm shrink-0 text-[12px] font-semibold tabular-nums">
            mRS = {fe.mrs !== null ? fe.mrs : '—'}
          </span>
        </header>

        <div
          className="rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden"
          role="radiogroup"
          aria-label="Modified Rankin Scale"
        >
          {MRS_OPTIONS.map((opt) => {
            const active = fe.mrs === opt.score;
            const badgeClasses =
              opt.tone === 'primary'
                ? 'bg-primary-container text-on-primary-container border-clinical-teal/30'
                : opt.tone === 'secondary'
                  ? 'bg-secondary-container text-on-secondary-container border-outline-variant'
                  : 'bg-surface-container text-on-surface-variant border-outline-variant';

            return (
              <button
                key={opt.score}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  updateAssessment((prev) => ({
                    ...prev,
                    functionalEdema: { ...prev.functionalEdema, mrs: opt.score },
                  }))
                }
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-primary-container/70 text-on-primary-container'
                    : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {opt.icon === 'custom-memorial' ? (
                    <svg
                      className="w-4 h-4 text-on-surface-variant shrink-0"
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 17V9a5 5 0 0 1 10 0v8"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="3"
                        y1="17"
                        x2="17"
                        y2="17"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                      />
                      <line
                        x1="10"
                        y1="7"
                        x2="10"
                        y2="12"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                      <line
                        x1="8"
                        y1="9"
                        x2="12"
                        y2="9"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  ) : (
                    <span
                      className={`material-symbols-outlined text-[18px] shrink-0 ${
                        opt.tone === 'secondary' ? 'text-secondary' : 'text-primary'
                      }`}
                      aria-hidden="true"
                    >
                      {opt.icon}
                    </span>
                  )}

                  <span
                    className={`px-2 py-0.5 rounded-full border shrink-0 text-[12px] font-medium tabular-nums ${badgeClasses}`}
                  >
                    mRS {opt.score}
                  </span>
                  <span className="text-[13px]">{opt.label}</span>
                </div>

                <span
                  className={`material-symbols-outlined text-[18px] shrink-0 ${
                    active ? 'text-primary' : 'text-outline'
                  }`}
                  aria-hidden="true"
                >
                  {active ? 'radio_button_checked' : 'radio_button_unchecked'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Card 2: Edema Measurement Chart */}
      <section
        aria-labelledby="edema-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
          <h2 id="edema-title" className="text-[15px] leading-[20px] font-semibold text-on-surface">
            Edema Measurement Chart
          </h2>
          <button
            type="button"
            aria-pressed={fe.edema === 'none'}
            onClick={() =>
              updateAssessment((prev) => ({
                ...prev,
                functionalEdema: {
                  ...prev.functionalEdema,
                  edema: prev.functionalEdema.edema === 'none' ? null : 'none',
                },
              }))
            }
            className={`px-3 py-1 rounded-full border text-[12px] font-semibold transition-colors shrink-0 ${
              fe.edema === 'none'
                ? 'bg-primary border-primary text-on-primary'
                : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:border-clinical-teal'
            }`}
          >
            No Edema
          </button>
        </header>

        {/* Compact 3-Column Interactive Table */}
        <div className="rounded-xl border border-outline-variant overflow-hidden">
          <div className="grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1.15fr)_24px] gap-1.5 bg-primary-container px-2.5 py-2 border-b border-outline-variant items-center">
            <span className="text-[12px] font-semibold text-on-primary-container">Grade</span>
            <span className="text-[12px] font-semibold text-on-primary-container">Depth</span>
            <span className="text-[12px] font-semibold text-on-primary-container">
              Rebound Time
            </span>
            <span className="sr-only">Select</span>
          </div>

          <div className="divide-y divide-outline-variant" role="radiogroup" aria-label="Edema Grade">
            {EDEMA_GRADES.map((row) => {
              const active = fe.edema === row.grade;
              return (
                <button
                  key={row.grade}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    updateAssessment((prev) => ({
                      ...prev,
                      functionalEdema: {
                        ...prev.functionalEdema,
                        edema: row.grade,
                      },
                    }))
                  }
                  className={`w-full grid grid-cols-[56px_minmax(0,1fr)_minmax(0,1.15fr)_24px] gap-1.5 px-2.5 py-2.5 text-left items-center transition-colors ${
                    active
                      ? 'bg-primary-container/70 text-on-primary-container'
                      : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                  }`}
                >
                  <span className="text-[12px] font-semibold text-primary">{row.title}</span>
                  <span className="text-[12px] sm:text-[13px] leading-tight min-w-0">{row.depth}</span>
                  <span className="text-[12px] sm:text-[13px] leading-tight text-on-surface-variant min-w-0">
                    {row.rebound}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[18px] justify-self-end ${
                      active ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {active ? 'radio_button_checked' : 'radio_button_unchecked'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {(fe.showEdemaLocation || fe.edemaLocation.length > 0) && (
          <input
            type="text"
            value={fe.edemaLocation}
            onChange={(e) =>
              updateAssessment((prev) => ({
                ...prev,
                functionalEdema: {
                  ...prev.functionalEdema,
                  edemaLocation: e.target.value,
                },
              }))
            }
            placeholder="Location & note (e.g., bilateral pedal, ankle)..."
            className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] px-3.5 py-2.5 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
          />
        )}

        {!fe.showEdemaLocation && (
          <button
            type="button"
            onClick={() =>
              updateAssessment((prev) => ({
                ...prev,
                functionalEdema: {
                  ...prev.functionalEdema,
                  showEdemaLocation: true,
                },
              }))
            }
            className="self-start inline-flex items-center gap-1 text-primary hover:text-on-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal rounded-md py-1 transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="text-[13px] font-semibold">Add location / note</span>
          </button>
        )}
      </section>
    </div>
  );
}
