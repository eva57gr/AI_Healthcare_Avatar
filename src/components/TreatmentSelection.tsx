"use client";

import { useState } from "react";
import { TREATMENTS } from "@/lib/questions";

interface TreatmentSelectionProps {
  onStart: (treatmentIds: string[]) => void;
}

export default function TreatmentSelection({ onStart }: TreatmentSelectionProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6"
         style={{ background: "linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)" }}>
      <div className="max-w-2xl w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-6"
               style={{ background: "rgba(0, 212, 170, 0.1)", border: "1px solid rgba(0, 212, 170, 0.3)" }}>
            <div className="w-2 h-2 rounded-full bg-[#00d4aa] animate-pulse" />
            <span className="text-sm text-[#00d4aa]">AI Medical Intake System</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">
            Welcome to Your <span className="text-[#00d4aa]">Virtual Consultation</span>
          </h1>
          <p className="text-gray-400 text-lg max-w-md mx-auto">
            Select the treatment(s) you&apos;re here for today, and we&apos;ll guide you through a quick intake process.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          {TREATMENTS.map((treatment) => {
            const isSelected = selected.includes(treatment.id);
            return (
              <button
                key={treatment.id}
                onClick={() => toggle(treatment.id)}
                className="relative p-5 rounded-xl text-left transition-all duration-200 cursor-pointer group"
                style={{
                  background: isSelected
                    ? "linear-gradient(135deg, rgba(0, 212, 170, 0.15), rgba(59, 130, 246, 0.15))"
                    : "rgba(255, 255, 255, 0.03)",
                  border: isSelected
                    ? "2px solid #00d4aa"
                    : "2px solid rgba(255, 255, 255, 0.08)",
                }}
              >
                <div className="flex items-start gap-4">
                  <span className="text-3xl">{treatment.icon}</span>
                  <div className="flex-1">
                    <h3 className="font-semibold text-white text-lg mb-1">
                      {treatment.name}
                    </h3>
                    <p className="text-sm text-gray-400">{treatment.description}</p>
                  </div>
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-1 transition-all"
                    style={{
                      background: isSelected ? "#00d4aa" : "transparent",
                      border: isSelected
                        ? "2px solid #00d4aa"
                        : "2px solid rgba(255, 255, 255, 0.2)",
                    }}
                  >
                    {isSelected && (
                      <svg className="w-3.5 h-3.5 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="text-center">
          <button
            onClick={() => onStart(selected)}
            disabled={selected.length === 0}
            className="px-8 py-3.5 rounded-xl font-semibold text-lg transition-all duration-200 cursor-pointer"
            style={{
              background:
                selected.length > 0
                  ? "linear-gradient(135deg, #00d4aa, #3b82f6)"
                  : "rgba(255, 255, 255, 0.05)",
              color: selected.length > 0 ? "#000" : "rgba(255, 255, 255, 0.3)",
              opacity: selected.length === 0 ? 0.5 : 1,
            }}
          >
            {selected.length === 0
              ? "Select at least one treatment"
              : `Begin Intake (${selected.length} treatment${selected.length > 1 ? "s" : ""})`}
          </button>
          <p className="text-xs text-gray-500 mt-4">
            Your responses will be securely collected and reviewed by a licensed healthcare provider.
          </p>
        </div>
      </div>
    </div>
  );
}
