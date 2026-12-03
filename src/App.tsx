import React, { useState } from 'react';
import { AssessmentProvider, useAssessment } from './context/AssessmentContext';
import { AssessmentSummaryView } from './components/AssessmentSummaryView';
import { SavedAssessmentsModal } from './components/SavedAssessmentsModal';
import { StepShell } from './components/StepShell';
import { Step1CaseSetup } from './components/steps/Step1CaseSetup';
import { Step2HistoryTemplate } from './components/steps/Step2HistoryTemplate';
import { Step3MedicalDrugHistory } from './components/steps/Step3MedicalDrugHistory';
import { Step4SocialImmunizationVitals } from './components/steps/Step4SocialImmunizationVitals';
import { Step5SystemsEnquiry } from './components/steps/Step5SystemsEnquiry';
import { Step6GcsPain } from './components/steps/Step6GcsPain';
import { Step7FunctionalEdema } from './components/steps/Step7FunctionalEdema';
import { Step8News2Chart } from './components/steps/Step8News2Chart';
import { Step9CarePlan } from './components/steps/Step9CarePlan';

function AdultClinicFlow() {
  const {
    currentStep,
    completedRecord,
    setCompletedRecord,
    saveWarning,
    clearSaveWarning,
    startNewPatient,
  } = useAssessment();
  const [savedModalOpen, setSavedModalOpen] = useState(false);

  if (completedRecord) {
    return (
      <AssessmentSummaryView
        record={completedRecord}
        saveWarning={saveWarning}
        onDismissSaveWarning={clearSaveWarning}
        onEdit={() => setCompletedRecord(null)}
        onStartNew={startNewPatient}
      />
    );
  }

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <Step1CaseSetup onOpenSaved={() => setSavedModalOpen(true)} />;
      case 2:
        return <Step2HistoryTemplate />;
      case 3:
        return <Step3MedicalDrugHistory />;
      case 4:
        return <Step4SocialImmunizationVitals />;
      case 5:
        return <Step5SystemsEnquiry />;
      case 6:
        return <Step6GcsPain />;
      case 7:
        return <Step7FunctionalEdema />;
      case 8:
        return <Step8News2Chart />;
      case 9:
        return <Step9CarePlan />;
      default:
        return <Step1CaseSetup onOpenSaved={() => setSavedModalOpen(true)} />;
    }
  };

  return (
    <>
      <StepShell onOpenSaved={() => setSavedModalOpen(true)}>{renderStep()}</StepShell>
      <SavedAssessmentsModal
        open={savedModalOpen}
        onClose={() => setSavedModalOpen(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <AssessmentProvider>
      <AdultClinicFlow />
    </AssessmentProvider>
  );
}
