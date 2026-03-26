import { create } from "zustand";

export interface QAEntry {
  questionId: string;
  questionText: string;
  answer: string;
  timestamp: string;
}

export type SessionPhase =
  | "treatment-selection"
  | "greeting"
  | "questioning"
  | "closing"
  | "summary";

interface SessionState {
  sessionId: string | null;
  phase: SessionPhase;
  selectedTreatments: string[];
  currentQuestionIndex: number;
  totalQuestions: number;
  responses: QAEntry[];
  conversationHistory: { role: "assistant" | "user"; content: string }[];
  isAiSpeaking: boolean;
  isUserSpeaking: boolean;
  isProcessing: boolean;
  transcript: string;

  setSessionId: (id: string) => void;
  setPhase: (phase: SessionPhase) => void;
  setSelectedTreatments: (treatments: string[]) => void;
  setCurrentQuestionIndex: (index: number) => void;
  setTotalQuestions: (total: number) => void;
  addResponse: (entry: QAEntry) => void;
  addConversationMessage: (role: "assistant" | "user", content: string) => void;
  setIsAiSpeaking: (speaking: boolean) => void;
  setIsUserSpeaking: (speaking: boolean) => void;
  setIsProcessing: (processing: boolean) => void;
  setTranscript: (transcript: string) => void;
  reset: () => void;
}

const initialState = {
  sessionId: null,
  phase: "treatment-selection" as SessionPhase,
  selectedTreatments: [],
  currentQuestionIndex: 0,
  totalQuestions: 0,
  responses: [],
  conversationHistory: [],
  isAiSpeaking: false,
  isUserSpeaking: false,
  isProcessing: false,
  transcript: "",
};

export const useSessionStore = create<SessionState>((set) => ({
  ...initialState,

  setSessionId: (id) => set({ sessionId: id }),
  setPhase: (phase) => set({ phase }),
  setSelectedTreatments: (treatments) =>
    set({ selectedTreatments: treatments }),
  setCurrentQuestionIndex: (index) => set({ currentQuestionIndex: index }),
  setTotalQuestions: (total) => set({ totalQuestions: total }),
  addResponse: (entry) =>
    set((state) => ({ responses: [...state.responses, entry] })),
  addConversationMessage: (role, content) =>
    set((state) => ({
      conversationHistory: [...state.conversationHistory, { role, content }],
    })),
  setIsAiSpeaking: (speaking) => set({ isAiSpeaking: speaking }),
  setIsUserSpeaking: (speaking) => set({ isUserSpeaking: speaking }),
  setIsProcessing: (processing) => set({ isProcessing: processing }),
  setTranscript: (transcript) => set({ transcript }),
  reset: () => set(initialState),
}));
