import { create } from 'zustand';
import { api } from '@/lib/api';

interface WordItem {
  id: string;
  word: string;
  phonetic?: string | null;
  definition?: string | null;
  translation: string;
  partOfSpeech: string;
  level: string;
  examples: string[];
  familiarity?: number;
}

interface Progress {
  totalWords: number;
  learnedWords: number;
  wordsByLevel: { level: string; count: number; learned: number }[];
  reviewCount: number;
}

interface VocabularyState {
  words: WordItem[];
  reviewWords: WordItem[];
  currentIndex: number;
  isFlipped: boolean;
  progress: Progress | null;
  isLoading: boolean;
  error: string | null;

  fetchWords: (params?: { level?: string; search?: string; page?: number; limit?: number }) => Promise<void>;
  fetchReviewWords: () => Promise<void>;
  fetchProgress: () => Promise<void>;
  reviewWord: (wordId: string, familiarity: number) => Promise<void>;
  setCurrentIndex: (index: number) => void;
  flipCard: () => void;
  nextCard: () => void;
  prevCard: () => void;
}

const LEVEL_LABELS: Record<string, string> = {
  A1: '入门', A2: '初级', B1: '中级', B2: '中高级', C1: '高级', C2: '精通',
};

export function getLevelLabel(level: string) {
  return LEVEL_LABELS[level] || level;
}

export const useVocabularyStore = create<VocabularyState>((set, get) => ({
  words: [],
  reviewWords: [],
  currentIndex: 0,
  isFlipped: false,
  progress: null,
  isLoading: false,
  error: null,

  fetchWords: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const qs = new URLSearchParams();
      if (params?.level) qs.set('level', params.level);
      if (params?.search) qs.set('search', params.search);
      if (params?.page) qs.set('page', String(params.page));
      if (params?.limit) qs.set('limit', String(params.limit));
      const res = await api.get<{ words: WordItem[]; total: number }>(`/vocabulary/words?${qs.toString()}`);
      if (res.success && res.data) {
        set({ words: res.data.words, isLoading: false });
      } else {
        set({ error: res.error?.message || '加载失败', isLoading: false });
      }
    } catch {
      set({ error: '网络错误', isLoading: false });
    }
  },

  fetchReviewWords: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await api.get<{ words: WordItem[] }>('/vocabulary/review');
      if (res.success && res.data) {
        set({ reviewWords: res.data.words, currentIndex: 0, isFlipped: false, isLoading: false });
      } else {
        set({ error: res.error?.message || '加载失败', isLoading: false });
      }
    } catch {
      set({ error: '网络错误', isLoading: false });
    }
  },

  fetchProgress: async () => {
    try {
      const res = await api.get<Progress>('/vocabulary/progress');
      if (res.success && res.data) {
        set({ progress: res.data });
      }
    } catch { /* silent */ }
  },

  reviewWord: async (wordId, familiarity) => {
    try {
      await api.put(`/vocabulary/words/${wordId}/review`, { familiarity });
      // Update local word familiarity
      const { reviewWords, words } = get();
      const updateList = (list: WordItem[]) =>
        list.map((w) => (w.id === wordId ? { ...w, familiarity } : w));
      set({ reviewWords: updateList(reviewWords), words: updateList(words) });
    } catch { /* silent */ }
  },

  setCurrentIndex: (index) => set({ currentIndex: index, isFlipped: false }),
  flipCard: () => set((s) => ({ isFlipped: !s.isFlipped })),
  nextCard: () => {
    const { currentIndex, reviewWords } = get();
    if (currentIndex < reviewWords.length - 1) {
      set({ currentIndex: currentIndex + 1, isFlipped: false });
    }
  },
  prevCard: () => {
    const { currentIndex } = get();
    if (currentIndex > 0) {
      set({ currentIndex: currentIndex - 1, isFlipped: false });
    }
  },
}));
