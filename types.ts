export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  joinedAt: number;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export enum Difficulty {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum Category {
  QURAN = 'Quran',
  SEERAH = 'Seerah',
  FIQH = 'Fiqh',
  HISTORY = 'Islamic History',
  GENERAL = 'General Knowledge'
}

export interface QuizConfig {
  category: Category;
  difficulty: Difficulty;
  questionCount: number;
}

export interface QuizAttempt {
  id: string;
  date: number;
  category: Category;
  difficulty: Difficulty;
  score: number;
  totalQuestions: number;
  accuracy: number;
}

export interface UserStats {
  totalQuizzes: number;
  averageScore: number;
  totalQuestionsAnswered: number;
  categoryPerformance: Record<string, number>; // Category name -> Avg Accuracy
}