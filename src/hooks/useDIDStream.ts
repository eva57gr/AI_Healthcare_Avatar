"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { AgentManager } from "@d-id/client-sdk";

const STORAGE_KEY = "did_active_session";

interface StoredSession {
  streamId: string;
  sessionId: string;
  agentId: string;
  timestamp: number;
}

interface UseDIDStreamReturn {
  videoRef: React.RefObject<HTMLVideoElement>;
  isConnected: boolean;
  isStreaming: boolean;
  connect: () => Promise<void>;
  sendText: (text: string) => Promise<void>;
  disconnect: () => Promise<void>;
  interrupt: () => void;
  error: string | null;
}

function saveSession(streamId: string, sessionId: string, agentId: string) {
  try {
    const session: StoredSession = { streamId, sessionId, agentId, timestamp: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  } catch { /* localStorage unavailable */ }
}

function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearSession() {
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* noop */ }
}

async function cleanupStaleSessions(): Promise<void> {
  const stored = loadSession();
  if (!stored) return;

  try {
    await fetch("/api/did/cleanup-sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify([{ streamId: stored.streamId, sessionId: stored.sessionId }]),
    });
  } catch { /* best-effort */ }

  clearSession();
}

function sendBeaconCleanup() {
  const stored = loadSession();
  if (!stored) return;

  const payload = JSON.stringify([{ streamId: stored.streamId, sessionId: stored.sessionId }]);
  navigator.sendBeacon(
    "/api/did/cleanup-sessions",
    new Blob([payload], { type: "application/json" })
  );
  clearSession();
}

function isMaxSessionsError(err: unknown): boolean {
  const msg = String(err);
  return msg.includes("Max user sessions") || msg.includes("Forbidden");
}

