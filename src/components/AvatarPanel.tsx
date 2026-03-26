"use client";

import { useCallback, useState } from "react";
import { useSessionStore } from "@/lib/store";

interface AvatarPanelProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  isConnected: boolean;
  isStreaming: boolean;
  currentText: string;
}

export default function AvatarPanel({
  videoRef,
  isConnected,
  isStreaming,
  currentText,
}: AvatarPanelProps) {
  const { isAiSpeaking, currentQuestionIndex, totalQuestions, phase } =
    useSessionStore();
  const [soundEnabled, setSoundEnabled] = useState(false);

  const enableSound = useCallback(async () => {
    const el = videoRef.current;
    if (!el) return;
    setSoundEnabled(true);
    el.muted = false;
    try {
      await el.play();
    } catch {
      // If autoplay policies still block, keep UI responsive and allow retry.
    }
  }, [videoRef]);

  return (
    <div className="relative flex flex-col h-full rounded-2xl overflow-hidden"
         style={{ background: "linear-gradient(180deg, #1a1a2e 0%, #0a0a1a 100%)" }}>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-5 py-3"
           style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.7) 0%, transparent 100%)" }}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className={`w-3 h-3 rounded-full ${isConnected ? "bg-[#00d4aa]" : "bg-yellow-500"}`} />
            {isAiSpeaking && (
              <div className="absolute inset-0 w-3 h-3 rounded-full bg-[#00d4aa] animate-pulse-ring" />
            )}
          </div>
          <div>
            <p className="text-white font-medium text-sm">Laura — AI Assistant</p>
            <p className="text-gray-400 text-xs">
              {isAiSpeaking ? "Speaking..." : isConnected ? "Connected" : "Connecting..."}
            </p>
          </div>
        </div>

        {phase === "questioning" && totalQuestions > 0 && (
          <div className="flex items-center gap-2">
            <div className="text-xs text-gray-400">
              Q {Math.min(currentQuestionIndex, totalQuestions)}/{totalQuestions}
            </div>
            <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(Math.min(currentQuestionIndex, totalQuestions) / totalQuestions) * 100}%`,
                  background: "linear-gradient(90deg, #00d4aa, #3b82f6)",
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Video / Avatar area */}
      <div className="flex-1 flex items-center justify-center relative">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={!soundEnabled}
          className="w-full h-full object-cover"
          style={{ display: isConnected && isStreaming ? "block" : "none" }}
          onLoadedMetadata={(e) => {
            console.log("Video metadata loaded", { 
              width: e.currentTarget.videoWidth, 
              height: e.currentTarget.videoHeight,
              srcObject: e.currentTarget.srcObject,
              readyState: e.currentTarget.readyState
            });
          }}
          onPlay={() => console.log("Video started playing")}
          onCanPlay={() => console.log("Video can play")}
          onPlaying={() => console.log("Video is playing")}
          onError={(e) => console.error("Video element error:", e)}
        />
        {isConnected && isStreaming && !soundEnabled && (
          <button
            type="button"
            onClick={enableSound}
            className="absolute bottom-4 right-4 px-4 py-2 rounded-full text-sm text-white transition-all"
            style={{
              background: "rgba(0,0,0,0.55)",
              border: "1px solid rgba(255,255,255,0.18)",
              backdropFilter: "blur(8px)",
            }}
            title="Enable avatar sound"
          >
            Enable sound
          </button>
        )}
        {!isConnected && (
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-32 h-32 rounded-full flex items-center justify-center"
                   style={{ background: "linear-gradient(135deg, #00d4aa, #3b82f6)" }}>
                <svg className="w-16 h-16 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round"
                    d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                </svg>
              </div>
              {isAiSpeaking && (
                <>
                  <div className="absolute inset-0 w-32 h-32 rounded-full border-2 border-[#00d4aa] animate-pulse-ring" />
                  <div className="absolute inset-0 w-32 h-32 rounded-full border border-[#00d4aa]/50 animate-pulse-ring"
                       style={{ animationDelay: "0.5s" }} />
                </>
              )}
            </div>
            <p className="text-gray-400 text-sm">
              Connecting to avatar...
            </p>
          </div>
        )}
      </div>

      {/* Subtitle / current text overlay */}
      {currentText && (
        <div className="absolute bottom-0 left-0 right-0 p-4"
             style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.85) 0%, transparent 100%)" }}>
          <div className="max-w-md mx-auto">
            <p className="text-white text-sm leading-relaxed text-center animate-fade-in">
              {currentText}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
