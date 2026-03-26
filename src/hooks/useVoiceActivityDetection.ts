"use client";

import { useState, useRef, useCallback, useEffect } from "react";

interface UseVADReturn {
  isListening: boolean;
  isSpeaking: boolean;
  audioLevel: number;
  startListening: () => Promise<void>;
  stopListening: () => void;
  getCurrentAudio: () => Blob | null;
}

interface UseVADOptions {
  onSpeechStart?: () => void;
  onSpeechEnd?: (audioBlob: Blob) => void;
  silenceThresholdMs?: number;
  volumeThreshold?: number;
}

export function useVoiceActivityDetection({
  onSpeechStart,
  onSpeechEnd,
  silenceThresholdMs = 2000,
  volumeThreshold = 0.01,
}: UseVADOptions): UseVADReturn {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLevel, setAudioLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isSpeakingRef = useRef(false);

  const clearSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, []);

  const handleSpeechEnd = useCallback(() => {
    if (!isSpeakingRef.current) return;

    isSpeakingRef.current = false;
    setIsSpeaking(false);
    clearSilenceTimer();

    const recorder = mediaRecorderRef.current;
    if (!recorder || recorder.state === "inactive") return;

    recorder.stop();
    recorder.onstop = () => {
      const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
      chunksRef.current = [];

      if (audioBlob.size > 1000 && onSpeechEnd) {
        onSpeechEnd(audioBlob);
      }

      if (recorder.state === "inactive" && streamRef.current) {
        chunksRef.current = [];
        const newRecorder = new MediaRecorder(streamRef.current, {
          mimeType: "audio/webm;codecs=opus",
        });
        mediaRecorderRef.current = newRecorder;
        newRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        newRecorder.start(100);
      }
    };
  }, [onSpeechEnd, clearSilenceTimer]);

  const monitorAudio = useCallback(() => {
    if (!analyserRef.current) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    
    const check = () => {
      if (!analyserRef.current || !isListening) return;

      analyserRef.current.getByteTimeDomainData(dataArray);
      let sum = 0;
      for (let i = 0; i < dataArray.length; i++) {
        const v = (dataArray[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / dataArray.length);
      const level = Math.min(1, rms * 3);
      setAudioLevel(level);

      if (level > volumeThreshold) {
        clearSilenceTimer();

        if (!isSpeakingRef.current) {
          isSpeakingRef.current = true;
          setIsSpeaking(true);
          if (onSpeechStart) onSpeechStart();
        }

        silenceTimerRef.current = setTimeout(() => {
          handleSpeechEnd();
        }, silenceThresholdMs);
      }

      animFrameRef.current = requestAnimationFrame(check);
    };

    check();
  }, [volumeThreshold, silenceThresholdMs, onSpeechStart, handleSpeechEnd, clearSilenceTimer, isListening]);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          sampleRate: 16000,
        },
      });
      streamRef.current = stream;

      const audioCtx = new AudioContext();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);
      analyserRef.current = analyser;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: "audio/webm;codecs=opus",
      });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.start(100);
      setIsListening(true);
      monitorAudio();
    } catch (err) {
      console.error("Failed to start VAD:", err);
    }
  }, [monitorAudio]);

  const stopListening = useCallback(() => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    clearSilenceTimer();

    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    setIsListening(false);
    setIsSpeaking(false);
    setAudioLevel(0);
    isSpeakingRef.current = false;
    chunksRef.current = [];
  }, [clearSilenceTimer]);

  const getCurrentAudio = useCallback((): Blob | null => {
    if (chunksRef.current.length === 0) return null;
    return new Blob(chunksRef.current, { type: "audio/webm" });
  }, []);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
      clearSilenceTimer();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, [clearSilenceTimer]);

  return {
    isListening,
    isSpeaking,
    audioLevel,
    startListening,
    stopListening,
    getCurrentAudio,
  };
}
