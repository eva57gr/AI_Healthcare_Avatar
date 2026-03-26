"use client";

import { useSessionStore } from "@/lib/store";

interface UserPanelProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  cameraError: string | null;
}

export default function UserPanel({
  videoRef,
  isCameraActive,
  cameraError,
}: UserPanelProps) {
  const { isUserSpeaking, transcript } = useSessionStore();

  return (
    <div className="relative flex flex-col h-full rounded-2xl overflow-hidden"
         style={{ background: "linear-gradient(180deg, #1a1a2e 0%, #0a0a1a 100%)" }}>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center gap-3 px-5 py-3"
           style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, transparent 100%)" }}>
        <div className="relative">
          <div className={`w-3 h-3 rounded-full ${isCameraActive ? "bg-[#00d4aa]" : "bg-red-500"}`} />
          {isUserSpeaking && (
            <div className="absolute inset-0 w-3 h-3 rounded-full bg-[#00d4aa] animate-pulse-ring" />
          )}
        </div>
        <div>
          <p className="text-white font-medium text-sm">You</p>
          <p className="text-gray-400 text-xs">
            {isUserSpeaking ? "Speaking..." : isCameraActive ? "Camera active" : "Camera off"}
          </p>
        </div>
      </div>

      {/* Video area */}
      <div className="flex-1 flex items-center justify-center">
        {isCameraActive ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ transform: "scaleX(-1)" }}
          />
        ) : (
          <div className="flex flex-col items-center gap-4">
            {cameraError ? (
              <>
                <div className="w-20 h-20 rounded-full flex items-center justify-center"
                     style={{ background: "rgba(239, 68, 68, 0.2)" }}>
                  <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M12 18.75H4.5a2.25 2.25 0 01-2.25-2.25V7.5A2.25 2.25 0 014.5 5.25h7.5" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
                  </svg>
                </div>
                <p className="text-red-400 text-sm text-center px-4">{cameraError}</p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-full flex items-center justify-center"
                     style={{ background: "rgba(255,255,255,0.05)" }}>
                  <svg className="w-10 h-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round"
                      d="M15.75 10.5l4.72-4.72a.75.75 0 011.28.53v11.38a.75.75 0 01-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 002.25-2.25v-9a2.25 2.25 0 00-2.25-2.25h-9A2.25 2.25 0 002.25 7.5v9a2.25 2.25 0 002.25 2.25z" />
                  </svg>
                </div>
                <p className="text-gray-500 text-sm">Camera initializing...</p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Transcript overlay */}
      {transcript && (
        <div className="absolute bottom-0 left-0 right-0 p-4"
             style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, transparent 100%)" }}>
          <div className="max-w-md mx-auto">
            <p className="text-gray-300 text-sm leading-relaxed text-center italic animate-fade-in">
              &quot;{transcript}&quot;
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
