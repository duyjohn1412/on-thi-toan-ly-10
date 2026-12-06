import katex from 'katex';
import { ALL_EXAMS } from '../src/data/exams';
import { CATEGORY_META } from '../src/lib/curriculum';
import { gradeExamSubmission } from '../src/lib/grading';
import type { CategoryId, OptionKey, Question, StatementId, StudentAnswers } from '../src/types/exam';

const FORBIDDEN_KEYWORDS: Record<CategoryId, string[]> = {
  'toan-gk1': [
    'vectơ',
    'vector',
    'tích vô hướng',
    'tọa độ vectơ',
    'trung vị',
    'tứ phân vị',
    'phương sai',
    'độ lệch chuẩn',
    'giá trị ngoại lệ',
    'hàm số bậc hai',
    'tam thức bậc hai',
    'parabol',
    'phương trình đường tròn',
    'tổ hợp',
    'chỉnh hợp',
    'xác suất',
  ],
  'toan-ck1': [
    'hàm số bậc hai',
    'tam thức bậc hai',
    'parabol',
    'phương trình đường thẳng',
    'phương trình đường tròn',
    'elip',
    'hypebol',
    'hoán vị',
    'chỉnh hợp',
    'tổ hợp',
    'nhị thức newton',
    'xác suất',
  ],
  'ly-gk1': [
    'newton',
    'ma sát',
    'trọng lực',
    'lực căng',
    'lực cản',
    'lực nâng',
    'moment',
    'ngẫu lực',
    'cân bằng vật rắn',
    'công cơ học',
    'công suất',
    'động năng',
    'thế năng',
    'cơ năng',
    'động lượng',
    'chuyển động tròn',
    'hướng tâm',
    'lò xo',
    'hooke',
  ],
  'ly-ck1': [
    'công cơ học',
    'công suất',
    'động năng',
    'thế năng',
    'cơ năng',
    'hiệu suất',
    'động lượng',
    'xung lượng',
    'va chạm đàn hồi',
    'chuyển động tròn',
    'hướng tâm',
    'độ cứng lò xo',
    'lực đàn hồi',
    'hooke',
    'áp suất thủy tĩnh',
  ],
};

function extractKatexSegments(text: string): { expr: string; displayMode: boolean }[] {
  const segments: { expr: string; displayMode: boolean }[] = [];
  let i = 0;
  while (i < text.length) {
    if (text[i] === '$') {
      const isDisplay = text[i + 1] === '$';
      const delim = isDisplay ? '$$' : '$';
      const start = i + delim.length;
      const end = text.indexOf(delim, start);
      if (end === -1) {
        throw new Error(`Unclosed LaTeX delimiter (${delim}) in: ${text}`);
      }
      segments.push({
        expr: text.slice(start, end),
        displayMode: isDisplay,
      });
      i = end + delim.length;
    } else {
      i += 1;
    }
  }
  return segments;
}

function validateKatexInText(label: string, text: string, errors: string[]) {
  try {
    const segments = extractKatexSegments(text);
    for (const seg of segments) {
      katex.renderToString(seg.expr, {
        displayMode: seg.displayMode,
        throwOnError: true,
        strict: 'ignore',
      });
    }
  } catch (err) {
    errors.push(`${label}: KaTeX error -> ${(err as Error).message}`);
  }
}

function collectQuestionText(q: Question): string[] {
  const texts = [q.prompt, q.explanation];
  if (q.type === 'mcq') {
    texts.push(q.options.A, q.options.B, q.options.C, q.options.D);
  } else if (q.type === 'tf') {
    for (const s of q.statements) texts.push(s.text);
  }
  return texts;
}

