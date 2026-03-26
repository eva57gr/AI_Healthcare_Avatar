"use client";

import { useEffect, useRef } from "react";
import { useSessionStore } from "@/lib/store";

export default function ChatSidebar() {
  const { conversationHistory } = useSessionStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversationHistory]);

  if (conversationHistory.length === 0) return null;

  return (
    <div className="flex flex-col h-full rounded-2xl overflow-hidden"
         style={{ background: "rgba(26, 26, 46, 0.6)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div className="px-4 py-3 flex items-center gap-2"
           style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
        </svg>
        <span className="text-sm font-medium text-gray-300">Transcript</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {conversationHistory.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
          >
            <div
              className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed"
              style={{
                background:
                  msg.role === "user"
                    ? "linear-gradient(135deg, #3b82f6, #2563eb)"
                    : "rgba(255,255,255,0.06)",
                borderBottomRightRadius: msg.role === "user" ? "4px" : undefined,
                borderBottomLeftRadius: msg.role === "assistant" ? "4px" : undefined,
                color: msg.role === "user" ? "#fff" : "#d1d5db",
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
