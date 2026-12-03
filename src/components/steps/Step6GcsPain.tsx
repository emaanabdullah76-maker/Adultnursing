import React from 'react';
import {
  GCS_EYE_OPTIONS,
  GCS_MOTOR_OPTIONS,
  GCS_VERBAL_OPTIONS,
  WONG_BAKER_FACES,
} from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';

function WongBakerFaceSvg({ score }: { score: number }) {
  switch (score) {
    case 0:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#DCFCE7" stroke="#15803D" strokeWidth="2" />
          <circle cx="13" cy="14" r="1.6" fill="#15803D" />
          <circle cx="23" cy="14" r="1.6" fill="#15803D" />
          <path
            d="M12 21c1.5 3 4 4.5 6 4.5s4.5-1.5 6-4.5"
            stroke="#15803D"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 2:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#ECFCCB" stroke="#4D7C0F" strokeWidth="2" />
          <circle cx="13" cy="14" r="1.6" fill="#4D7C0F" />
          <circle cx="23" cy="14" r="1.6" fill="#4D7C0F" />
          <path
            d="M13 22c1.5 1.8 3.2 2.5 5 2.5s3.5-.7 5-2.5"
            stroke="#4D7C0F"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 4:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FEF9C3" stroke="#A16207" strokeWidth="2" />
          <circle cx="13" cy="14" r="1.6" fill="#A16207" />
          <circle cx="23" cy="14" r="1.6" fill="#A16207" />
          <line
            x1="13"
            y1="23"
            x2="23"
            y2="23"
            stroke="#A16207"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 6:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FEF3C7" stroke="#B45309" strokeWidth="2" />
          <circle cx="13" cy="14.5" r="1.6" fill="#B45309" />
          <circle cx="23" cy="14.5" r="1.6" fill="#B45309" />
          <path
            d="M13 24c1.5-1.5 3.2-2.2 5-2.2s3.5.7 5 2.2"
            stroke="#B45309"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 8:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FFEDD5" stroke="#C2410C" strokeWidth="2" />
          <path
            d="M11 11.5l3.5 1.5M25 11.5l-3.5 1.5"
            stroke="#C2410C"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="13" cy="15.5" r="1.6" fill="#C2410C" />
          <circle cx="23" cy="15.5" r="1.6" fill="#C2410C" />
          <path
            d="M12.5 25c1.5-2.5 3.5-3.5 5.5-3.5s4 1 5.5 3.5"
            stroke="#C2410C"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    default:
      return (
        <svg className="w-9 h-9" viewBox="0 0 36 36" fill="none" aria-hidden="true">
          <circle cx="18" cy="18" r="15" fill="#FEE2E2" stroke="#B91C1C" strokeWidth="2" />
          <path
            d="M11 11.5l3.5 1.5M25 11.5l-3.5 1.5"
            stroke="#B91C1C"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="13" cy="15.5" r="1.6" fill="#B91C1C" />
          <circle cx="23" cy="15.5" r="1.6" fill="#B91C1C" />
          <path
            d="M12 25.5c1.8-3 3.8-4 6-4s4.2 1 6 4"
            stroke="#B91C1C"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="11" cy="19.5" r="1.1" fill="#B91C1C" />
          <circle cx="25" cy="19.5" r="1.1" fill="#B91C1C" />
        </svg>
      );
  }
}

