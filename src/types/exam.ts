export type Subject = 'toan' | 'vat-li';
export type Term = 'gk1' | 'ck1';
export type CategoryId = 'toan-gk1' | 'toan-ck1' | 'ly-gk1' | 'ly-ck1';
export type ExamOrigin = 'school' | 'practice';
export type QuestionType = 'mcq' | 'tf' | 'short';
export type Difficulty = 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';
export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type StatementId = 'a' | 'b' | 'c' | 'd';

export type DiagramSpec =
  | {
      kind: 'number-line';
      caption?: string;
      min: number;
      max: number;
      intervals: {
        label: string;
        from: number | null;
        to: number | null;
        fromClosed?: boolean;
        toClosed?: boolean;
        color?: 'blue' | 'emerald' | 'rose' | 'amber';
      }[];
      resultLabel?: string;
    }
  | {
      kind: 'venn';
      caption?: string;
      totalLabel: string;
      setA: { label: string; onlyCount: string | number };
      setB: { label: string; onlyCount: string | number };
      bothCount: string | number;
      outsideCount?: string | number;
    }
  | {
      kind: 'lp-region';
      caption?: string;
      xMax: number;
      yMax: number;
      vertices: { x: number; y: number; label?: string }[];
      highlightVertex?: { x: number; y: number; label: string };
      constraintLabels?: string[];
    }
  | {
      kind: 'triangle';
      caption?: string;
      vertices: [string, string, string];
      sides?: [string?, string?, string?];
      angles?: [string?, string?, string?];
      rightAt?: 0 | 1 | 2;
      medianTo?: string;
      centroidLabel?: string;
      altitudeLabel?: string;
      height?: number;
      base?: number;
      topOffsetRatio?: number;
    }
  | {
      kind: 'quadrilateral';
      caption?: string;
      shape: 'rectangle' | 'square' | 'parallelogram' | 'trapezoid' | 'convex';
      vertices: [string, string, string, string];
      sideLabels?: [string?, string?, string?, string?];
      diagonalLabel?: string;
      rightAtA?: boolean;
      rightAtB?: boolean;
      centerLabel?: string;
    }
  | {
      kind: 'coord-vectors';
      caption?: string;
      xMin: number;
      xMax: number;
      yMin: number;
      yMax: number;
      points?: { x: number; y: number; label: string }[];
      vectors: {
        from: [number, number];
        to: [number, number];
        label: string;
        color?: 'blue' | 'rose' | 'emerald' | 'amber';
      }[];
    }
  | {
      kind: 'freq-chart';
      caption?: string;
      xLabel: string;
      yLabel: string;
      bars: { label: string; value: number }[];
      meanLine?: { valueLabel: string };
    }
  | {
      kind: 'vt-graph';
      caption?: string;
      tMax: number;
      vMax: number;
      vMin?: number;
      points: { t: number; v: number }[];
      shadeArea?: boolean;
      unitV?: string;
    }
  | {
      kind: 'dt-graph';
      caption?: string;
      tMax: number;
      dMax: number;
      points: { t: number; d: number }[];
      series?: {
        label?: string;
        color?: 'blue' | 'emerald' | 'rose' | 'amber';
        points: { t: number; d: number }[];
      }[];
      xTicks?: { t: number; label: string }[];
      unitD?: string;
    }
  | {
      kind: 'vt-graph-set';
      caption?: string;
      tMax: number;
      vMax: number;
      vMin?: number;
      panels: { label: string; points: { t: number; v: number }[] }[];
    }
  | {
      kind: 'projectile';
      caption?: string;
      mode: 'horizontal' | 'oblique';
      heightH?: number;
      angleDeg?: number;
      v0Label: string;
      rangeLabel?: string;
      maxHeightLabel?: string;
      obstacle?: { distLabel: string; heightLabel: string };
    }
  | {
      kind: 'incline-fbd';
      caption?: string;
      angleDeg: number;
      massLabel?: string;
      showComponents?: boolean;
      showFriction?: boolean;
      showNormal?: boolean;
      pullUpLabel?: string;
    }
  | {
      kind: 'force-box';
      caption?: string;
      massLabel: string;
      forceLabel: string;
      angleDeg?: number;
      angleDirection?: 'up' | 'down' | 'horizontal';
      showNormal?: boolean;
      showWeight?: boolean;
      showFriction?: boolean;
      showComponents?: boolean;
    }
  | {
      kind: 'pulley-system';
      caption?: string;
      m1Label: string;
      m2Label: string;
      muLabel?: string;
      showForces?: boolean;
    }
  | {
      kind: 'lever-moment';
      caption?: string;
      variant: 'fulcrum' | 'two-supports' | 'wheelbarrow';
      lengthLabel: string;
      pivotRatio: number;
      leftForce?: { label: string; distLabel?: string };
      centerWeight?: { label: string };
      rightForce?: { label: string; distLabel?: string };
    };

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  diagram?: DiagramSpec;
}

export interface McqQuestion extends BaseQuestion {
  type: 'mcq';
  options: Record<OptionKey, string>;
  correctOption: OptionKey;
  explanation: string;
  solutionDiagram?: DiagramSpec;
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
  solutionDiagram?: DiagramSpec;
}

export interface ShortQuestion extends BaseQuestion {
  type: 'short';
  correctValue: number;
  acceptedAnswers: string[];
  tolerance?: number;
  unit?: string;
  explanation: string;
  solutionDiagram?: DiagramSpec;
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

export interface ExamScoring {
  /** Điểm cho mỗi câu trắc nghiệm 4 lựa chọn. */
  mcq: number;
  /** Điểm tối đa cho mỗi câu đúng/sai (4 ý). */
  tf: number;
  /** Điểm cho mỗi câu trả lời ngắn. */
  short: number;
}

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
  origin?: ExamOrigin;
  sourceUrl?: string;
  scoring?: ExamScoring;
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
  origin?: ExamOrigin;
  sourceUrl?: string;
  scoring?: ExamScoring;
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
  origin?: ExamOrigin;
  sourceUrl?: string;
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
  diagram?: DiagramSpec;
  solutionDiagram?: DiagramSpec;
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
