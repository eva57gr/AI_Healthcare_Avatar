"use client";

import { useCallback, useRef, useState } from "react";
import { useSessionStore, QAEntry } from "@/lib/store";
import { buildQuestionSet, QuestionItem } from "@/lib/questions";
import {
  buildSystemPrompt,
  buildGreetingPrompt,
  buildClosingPrompt,
} from "@/lib/system-prompt";
import { TREATMENTS } from "@/lib/questions";

interface UseConversationReturn {
  initialize: (treatmentIds: string[]) => void;
  handleUserResponse: (transcript: string) => Promise<string>;
  getGreeting: () => Promise<string>;
  isComplete: boolean;
  questions: QuestionItem[];
}

export function useConversation(): UseConversationReturn {
  const questionsRef = useRef<QuestionItem[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  const {
    selectedTreatments,
    setCurrentQuestionIndex,
    setTotalQuestions,
    setSelectedTreatments,
    setPhase,
    addResponse,
    addConversationMessage,
  } = useSessionStore();

  const callChat = useCallback(
    async (
      systemPrompt: string,
      history: { role: "assistant" | "user"; content: string }[]
    ): Promise<string> => {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemPrompt,
          conversationHistory: history,
        }),
      });

      if (!res.ok) throw new Error("Chat API failed");
      const data = await res.json();
      return data.reply;
    },
    []
  );

  const initialize = useCallback(
    (treatmentIds: string[]) => {
      setSelectedTreatments(treatmentIds);
      const qs = buildQuestionSet(treatmentIds);
      questionsRef.current = qs;
      setTotalQuestions(qs.length);
      setCurrentQuestionIndex(0);
    },
    [setSelectedTreatments, setTotalQuestions, setCurrentQuestionIndex]
  );

  const getGreeting = useCallback(async (): Promise<string> => {
    const treatmentNames = selectedTreatments
      .map((id) => TREATMENTS.find((t) => t.id === id)?.name || id)
      .filter(Boolean);

    const prompt = buildGreetingPrompt(treatmentNames);
    const reply = await callChat(prompt, []);
    addConversationMessage("assistant", reply);
    setPhase("questioning");
    return reply;
  }, [selectedTreatments, callChat, addConversationMessage, setPhase]);

  const handleUserResponse = useCallback(
    async (transcript: string): Promise<string> => {
      addConversationMessage("user", transcript);

      const questions = questionsRef.current;
      const currentIdx = useSessionStore.getState().currentQuestionIndex;
      const history = useSessionStore.getState().conversationHistory;

      if (currentIdx > 0) {
        const prevQuestion = questions[currentIdx - 1];
        const entry: QAEntry = {
          questionId: prevQuestion.id,
          questionText: prevQuestion.text,
          answer: transcript,
          timestamp: new Date().toISOString(),
        };
        addResponse(entry);
      }

      if (currentIdx >= questions.length) {
        const closingPrompt = buildClosingPrompt();
        const reply = await callChat(closingPrompt, history);
        addConversationMessage("assistant", reply);
        setPhase("closing");
        setIsComplete(true);
        return reply;
      }

      const currentQuestion = questions[currentIdx];
      const treatmentNames = useSessionStore
        .getState()
        .selectedTreatments.map(
          (id) => TREATMENTS.find((t) => t.id === id)?.name || id
        );

      const systemPrompt = buildSystemPrompt(
        treatmentNames,
        currentQuestion.text,
        currentIdx,
        questions.length
      );

      const reply = await callChat(systemPrompt, history);
      addConversationMessage("assistant", reply);
      setCurrentQuestionIndex(currentIdx + 1);

      return reply;
    },
    [
      addConversationMessage,
      addResponse,
      callChat,
      setPhase,
      setCurrentQuestionIndex,
    ]
  );

  return {
    initialize,
    handleUserResponse,
    getGreeting,
    isComplete,
    questions: questionsRef.current,
  };
}