export function Step6GcsPain() {
  const { assessmentData, updateAssessment } = useAssessment();
  const gcsPain = assessmentData.gcsPain;
  const gcsTotal = gcsPain.eye + gcsPain.verbal + gcsPain.motor;
  const nearestFace = Math.round(gcsPain.painScore / 2) * 2;

  const setGcsField = (field: 'eye' | 'verbal' | 'motor', score: number) => {
    updateAssessment((prev) => ({
      ...prev,
      gcsPain: {
        ...prev.gcsPain,
        [field]: score,
      },
    }));
  };

  const setPainScore = (score: number) => {
    updateAssessment((prev) => ({
      ...prev,
      gcsPain: {
        ...prev.gcsPain,
        painScore: score,
      },
    }));
  };

  const renderGcsGroup = (
    title: string,
    maxLabel: string,
    field: 'eye' | 'verbal' | 'motor',
    options: Array<{ score: number; label: string }>
  ) => {
    const selectedScore = gcsPain[field];
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-[12px] font-semibold text-secondary tracking-wide">{title}</span>
          <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
            {maxLabel}
          </span>
        </div>
        <div
          className="rounded-xl border border-outline-variant divide-y divide-outline-variant overflow-hidden"
          role="radiogroup"
          aria-label={title}
        >
          {options.map((opt) => {
            const active = selectedScore === opt.score;
            return (
              <button
                key={opt.score}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setGcsField(field, opt.score)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors ${
                  active
                    ? 'bg-primary-container/70 text-on-primary-container'
                    : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low'
                }`}
              >
                <span className="text-[13px]">{opt.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[12px] font-semibold tabular-nums ${
                      active
                        ? 'bg-surface-container-lowest border-outline-variant text-primary'
                        : 'bg-surface-container border-outline-variant text-on-surface-variant'
                    }`}
                  >
                    {opt.score}
                  </span>
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      active ? 'text-primary' : 'text-outline'
                    }`}
                    aria-hidden="true"
                  >
                    {active ? 'radio_button_checked' : 'radio_button_unchecked'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
      {/* Card 1: Glasgow Coma Scale (GCS) */}
      <section
        aria-labelledby="gcs-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
          <h2 id="gcs-title" className="text-[17px] leading-[22px] font-semibold text-on-surface">
            Glasgow Coma Scale
          </h2>
          <span className="px-3 py-1 rounded-full bg-primary text-on-primary shadow-sm shrink-0 text-[13px] font-semibold tabular-nums">
            GCS = {gcsTotal} / 15
          </span>
        </header>

        {renderGcsGroup('EYE OPENING', 'Max 4', 'eye', GCS_EYE_OPTIONS)}
        {renderGcsGroup('VERBAL RESPONSE', 'Max 5', 'verbal', GCS_VERBAL_OPTIONS)}
        {renderGcsGroup('MOTOR RESPONSE', 'Max 6', 'motor', GCS_MOTOR_OPTIONS)}
      </section>

      {/* Card 2: Pain Assessment */}
      <section
        aria-labelledby="pain-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant/60">
          <h2 id="pain-title" className="text-[17px] leading-[22px] font-semibold text-on-surface">
            Pain Assessment
          </h2>
          <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container border border-outline-variant text-[12px] font-semibold tabular-nums">
            Score: {gcsPain.painScore} / 10
          </span>
        </header>

        {/* Numerical Rating Scale (0-10) */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-on-surface">
            Numerical Rating Scale (0–10)
          </span>

          <div
            className="grid grid-cols-11 gap-0.5 bg-surface-container-low p-1 rounded-xl border border-outline-variant"
            role="radiogroup"
            aria-label="Numerical Pain Rating Scale 0 to 10"
          >
            {Array.from({ length: 11 }, (_, n) => {
              const active = gcsPain.painScore === n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPainScore(n)}
                  className={`min-w-0 px-0 py-2 min-h-[40px] rounded-lg text-[11px] sm:text-[12px] font-semibold tabular-nums text-center transition-colors ${
                    active
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-1 pt-0.5 text-[12px] font-medium text-on-surface-variant">
            <span>0 • No pain</span>
            <span>5 • Moderate</span>
            <span>10 • Worst</span>
          </div>
        </div>

        {/* Wong-Baker FACES Pain Rating Scale */}
        <div className="pt-3 border-t border-outline-variant/60 flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-on-surface">
            Wong-Baker FACES Pain Rating Scale
          </span>

          <div
            className="grid grid-cols-3 gap-1.5 items-stretch"
            role="radiogroup"
            aria-label="Wong-Baker FACES Pain Rating Scale"
          >
            {WONG_BAKER_FACES.map((face) => {
              const active = nearestFace === face.score;
              return (
                <button
                  key={face.score}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setPainScore(face.score)}
                  className={`h-full flex flex-col items-center justify-between gap-1 p-2.5 rounded-xl border text-center transition-colors ${
                    active
                      ? 'bg-primary-container border-2 border-clinical-teal text-on-primary-container shadow-sm'
                      : 'bg-surface-container-low border-outline-variant text-on-surface hover:border-outline'
                  }`}
                >
                  <WongBakerFaceSvg score={face.score} />
                  <span
                    className={`text-[13px] font-semibold tabular-nums ${
                      active ? 'text-on-primary-container' : 'text-on-surface'
                    }`}
                  >
                    {face.score}
                  </span>
                  <span
                    className={`text-[11px] font-medium leading-tight ${
                      active ? 'text-on-primary-container' : 'text-on-surface-variant'
                    }`}
                  >
                    {face.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
