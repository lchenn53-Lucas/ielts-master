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

export interface AssessmentQuestion {
  id: string;
  type: 'Reading' | 'Listening';
  passage?: string;
  audioScript?: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

// ==================== 词汇 ====================

export type WordLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface WordItem {
  id: string;
  word: string;
  phonetic?: string | null;
  definition?: string | null;
  translation: string;
  partOfSpeech: string;
  level: WordLevel;
  examples: string[];
  familiarity?: number;
}

export interface VocabularyProgress {
  totalWords: number;
  learnedWords: number;
  wordsByLevel: {
    level: string;
    count: number;
    learned: number;
  }[];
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

export interface WritingPrompt {
  id: string;
  type: 'Task1' | 'Task2';
  title: string;
  description: string;
  imageUrl?: string | null;
}

// ==================== 阅读 ====================

export interface ReadingPassage {
  id: string;
  title: string;
  content: string;
  wordCount: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  category: 'Academic' | 'General';
  questions: ReadingQuestion[];
}

export interface ReadingQuestion {
  id: string;
  type: 'TFNG' | 'MultipleChoice' | 'HeadingMatch' | 'ShortAnswer';
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

// ==================== 听力 ====================

export interface ListeningSection {
  id: string;
  title: string;
  script: string;
  sectionType: string; // Section1-4
  audioUrl?: string | null;
  questions: ListeningQuestion[];
  duration: number; // 秒
}

export interface ListeningQuestion {
  id: string;
  type: 'FillBlank' | 'MultipleChoice' | 'Matching';
  questionText: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

// ==================== 口语 ====================

export interface SpeakingTopic {
  id: string;
  part: 1 | 2 | 3;
  title: string;
  description: string;
  prompts?: string[];
  tips: string[];
  sampleAnswer?: string;
}

export interface SpeakingAttempt {
  id: string;
  topicId: string;
  part: number;
  duration: number;
  selfRating?: SelfRating;
  createdAt: string;
}

export interface SelfRating {
  fluencyCoherence: number;
  lexicalResource: number;
  grammarAccuracy: number;
  pronunciation: number;
  overall: number;
}

// ==================== 模考 ====================

export interface MockExamData {
  id: string;
  type: string;
  status: 'in_progress' | 'completed';
  totalScore?: number | null;
  startedAt: string;
  completedAt?: string | null;
  sections?: MockExamSectionData[];
}

export interface MockExamSectionData {
  id: string;
  type: string;
  score?: number | null;
  timeSpent?: number | null;
  questions?: AssessmentQuestion[];
}

export interface ExamResult {
  examId: string;
  totalScore: number;
  bandScore: number;
  sections: {
    type: string;
    score: number;
    bandScore: number;
  }[];
}
