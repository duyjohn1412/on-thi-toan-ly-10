export type Subject = 'toan' | 'vat-li';
export type Term = 'gk1' | 'ck1';
export type CategoryId = 'toan-gk1' | 'toan-ck1' | 'ly-gk1' | 'ly-ck1';
export type QuestionType = 'mcq' | 'tf' | 'short';
export type Difficulty = 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';
export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type StatementId = 'a' | 'b' | 'c' | 'd';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  options: Record<OptionKey, string>;
  correctOption: OptionKey;
  explanation: string;
}

export interface TfStatement {
  id: StatementId;
  text: string;
  isTrue: boolean;
}

export interface TfQuestion extends BaseQuestion {
  type: 'tf';
  statements: [TfStatement, TfStatement, TfStatement, TfStatement];
  explanation: string;
}

export interface ShortQuestion extends BaseQuestion {
  type: 'short';
  correctValue: number;
  acceptedAnswers: string[];
  tolerance?: number;
  unit?: string;
  explanation: string;
}

export type Question = McqQuestion | TfQuestion | ShortQuestion;

export interface PublicMcqQuestion extends BaseQuestion {
  type: 'mcq';
  options: Record<OptionKey, string>;
}

export interface PublicTfStatement {
  id: StatementId;
  text: string;
}

export interface PublicTfQuestion extends BaseQuestion {
  type: 'tf';
  statements: [PublicTfStatement, PublicTfStatement, PublicTfStatement, PublicTfStatement];
}

export interface PublicShortQuestion extends BaseQuestion {
  type: 'short';
  unit?: string;
}

export type PublicQuestion = PublicMcqQuestion | PublicTfQuestion | PublicShortQuestion;

export interface Exam {
  id: string;
  code: string;
  title: string;
  subject: Subject;
  term: Term;
  category: CategoryId;
  durationMinutes: number;
  chapters: string[];
  sourceNote: string;
  questions: Question[];
}

export interface PublicExam {
  id: string;
  code: string;
  title: string;
  subject: Subject;
  term: Term;
  category: CategoryId;
  durationMinutes: number;
  chapters: string[];
  sourceNote: string;
  questions: PublicQuestion[];
}

export interface ExamSummary {
  id: string;
  code: string;
  title: string;
  subject: Subject;
  term: Term;
  category: CategoryId;
  durationMinutes: number;
  chapters: string[];
  sourceNote: string;
  questionCounts: {
    mcq: number;
    tf: number;
    short: number;
    total: number;
  };
}

export type TfStudentAnswer = Partial<Record<StatementId, boolean>>;

export interface StudentAnswers {
  mcq?: Record<string, OptionKey>;
  tf?: Record<string, TfStudentAnswer>;
  short?: Record<string, string>;
}

export interface GradedQuestionResult {
  questionId: string;
  type: QuestionType;
  chapterId: string;
  score: number;
  maxScore: number;
  isCorrect: boolean;
  studentAnswer: OptionKey | TfStudentAnswer | string | null;
  correctAnswer: OptionKey | Record<StatementId, boolean> | string;
  explanation: string;
  tfMatchedCount?: number;
  prompt?: string;
  lesson?: string;
  options?: Record<OptionKey, string>;
  statements?: { id: StatementId; text: string }[];
  unit?: string;
}

export interface GradeSummary {
  examId: string;
  examTitle: string;
  subject: Subject;
  term: Term;
  category: CategoryId;
  score: number;
  maxScore: number;
  part1Score: number;
  part2Score: number;
  part3Score: number;
  correctCount: number;
  totalQuestions: number;
  results: GradedQuestionResult[];
  solutionsHidden?: boolean;
}

export interface SubmissionRecord {
  id: string;
  studentUid: string;
  studentName: string;
  studentClass: string;
  studentContact: string;
  examId: string;
  examTitle: string;
  subject: Subject;
  term: Term;
  category: CategoryId;
  score: number;
  maxScore?: number;
  part1Score: number;
  part2Score: number;
  part3Score: number;
  correctCount: number;
  totalQuestions: number;
  elapsedSeconds: number;
  submittedAt: string;
  questionResults: GradedQuestionResult[];
  assignmentCode?: string;
  assignmentTitle?: string;
}

export type AssignmentMode = 'exam' | 'chapter';

export interface AssignmentRecord {
  code: string;
  mode: AssignmentMode;
  title: string;
  subject: Subject;
  term: Term;
  examId?: string;
  chapterIds: string[];
  questionIds: string[];
  mcqCount: number;
  tfCount: number;
  shortCount: number;
  durationMinutes: number;
  targetClass: string;
  instructions: string;
  showSolutionsAfterSubmit: boolean;
  isActive: boolean;
  expiresAt: string | null;
  createdAt: string;
  createdByEmail: string;
  submissionCount?: number;
}
