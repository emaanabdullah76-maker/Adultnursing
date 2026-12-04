import React from 'react';
import { VACCINE_LIST } from '../../data/clinicalConstants';
import { useAssessment } from '../../context/AssessmentContext';
import type { ImmunizationStatus } from '../../types/assessment';

export function Step4SocialImmunizationVitals() {
  const { assessmentData, updateAssessment } = useAssessment();
  const siv = assessmentData.socialImmunizationVitals;

  const setSocialToggle = (
    boolKey: 'smoking' | 'vapes' | 'hookah' | 'alcohol' | 'illicitDrugUse',
    val: boolean
  ) => {
    updateAssessment((prev) => ({
      ...prev,
      socialImmunizationVitals: {
        ...prev.socialImmunizationVitals,
        [boolKey]: val,
      },
    }));
  };

  const setSocialText = (
    textKey:
      | 'cigarettesPerDay'
      | 'vapesNotes'
      | 'hookahNotes'
      | 'alcoholNotes'
      | 'illicitDrugNotes',
    val: string
  ) => {
    updateAssessment((prev) => ({
      ...prev,
      socialImmunizationVitals: {
        ...prev.socialImmunizationVitals,
        [textKey]: val,
      },
    }));
  };

  const setVaccine = (key: string, status: ImmunizationStatus) => {
    updateAssessment((prev) => ({
      ...prev,
      socialImmunizationVitals: {
        ...prev.socialImmunizationVitals,
        immunizations: {
          ...prev.socialImmunizationVitals.immunizations,
          [key]: status,
        },
      },
    }));
  };

  const setVital = (field: keyof typeof siv.vitals, val: string) => {
    updateAssessment((prev) => ({
      ...prev,
      socialImmunizationVitals: {
        ...prev.socialImmunizationVitals,
        vitals: {
          ...prev.socialImmunizationVitals.vitals,
          [field]: val,
        },
      },
    }));
  };

  const [bpSystolic = '', bpDiastolic = ''] = (siv.vitals.bp || '').split('/');

  const handleBpSideChange = (side: 'sys' | 'dia', raw: string) => {
    const digits = raw.replace(/[^\d]/g, '').slice(0, 3);
    const nextSys = side === 'sys' ? digits : bpSystolic.replace(/[^\d]/g, '').slice(0, 3);
    const nextDia = side === 'dia' ? digits : bpDiastolic.replace(/[^\d]/g, '').slice(0, 3);
    setVital('bp', nextSys || nextDia ? `${nextSys}/${nextDia}` : '');
  };

  const socialItems: Array<{
    label: string;
    boolKey: 'smoking' | 'vapes' | 'hookah' | 'alcohol' | 'illicitDrugUse';
    textKey?:
      | 'cigarettesPerDay'
      | 'vapesNotes'
      | 'hookahNotes'
      | 'alcoholNotes'
      | 'illicitDrugNotes';
    inputType?: string;
    placeholder?: string;
  }> = [
    {
      label: 'Are you smoking?',
      boolKey: 'smoking',
      textKey: 'cigarettesPerDay',
      inputType: 'number',
      placeholder: 'Number of cigarettes / day',
    },
    {
      label: 'Vapes',
      boolKey: 'vapes',
      textKey: 'vapesNotes',
      inputType: 'text',
      placeholder: 'Optional frequency, nicotine strength, duration...',
    },
    {
      label: 'Hookah',
      boolKey: 'hookah',
      textKey: 'hookahNotes',
      inputType: 'text',
      placeholder: 'Optional sessions per week, duration...',
    },
    {
      label: 'Are you alcoholic?',
      boolKey: 'alcohol',
      textKey: 'alcoholNotes',
      inputType: 'text',
      placeholder: 'Optional type, quantity, frequency, duration...',
    },
    {
      label: 'Drug Use (History of illicit drug use)',
      boolKey: 'illicitDrugUse',
      textKey: 'illicitDrugNotes',
      inputType: 'text',
      placeholder: 'Optional substance and duration...',
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        {/* Card 1: Social History */}
        <section
          aria-labelledby="social-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
            <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
              person_check
            </span>
            <h2
              id="social-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Social History
            </h2>
          </header>

          <div className="flex flex-col gap-3">
            {socialItems.map((item, idx) => {
              const isYes = siv[item.boolKey];
              return (
                <div
                  key={item.boolKey}
                  className={`flex flex-col gap-1.5 ${
                    idx < socialItems.length - 1
                      ? 'pb-2.5 border-b border-outline-variant/50'
                      : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] text-on-surface text-pretty">{item.label}</span>
                    <div
                      className="grid grid-cols-2 gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant shrink-0"
                      role="radiogroup"
                      aria-label={item.label}
                    >
                      {[
                        { label: 'Yes', val: true },
                        { label: 'No', val: false },
                      ].map((opt) => {
                        const active = isYes === opt.val;
                        return (
                          <button
                            key={opt.label}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            onClick={() => setSocialToggle(item.boolKey, opt.val)}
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

                  {isYes && item.textKey && (
                    <div className="pt-1">
                      <input
                        type={item.inputType}
                        inputMode={item.inputType === 'number' ? 'numeric' : undefined}
                        min={item.inputType === 'number' ? 0 : undefined}
                        value={siv[item.textKey] ?? ''}
                        onChange={(e) => setSocialText(item.textKey!, e.target.value)}
                        placeholder={item.placeholder}
                        className="w-full bg-surface-container-low text-on-surface placeholder:text-on-surface-variant/70 text-[13px] tabular-nums px-3 py-2 rounded-xl border border-outline-variant focus:bg-surface-container-lowest focus:border-clinical-teal focus:ring-2 focus:ring-clinical-teal/20 focus:outline-none"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Card 2: Immunization History */}
        <section
          aria-labelledby="immunization-title"
          className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
        >
          <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
            <span
              className="material-symbols-outlined text-[20px] text-secondary"
              aria-hidden="true"
            >
              vaccines
            </span>
            <h2
              id="immunization-title"
              className="text-[17px] leading-[22px] font-semibold text-on-surface"
            >
              Immunization History
            </h2>
          </header>

          <div className="flex flex-col gap-2.5">
            {VACCINE_LIST.map((vax, idx) => {
              const status = siv.immunizations[vax.key] || 'unknown';
              return (
                <div
                  key={vax.key}
                  className={`flex flex-col gap-1.5 ${
                    idx < VACCINE_LIST.length - 1
                      ? 'pb-2.5 border-b border-outline-variant/50'
                      : ''
                  }`}
                >
                  <span className="text-[13px] text-on-surface">{vax.label}</span>
                  <div
                    className="grid grid-cols-3 gap-1 bg-surface-container-low p-1 rounded-xl border border-outline-variant"
                    role="radiogroup"
                    aria-label={vax.label}
                  >
                    {(['yes', 'no', 'unknown'] as ImmunizationStatus[]).map((opt) => {
                      const active = status === opt;
                      let activeStyle = 'text-on-surface-variant hover:text-on-surface';
                      if (active && opt === 'yes') {
                        activeStyle =
                          'bg-primary-container border border-clinical-teal text-on-primary-container';
                      } else if (active && opt === 'no') {
                        activeStyle = 'bg-error/10 border border-error/30 text-error';
                      } else if (active && opt === 'unknown') {
                        activeStyle =
                          'bg-surface-container-lowest border border-outline text-on-surface shadow-sm';
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setVaccine(vax.key, opt)}
                          className={`py-2 rounded-lg text-[12px] font-semibold capitalize transition-colors ${activeStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Card 3: Vital Signs */}
      <section
        aria-labelledby="vitals-title"
        className="bg-surface-container-lowest rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] border border-outline-variant/60 flex flex-col gap-3"
      >
        <header className="flex items-center gap-2 pb-2 border-b border-outline-variant/60">
          <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">
            monitor_heart
          </span>
          <h2 id="vitals-title" className="text-[17px] leading-[22px] font-semibold text-on-surface">
            Vital Signs
          </h2>
        </header>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 items-stretch">
          {/* BP */}
          <div className="h-full bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col justify-between gap-1.5 focus-within:border-clinical-teal focus-within:bg-surface-container-lowest transition-colors">
            <span className="text-[13px] font-semibold text-on-surface">BP</span>
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <div className="flex items-baseline min-w-0 flex-1">
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={3}
                  aria-label="Systolic blood pressure"
                  value={bpSystolic}
                  onChange={(e) => handleBpSideChange('sys', e.target.value)}
                  placeholder="120"
                  className="w-[3.2ch] min-w-0 bg-transparent border-0 p-0 text-right text-on-surface placeholder:text-on-surface-variant/60 text-[17px] sm:text-[18px] font-bold tabular-nums focus:ring-0 focus:outline-none"
                />
                <span
                  aria-hidden="true"
                  className="px-0.5 text-[17px] sm:text-[18px] font-bold text-on-surface-variant select-none shrink-0"
                >
                  /
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={3}
                  aria-label="Diastolic blood pressure"
                  value={bpDiastolic}
                  onChange={(e) => handleBpSideChange('dia', e.target.value)}
                  placeholder="80"
                  className="w-[3.2ch] min-w-0 bg-transparent border-0 p-0 text-left text-on-surface placeholder:text-on-surface-variant/60 text-[17px] sm:text-[18px] font-bold tabular-nums focus:ring-0 focus:outline-none"
                />
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant shrink-0">mmHg</span>
            </div>
          </div>

          {/* PR */}
          <label className="h-full bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col justify-between gap-1.5 focus-within:border-clinical-teal focus-within:bg-surface-container-lowest transition-colors">
            <span className="text-[13px] font-semibold text-on-surface">PR</span>
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <input
                type="number"
                inputMode="numeric"
                value={siv.vitals.pr}
                onChange={(e) => setVital('pr', e.target.value)}
                placeholder="72"
                className="w-full min-w-0 bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant/60 text-[18px] sm:text-[19px] font-bold tabular-nums focus:ring-0 focus:outline-none"
              />
              <span className="text-[11px] font-medium text-on-surface-variant shrink-0">bpm</span>
            </div>
          </label>

          {/* T */}
          <label className="h-full bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col justify-between gap-1.5 focus-within:border-clinical-teal focus-within:bg-surface-container-lowest transition-colors">
            <span className="text-[13px] font-semibold text-on-surface">T</span>
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <input
                type="number"
                step="0.1"
                inputMode="decimal"
                value={siv.vitals.temp}
                onChange={(e) => setVital('temp', e.target.value)}
                placeholder="36.8"
                className="w-full min-w-0 bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant/60 text-[18px] sm:text-[19px] font-bold tabular-nums focus:ring-0 focus:outline-none"
              />
              <span className="text-[11px] font-medium text-on-surface-variant shrink-0">°C</span>
            </div>
          </label>

          {/* SpO2 */}
          <label className="h-full bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col justify-between gap-1.5 focus-within:border-clinical-teal focus-within:bg-surface-container-lowest transition-colors">
            <span className="text-[13px] font-semibold text-on-surface">SpO2</span>
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <input
                type="number"
                inputMode="numeric"
                max={100}
                value={siv.vitals.spo2}
                onChange={(e) => setVital('spo2', e.target.value)}
                placeholder="98"
                className="w-full min-w-0 bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant/60 text-[18px] sm:text-[19px] font-bold tabular-nums focus:ring-0 focus:outline-none"
              />
              <span className="text-[11px] font-medium text-on-surface-variant shrink-0">%</span>
            </div>
          </label>

          {/* RR */}
          <label className="col-span-2 sm:col-span-2 lg:col-span-1 h-full bg-surface-container-low rounded-[14px] p-3 border border-outline-variant flex flex-col justify-between gap-1.5 focus-within:border-clinical-teal focus-within:bg-surface-container-lowest transition-colors">
            <span className="text-[13px] font-semibold text-on-surface">RR</span>
            <div className="flex items-baseline justify-between gap-1 min-w-0">
              <input
                type="number"
                inputMode="numeric"
                value={siv.vitals.rr}
                onChange={(e) => setVital('rr', e.target.value)}
                placeholder="16"
                className="w-full min-w-0 bg-transparent border-0 p-0 text-on-surface placeholder:text-on-surface-variant/60 text-[18px] sm:text-[19px] font-bold tabular-nums focus:ring-0 focus:outline-none"
              />
              <span className="text-[11px] font-medium text-on-surface-variant shrink-0">
                /min
              </span>
            </div>
          </label>
        </div>
      </section>
    </div>
  );
}