function main() {
  const errors: string[] = [];
  const categoryCounts: Record<CategoryId, number> = {
    'toan-gk1': 0,
    'toan-ck1': 0,
    'ly-gk1': 0,
    'ly-ck1': 0,
  };
  const seenExamIds = new Set<string>();
  const seenQuestionIds = new Set<string>();
  let totalQuestions = 0;

  for (const exam of ALL_EXAMS) {
    if (seenExamIds.has(exam.id)) {
      errors.push(`Duplicate exam ID: ${exam.id}`);
    }
    seenExamIds.add(exam.id);
    categoryCounts[exam.category] += 1;

    const meta = CATEGORY_META[exam.category];
    const mcq = exam.questions.filter((q) => q.type === 'mcq');
    const tf = exam.questions.filter((q) => q.type === 'tf');
    const shortQ = exam.questions.filter((q) => q.type === 'short');

    const expectedMcq = exam.subject === 'toan' ? 12 : 18;
    if (mcq.length !== expectedMcq || tf.length !== 4 || shortQ.length !== 6) {
      errors.push(
        `${exam.id}: Invalid question counts (mcq=${mcq.length}, tf=${tf.length}, short=${shortQ.length})`
      );
    }

    // Verify perfect score equals 10.0
    const perfectAnswers: StudentAnswers = { mcq: {}, tf: {}, short: {} };
    for (const q of exam.questions) {
      totalQuestions += 1;
      if (seenQuestionIds.has(q.id)) {
        errors.push(`Duplicate question ID: ${q.id}`);
      }
      seenQuestionIds.add(q.id);

      if (!meta.allowedChapterIds.includes(q.chapterId)) {
        errors.push(
          `${exam.id}/${q.id}: Forbidden chapterId "${q.chapterId}" for ${exam.category}`
        );
      }

      const allTexts = collectQuestionText(q);
      const joinedLower = allTexts.join(' ').toLowerCase();
      for (const kw of FORBIDDEN_KEYWORDS[exam.category]) {
        const regex = new RegExp(`(^|[^\\p{L}])${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`, 'iu');
        if (regex.test(joinedLower)) {
          errors.push(
            `${exam.id}/${q.id}: Found forbidden keyword "${kw}" for ${exam.category}`
          );
        }
      }

      allTexts.forEach((txt, tidx) => {
        validateKatexInText(`${exam.id}/${q.id}[${tidx}]`, txt, errors);
      });

      if (q.type === 'mcq') {
        const vals = [q.options.A, q.options.B, q.options.C, q.options.D];
        if (new Set(vals).size !== 4) {
          errors.push(`${exam.id}/${q.id}: Duplicate MCQ options found: ${vals.join(' | ')}`);
        }
        perfectAnswers.mcq![q.id] = q.correctOption as OptionKey;
      } else if (q.type === 'tf') {
        const tfMap: Partial<Record<StatementId, boolean>> = {};
        for (const stmt of q.statements) {
          tfMap[stmt.id] = stmt.isTrue;
        }
        perfectAnswers.tf![q.id] = tfMap;
      } else {
        if (!Number.isFinite(q.correctValue) || q.acceptedAnswers.length === 0) {
          errors.push(`${exam.id}/${q.id}: Invalid short answer value`);
        }
        perfectAnswers.short![q.id] = q.acceptedAnswers[0];
      }
    }

    const grade = gradeExamSubmission(exam, perfectAnswers);
    if (grade.score !== 10 || grade.maxScore !== 10) {
      errors.push(
        `${exam.id}: Perfect submission scored ${grade.score}/${grade.maxScore} instead of 10/10`
      );
    }
  }

  for (const [cat, count] of Object.entries(categoryCounts)) {
    if (count < 15) {
      errors.push(`Category ${cat} has only ${count} exams (minimum 15 required).`);
    }
  }

  console.log('=== EXAM VERIFICATION SUMMARY ===');
  console.log('Exams per category:', categoryCounts);
  console.log(`Total exams: ${ALL_EXAMS.length}`);
  console.log(`Total questions: ${totalQuestions}`);

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const err of errors.slice(0, 50)) {
      console.error(' -', err);
    }
    process.exit(1);
  }

  console.log(`\nPASS: All ${ALL_EXAMS.length} exams and ${totalQuestions} questions verified (curriculum scope, KaTeX, options, and 10.0 grading).`);
}

main();
