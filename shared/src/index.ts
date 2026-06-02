// IELTS Master - 共享类型定义

// ==================== API 响应 ====================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
}

// ==================== 用户 ====================

export interface UserProfile {
  id: string;
  email: string;
  phone?: string | null;
  name: string;
  avatar?: string | null;
  targetScore?: number | null;
  examDate?: string | null;
  createdAt: string;
}

export interface DashboardData {
  user: {
    id: string;
    name: string;
    targetScore?: number | null;
    examDate?: string | null;
  };
  stats: {
    totalAssessments: number;
    totalEssays: number;
    totalMockExams: number;
    wordsLearned: number;
  };
  examInfo: {
    targetScore?: number | null;
    daysUntilExam: number | null;
  };
}

// ==================== 测评 ====================

export type AssessmentType = 'Listening' | 'Reading' | 'Writing' | 'Speaking';

export interface AssessmentResult {
  id: string;
  type: AssessmentType;
  score?: number | null;
  completedAt?: string | null;
  createdAt: string;
}

// ==================== 词汇 ====================

export type WordLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface WordItem {
  id: string;
  word: string;
  translation: string;
  partOfSpeech: string;
  level: WordLevel;
  examples: string[];
  familiarity?: number;
}

// ==================== 写作 ====================

export interface EssayData {
  id: string;
  taskType: 'Task1' | 'Task2';
  title: string;
  content: string;
  wordCount: number;
  submittedAt: string;
  reviews?: AIReviewData[];
}

export interface AIReviewData {
  taskAchievement?: number | null;
  coherence?: number | null;
  lexicalResource?: number | null;
  grammarAccuracy?: number | null;
  overallBand?: number | null;
  feedback: string;
}

// ==================== 模考 ====================

export interface MockExamData {
  id: string;
  type: string;
  status: 'in_progress' | 'completed';
  totalScore?: number | null;
  startedAt: string;
  completedAt?: string | null;
}
