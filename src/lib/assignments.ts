import crypto from 'node:crypto';
import { ALL_POOL_ITEMS, getExamById, getQuestionById } from '@/data/exams';
import { pickDiverseQuestions } from '@/data/exams/skeleton';
import { CHAPTERS } from '@/lib/curriculum';
import type { AssignmentRecord, Exam, Question, QuestionType } from '@/types/exam';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface ChapterPoolCount {
  mcq: number;
  tf: number;
  short: number;
  total: number;
}

export function generateAssignmentCode(length = 7): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i += 1) {
    out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return out;
}

export function getChapterQuestionCounts(): Record<string, ChapterPoolCount> {
  const counts: Record<string, ChapterPoolCount> = {};
  for (const ch of CHAPTERS) {
    counts[ch.id] = { mcq: 0, tf: 0, short: 0, total: 0 };
  }
  for (const { question: q } of ALL_POOL_ITEMS) {
    if (!counts[q.chapterId]) {
      counts[q.chapterId] = { mcq: 0, tf: 0, short: 0, total: 0 };
    }
    counts[q.chapterId][q.type] += 1;
    counts[q.chapterId].total += 1;
  }
  return counts;
}

function shuffleCrypto<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function pickQuestionsForChapters(params: {
  chapterIds: string[];
  mcqCount: number;
  tfCount: number;
  shortCount: number;
}): { questionIds: string[]; error?: string } {
  const chapterSet = new Set(params.chapterIds);
  const byType: Record<QuestionType, Question[]> = {
    mcq: [],
    tf: [],
    short: [],
  };

  for (const { question: q } of ALL_POOL_ITEMS) {
    if (chapterSet.has(q.chapterId)) {
      byType[q.type].push(q);
    }
  }

  if (params.mcqCount > byType.mcq.length) {
    return {
      questionIds: [],
      error: `Số câu Trắc nghiệm yêu cầu (${params.mcqCount}) vượt quá kho hiện có (${byType.mcq.length}).`,
    };
  }
  if (params.tfCount > byType.tf.length) {
    return {
      questionIds: [],
      error: `Số câu Đúng/Sai yêu cầu (${params.tfCount}) vượt quá kho hiện có (${byType.tf.length}).`,
    };
  }
  if (params.shortCount > byType.short.length) {
    return {
      questionIds: [],
      error: `Số câu Trả lời ngắn yêu cầu (${params.shortCount}) vượt quá kho hiện có (${byType.short.length}).`,
    };
  }

  const pickedMcq = pickDiverseQuestions(byType.mcq, params.mcqCount, shuffleCrypto);
  const pickedTf = pickDiverseQuestions(byType.tf, params.tfCount, shuffleCrypto);
  const pickedShort = pickDiverseQuestions(byType.short, params.shortCount, shuffleCrypto);

  return {
    questionIds: [...pickedMcq, ...pickedTf, ...pickedShort].map((q) => q.id),
  };
}

export function isAssignmentExpired(assignment: Pick<AssignmentRecord, 'expiresAt'>): boolean {
  if (!assignment.expiresAt) return false;
  const ts = Date.parse(assignment.expiresAt);
  if (!Number.isFinite(ts)) return false;
  return Date.now() > ts;
}

export function resolveExamFromAssignment(assignment: AssignmentRecord): Exam | null {
  if (assignment.mode === 'exam' && assignment.examId) {
    const base = getExamById(assignment.examId);
    const resolvedFromSnapshot: Question[] = [];
    for (const qId of assignment.questionIds) {
      const found = getQuestionById(qId);
      if (found) {
        resolvedFromSnapshot.push(found.question);
      }
    }

    const useSnapshot =
      assignment.questionIds.length > 0 &&
      resolvedFromSnapshot.length === assignment.questionIds.length;

    if (useSnapshot && base) {
      return {
        ...base,
        title: assignment.title || base.title,
        durationMinutes: assignment.durationMinutes || base.durationMinutes,
        code: `LINK-${assignment.code}`,
        questions: resolvedFromSnapshot,
      };
    }

    if (base) {
      return {
        ...base,
        title: assignment.title || base.title,
        durationMinutes: assignment.durationMinutes || base.durationMinutes,
        code: `LINK-${assignment.code}`,
      };
    }

    if (resolvedFromSnapshot.length > 0) {
      const fallbackCategory =
        assignment.subject === 'toan'
          ? assignment.term === 'ck1'
            ? 'toan-ck1'
            : 'toan-gk1'
          : assignment.term === 'ck1'
            ? 'ly-ck1'
            : 'ly-gk1';
      return {
        id: assignment.examId,
        code: `LINK-${assignment.code}`,
        title: assignment.title,
        subject: assignment.subject,
        term: assignment.term,
        category: fallbackCategory,
        durationMinutes: assignment.durationMinutes,
        chapters: assignment.chapterIds,
        sourceNote: `Bài giao theo đề thi (mã ${assignment.code}).`,
        questions: resolvedFromSnapshot,
      };
    }

    return null;
  }

  const resolvedQuestions: Question[] = [];
  for (const qId of assignment.questionIds) {
    const found = getQuestionById(qId);
    if (found) {
      resolvedQuestions.push(found.question);
    }
  }

  if (resolvedQuestions.length === 0) {
    return null;
  }

  const category =
    assignment.subject === 'toan'
      ? assignment.term === 'ck1'
        ? 'toan-ck1'
        : 'toan-gk1'
      : assignment.term === 'ck1'
        ? 'ly-ck1'
        : 'ly-gk1';

  return {
    id: `assignment-${assignment.code}`,
    code: `LINK-${assignment.code}`,
    title: assignment.title,
    subject: assignment.subject,
    term: assignment.term,
    category,
    durationMinutes: assignment.durationMinutes,
    chapters: assignment.chapterIds,
    sourceNote: `Bài giao theo chương (mã ${assignment.code}).`,
    questions: resolvedQuestions,
  };
}
