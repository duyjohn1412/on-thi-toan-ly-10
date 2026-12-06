import type { CategoryId, Exam, ExamSummary, Question } from '@/types/exam';
import { LY_CK1_EXAMS } from './ly-ck1';
import { LY_CK1_DIVERSE_EXAMS } from './ly-ck1-diverse';
import { LY_CK1_EXTRA_EXAMS } from './ly-ck1-extra';
import { LY_CK1_VISUAL_EXAMS } from './ly-ck1-visual';
import { LY_GK1_EXAMS } from './ly-gk1';
import { LY_GK1_DIVERSE_EXAMS } from './ly-gk1-diverse';
import { LY_GK1_EXTRA_EXAMS } from './ly-gk1-extra';
import { LY_GK1_VISUAL_EXAMS } from './ly-gk1-visual';
import { TOAN_CK1_EXAMS } from './toan-ck1';
import { TOAN_CK1_DIVERSE_EXAMS } from './toan-ck1-diverse';
import { TOAN_CK1_EXTRA_EXAMS } from './toan-ck1-extra';
import { TOAN_CK1_VISUAL_EXAMS } from './toan-ck1-visual';
import { TOAN_GK1_EXAMS } from './toan-gk1';
import { TOAN_GK1_DIVERSE_EXAMS } from './toan-gk1-diverse';
import { TOAN_GK1_EXTRA_EXAMS } from './toan-gk1-extra';
import { TOAN_GK1_VISUAL_EXAMS } from './toan-gk1-visual';

export const ALL_EXAMS: Exam[] = [
  ...TOAN_GK1_EXAMS,
  ...TOAN_GK1_EXTRA_EXAMS,
  ...TOAN_GK1_DIVERSE_EXAMS,
  ...TOAN_GK1_VISUAL_EXAMS,
  ...TOAN_CK1_EXAMS,
  ...TOAN_CK1_EXTRA_EXAMS,
  ...TOAN_CK1_DIVERSE_EXAMS,
  ...TOAN_CK1_VISUAL_EXAMS,
  ...LY_GK1_EXAMS,
  ...LY_GK1_EXTRA_EXAMS,
  ...LY_GK1_DIVERSE_EXAMS,
  ...LY_GK1_VISUAL_EXAMS,
  ...LY_CK1_EXAMS,
  ...LY_CK1_EXTRA_EXAMS,
  ...LY_CK1_DIVERSE_EXAMS,
  ...LY_CK1_VISUAL_EXAMS,
];

const EXAM_MAP = new Map<string, Exam>(ALL_EXAMS.map((exam) => [exam.id, exam]));

const QUESTION_MAP = new Map<string, { exam: Exam; question: Question }>();
for (const exam of ALL_EXAMS) {
  for (const question of exam.questions) {
    QUESTION_MAP.set(question.id, { exam, question });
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
      durationMinutes: exam.durationMinutes,
      chapters: exam.chapters,
      sourceNote: exam.sourceNote,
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
  const results: { subject: Exam['subject']; question: Question }[] = [];
  for (const exam of ALL_EXAMS) {
    for (const q of exam.questions) {
      if (q.chapterId !== params.chapterId) continue;
      if (params.type && q.type !== params.type) continue;
      if (params.difficulty && q.difficulty !== params.difficulty) continue;
      results.push({ subject: exam.subject, question: q });
    }
  }
  return results;
}