export function useDIDStream(): UseDIDStreamReturn {
  const videoRef = useRef<HTMLVideoElement>(null!);
  const agentManagerRef = useRef<AgentManager | null>(null);
  const srcObjectRef = useRef<MediaStream | null>(null);
  const streamReadyRef = useRef(false);
  const playSeqRef = useRef(0);

  const [isConnected, setIsConnected] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const disconnectSync = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    srcObjectRef.current = null;
    
    if (agentManagerRef.current) {
      agentManagerRef.current.disconnect().catch((err) => {
        const errMsg = String(err);
        if (!errMsg.includes("SessionError") && !errMsg.includes("session_id")) {
          console.error("D-ID disconnect error:", err);
        }
      });
      agentManagerRef.current = null;
    }
    clearSession();
  }, []);

  const disconnect = useCallback(async () => {
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    srcObjectRef.current = null;
    
    if (agentManagerRef.current) {
      try {
        await agentManagerRef.current.disconnect();
      } catch (err) {
        const errMsg = String(err);
        if (!errMsg.includes("SessionError") && !errMsg.includes("session_id")) {
          console.error("D-ID disconnect error:", err);
        }
      }
      agentManagerRef.current = null;
    }

    clearSession();
    setIsConnected(false);
    setIsStreaming(false);
    streamReadyRef.current = false;
  }, []);

  const attemptConnect = useCallback(async (): Promise<void> => {
    const clientKey = process.env.NEXT_PUBLIC_DID_CLIENT_KEY;
    const agentId = process.env.NEXT_PUBLIC_DID_AGENT_ID;

    if (!clientKey || !agentId) {
      throw new Error("D-ID credentials not configured");
    }

    if (agentManagerRef.current) {
      await disconnect();
    }

    const { createAgentManager } = await import("@d-id/client-sdk");
    const agentManager = await createAgentManager(agentId, {
      auth: { type: "key", clientKey },
      callbacks: {
        onSrcObjectReady(srcObject) {
          console.log("D-ID onSrcObjectReady called", { 
            hasVideoRef: !!videoRef.current, 
            srcObject,
            tracks: srcObject?.getTracks().map(t => ({ kind: t.kind, enabled: t.enabled, readyState: t.readyState }))
          });
          srcObjectRef.current = srcObject;
          if (videoRef.current && srcObject) {
            const seq = ++playSeqRef.current;
            const el = videoRef.current;

            try {
              // Swapping srcObject can race with an in-flight play() call.
              el.pause();
            } catch { /* best-effort */ }

            if (el.srcObject !== srcObject) {
              el.srcObject = srcObject;
            }

            requestAnimationFrame(() => {
              if (seq !== playSeqRef.current) return;
              el.play().catch((err) => {
                // AbortError happens when a new load interrupts play(). It's benign here.
                const name = (err as { name?: string } | undefined)?.name;
                if (name === "AbortError") return;
                console.error("Video play error:", err);
              });
            });
          }
        },
        onStreamCreated(stream) {
          console.log("D-ID stream created:", stream);
          saveSession(stream.stream_id, stream.session_id, stream.agent_id);
          streamReadyRef.current = true;
        },
        onConnectionStateChange(state) {
          console.log("D-ID connection state:", state);
          if (state === "connected") {
            setIsConnected(true);
          } else if (state === "disconnected" || state === "fail" || state === "closed") {
            setIsConnected(false);
            setIsStreaming(false);
            streamReadyRef.current = false;
          }
        },
        onVideoStateChange(state) {
          console.log("D-ID video state:", state);
          if (state === "START") {
            if (videoRef.current && srcObjectRef.current) {
              const seq = ++playSeqRef.current;
              const el = videoRef.current;
              const src = srcObjectRef.current;

              try {
                el.pause();
              } catch { /* best-effort */ }

              if (el.srcObject !== src) {
                el.srcObject = src;
              }

              requestAnimationFrame(() => {
                if (seq !== playSeqRef.current) return;
                el.play().catch((err) => {
                  const name = (err as { name?: string } | undefined)?.name;
                  if (name === "AbortError") return;
                  console.error("Video play error on state change:", err);
                });
              });
            }
            setIsStreaming(true);
          } else if (state === "STOP") {
            setIsStreaming(false);
          }
        },
        onError(err, errorData) {
          console.error("D-ID SDK error:", err, errorData);
          setError(err.message);
        },
      },
      streamOptions: {
        compatibilityMode: "auto",
        streamWarmup: true,
      },
    });

    agentManagerRef.current = agentManager;
    
    console.log("D-ID agent info:", {
      agentId: agentManager.agent?.id,
      hasPresenter: !!agentManager.agent?.presenter,
      presenterType: agentManager.agent?.presenter?.type,
      streamType: agentManager.getStreamType?.()
    });
    
    await agentManager.connect();
    setIsConnected(true);
  }, [disconnect]);

  const connect = useCallback(async () => {
    try {
      setError(null);

      await cleanupStaleSessions();

      await attemptConnect();
    } catch (err) {
      if (isMaxSessionsError(err)) {
        console.warn("Max sessions reached, waiting for stale sessions to expire...");
        await new Promise((r) => setTimeout(r, 3000));

        try {
          await attemptConnect();
          return;
        } catch (retryErr) {
          console.error("D-ID connect retry failed:", retryErr);
        }
      }

      console.error("D-ID connect error:", err);
      setError("Failed to connect to avatar service. Using fallback mode.");
      setIsConnected(false);
    }
  }, [attemptConnect]);

  const sendText = useCallback(async (text: string) => {
    if (!agentManagerRef.current) {
      console.warn("D-ID agent not connected, skipping avatar speech");
      return;
    }

    if (!streamReadyRef.current) {
      console.warn("D-ID stream not ready yet, waiting...");
      await new Promise((r) => setTimeout(r, 1000));
    }

    try {
      console.log("D-ID sending text to speak:", text.substring(0, 50));
      await agentManagerRef.current.speak(text);
    } catch (err) {
      console.error("D-ID speak error:", err);
    }
  }, []);

  const interrupt = useCallback(() => {
    if (!agentManagerRef.current) return;

    try {
      if (agentManagerRef.current.interrupt) {
        console.log("D-ID interrupting current speech");
        agentManagerRef.current.interrupt({ type: "manual" });
      }
    } catch (err) {
      console.warn("D-ID interrupt not supported or failed:", err);
    }
  }, []);

  useEffect(() => {
    const handleBeforeUnload = () => {
      disconnectSync();
      sendBeaconCleanup();
    };

    const handlePageHide = () => {
      disconnectSync();
      sendBeaconCleanup();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handlePageHide);
      disconnectSync();
    };
  }, [disconnectSync]);

  return { videoRef, isConnected, isStreaming, connect, sendText, disconnect, interrupt, error };
}
