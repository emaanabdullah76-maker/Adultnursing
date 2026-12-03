import React from 'react';
import { calculateNews2Summary } from '../data/clinicalConstants';
import { useAssessment } from '../context/AssessmentContext';

interface SavedAssessmentsModalProps {
  open: boolean;
  onClose: () => void;
}

export function SavedAssessmentsModal({ open, onClose }: SavedAssessmentsModalProps) {
  const { savedAssessments, loadSavedRecord, removeSavedRecord } = useAssessment();

  if (!open) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl shadow-xl border border-outline-variant overflow-hidden max-h-[85vh] flex flex-col">
        <header className="flex items-center justify-between px-4 py-3.5 border-b border-outline-variant bg-surface-container-low">
          <div>
            <h2 id="saved-modal-title" className="text-[16px] font-semibold text-on-surface">
              Saved Patient Assessments
            </h2>
            <p className="text-[12px] text-on-surface-variant">
              Stored locally in browser storage
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved assessments"
            className="w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-4 overflow-y-auto flex-1 flex flex-col gap-2.5">
          {savedAssessments.length === 0 ? (
            <div className="text-center py-8 text-[13px] text-on-surface-variant">
              No completed assessments saved yet. Complete Step 9 to save a patient record.
            </div>
          ) : (
            savedAssessments.map((rec) => {
              const news = calculateNews2Summary(rec.news2.selectedIndices);
              return (
                <div
                  key={rec.id}
                  className="bg-surface-container-low rounded-xl p-3 border border-outline-variant flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-[14px] font-semibold text-on-surface truncate">
                      {rec.historyTemplate.patientName || 'Unnamed Patient'}
                    </div>
                    <div className="text-[12px] text-on-surface-variant tabular-nums">
                      {rec.caseSetup.date} · Student: {rec.caseSetup.studentName || '—'} · NEWS2:{' '}
                      {news.total} ({news.riskLevel})
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        loadSavedRecord(rec);
                        onClose();
                      }}
                      className="px-3.5 py-2 min-h-[36px] rounded-lg bg-primary text-on-primary text-[12px] font-semibold hover:bg-on-primary-container transition-colors"
                    >
                      Open
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSavedRecord(rec.id)}
                      aria-label="Delete saved assessment"
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-error hover:bg-error/10 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                        delete
                      </span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
