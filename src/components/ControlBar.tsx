"use client";

import { useSessionStore } from "@/lib/store";

interface ControlBarProps {
  isRecording: boolean;
  audioLevel: number;
  onMicToggle?: () => void;
  onEndCall: () => void;
  isCameraActive: boolean;
  onCameraToggle: () => void;
  isProcessing: boolean;
}

export default function ControlBar({
  isRecording,
  audioLevel,
  onMicToggle,
  onEndCall,
  isCameraActive,
  onCameraToggle,
  isProcessing,
}: ControlBarProps) {
  const { isAiSpeaking } = useSessionStore();

  return (
    <div className="flex items-center justify-center gap-4 py-4 px-6 rounded-2xl"
         style={{ background: "rgba(26, 26, 46, 0.8)", backdropFilter: "blur(10px)" }}>
      {/* Camera toggle */}
      <button
        onClick={onCameraToggle}
        className="relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
        style={{
          background: isCameraActive ? "rgba(255,255,255,0.1)" : "rgba(239, 68, 68, 0.3)",
          border: `1px solid ${isCameraActive ? "rgba(255,255,255,0.2)" : "rgba(239, 68, 68, 0.5)"}`,
        }}
        title={isCameraActive ? "Turn off camera" : "Turn on camera"}
      >
        {isCameraActive ? (
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
          </svg>
        ) : (
          <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 01-2.25-2.25V7.5A2.25 2.25 0 014.5 5.25h7.5" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
          </svg>
        )}
      </button>

      {/* Mic status indicator (always listening) */}
      <div
        className="relative w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200"
        style={{
          background: isRecording
            ? "linear-gradient(135deg, #00d4aa, #3b82f6)"
            : isProcessing
            ? "rgba(255,255,255,0.05)"
            : "rgba(255,255,255,0.1)",
          border: `2px solid ${isRecording ? "#00d4aa" : "rgba(255,255,255,0.15)"}`,
          opacity: isProcessing ? 0.5 : 1,
        }}
        title={
          isProcessing
            ? "Processing your speech..."
            : isRecording
            ? "You're speaking"
            : "Listening (speak anytime)"
        }
      >
        {/* Audio level ring */}
        {isRecording && (
          <div
            className="absolute inset-0 rounded-full transition-all"
            style={{
              boxShadow: `0 0 ${20 + audioLevel * 30}px ${audioLevel * 15}px rgba(0, 212, 170, ${0.2 + audioLevel * 0.4})`,
            }}
          />
        )}

        {isProcessing ? (
          <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
        ) : isRecording ? (
          <div className="flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
            <div className="w-2 h-2 rounded-full bg-white animate-pulse mx-1" style={{ animationDelay: "0.2s" }} />
            <div className="w-2 h-2 rounded-full bg-white animate-pulse" style={{ animationDelay: "0.4s" }} />
          </div>
        ) : (
          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
          </svg>
        )}
      </div>

      {/* End call */}
      <button
        onClick={onEndCall}
        className="w-14 h-14 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer"
        style={{
          background: "linear-gradient(135deg, #ef4444, #dc2626)",
          border: "1px solid rgba(239, 68, 68, 0.5)",
        }}
        title="End consultation"
      >
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
        </svg>
      </button>
    </div>
  );
}
