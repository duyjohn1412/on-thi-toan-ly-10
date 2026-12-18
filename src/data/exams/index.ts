import type { CategoryId, Exam, ExamSummary, Question } from '@/types/exam';
import { composeDiverseCategoryExams } from './composer';
import { shuffleWithSeed } from './helpers';
import { LY_CK1_EXAMS } from './ly-ck1';
import { LY_CK1_BANK_QUESTIONS } from './ly-ck1-bank';
import { LY_CK1_DIVERSE_EXAMS } from './ly-ck1-diverse';
import { LY_CK1_EXTRA_EXAMS } from './ly-ck1-extra';
import { LY_CK1_VISUAL_EXAMS } from './ly-ck1-visual';
import { LY_CK1_TRAPS_EXAMS } from './ly-ck1-traps';
import { LY_GK1_EXAMS } from './ly-gk1';
import { LY_GK1_BANK_QUESTIONS } from './ly-gk1-bank';
import { LY_GK1_DIVERSE_EXAMS } from './ly-gk1-diverse';
import { LY_GK1_EXTRA_EXAMS } from './ly-gk1-extra';
import { LY_GK1_VISUAL_EXAMS } from './ly-gk1-visual';
import { LY_GK1_TRAPS_EXAMS } from './ly-gk1-traps';
import { REAL_EXAMS } from './real-exams';
import { pickDiverseQuestions } from './skeleton';
import { TOAN_CK1_EXAMS } from './toan-ck1';
import { TOAN_CK1_BANK_QUESTIONS } from './toan-ck1-bank';
import { TOAN_CK1_DIVERSE_EXAMS } from './toan-ck1-diverse';
import { TOAN_CK1_EXTRA_EXAMS } from './toan-ck1-extra';
import { TOAN_CK1_VISUAL_EXAMS } from './toan-ck1-visual';
import { TOAN_CK1_TRAPS_EXAMS } from './toan-ck1-traps';
import { TOAN_GK1_EXAMS } from './toan-gk1';
import { TOAN_GK1_BANK_QUESTIONS } from './toan-gk1-bank';
import { TOAN_GK1_DIVERSE_EXAMS } from './toan-gk1-diverse';
import { TOAN_GK1_EXTRA_EXAMS } from './toan-gk1-extra';
import { TOAN_GK1_VISUAL_EXAMS } from './toan-gk1-visual';
import { TOAN_GK1_TRAPS_EXAMS } from './toan-gk1-traps';

const toanGk1 = composeDiverseCategoryExams({
  baseExams: [
    ...TOAN_GK1_EXAMS,
    ...TOAN_GK1_EXTRA_EXAMS,
    ...TOAN_GK1_DIVERSE_EXAMS,
    ...TOAN_GK1_VISUAL_EXAMS,
    ...TOAN_GK1_TRAPS_EXAMS,
  ],
  extraQuestions: TOAN_GK1_BANK_QUESTIONS,
  seed: 101,
});

const toanCk1 = composeDiverseCategoryExams({
  baseExams: [
    ...TOAN_CK1_EXAMS,
    ...TOAN_CK1_EXTRA_EXAMS,
    ...TOAN_CK1_DIVERSE_EXAMS,
    ...TOAN_CK1_VISUAL_EXAMS,
    ...TOAN_CK1_TRAPS_EXAMS,
  ],
  extraQuestions: TOAN_CK1_BANK_QUESTIONS,
  seed: 202,
});

const lyGk1 = composeDiverseCategoryExams({
  baseExams: [
    ...LY_GK1_EXAMS,
    ...LY_GK1_EXTRA_EXAMS,
    ...LY_GK1_DIVERSE_EXAMS,
    ...LY_GK1_VISUAL_EXAMS,
    ...LY_GK1_TRAPS_EXAMS,
  ],
  extraQuestions: LY_GK1_BANK_QUESTIONS,
  seed: 303,
});

