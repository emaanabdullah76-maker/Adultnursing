import React, { useMemo, useRef, useState } from 'react';
import html2pdf from 'html2pdf.js';
import {
  calculateNews2Summary,
  CARE_PLAN_SECTION_DEFS,
  EDEMA_GRADES,
  EDUCATION_OPTIONS,
  GCS_EYE_OPTIONS,
  GCS_MOTOR_OPTIONS,
  GCS_VERBAL_OPTIONS,
  MRS_OPTIONS,
  NEWS2_OBSERVATION_SECTIONS,
  PMH_JAM_THREADS,
  PSYCHIATRIC_CONDITIONS,
  SOCRATES_FIELDS,
  SYSTEMS_ENQUIRY_GROUPS,
  VACCINE_LIST,
  WONG_BAKER_FACES,
} from '../data/clinicalConstants';
import type { AssessmentData } from '../types/assessment';

interface AssessmentSummaryViewProps {
  record: AssessmentData;
  saveWarning?: string | null;
  onDismissSaveWarning?: () => void;
  onEdit: () => void;
  onStartNew: () => void;
}

const dash = (val?: string | number | null): string => {
  if (val === undefined || val === null) return '—';
  const str = String(val).trim();
  return str.length > 0 ? str : '—';
};

function createCheckboxPngDataUrl(checked: boolean): string | null {
  if (typeof document === 'undefined') return null;
  try {
    const size = 28;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const r = 6;
    const x = 1.5;
    const y = 1.5;
    const w = size - 3;
    const h = size - 3;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();

    if (checked) {
      ctx.fillStyle = '#006a61';
      ctx.fill();
      ctx.strokeStyle = '#006a61';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(7, 14.5);
      ctx.lineTo(12, 19.5);
      ctx.lineTo(21, 9);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.4;
      ctx.stroke();
    }

    return canvas.toDataURL('image/png');
  } catch {
    return null;
  }
}

function SectionHeading({
  number,
  title,
}: {
  number: string;
  title: string;
}) {
  return (
    <div
      style={{
        backgroundColor: '#eff6ff',
        borderBottom: '1px solid #cbd5e1',
        borderLeft: '4px solid #1d4ed8',
        padding: '5px 10px',
        color: '#1e3a8a',
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: '0.03em',
        textTransform: 'uppercase',
        lineHeight: '1.3',
      }}
    >
      {number}. {title}
    </div>
  );
}

function PdfCheckBox({
  checked,
  checkedSrc,
  uncheckedSrc,
}: {
  checked: boolean;
  checkedSrc: string | null;
  uncheckedSrc: string | null;
}) {
  const src = checked ? checkedSrc : uncheckedSrc;
  if (src) {
    return (
      <img
        src={src}
        alt={checked ? 'Checked' : 'Unchecked'}
        width={13}
        height={13}
        style={{
          display: 'inline-block',
          width: '13px',
          height: '13px',
          minWidth: '13px',
          maxWidth: '13px',
          verticalAlign: 'middle',
          margin: 0,
        }}
      />
    );
  }

  return (
    <span
      aria-label={checked ? 'Checked' : 'Unchecked'}
      style={{
        display: 'inline-block',
        width: '13px',
        height: '13px',
        border: `1.5px solid ${checked ? '#006a61' : '#94a3b8'}`,
        borderRadius: '3px',
        backgroundColor: checked ? '#006a61' : '#ffffff',
        color: '#ffffff',
        fontSize: '9px',
        fontWeight: 700,
        lineHeight: '11px',
        textAlign: 'center',
        verticalAlign: 'middle',
      }}
    >
      {checked ? '✓' : ''}
    </span>
  );
}

function chunkPairs<T>(items: T[]): Array<[T, T | null]> {
  const pairs: Array<[T, T | null]> = [];
  for (let i = 0; i < items.length; i += 2) {
    pairs.push([items[i], items[i + 1] ?? null]);
  }
  return pairs;
}

function chunkTriplets<T>(items: T[]): Array<[T, T | null, T | null]> {
  const triplets: Array<[T, T | null, T | null]> = [];
  for (let i = 0; i < items.length; i += 3) {
    triplets.push([items[i], items[i + 1] ?? null, items[i + 2] ?? null]);
  }
  return triplets;
}

const cellBaseStyle: React.CSSProperties = {
  border: '1px solid #e2e8f0',
  padding: '3.5px 6px',
  lineHeight: '1.35',
  verticalAlign: 'top',
  wordBreak: 'break-word',
  overflowWrap: 'break-word',
};

const checkboxTdBaseStyle: React.CSSProperties = {
  border: '1px solid #e2e8f0',
  padding: '3px 2px',
  textAlign: 'center',
  verticalAlign: 'middle',
  lineHeight: 1,
};

const thBaseStyle: React.CSSProperties = {
  ...cellBaseStyle,
  backgroundColor: '#f8fafc',
  color: '#475569',
  fontWeight: 600,
  textAlign: 'left',
};

const theadThStyle: React.CSSProperties = {
  ...cellBaseStyle,
  backgroundColor: '#f1f5f9',
  color: '#334155',
  fontWeight: 700,
  textAlign: 'left',
};

