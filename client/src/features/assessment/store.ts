import { create } from 'zustand';
import { api } from '@/lib/api';

interface Question {
  id: string; type: string; passage?: string; questionText: string;
  options: string[]; correctAnswer: string; explanation: string; difficulty: string;
}

interface Result { id: string; type: string; score: number; correct: number; total: number; band: number; feedback: string; }

interface AssessmentState {
  questions: Question[];
  currentIndex: number;
  answers: Record<string, string>;
  result: Result | null;
  isLoading: boolean;
  error: string | null;
  startAssessment: (type: string) => Promise<void>;
  answerQuestion: (questionId: string, answer: string) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  jumpToQuestion: (index: number) => void;
  submitAssessment: () => Promise<void>;
  reset: () => void;
}

export const useAssessmentStore = create<AssessmentState>((set, get) => ({
  questions: [], currentIndex: 0, answers: {}, result: null, isLoading: false, error: null,

  startAssessment: async (type) => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<{ questions: Question[] }>(`/assessment/questions?type=${type}`);
      if (res.success && res.data) {
        set({ questions: res.data.questions, currentIndex: 0, answers: {}, result: null, isLoading: false });
      } else {
        set({ error: res.error?.message || '加载失败', isLoading: false });
      }
    } catch { set({ error: '网络错误', isLoading: false }); }
  },

  answerQuestion: (questionId, answer) => {
    set((s) => ({ answers: { ...s.answers, [questionId]: answer } }));
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex < questions.length - 1) set({ currentIndex: currentIndex + 1 });
  },

  prevQuestion: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) set({ currentIndex: currentIndex - 1 });
  },

  jumpToQuestion: (index) => set({ currentIndex: index }),

  submitAssessment: async () => {
    const { answers, questions } = get();
    set({ isLoading: true });
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
      const res = await api.post<Result>('/assessment/submit', { type: questions[0]?.type || 'Reading', answers: answerArray });
      if (res.success && res.data) {
        set({ result: res.data, isLoading: false });
      } else {
        set({ error: res.error?.message || '提交失败', isLoading: false });
      }
    } catch { set({ error: '提交失败', isLoading: false }); }
  },

  reset: () => set({ questions: [], currentIndex: 0, answers: {}, result: null, error: null }),
}));
