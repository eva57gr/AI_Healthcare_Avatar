"use client";

import { useEffect, useCallback, useState, useRef } from "react";
import { useSessionStore } from "@/lib/store";
import { useVoiceActivityDetection } from "@/hooks/useVoiceActivityDetection";
import { useUserCamera } from "@/hooks/useUserCamera";
import { useDIDStream } from "@/hooks/useDIDStream";
import { useConversation } from "@/hooks/useConversation";
import AvatarPanel from "./AvatarPanel";
import UserPanel from "./UserPanel";
import ControlBar from "./ControlBar";
import ChatSidebar from "./ChatSidebar";

interface ConsultationRoomProps {
  selectedTreatments: string[];
  onEnd: () => void;
}

export default function ConsultationRoom({
  selectedTreatments,
  onEnd,
}: ConsultationRoomProps) {
  const [currentAiText, setCurrentAiText] = useState("");
  const [showChat, setShowChat] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const initRef = useRef(false);

  const {
    setIsAiSpeaking,
    setIsUserSpeaking,
    setIsProcessing,
    setTranscript,
    isProcessing,
    setPhase,
    isAiSpeaking,
  } = useSessionStore();

  const {
    videoRef: userVideoRef,
    isActive: isCameraActive,
    error: cameraError,
    startCamera,
    stopCamera,
  } = useUserCamera();
  const {
    videoRef: avatarVideoRef,
    isConnected: isAvatarConnected,
    isStreaming: isAvatarStreaming,
    connect: connectAvatar,
    sendText: sendAvatarText,
    disconnect: disconnectAvatar,
    interrupt: interruptAvatar,
  } = useDIDStream();
  const { initialize, handleUserResponse, getGreeting, isComplete } =
    useConversation();

  const speakAsAvatar = useCallback(
    async (text: string) => {
      setCurrentAiText(text);
      setIsAiSpeaking(true);

      try {
        await sendAvatarText(text);

        const wordsPerSecond = 2.5;
        const words = text.split(/\s+/).length;
        const durationMs = (words / wordsPerSecond) * 1000 + 1000;
        await new Promise((r) => setTimeout(r, durationMs));
      } catch {
        const words = text.split(/\s+/).length;
        const durationMs = (words / 2.5) * 1000 + 500;
        await new Promise((r) => setTimeout(r, durationMs));
      }

      setIsAiSpeaking(false);
    },
    [sendAvatarText, setIsAiSpeaking]
  );

  const handleSpeechStart = useCallback(() => {
    console.log("User started speaking");
    setIsUserSpeaking(true);
    
    if (isAiSpeaking) {
      console.log("Interrupting avatar");
      interruptAvatar();
      setIsAiSpeaking(false);
    }
  }, [isAiSpeaking, interruptAvatar, setIsUserSpeaking, setIsAiSpeaking]);

  const handleSpeechEnd = useCallback(
    async (audioBlob: Blob) => {
      console.log("User stopped speaking, processing audio");
      setIsUserSpeaking(false);
      setIsProcessing(true);

      if (!audioBlob || audioBlob.size < 1000) {
        console.warn("Audio too short, ignoring");
        setIsProcessing(false);
        return;
      }

      try {
        const formData = new FormData();
        formData.append("audio", audioBlob, "recording.webm");

        const transcribeRes = await fetch("/api/transcribe", {
          method: "POST",
          body: formData,
        });

        if (!transcribeRes.ok) throw new Error("Transcription failed");
        const { transcript } = await transcribeRes.json();

        if (!transcript || transcript.trim().length === 0) {
          console.warn("Empty transcript, ignoring");
          setIsProcessing(false);
          return;
        }

        console.log("Transcript:", transcript);
        setTranscript(transcript);

        const aiReply = await handleUserResponse(transcript);
        setIsProcessing(false);

        await speakAsAvatar(aiReply);

        if (isComplete) {
          setTimeout(() => {
            setPhase("summary");
            onEnd();
          }, 2000);
        }
      } catch (err) {
        console.error("Processing error:", err);
        setIsProcessing(false);
      }
    },
    [handleUserResponse, setIsUserSpeaking, setIsProcessing, setTranscript, isComplete, setPhase, onEnd, speakAsAvatar]
  );

  const { isListening: isVADActive, isSpeaking, audioLevel, startListening: startVAD, stopListening: stopVAD } = useVoiceActivityDetection({
    onSpeechStart: handleSpeechStart,
    onSpeechEnd: handleSpeechEnd,
    silenceThresholdMs: 2000,
    volumeThreshold: 0.01,
  });

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    const init = async () => {
      initialize(selectedTreatments);
      await startCamera();

      try {
        await connectAvatar();
      } catch (err) {
        console.warn("Avatar connection failed, using fallback:", err);
      }

      setPhase("greeting");
      setInitialized(true);
    };

    init();
  }, [selectedTreatments, initialize, startCamera, connectAvatar, setPhase]);

  useEffect(() => {
    if (!initialized) return;

    const doGreeting = async () => {
      try {
        const greeting = await getGreeting();
        await speakAsAvatar(greeting);
      } catch (err) {
        console.error("Greeting failed:", err);
        setCurrentAiText("Hello! I'm Laura, your virtual intake assistant. Let me know when you're ready to begin.");
        setIsAiSpeaking(false);
      }
    };

    doGreeting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialized]);

  useEffect(() => {
    if (initialized && !isVADActive) {
      console.log("Starting voice activity detection");
      startVAD();
    }
  }, [initialized, isVADActive, startVAD]);

  const handleEndCall = useCallback(async () => {
    stopVAD();
    stopCamera();
    await disconnectAvatar();
    setPhase("summary");
    onEnd();
  }, [stopVAD, stopCamera, disconnectAvatar, setPhase, onEnd]);

  const handleCameraToggle = useCallback(() => {
    if (isCameraActive) {
      stopCamera();
    } else {
      startCamera();
    }
  }, [isCameraActive, stopCamera, startCamera]);

  return (
    <div className="h-screen flex flex-col" style={{ background: "#0a0a0a" }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-6 py-3"
           style={{ background: "rgba(26, 26, 46, 0.8)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
               style={{ background: "linear-gradient(135deg, #00d4aa, #3b82f6)" }}>
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
            </svg>
          </div>
          <div>
            <h1 className="text-white font-semibold text-sm">Medical Intake Consultation</h1>
            <p className="text-gray-500 text-xs">Secure session • AI-assisted intake</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowChat(!showChat)}
            className="px-3 py-1.5 rounded-lg text-sm transition-all cursor-pointer flex items-center gap-1.5"
            style={{
              background: showChat ? "rgba(59, 130, 246, 0.2)" : "rgba(255,255,255,0.05)",
              border: `1px solid ${showChat ? "rgba(59, 130, 246, 0.3)" : "rgba(255,255,255,0.1)"}`,
              color: showChat ? "#60a5fa" : "#9ca3af",
            }}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
            </svg>
            Chat
          </button>
        </div>
      </div>

      {/* Main content area */}
      <div className="flex-1 flex gap-3 p-3 overflow-hidden">
        {/* Video panels container */}
        <div className={`flex-1 flex gap-3 ${showChat ? "w-2/3" : "w-full"}`}>
          {/* Avatar panel (left) */}
          <div className="flex-1 min-w-0">
            <AvatarPanel
              videoRef={avatarVideoRef}
              isConnected={isAvatarConnected}
              isStreaming={isAvatarStreaming}
              currentText={currentAiText}
            />
          </div>

          {/* User panel (right) */}
          <div className="flex-1 min-w-0">
            <UserPanel
              videoRef={userVideoRef}
              isCameraActive={isCameraActive}
              cameraError={cameraError}
            />
          </div>
        </div>

        {/* Chat sidebar */}
        {showChat && (
          <div className="w-80 flex-shrink-0">
            <ChatSidebar />
          </div>
        )}
      </div>

      {/* Bottom control bar */}
      <div className="flex justify-center pb-4 px-4">
        <ControlBar
          isRecording={isSpeaking}
          audioLevel={audioLevel}
          onMicToggle={() => {}}
          onEndCall={handleEndCall}
          isCameraActive={isCameraActive}
          onCameraToggle={handleCameraToggle}
          isProcessing={isProcessing}
        />
      </div>
    </div>
  );
}