export function AssessmentSummaryView({
  record,
  saveWarning,
  onDismissSaveWarning,
  onEdit,
  onStartNew,
}: AssessmentSummaryViewProps) {
  const reportRef = useRef<HTMLElement | null>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const checkedBoxSrc = useMemo(() => createCheckboxPngDataUrl(true), []);
  const uncheckedBoxSrc = useMemo(() => createCheckboxPngDataUrl(false), []);

  const {
    caseSetup,
    historyTemplate,
    medicalDrugHistory,
    socialImmunizationVitals,
    systemsEnquiry,
    gcsPain,
    functionalEdema,
    news2,
    carePlan,
  } = record;

  const formattedCompletedAt = useMemo(() => {
    const dt = record.completedAt ? new Date(record.completedAt) : new Date();
    if (Number.isNaN(dt.getTime())) return '—';
    return dt.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }, [record.completedAt]);

  const gcsTotal = gcsPain.eye + gcsPain.verbal + gcsPain.motor;
  const eyeOpt = GCS_EYE_OPTIONS.find((o) => o.score === gcsPain.eye);
  const verbalOpt = GCS_VERBAL_OPTIONS.find((o) => o.score === gcsPain.verbal);
  const motorOpt = GCS_MOTOR_OPTIONS.find((o) => o.score === gcsPain.motor);

  const nearestWongBaker = WONG_BAKER_FACES.reduce((prev, curr) =>
    Math.abs(curr.score - gcsPain.painScore) <= Math.abs(prev.score - gcsPain.painScore)
      ? curr
      : prev
  );

  const educationLabel =
    EDUCATION_OPTIONS.find((e) => e.value === historyTemplate.educationLevel && e.value !== '')
      ?.label || dash(historyTemplate.educationLevel);

  const mrsOpt =
    functionalEdema.mrs !== null
      ? MRS_OPTIONS.find((m) => m.score === functionalEdema.mrs)
      : undefined;

  const edemaOpt =
    functionalEdema.edema && functionalEdema.edema !== 'none'
      ? EDEMA_GRADES.find((e) => e.grade === functionalEdema.edema)
      : undefined;

  const newsSummary = calculateNews2Summary(news2.selectedIndices);
  const newsRiskColors =
    newsSummary.riskLevel === 'High'
      ? { bg: '#fee2e2', text: '#7f1d1d', border: '#fca5a5' }
      : newsSummary.riskLevel === 'Medium'
        ? { bg: '#ffedd5', text: '#7c2d12', border: '#fdba74' }
        : newsSummary.riskLevel === 'Low–Medium'
          ? { bg: '#fef9c3', text: '#713f12', border: '#fde047' }
          : { bg: '#dcfce7', text: '#14532d', border: '#86efac' };

  const selectedNewsParams = NEWS2_OBSERVATION_SECTIONS.map((sec) => {
    const idx = news2.selectedIndices[sec.id];
    const row = typeof idx === 'number' ? sec.rows[idx] : undefined;
    let extra = '';
    if (sec.id === 'air' && row?.type === 'o2flow' && news2.o2FlowRate.trim()) {
      extra = ` (${news2.o2FlowRate.trim()})`;
    } else if (sec.id === 'air' && row?.type === 'o2device' && news2.o2Device.trim()) {
      extra = ` (${news2.o2Device.trim()})`;
    }
    return {
      id: sec.id,
      title: sec.title,
      value: row ? `${row.label}${extra}` : '—',
      score: row ? row.score : 0,
    };
  });

  const hospitalizationsToRender =
    medicalDrugHistory.hospitalizations.length > 0
      ? medicalDrugHistory.hospitalizations
      : [{ id: 'empty-hosp', when: '', reason: '' }];

  const medicationsToRender =
    medicalDrugHistory.medications.length > 0
      ? medicalDrugHistory.medications
      : [
          {
            id: 'empty-med',
            name: '',
            group: '',
            dosage: '',
            frequency: '',
            route: 'Oral' as const,
            note: '',
          },
        ];

  const socialRows = [
    {
      label: 'Are you smoking?',
      answer: socialImmunizationVitals.smoking ? 'Yes' : 'No',
      detail: socialImmunizationVitals.smoking
        ? socialImmunizationVitals.cigarettesPerDay.trim()
          ? `${socialImmunizationVitals.cigarettesPerDay.trim()} cig/day`
          : '—'
        : '—',
    },
    {
      label: 'Vapes',
      answer: socialImmunizationVitals.vapes ? 'Yes' : 'No',
      detail: socialImmunizationVitals.vapes
        ? dash(socialImmunizationVitals.vapesNotes)
        : '—',
    },
    {
      label: 'Hookah',
      answer: socialImmunizationVitals.hookah ? 'Yes' : 'No',
      detail: socialImmunizationVitals.hookah
        ? dash(socialImmunizationVitals.hookahNotes)
        : '—',
    },
    {
      label: 'Are you alcoholic?',
      answer: socialImmunizationVitals.alcohol ? 'Yes' : 'No',
      detail: socialImmunizationVitals.alcohol
        ? dash(socialImmunizationVitals.alcoholNotes)
        : '—',
    },
    {
      label: 'Drug Use (Illicit)',
      answer: socialImmunizationVitals.illicitDrugUse ? 'Yes' : 'No',
      detail: socialImmunizationVitals.illicitDrugUse
        ? dash(socialImmunizationVitals.illicitDrugNotes)
        : '—',
    },
  ];

  const pmhPairs = chunkPairs(PMH_JAM_THREADS);
  const psychPairs = chunkPairs(['None', ...PSYCHIATRIC_CONDITIONS]);
  const systemTriplets = chunkTriplets(SYSTEMS_ENQUIRY_GROUPS);

  const handleDownloadPdf = async () => {
    if (!reportRef.current || isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    setPdfError(null);
    try {
      const cleanPatient =
        (historyTemplate.patientName || 'Patient')
          .trim()
          .replace(/[^a-zA-Z0-9]+/g, '_')
          .replace(/^_+|_+$/g, '') || 'Patient';
      const cleanDate = (caseSetup.date || 'Record').replace(/[^a-zA-Z0-9-]+/g, '-');
      const filename = `AdultClinic_${cleanPatient}_${cleanDate}.pdf`;

      const options = {
        margin: [8, 10, 8, 10] as [number, number, number, number],
        filename,
        image: { type: 'jpeg' as const, quality: 0.98 },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['.pdf-section', '.pdf-keep-together', 'tr'] },
        html2canvas: {
          scale: 2,
          useCORS: true,
          windowWidth: 820,
          backgroundColor: '#ffffff',
          onclone: (clonedDoc: Document) => {
            clonedDoc.body.style.background = '#ffffff';
            const clonedReport = clonedDoc.getElementById('clinical-pdf-report');
            if (clonedReport) {
              clonedReport.style.width = '730px';
              clonedReport.style.maxWidth = '730px';
              clonedReport.style.padding = '8px';
              clonedReport.style.margin = '0 auto';
              clonedReport.style.border = 'none';
              clonedReport.style.gap = '10px';
            }
            const style = clonedDoc.createElement('style');
            style.textContent = `
              * {
                --tw-shadow: 0 0 #0000 !important;
                --tw-inset-shadow: 0 0 #0000 !important;
                --tw-ring-shadow: 0 0 #0000 !important;
                --tw-inset-ring-shadow: 0 0 #0000 !important;
                --tw-ring-color: rgba(13, 148, 136, 0.2) !important;
                box-sizing: border-box !important;
              }
            `;
            clonedDoc.head.appendChild(style);
          },
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait' as const,
        },
      };

      const worker = html2pdf();
      await worker
        .set(options as unknown as Parameters<typeof worker.set>[0])
        .from(reportRef.current)
        .save();
    } catch (err) {
      setPdfError(
        err instanceof Error ? err.message : 'Unable to generate PDF. Use Print as fallback.'
      );
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col justify-between">
      <div className="w-full max-w-[860px] mx-auto px-3 sm:px-4 pt-4 pb-8 flex flex-col gap-4 print-only-full">
        {/* Top Completion Banner (hidden in PDF & Print) */}
        <section className="no-print bg-primary-container border border-clinical-teal/40 rounded-[18px] p-4 shadow-[0_6px_24px_rgba(0,0,0,0.06)] flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span
                className="material-symbols-outlined text-[28px] text-primary shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Step 10 • Final Summary &amp; PDF Export
                </span>
                <h1 className="text-[18px] font-bold text-on-primary-container">
                  Assessment Saved &amp; Completed
                </h1>
                <p className="text-[13px] text-on-primary-container/85">
                  Stored locally for {historyTemplate.patientName || 'Patient'} ·{' '}
                  {formattedCompletedAt}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface-container-lowest text-on-surface border border-outline-variant text-[13px] font-semibold hover:bg-surface-container transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  print
                </span>
                <span>Print</span>
              </button>
            </div>
          </div>
        </section>

        {saveWarning && (
          <div
            role="status"
            className="no-print flex items-start justify-between gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-[13px] font-medium text-amber-900"
          >
            <div className="flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] text-amber-700 shrink-0 mt-0.5" aria-hidden="true">
                cloud_off
              </span>
              <span>{saveWarning}</span>
            </div>
            {onDismissSaveWarning && (
              <button
                type="button"
                onClick={onDismissSaveWarning}
                className="text-amber-700 hover:text-amber-900 text-[12px] font-semibold shrink-0"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        {pdfError && (
          <div
            role="alert"
            className="no-print flex items-center gap-2 rounded-xl bg-error/10 border border-error/30 px-4 py-2.5 text-[13px] font-medium text-error"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              error
            </span>
            <span>{pdfError}</span>
          </div>
        )}

        {/* Printable / Exportable A4 Clinical Form Sheet (Compact 4-page layout) */}
        <article
          ref={reportRef}
          id="clinical-pdf-report"
          className="pdf-report-sheet rounded-[14px] p-4 sm:p-5 flex flex-col gap-3"
          style={{ backgroundColor: '#ffffff', color: '#1e293b', fontFamily: 'Inter, sans-serif' }}
        >
          {/* Official Top Header */}
          <header
            className="pdf-section rounded-lg border p-3"
            style={{ backgroundColor: '#f8fafc', borderColor: '#cbd5e1' }}
          >
            <div
              className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              style={{
                paddingBottom: '8px',
                marginBottom: '8px',
                borderBottom: '1px solid #cbd5e1',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    color: '#006a61',
                    fontSize: '10px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    lineHeight: '1.3',
                  }}
                >
                  University of Raparin — College of Nursing | Adult Clinic Assessment
                </div>
                <h2
                  style={{
                    color: '#0f172a',
                    fontSize: '15.5px',
                    fontWeight: 700,
                    marginTop: '2px',
                    lineHeight: '1.25',
                  }}
                >
                  Adult Clinic Comprehensive Patient Assessment Form
                </h2>
              </div>

              <div
                className="w-full sm:w-auto sm:shrink-0"
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '5px 9px',
                  fontSize: '9.5px',
                  lineHeight: '1.4',
                  color: '#475569',
                }}
              >
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <tbody>
                    <tr>
                      <td
                        style={{
                          paddingRight: '10px',
                          paddingBottom: '2px',
                          color: '#64748b',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          verticalAlign: 'top',
                        }}
                      >
                        Record ID
                      </td>
                      <td
                        style={{
                          paddingBottom: '2px',
                          color: '#0f172a',
                          fontWeight: 600,
                          textAlign: 'right',
                          wordBreak: 'break-word',
                        }}
                      >
                        {record.id}
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          paddingRight: '10px',
                          color: '#64748b',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          verticalAlign: 'top',
                        }}
                      >
                        Completed
                      </td>
                      <td
                        style={{
                          color: '#0f172a',
                          fontWeight: 600,
                          textAlign: 'right',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formattedCompletedAt}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Dual Summary Header Table */}
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '6px 0', tableLayout: 'fixed' }}>
              <tbody>
                <tr>
                  <td
                    style={{
                      width: '48%',
                      verticalAlign: 'top',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      padding: '6px 9px',
                      fontSize: '10.5px',
                      lineHeight: '1.4',
                    }}
                  >
                    <div
                      style={{
                        color: '#1d4ed8',
                        fontSize: '9.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        marginBottom: '2px',
                      }}
                    >
                      Student / Nurse Details
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Student Name:</span>{' '}
                      <strong>{dash(caseSetup.studentName)}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Supervisor:</span>{' '}
                      <strong>{dash(caseSetup.supervisor)}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Assessment Date:</span>{' '}
                      <strong>{dash(caseSetup.date)}</strong>
                    </div>
                  </td>
                  <td
                    style={{
                      width: '52%',
                      verticalAlign: 'top',
                      backgroundColor: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px',
                      padding: '6px 9px',
                      fontSize: '10.5px',
                      lineHeight: '1.4',
                    }}
                  >
                    <div
                      style={{
                        color: '#006a61',
                        fontSize: '9.5px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        marginBottom: '2px',
                      }}
                    >
                      Patient Details
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Patient Name:</span>{' '}
                      <strong>{dash(historyTemplate.patientName)}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Age / Gender:</span>{' '}
                      <strong style={{ textTransform: 'capitalize' }}>
                        {historyTemplate.age.trim() ? `${historyTemplate.age.trim()} yrs` : '—'} ·{' '}
                        {dash(historyTemplate.gender)}
                      </strong>{' '}
                      &nbsp;|&nbsp; <span style={{ color: '#64748b' }}>Blood:</span>{' '}
                      <strong>{dash(historyTemplate.bloodGroup)}</strong>
                    </div>
                    <div>
                      <span style={{ color: '#64748b' }}>Ward:</span>{' '}
                      <strong>{dash(historyTemplate.hospitalWard)}</strong> &nbsp;|&nbsp;{' '}
                      <span style={{ color: '#64748b' }}>Admission:</span>{' '}
                      <strong>{dash(historyTemplate.admissionDate)}</strong>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </header>

          {/* SECTION 1: Student & Case Info (Compact 4-column single row) */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="1" title="Student & Case Information" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ ...theadThStyle, width: '25%' }}>Supervisor</th>
                    <th style={{ ...theadThStyle, width: '26%' }}>Student Name</th>
                    <th style={{ ...theadThStyle, width: '18%' }}>Assessment Date</th>
                    <th style={{ ...theadThStyle, width: '31%' }}>Known Case</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={cellBaseStyle}>{dash(caseSetup.supervisor)}</td>
                    <td style={cellBaseStyle}>{dash(caseSetup.studentName)}</td>
                    <td style={cellBaseStyle}>{dash(caseSetup.date)}</td>
                    <td style={cellBaseStyle}>{dash(caseSetup.knownCase)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* SECTION 2: Patient Demographics, Admission Info & SOCRATES */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading
              number="2"
              title="Patient Demographics, Admission Information & SOCRATES"
            />
            <div style={{ padding: '7px 10px', fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '8px 0' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                        Patient Demographics
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          {[
                            ['Hand Hygiene & Permission', historyTemplate.hygieneConfirmed ? 'Confirmed' : 'Not marked'],
                            ['Patient Name', dash(historyTemplate.patientName)],
                            ['Gender', dash(historyTemplate.gender)],
                            ['Age', historyTemplate.age.trim() ? `${historyTemplate.age.trim()} yrs` : '—'],
                            ['Marital Status', dash(historyTemplate.maritalStatus)],
                            ['Education Level', educationLabel],
                            ['Occupation', dash(historyTemplate.occupation)],
                            ['Residence', dash(historyTemplate.residence)],
                            ['Blood Group', dash(historyTemplate.bloodGroup)],
                          ].map(([label, val]) => (
                            <tr key={label}>
                              <th style={{ ...thBaseStyle, width: '48%' }}>{label}</th>
                              <td style={{ ...cellBaseStyle, textTransform: label === 'Gender' ? 'capitalize' : undefined }}>{val}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Admission Information
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          {[
                            ['Date of Admission', dash(historyTemplate.admissionDate)],
                            ['Hospital Ward', dash(historyTemplate.hospitalWard)],
                            ['Admitting Physician', dash(historyTemplate.admittingPhysician)],
                            ['Mode of Arrival', dash(historyTemplate.modeOfArrival)],
                            ['Arrival Notes', dash(historyTemplate.arrivalNotes)],
                            ['Chief Complaint & Duration', dash(historyTemplate.chiefComplaint)],
                          ].map(([label, val]) => {
                            const isChiefComplaint = label === 'Chief Complaint & Duration';
                            return (
                              <tr key={label}>
                                <th
                                  style={{
                                    ...thBaseStyle,
                                    width: '48%',
                                    ...(isChiefComplaint
                                      ? {
                                          backgroundColor: '#fef08a',
                                          color: '#713f12',
                                          fontWeight: 700,
                                        }
                                      : {}),
                                  }}
                                >
                                  {label}
                                </th>
                                <td
                                  style={{
                                    ...cellBaseStyle,
                                    ...(isChiefComplaint
                                      ? {
                                          backgroundColor: '#fef08a',
                                          color: '#0f172a',
                                          fontWeight: 700,
                                        }
                                      : {}),
                                  }}
                                >
                                  {val}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* SOCRATES Table */}
              <div>
                <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                  History of Presenting Complaint (SOCRATES — All 9 Items)
                </div>
                <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ ...theadThStyle, width: '34px', textAlign: 'center' }}>Key</th>
                      <th style={{ ...theadThStyle, width: '28%' }}>Item</th>
                      <th style={theadThStyle}>Recorded Finding</th>
                    </tr>
                  </thead>
                  <tbody>
                    {SOCRATES_FIELDS.map((field) => (
                      <tr key={field.key}>
                        <td
                          style={{
                            ...cellBaseStyle,
                            textAlign: 'center',
                            fontWeight: 700,
                            backgroundColor: '#e6f4f1',
                            color: '#006a61',
                          }}
                        >
                          {field.letter}
                        </td>
                        <td style={{ ...cellBaseStyle, fontWeight: 600, color: '#334155' }}>
                          {field.label}
                        </td>
                        <td style={cellBaseStyle}>{dash(historyTemplate.socrates[field.key])}</td>
                      </tr>
                    ))}
                    <tr>
                      <td
                        style={{
                          ...cellBaseStyle,
                          textAlign: 'center',
                          fontWeight: 700,
                          backgroundColor: '#e6f4f1',
                          color: '#006a61',
                        }}
                      >
                        S
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 600, color: '#334155' }}>
                        Severity (0–10)
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {historyTemplate.socrates.severity} / 10
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          ...cellBaseStyle,
                          textAlign: 'center',
                          fontWeight: 700,
                          backgroundColor: '#f8fafc',
                          color: '#475569',
                        }}
                      >
                        +
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 600, color: '#334155' }}>
                        Extra Clinical Notes
                      </td>
                      <td style={cellBaseStyle}>
                        {historyTemplate.socrates.extraNotes.filter((n) => n.trim()).length > 0
                          ? historyTemplate.socrates.extraNotes.filter((n) => n.trim()).join(' · ')
                          : '—'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 3: Medical, Psychiatric, Allergy & Drug History */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="3" title="Medical, Psychiatric, Allergy & Drug History" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {/* PMH: JAM THREADS */}
              <div>
                <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                  Past Medical History (JAM THREADS)
                </div>
                <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                  <tbody>
                    {pmhPairs.map(([left, right], pIdx) => {
                      const leftChecked = medicalDrugHistory.pmhConditions.includes(left);
                      const rightChecked = right
                        ? medicalDrugHistory.pmhConditions.includes(right)
                        : false;
                      return (
                        <tr key={pIdx}>
                          <td style={{ ...cellBaseStyle, width: '42%', backgroundColor: leftChecked ? '#e6f4f1' : '#ffffff', fontWeight: leftChecked ? 600 : 400 }}>
                            {left}
                          </td>
                          <td style={{ ...checkboxTdBaseStyle, width: '8%', backgroundColor: leftChecked ? '#e6f4f1' : '#ffffff' }}>
                            <PdfCheckBox
                              checked={leftChecked}
                              checkedSrc={checkedBoxSrc}
                              uncheckedSrc={uncheckedBoxSrc}
                            />
                          </td>
                          <td style={{ ...cellBaseStyle, width: '42%', backgroundColor: rightChecked ? '#e6f4f1' : '#ffffff', fontWeight: rightChecked ? 600 : 400 }}>
                            {right || '—'}
                          </td>
                          <td style={{ ...checkboxTdBaseStyle, width: '8%', backgroundColor: rightChecked ? '#e6f4f1' : '#ffffff' }}>
                            {right ? (
                              <PdfCheckBox
                                checked={rightChecked}
                                checkedSrc={checkedBoxSrc}
                                uncheckedSrc={uncheckedBoxSrc}
                              />
                            ) : (
                              '—'
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    <tr>
                      <th style={thBaseStyle}>Other PMH / Note</th>
                      <td colSpan={3} style={cellBaseStyle}>
                        {dash(medicalDrugHistory.pmhExtraNote)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* PSH & Hospitalizations */}
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '8px 0' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '48%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Past Surgical History (PSH)
                      </div>
                      <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '6px', padding: '5px 8px', minHeight: '40px', lineHeight: '1.35' }}>
                        {dash(medicalDrugHistory.pshNotes)}
                      </div>
                    </td>
                    <td style={{ width: '52%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Hospitalization History
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ ...theadThStyle, width: '36%' }}>When</th>
                            <th style={theadThStyle}>Reason</th>
                          </tr>
                        </thead>
                        <tbody>
                          {hospitalizationsToRender.map((h) => (
                            <tr key={h.id}>
                              <td style={cellBaseStyle}>{dash(h.when)}</td>
                              <td style={cellBaseStyle}>{dash(h.reason)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Psychiatric, Family & Allergies */}
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '8px 0' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                        Psychiatric History
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          {psychPairs.map(([left, right], pIdx) => {
                            const leftChecked = medicalDrugHistory.psychiatricConditions.includes(left);
                            const rightChecked = right
                              ? medicalDrugHistory.psychiatricConditions.includes(right)
                              : false;
                            return (
                              <tr key={pIdx}>
                                <td style={{ ...cellBaseStyle, width: '40%', backgroundColor: leftChecked ? '#e6f4f1' : '#ffffff', fontWeight: leftChecked ? 600 : 400 }}>
                                  {left}
                                </td>
                                <td style={{ ...checkboxTdBaseStyle, width: '10%', backgroundColor: leftChecked ? '#e6f4f1' : '#ffffff' }}>
                                  <PdfCheckBox
                                    checked={leftChecked}
                                    checkedSrc={checkedBoxSrc}
                                    uncheckedSrc={uncheckedBoxSrc}
                                  />
                                </td>
                                <td style={{ ...cellBaseStyle, width: '40%', backgroundColor: rightChecked ? '#e6f4f1' : '#ffffff', fontWeight: rightChecked ? 600 : 400 }}>
                                  {right || '—'}
                                </td>
                                <td style={{ ...checkboxTdBaseStyle, width: '10%', backgroundColor: rightChecked ? '#e6f4f1' : '#ffffff' }}>
                                  {right ? (
                                    <PdfCheckBox
                                      checked={rightChecked}
                                      checkedSrc={checkedBoxSrc}
                                      uncheckedSrc={uncheckedBoxSrc}
                                    />
                                  ) : (
                                    '—'
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </td>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Family &amp; Allergy History
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <th style={{ ...thBaseStyle, width: '42%' }}>Family History</th>
                            <td style={cellBaseStyle}>
                              {medicalDrugHistory.familyHistoryHas ? 'Yes' : 'No'}
                            </td>
                          </tr>
                          <tr>
                            <th style={thBaseStyle}>Family Details</th>
                            <td style={cellBaseStyle}>
                              {medicalDrugHistory.familyHistoryHas
                                ? dash(medicalDrugHistory.familyHistoryDetail)
                                : '—'}
                            </td>
                          </tr>
                          <tr>
                            <th style={{ ...thBaseStyle, color: '#ba1a1a' }}>Food Allergy</th>
                            <td style={cellBaseStyle}>{dash(medicalDrugHistory.foodAllergy)}</td>
                          </tr>
                          <tr>
                            <th style={{ ...thBaseStyle, color: '#ba1a1a' }}>Drug Allergy</th>
                            <td style={cellBaseStyle}>{dash(medicalDrugHistory.drugAllergy)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Drug History Table */}
              <div>
                <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                  Drug History
                </div>
                <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ ...theadThStyle, width: '5%', textAlign: 'center' }}>#</th>
                      <th style={{ ...theadThStyle, width: '20%' }}>Name of Drug</th>
                      <th style={{ ...theadThStyle, width: '16%' }}>Group</th>
                      <th style={{ ...theadThStyle, width: '12%' }}>Dosage</th>
                      <th style={{ ...theadThStyle, width: '14%' }}>Frequency</th>
                      <th style={{ ...theadThStyle, width: '12%' }}>Route</th>
                      <th style={{ ...theadThStyle, width: '21%' }}>Description / Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {medicationsToRender.map((med, idx) => (
                      <tr key={med.id}>
                        <td style={{ ...cellBaseStyle, textAlign: 'center' }}>{idx + 1}</td>
                        <td style={cellBaseStyle}>{dash(med.name)}</td>
                        <td style={cellBaseStyle}>{dash(med.group)}</td>
                        <td style={cellBaseStyle}>{dash(med.dosage)}</td>
                        <td style={cellBaseStyle}>{dash(med.frequency)}</td>
                        <td style={cellBaseStyle}>
                          {med.name.trim() ? dash(med.route) : '—'}
                        </td>
                        <td style={cellBaseStyle}>{dash(med.note)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 4: Social History, Immunization History & Vital Signs */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="4" title="Social History, Immunization History & Vital Signs" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '8px 0' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '46%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                        Social History
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ ...theadThStyle, width: '48%' }}>Item</th>
                            <th style={{ ...theadThStyle, width: '18%', textAlign: 'center' }}>Status</th>
                            <th style={{ ...theadThStyle, width: '34%' }}>Details</th>
                          </tr>
                        </thead>
                        <tbody>
                          {socialRows.map((row) => (
                            <tr key={row.label}>
                              <td style={cellBaseStyle}>{row.label}</td>
                              <td style={{ ...cellBaseStyle, textAlign: 'center', fontWeight: 600 }}>
                                {row.answer}
                              </td>
                              <td style={cellBaseStyle}>{row.detail}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </td>

                    <td style={{ width: '54%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Immunization History
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ ...theadThStyle, width: '58%' }}>Vaccine</th>
                            <th style={{ ...theadThStyle, width: '14%', textAlign: 'center', padding: '3.5px 2px' }}>Yes</th>
                            <th style={{ ...theadThStyle, width: '14%', textAlign: 'center', padding: '3.5px 2px' }}>No</th>
                            <th style={{ ...theadThStyle, width: '14%', textAlign: 'center', padding: '3.5px 2px' }}>Unk.</th>
                          </tr>
                        </thead>
                        <tbody>
                          {VACCINE_LIST.map((vax) => {
                            const st = socialImmunizationVitals.immunizations[vax.key] || 'unknown';
                            return (
                              <tr key={vax.key}>
                                <td style={cellBaseStyle}>{vax.label}</td>
                                <td style={{ ...checkboxTdBaseStyle, backgroundColor: st === 'yes' ? '#e6f4f1' : '#ffffff' }}>
                                  <PdfCheckBox
                                    checked={st === 'yes'}
                                    checkedSrc={checkedBoxSrc}
                                    uncheckedSrc={uncheckedBoxSrc}
                                  />
                                </td>
                                <td style={{ ...checkboxTdBaseStyle, backgroundColor: st === 'no' ? '#fee2e2' : '#ffffff' }}>
                                  <PdfCheckBox
                                    checked={st === 'no'}
                                    checkedSrc={checkedBoxSrc}
                                    uncheckedSrc={uncheckedBoxSrc}
                                  />
                                </td>
                                <td style={{ ...checkboxTdBaseStyle, backgroundColor: st === 'unknown' ? '#f1f5f9' : '#ffffff' }}>
                                  <PdfCheckBox
                                    checked={st === 'unknown'}
                                    checkedSrc={checkedBoxSrc}
                                    uncheckedSrc={uncheckedBoxSrc}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>

              {/* Vital Signs */}
              <div>
                <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                  Vital Signs
                </div>
                <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ ...theadThStyle, width: '20%' }}>BP (mmHg)</th>
                      <th style={{ ...theadThStyle, width: '20%' }}>PR (bpm)</th>
                      <th style={{ ...theadThStyle, width: '20%' }}>Temp (°C)</th>
                      <th style={{ ...theadThStyle, width: '20%' }}>SpO2 (%)</th>
                      <th style={{ ...theadThStyle, width: '20%' }}>RR (/min)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {(() => {
                          const rawBp = socialImmunizationVitals.vitals.bp.trim();
                          if (!rawBp || rawBp === '/') return '—';
                          if (rawBp.includes('/')) {
                            const [sys = '', dia = ''] = rawBp.split('/');
                            if (!sys.trim() && !dia.trim()) return '—';
                            return `${sys.trim() || '—'}/${dia.trim() || '—'} mmHg`;
                          }
                          return `${rawBp} mmHg`;
                        })()}
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {socialImmunizationVitals.vitals.pr.trim()
                          ? `${socialImmunizationVitals.vitals.pr.trim()} bpm`
                          : '—'}
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {socialImmunizationVitals.vitals.temp.trim()
                          ? `${socialImmunizationVitals.vitals.temp.trim()} °C`
                          : '—'}
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {socialImmunizationVitals.vitals.spo2.trim()
                          ? `${socialImmunizationVitals.vitals.spo2.trim()}%`
                          : '—'}
                      </td>
                      <td style={{ ...cellBaseStyle, fontWeight: 700 }}>
                        {socialImmunizationVitals.vitals.rr.trim()
                          ? `${socialImmunizationVitals.vitals.rr.trim()} /min`
                          : '—'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* SECTION 5: Systems Enquiry (Balanced 3x3 Grid for All 9 Systems) */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="5" title="Systems Enquiry (All 9 Systems)" />
            <div style={{ padding: '7px 10px', fontSize: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '6px 6px' }}>
                <tbody>
                  {systemTriplets.map((triplet, rowIdx) => (
                    <tr key={rowIdx}>
                      {triplet.map((group, colIdx) => (
                        <td key={group ? group.id : `empty-${colIdx}`} style={{ width: '33.33%', verticalAlign: 'top', padding: 0 }}>
                          {group ? (
                            <div style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden' }}>
                              <div
                                style={{
                                  backgroundColor: '#f1f5f9',
                                  borderBottom: '1px solid #cbd5e1',
                                  padding: '3.5px 6px',
                                  fontSize: '9.5px',
                                  fontWeight: 700,
                                  color: '#1e3a8a',
                                  textTransform: 'uppercase',
                                }}
                              >
                                {group.title}
                              </div>
                              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                                <tbody>
                                  {group.items.map((item) => {
                                    const checked = Boolean(
                                      systemsEnquiry.checkedSymptoms[`${group.id}:${item}`]
                                    );
                                    return (
                                      <tr key={item}>
                                        <td
                                          style={{
                                            borderBottom: '1px solid #f1f5f9',
                                            padding: '3px 6px',
                                            width: '84%',
                                            lineHeight: '1.3',
                                            backgroundColor: checked ? '#e6f4f1' : '#ffffff',
                                            color: checked ? '#003732' : '#334155',
                                            fontWeight: checked ? 600 : 400,
                                            wordBreak: 'break-word',
                                            overflowWrap: 'break-word',
                                          }}
                                        >
                                          {item}
                                        </td>
                                        <td
                                          style={{
                                            borderBottom: '1px solid #f1f5f9',
                                            borderLeft: '1px solid #f1f5f9',
                                            padding: '3px 2px',
                                            width: '16%',
                                            textAlign: 'center',
                                            verticalAlign: 'middle',
                                            backgroundColor: checked ? '#e6f4f1' : '#ffffff',
                                            lineHeight: 1,
                                          }}
                                        >
                                          <PdfCheckBox
                                            checked={checked}
                                            checkedSrc={checkedBoxSrc}
                                            uncheckedSrc={uncheckedBoxSrc}
                                          />
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          ) : null}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div
                style={{
                  backgroundColor: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: '6px',
                  padding: '5px 8px',
                  fontSize: '10.5px',
                  lineHeight: '1.35',
                }}
              >
                <strong style={{ color: '#475569' }}>Extra Findings / Notes:</strong>{' '}
                {dash(systemsEnquiry.extraFindings)}
              </div>
            </div>
          </section>

          {/* SECTION 6: Glasgow Coma Scale & Pain Score */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="6" title="Glasgow Coma Scale (GCS) & Pain Assessment" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '8px 0' }}>
                <tbody>
                  <tr>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#006a61', marginBottom: '3px' }}>
                        Glasgow Coma Scale
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <th style={{ ...thBaseStyle, width: '46%' }}>Eye Opening (E)</th>
                            <td style={cellBaseStyle}>{gcsPain.eye} — {eyeOpt?.label || '—'}</td>
                          </tr>
                          <tr>
                            <th style={thBaseStyle}>Verbal Response (V)</th>
                            <td style={cellBaseStyle}>{gcsPain.verbal} — {verbalOpt?.label || '—'}</td>
                          </tr>
                          <tr>
                            <th style={thBaseStyle}>Motor Response (M)</th>
                            <td style={cellBaseStyle}>{gcsPain.motor} — {motorOpt?.label || '—'}</td>
                          </tr>
                          <tr style={{ backgroundColor: '#e6f4f1' }}>
                            <th style={{ ...thBaseStyle, backgroundColor: '#e6f4f1', color: '#003732', fontWeight: 700 }}>
                              Total GCS Score
                            </th>
                            <td style={{ ...cellBaseStyle, color: '#006a61', fontWeight: 700 }}>
                              {gcsTotal} / 15
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                    <td style={{ width: '50%', verticalAlign: 'top', padding: 0 }}>
                      <div style={{ fontSize: '9.5px', fontWeight: 700, textTransform: 'uppercase', color: '#1d4ed8', marginBottom: '3px' }}>
                        Pain Score (Numerical &amp; Wong-Baker)
                      </div>
                      <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                        <tbody>
                          <tr>
                            <th style={{ ...thBaseStyle, width: '46%' }}>Numerical Rating (0–10)</th>
                            <td style={{ ...cellBaseStyle, fontWeight: 700 }}>{gcsPain.painScore} / 10</td>
                          </tr>
                          <tr>
                            <th style={thBaseStyle}>Wong-Baker Scale</th>
                            <td style={{ ...cellBaseStyle, fontWeight: 600 }}>
                              Face {nearestWongBaker.score} — {nearestWongBaker.label}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* SECTION 7: Modified Rankin Scale (mRS) & Edema Grade */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="7" title="Functional Status (mRS) & Edema Assessment" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                <tbody>
                  <tr>
                    <th style={{ ...thBaseStyle, width: '34%' }}>Modified Rankin Scale (mRS)</th>
                    <td style={cellBaseStyle}>
                      {mrsOpt ? `Score ${mrsOpt.score} — ${mrsOpt.label}` : '—'}
                    </td>
                  </tr>
                  <tr>
                    <th style={thBaseStyle}>Edema Grade</th>
                    <td style={cellBaseStyle}>
                      {functionalEdema.edema === 'none'
                        ? 'None (No pitting edema)'
                        : edemaOpt
                          ? `${edemaOpt.title} (${edemaOpt.depth}; ${edemaOpt.rebound})`
                          : '—'}
                    </td>
                  </tr>
                  <tr>
                    <th style={thBaseStyle}>Edema Location</th>
                    <td style={cellBaseStyle}>{dash(functionalEdema.edemaLocation)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* SECTION 8: NEWS2 Observation Chart */}
          <section
            className="pdf-section rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <SectionHeading number="8" title="NEWS2 Observation Chart" />
            <div style={{ padding: '7px 10px', fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ ...theadThStyle, width: '24%' }}>Full Name</th>
                    <th style={{ ...theadThStyle, width: '19%' }}>Date of Birth</th>
                    <th style={{ ...theadThStyle, width: '21%' }}>Date of Admission</th>
                    <th style={{ ...theadThStyle, width: '19%' }}>Obs. Date</th>
                    <th style={{ ...theadThStyle, width: '17%' }}>Obs. Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td style={{ ...cellBaseStyle, fontWeight: 600 }}>{dash(news2.fullName)}</td>
                    <td style={cellBaseStyle}>
                      {news2.dobNotApplicable ? 'N/A' : dash(news2.dob)}
                    </td>
                    <td style={cellBaseStyle}>
                      {news2.dateOfAdmissionNotApplicable ? 'N/A' : dash(news2.dateOfAdmission)}
                    </td>
                    <td style={cellBaseStyle}>{dash(news2.observationDate)}</td>
                    <td style={cellBaseStyle}>{dash(news2.observationTime)}</td>
                  </tr>
                </tbody>
              </table>

              <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ ...theadThStyle, width: '54%' }}>Physiological Parameter</th>
                    <th style={{ ...theadThStyle, width: '32%' }}>Recorded Range / Value</th>
                    <th style={{ ...theadThStyle, width: '14%', textAlign: 'center' }}>Score</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedNewsParams.map((p) => (
                    <tr key={p.id}>
                      <td style={{ ...cellBaseStyle, fontWeight: 600 }}>{p.title}</td>
                      <td style={cellBaseStyle}>{p.value}</td>
                      <td style={{ ...cellBaseStyle, textAlign: 'center', fontWeight: 700 }}>
                        {p.score}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td style={{ ...cellBaseStyle, fontWeight: 600, backgroundColor: '#f8fafc' }}>
                      Supplemental O2 Details
                    </td>
                    <td colSpan={2} style={{ ...cellBaseStyle, backgroundColor: '#f8fafc' }}>
                      Flow Rate: {dash(news2.o2FlowRate)} &nbsp;|&nbsp; Device: {dash(news2.o2Device)}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div
                style={{
                  backgroundColor: newsRiskColors.bg,
                  border: `1px solid ${newsRiskColors.border}`,
                  color: newsRiskColors.text,
                  borderRadius: '6px',
                  padding: '6px 10px',
                  lineHeight: '1.35',
                }}
              >
                <strong>NEWS TOTAL: {newsSummary.total}</strong> ({newsSummary.riskLevel} Clinical Risk)
              </div>
            </div>
          </section>

          {/* SECTION 9: Nursing Student Care Plan */}
          <section
            className="rounded-lg border overflow-hidden"
            style={{ borderColor: '#cbd5e1' }}
          >
            <div className="pdf-keep-together">
              <SectionHeading number="9" title="Nursing Student Care Plan" />
            </div>
            <div style={{ padding: '7px 10px', fontSize: '10.5px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {carePlan.entries.map((entry, idx) => {
                if (entry.kind === 'custom') {
                  const custom = entry.customData || { bullets: [], note: '' };
                  const cleanBullets = custom.bullets.filter((b) => b.trim().length > 0);
                  return (
                    <div
                      key={entry.id}
                      className="pdf-keep-together"
                      style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden' }}
                    >
                      <div
                        style={{
                          backgroundColor: '#e6f4f1',
                          borderBottom: '1px solid #cbd5e1',
                          padding: '4px 9px',
                          fontWeight: 700,
                          color: '#003732',
                        }}
                      >
                        {entry.customTitle?.trim() || `Care Plan Entry #${idx + 1}`}
                      </div>
                      <div style={{ padding: '6px 9px', lineHeight: '1.4' }}>
                        <div>
                          <strong style={{ color: '#475569' }}>Key Points:</strong>{' '}
                          {cleanBullets.length > 0 ? (
                            <ul style={{ margin: '3px 0 4px 16px', padding: 0, listStyleType: 'disc' }}>
                              {cleanBullets.map((b, bIdx) => (
                                <li key={bIdx}>{b}</li>
                              ))}
                            </ul>
                          ) : (
                            <span>—</span>
                          )}
                        </div>
                        <div style={{ marginTop: '3px' }}>
                          <strong style={{ color: '#475569' }}>Description / Clinical Note:</strong>{' '}
                          {dash(custom.note)}
                        </div>
                      </div>
                    </div>
                  );
                }

                const secPairs = chunkPairs(CARE_PLAN_SECTION_DEFS);
                return (
                  <div
                    key={entry.id}
                    className="pdf-keep-together"
                    style={{ border: '1px solid #cbd5e1', borderRadius: '6px', overflow: 'hidden' }}
                  >
                    <div
                      style={{
                        backgroundColor: '#f1f5f9',
                        borderBottom: '1px solid #cbd5e1',
                        padding: '4px 9px',
                        fontWeight: 700,
                        color: '#0f172a',
                      }}
                    >
                      Care Plan Entry #{idx + 1}
                    </div>
                    <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'separate', borderSpacing: '6px 6px' }}>
                      <tbody>
                        {secPairs.map(([leftDef, rightDef], pIdx) => (
                          <tr key={pIdx}>
                            {[leftDef, rightDef].map((def, colIdx) => {
                              if (!def) return <td key={colIdx} style={{ width: '50%' }} />;
                              const sec = entry.sections[def.key];
                              const cleanBullets = sec.bullets.filter((b) => b.trim().length > 0);
                              return (
                                <td
                                  key={def.key}
                                  style={{
                                    width: '50%',
                                    verticalAlign: 'top',
                                    backgroundColor: '#f8fafc',
                                    border: '1px solid #e2e8f0',
                                    borderRadius: '6px',
                                    padding: '5px 8px',
                                    lineHeight: '1.35',
                                  }}
                                >
                                  <div
                                    style={{
                                      fontWeight: 700,
                                      marginBottom: '3px',
                                      color: def.tone === 'blue' ? '#1d4ed8' : '#006a61',
                                    }}
                                  >
                                    {def.title}
                                  </div>
                                  <div>
                                    <strong style={{ color: '#475569' }}>Key Points:</strong>{' '}
                                    {cleanBullets.length > 0 ? (
                                      <ul style={{ margin: '2px 0 4px 15px', padding: 0, listStyleType: 'disc' }}>
                                        {cleanBullets.map((b, bIdx) => (
                                          <li key={bIdx}>{b}</li>
                                        ))}
                                      </ul>
                                    ) : (
                                      <span>—</span>
                                    )}
                                  </div>
                                  <div style={{ marginTop: '2px' }}>
                                    <strong style={{ color: '#475569' }}>Description:</strong>{' '}
                                    {dash(sec.note)}
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>
          </section>

          {/* System & Developer Attribution Footer Card */}
          <footer
            className="pdf-section"
            style={{
              breakInside: 'avoid',
              pageBreakInside: 'avoid',
              borderTop: '1px solid #CBD5E1',
              borderRight: '1px solid #CBD5E1',
              borderBottom: '1px solid #CBD5E1',
              borderLeft: '1px solid #CBD5E1',
              backgroundColor: '#F8FAFC',
              padding: '12px',
              borderRadius: '8px',
            }}
          >
            <table style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse' }}>
              <tbody>
                <tr>
                  <td
                    style={{
                      width: '50%',
                      verticalAlign: 'top',
                      textAlign: 'left',
                      paddingRight: '8px',
                      lineHeight: '1.45',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Adult Clinic Digital Assessment System
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#475569',
                        marginTop: '2px',
                      }}
                    >
                      Built for University of Raparin — College of Nursing
                    </div>
                  </td>
                  <td
                    style={{
                      width: '50%',
                      verticalAlign: 'top',
                      textAlign: 'right',
                      paddingLeft: '8px',
                      lineHeight: '1.45',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        color: '#0F172A',
                      }}
                    >
                      Developed by AB EMAAN
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#475569',
                        marginTop: '2px',
                      }}
                    >
                      Software Engineering Student • College of Engineering
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        fontStyle: 'italic',
                        color: '#64748B',
                        marginTop: '3px',
                      }}
                    >
                      Built with faith, crafted with precision, in service of healing.
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </footer>
        </article>
      </div>

      {/* Sticky Bottom Action Bar (hidden when printing) */}
      <footer className="no-print sticky bottom-0 z-20 bg-surface-container-lowest/95 backdrop-blur-xl border-t border-outline-variant px-4 py-3">
        <div className="w-full max-w-[860px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="grid grid-cols-2 sm:flex items-center gap-2">
            <button
              type="button"
              onClick={onEdit}
              className="min-w-0 inline-flex items-center justify-center gap-1.5 bg-surface-container-low text-on-surface border border-outline-variant font-semibold px-2.5 sm:px-4 py-3 rounded-[14px] hover:bg-surface-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal transition-colors text-[12px] sm:text-[13px] whitespace-nowrap"
            >
              <span>← Edit Care Plan</span>
            </button>
            <button
              type="button"
              onClick={onStartNew}
              className="min-w-0 inline-flex items-center justify-center gap-1.5 bg-surface-container-low text-on-surface border border-outline-variant font-semibold px-2.5 sm:px-4 py-3 rounded-[14px] hover:bg-surface-container active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal transition-colors text-[12px] sm:text-[13px] whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px] sm:text-[17px] shrink-0" aria-hidden="true">
                person_add
              </span>
              <span className="truncate">Start New Patient</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isGeneratingPdf}
            onClick={handleDownloadPdf}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-clinical-teal text-on-primary font-semibold px-6 py-3 rounded-[14px] shadow-[0_6px_20px_rgba(13,148,136,0.25)] hover:bg-primary active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clinical-teal focus-visible:ring-offset-2 transition-colors disabled:opacity-60 text-[14px] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
              picture_as_pdf
            </span>
            <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download PDF'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
}
