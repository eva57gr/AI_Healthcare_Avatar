"use client";

import { useState } from "react";
import { useSessionStore } from "@/lib/store";
import TreatmentSelection from "@/components/TreatmentSelection";
import ConsultationRoom from "@/components/ConsultationRoom";
import SummaryView from "@/components/SummaryView";

export default function Home() {
  const { phase, reset } = useSessionStore();
  const [selectedTreatments, setSelectedTreatments] = useState<string[]>([]);
  const [showSummary, setShowSummary] = useState(false);

  const handleStartConsultation = (treatmentIds: string[]) => {
    setSelectedTreatments(treatmentIds);
    useSessionStore.getState().setPhase("greeting");
  };

  const handleEndConsultation = () => {
    setShowSummary(true);
  };

  const handleRestart = () => {
    reset();
    setSelectedTreatments([]);
    setShowSummary(false);
  };

  if (showSummary) {
    return <SummaryView onRestart={handleRestart} />;
  }

  if (phase === "treatment-selection" && selectedTreatments.length === 0) {
    return <TreatmentSelection onStart={handleStartConsultation} />;
  }

  if (selectedTreatments.length > 0) {
    return (
      <ConsultationRoom
        selectedTreatments={selectedTreatments}
        onEnd={handleEndConsultation}
      />
    );
  }

  return <TreatmentSelection onStart={handleStartConsultation} />;
}