const lyCk1 = composeDiverseCategoryExams({
  baseExams: [
    ...LY_CK1_EXAMS,
    ...LY_CK1_EXTRA_EXAMS,
    ...LY_CK1_DIVERSE_EXAMS,
    ...LY_CK1_VISUAL_EXAMS,
    ...LY_CK1_TRAPS_EXAMS,
  ],
  extraQuestions: LY_CK1_BANK_QUESTIONS,
  seed: 404,
});

export const ALL_EXAMS: Exam[] = [
  ...REAL_EXAMS,
  ...toanGk1.exams,
  ...toanCk1.exams,
  ...lyGk1.exams,
  ...lyCk1.exams,
];

const EXAM_MAP = new Map<string, Exam>(ALL_EXAMS.map((exam) => [exam.id, exam]));

const QUESTION_MAP = new Map<string, { exam: Exam; question: Question }>();
export const ALL_POOL_ITEMS: { exam: Exam; question: Question }[] = [];

for (const exam of ALL_EXAMS) {
  for (const question of exam.questions) {
    const entry = { exam, question };
    QUESTION_MAP.set(question.id, entry);
    ALL_POOL_ITEMS.push(entry);
  }
}

const UNUSED_GROUPS = [
  { repExam: toanGk1.exams[0], items: toanGk1.unusedQuestions },
  { repExam: toanCk1.exams[0], items: toanCk1.unusedQuestions },
  { repExam: lyGk1.exams[0], items: lyGk1.unusedQuestions },
  { repExam: lyCk1.exams[0], items: lyCk1.unusedQuestions },
];

for (const grp of UNUSED_GROUPS) {
  if (!grp.repExam) continue;
  for (const question of grp.items) {
    if (!QUESTION_MAP.has(question.id)) {
      const entry = { exam: grp.repExam, question };
      QUESTION_MAP.set(question.id, entry);
      ALL_POOL_ITEMS.push(entry);
    }
  }
}

export function getExamById(examId: string): Exam | undefined {
  return EXAM_MAP.get(examId);
}

export function getQuestionById(
  questionId: string
): { exam: Exam; question: Question } | undefined {
  return QUESTION_MAP.get(questionId);
}

export function getExamsByCategory(category: CategoryId): Exam[] {
  return ALL_EXAMS.filter((exam) => exam.category === category);
}

export function getExamSummaries(): ExamSummary[] {
  return ALL_EXAMS.map((exam) => {
    const mcq = exam.questions.filter((q) => q.type === 'mcq').length;
    const tf = exam.questions.filter((q) => q.type === 'tf').length;
    const short = exam.questions.filter((q) => q.type === 'short').length;
    return {
      id: exam.id,
      code: exam.code,
      title: exam.title,
      subject: exam.subject,
      term: exam.term,
      category: exam.category,
      origin: exam.origin ?? 'practice',
      durationMinutes: exam.durationMinutes,
      chapters: exam.chapters,
      sourceNote: exam.sourceNote,
      ...(exam.sourceUrl ? { sourceUrl: exam.sourceUrl } : {}),
      questionCounts: {
        mcq,
        tf,
        short,
        total: exam.questions.length,
      },
    };
  });
}

export function getPracticeQuestionsByChapter(params: {
  chapterId: string;
  type?: 'mcq' | 'tf' | 'short';
  difficulty?: string;
}): { subject: Exam['subject']; question: Question }[] {
  const candidates: { subject: Exam['subject']; question: Question; prompt: string }[] = [];
  for (const { exam, question } of ALL_POOL_ITEMS) {
    if (question.chapterId !== params.chapterId) continue;
    if (params.type && question.type !== params.type) continue;
    if (params.difficulty && question.difficulty !== params.difficulty) continue;
    candidates.push({ subject: exam.subject, question, prompt: question.prompt });
  }

  let seed = 7919;
  const key = `${params.chapterId}:${params.type ?? 'all'}:${params.difficulty ?? 'all'}`;
  for (let i = 0; i < key.length; i += 1) {
    seed = (seed * 31 + key.charCodeAt(i)) | 0;
  }

  return pickDiverseQuestions(
    candidates,
    candidates.length,
    (arr) => shuffleWithSeed(arr, seed)
  ).map(({ subject, question }) => ({ subject, question }));
}
