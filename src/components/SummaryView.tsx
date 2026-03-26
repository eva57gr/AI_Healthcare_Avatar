"use client";

import { useSessionStore } from "@/lib/store";
import { TREATMENTS } from "@/lib/questions";

interface SummaryViewProps {
  onRestart: () => void;
}

export default function SummaryView({ onRestart }: SummaryViewProps) {
  const { selectedTreatments, responses } = useSessionStore();

  const treatmentNames = selectedTreatments
    .map((id) => TREATMENTS.find((t) => t.id === id)?.name || id)
    .join(", ");

  const generalResponses = responses.filter((r) => r.questionId.startsWith("g"));
  const treatmentResponses = responses.filter((r) => !r.questionId.startsWith("g"));

  const handleExport = () => {
    const data = {
      timestamp: new Date().toISOString(),
      treatments: selectedTreatments,
      treatmentNames,
      responses: responses.map((r) => ({
        question: r.questionText,
        answer: r.answer,
        timestamp: r.timestamp,
      })),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `patient-intake-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen p-6"
         style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)" }}>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-4"
               style={{ background: "rgba(0, 212, 170, 0.1)", border: "1px solid rgba(0, 212, 170, 0.3)" }}>
            <svg className="w-4 h-4 text-[#00d4aa]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-[#00d4aa]">Intake Complete</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Patient Intake Summary</h1>
          <p className="text-gray-400">
            Treatment(s): <span className="text-white font-medium">{treatmentNames}</span>
          </p>
          <p className="text-gray-500 text-sm mt-1">
            Completed on {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        {/* General health responses */}
        {generalResponses.length > 0 && (
          <div className="mb-6 rounded-xl overflow-hidden"
               style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-[#00d4aa]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75" />
                </svg>
                General Medical History
              </h2>
            </div>
            <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
              {generalResponses.map((r, idx) => (
                <div key={idx} className="px-6 py-4">
                  <p className="text-gray-400 text-sm mb-1">{r.questionText}</p>
                  <p className="text-white">{r.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Treatment-specific responses */}
        {treatmentResponses.length > 0 && (
          <div className="mb-6 rounded-xl overflow-hidden"
               style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <div className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <svg className="w-5 h-5 text-[#3b82f6]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
                </svg>
                Treatment-Specific Questions
              </h2>
            </div>
            <div className="divide-y" style={{ borderColor: "rgba(255,255,255,0.04)" }}>
              {treatmentResponses.map((r, idx) => (
                <div key={idx} className="px-6 py-4">
                  <p className="text-gray-400 text-sm mb-1">{r.questionText}</p>
                  <p className="text-white">{r.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* No responses fallback */}
        {responses.length === 0 && (
          <div className="text-center py-12 rounded-xl"
               style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-gray-400">No responses were collected during this session.</p>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <button
            onClick={handleExport}
            className="px-6 py-3 rounded-xl font-medium transition-all duration-200 flex items-center gap-2 cursor-pointer"
            style={{
              background: "linear-gradient(135deg, #00d4aa, #3b82f6)",
              color: "#000",
            }}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Export for Provider Review
          </button>
          <button
            onClick={onRestart}
            className="px-6 py-3 rounded-xl font-medium transition-all duration-200 cursor-pointer"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "#d1d5db",
            }}
          >
            Start New Session
          </button>
        </div>

        <p className="text-center text-xs text-gray-600 mt-8">
          This summary will be reviewed by a licensed healthcare provider who will determine eligibility for treatment.
        </p>
      </div>
    </div>
  );
}
