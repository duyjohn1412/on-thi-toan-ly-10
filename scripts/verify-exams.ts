import katex from 'katex';
import { ALL_EXAMS, ALL_POOL_ITEMS } from '../src/data/exams';
import { fmtDot, fmtNum } from '../src/data/exams/helpers';
import { getQuestionSkeleton } from '../src/data/exams/skeleton';
import { CATEGORY_META, CHAPTERS } from '../src/lib/curriculum';
import { gradeExamSubmission, stripExamSecrets } from '../src/lib/grading';
import type {
  CategoryId,
  DiagramSpec,
  OptionKey,
  Question,
  StatementId,
  StudentAnswers,
} from '../src/types/exam';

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
    for (const line of text.split('\n')) {
      const segments = extractKatexSegments(line);
      for (const seg of segments) {
        katex.renderToString(seg.expr, {
          displayMode: seg.displayMode,
          throwOnError: true,
          strict: 'ignore',
        });
      }
    }
  } catch (err) {
    errors.push(`${label}: KaTeX error -> ${(err as Error).message}`);
  }
}

function validateDiagramNumbers(label: string, val: unknown, errors: string[]) {
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) {
      errors.push(`${label}: Non-finite number in diagram`);
    }
    return;
  }
  if (typeof val === 'string') {
    if (/\bNaN\b|\bInfinity\b|\bundefined\b/.test(val)) {
      errors.push(`${label}: Invalid string token (${val}) in diagram`);
    }
    return;
  }
  if (Array.isArray(val)) {
    val.forEach((item, i) => validateDiagramNumbers(`${label}[${i}]`, item, errors));
    return;
  }
  if (val && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      validateDiagramNumbers(`${label}.${k}`, v, errors);
    }
  }
}

function validateDiagramSpec(label: string, spec: DiagramSpec, errors: string[]) {
  if (!spec || typeof spec.kind !== 'string') {
    errors.push(`${label}: Missing diagram kind`);
    return;
  }
  validateDiagramNumbers(label, spec, errors);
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
  const practiceCategoryCounts: Record<CategoryId, number> = {
    'toan-gk1': 0,
    'toan-ck1': 0,
    'ly-gk1': 0,
    'ly-ck1': 0,
  };
  let schoolExamCount = 0;
  let practiceExamCount = 0;
  const seenExamIds = new Set<string>();
  const seenQuestionIds = new Set<string>();
  let totalQuestions = 0;
  let diagramCount = 0;
  let solutionDiagramCount = 0;

  for (const exam of ALL_EXAMS) {
    if (seenExamIds.has(exam.id)) {
      errors.push(`Duplicate exam ID: ${exam.id}`);
    }
    seenExamIds.add(exam.id);
    categoryCounts[exam.category] += 1;

    const isSchool = exam.origin === 'school';
    if (isSchool) {
      schoolExamCount += 1;
      if (!exam.sourceUrl?.startsWith('https://')) {
        errors.push(`${exam.id}: School exam missing valid https:// sourceUrl`);
      }
      if (exam.questions.length === 0) {
        errors.push(`${exam.id}: School exam has 0 questions`);
      }
    } else {
      practiceExamCount += 1;
      practiceCategoryCounts[exam.category] += 1;
      if (/THPT|Sở GD/i.test(exam.title)) {
        errors.push(
          `${exam.id}: Practice exam title must not contain fake school/department names: "${exam.title}"`
        );
      }
    }

    const meta = CATEGORY_META[exam.category];
    const subjectChapterIds = new Set(
      CHAPTERS.filter((c) => c.subject === exam.subject).map((c) => c.id)
    );
    const mcq = exam.questions.filter((q) => q.type === 'mcq');
    const tf = exam.questions.filter((q) => q.type === 'tf');
    const shortQ = exam.questions.filter((q) => q.type === 'short');

    if (!isSchool) {
      const expectedMcq = exam.subject === 'toan' ? 12 : 18;
      if (mcq.length !== expectedMcq || tf.length !== 4 || shortQ.length !== 6) {
        errors.push(
          `${exam.id}: Invalid question counts (mcq=${mcq.length}, tf=${tf.length}, short=${shortQ.length})`
        );
      }
    }

    const seenPromptsInExam = new Set<string>();
    const perfectAnswers: StudentAnswers = { mcq: {}, tf: {}, short: {} };
    const emptyAnswers: StudentAnswers = { mcq: {}, tf: {}, short: {} };

    for (const q of exam.questions) {
      totalQuestions += 1;
      if (seenQuestionIds.has(q.id)) {
        errors.push(`Duplicate question ID: ${q.id}`);
      }
      seenQuestionIds.add(q.id);

      if (!isSchool && seenPromptsInExam.has(q.prompt)) {
        errors.push(`${exam.id}/${q.id}: Duplicate prompt inside same exam`);
      }
      seenPromptsInExam.add(q.prompt);

      if (isSchool) {
        if (!subjectChapterIds.has(q.chapterId)) {
          errors.push(
            `${exam.id}/${q.id}: Invalid chapterId "${q.chapterId}" for subject ${exam.subject}`
          );
        }
      } else if (!meta.allowedChapterIds.includes(q.chapterId)) {
        errors.push(
          `${exam.id}/${q.id}: Forbidden chapterId "${q.chapterId}" for ${exam.category}`
        );
      }

      if (q.diagram) {
        diagramCount += 1;
        validateDiagramSpec(`${exam.id}/${q.id}.diagram`, q.diagram, errors);
      }
      if (q.solutionDiagram) {
        solutionDiagramCount += 1;
        validateDiagramSpec(`${exam.id}/${q.id}.solutionDiagram`, q.solutionDiagram, errors);
      }

      if (!isSchool && q.explanation.trim().length < 45) {
        errors.push(
          `${exam.id}/${q.id}: Explanation too brief (${q.explanation.trim().length} chars)`
        );
      }

      const allTexts = collectQuestionText(q);
      for (const txt of allTexts) {
        if (/\bNaN\b|\bInfinity\b|\bundefined\b/.test(txt)) {
          errors.push(`${exam.id}/${q.id}: Found NaN/Infinity/undefined in text`);
        }
      }

      if (!isSchool) {
        const joinedLower = allTexts.join(' ').toLowerCase();
        for (const kw of FORBIDDEN_KEYWORDS[exam.category]) {
          const regex = new RegExp(
            `(^|[^\\p{L}])${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`,
            'iu'
          );
          if (regex.test(joinedLower)) {
            errors.push(
              `${exam.id}/${q.id}: Found forbidden keyword "${kw}" for ${exam.category}`
            );
          }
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
        } else {
          const vDot = fmtDot(q.correctValue, 2);
          const vCom = fmtNum(q.correctValue, 2);
          const vBrace = vCom.replace(',', '{,}');
          const vInt = String(Math.round(q.correctValue));
          const vDot1 = fmtDot(q.correctValue, 1);
          const vCom1 = fmtNum(q.correctValue, 1).replace(',', '{,}');
          const expOk =
            q.explanation.includes(vDot) ||
            q.explanation.includes(vCom) ||
            q.explanation.includes(vBrace) ||
            q.explanation.includes(vDot1) ||
            q.explanation.includes(vCom1) ||
            (Math.abs(q.correctValue - Math.round(q.correctValue)) < 1e-6 &&
              q.explanation.includes(vInt));
          if (!expOk) {
            errors.push(
              `${exam.id}/${q.id}: Short answer (${q.correctValue}) not reflected in explanation`
            );
          }
        }
        perfectAnswers.short![q.id] = q.acceptedAnswers[0];
      }
    }

    const grade = gradeExamSubmission(exam, perfectAnswers);
    if (isSchool) {
      if (grade.maxScore <= 0 || grade.score !== grade.maxScore) {
        errors.push(
          `${exam.id}: Perfect school submission scored ${grade.score}/${grade.maxScore}`
        );
      }
    } else if (grade.score !== 10 || grade.maxScore !== 10) {
      errors.push(
        `${exam.id}: Perfect submission scored ${grade.score}/${grade.maxScore} instead of 10/10`
      );
    }

    const emptyGrade = gradeExamSubmission(exam, emptyAnswers);
    if (emptyGrade.score !== 0) {
      errors.push(`${exam.id}: Empty submission scored ${emptyGrade.score} instead of 0`);
    }

    const stripped = stripExamSecrets(exam);
    if (stripped.origin !== exam.origin) {
      errors.push(`${exam.id}: stripExamSecrets did not preserve origin`);
    }
    if (isSchool && stripped.sourceUrl !== exam.sourceUrl) {
      errors.push(`${exam.id}: stripExamSecrets did not preserve sourceUrl`);
    }
    if (JSON.stringify(stripped.scoring ?? null) !== JSON.stringify(exam.scoring ?? null)) {
      errors.push(`${exam.id}: stripExamSecrets did not preserve scoring`);
    }
    const strippedJson = JSON.stringify(stripped);
    for (const secretKey of [
      '"correctOption"',
      '"isTrue"',
      '"correctValue"',
      '"acceptedAnswers"',
      '"explanation"',
      '"solutionDiagram"',
    ]) {
      if (strippedJson.includes(secretKey)) {
        errors.push(`${exam.id}: stripExamSecrets leaked ${secretKey}`);
      }
    }
  }

  // Also validate EVERY extra/unused pool question in ALL_POOL_ITEMS
  for (const { exam: repExam, question: q } of ALL_POOL_ITEMS) {
    if (seenQuestionIds.has(q.id)) continue;
    totalQuestions += 1;
    seenQuestionIds.add(q.id);
    const meta = CATEGORY_META[repExam.category];
    if (!meta.allowedChapterIds.includes(q.chapterId)) {
      errors.push(`${repExam.category}/${q.id}: Forbidden chapterId "${q.chapterId}"`);
    }
    if (q.diagram) validateDiagramSpec(`${repExam.category}/${q.id}.diagram`, q.diagram, errors);
    if (q.solutionDiagram) {
      validateDiagramSpec(`${repExam.category}/${q.id}.solutionDiagram`, q.solutionDiagram, errors);
    }
    if (q.explanation.trim().length < 45) {
      errors.push(`${repExam.category}/${q.id}: Explanation too brief (${q.explanation.trim().length} chars)`);
    }
    const allTexts = collectQuestionText(q);
    allTexts.forEach((txt, tidx) => {
      if (/\bNaN\b|\bInfinity\b|\bundefined\b/.test(txt)) {
        errors.push(`${repExam.category}/${q.id}: Invalid literal in text`);
      }
      validateKatexInText(`${repExam.category}/${q.id}[${tidx}]`, txt, errors);
    });
    const joinedLower = allTexts.join(' ').toLowerCase();
    for (const kw of FORBIDDEN_KEYWORDS[repExam.category]) {
      const regex = new RegExp(
        `(^|[^\\p{L}])${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^\\p{L}]|$)`,
        'iu'
      );
      if (regex.test(joinedLower)) {
        errors.push(`${repExam.category}/${q.id}: Found forbidden keyword "${kw}"`);
      }
    }
    if (q.type === 'mcq') {
      const vals = [q.options.A, q.options.B, q.options.C, q.options.D];
      if (new Set(vals).size !== 4) {
        errors.push(`${repExam.category}/${q.id}: Duplicate MCQ options found`);
      }
    } else if (q.type === 'short') {
      if (!Number.isFinite(q.correctValue) || q.acceptedAnswers.length === 0) {
        errors.push(`${repExam.category}/${q.id}: Invalid short answer value`);
      } else {
        const vDot = fmtDot(q.correctValue, 2);
        const vCom = fmtNum(q.correctValue, 2);
        const vBrace = vCom.replace(',', '{,}');
        const vInt = String(Math.round(q.correctValue));
        const vDot1 = fmtDot(q.correctValue, 1);
        const vCom1 = fmtNum(q.correctValue, 1).replace(',', '{,}');
        const expOk =
          q.explanation.includes(vDot) ||
          q.explanation.includes(vCom) ||
          q.explanation.includes(vBrace) ||
          q.explanation.includes(vDot1) ||
          q.explanation.includes(vCom1) ||
          (Math.abs(q.correctValue - Math.round(q.correctValue)) < 1e-6 &&
            q.explanation.includes(vInt));
        if (!expOk) {
          errors.push(
            `${repExam.category}/${q.id}: Short answer (${q.correctValue}) not reflected in explanation`
          );
        }
      }
    }
  }

  for (const [cat, count] of Object.entries(practiceCategoryCounts)) {
    if (count < 30) {
      errors.push(`Category ${cat} has only ${count} practice exams (minimum 30 required).`);
    }
  }

  // Cross-exam & intra-exam template diversity gates (practice exams)
  console.log('=== DIVERSITY AUDIT (PRACTICE EXAMS) ===');
  for (const cat of ['toan-gk1', 'toan-ck1', 'ly-gk1', 'ly-ck1'] as const) {
    const catExams = ALL_EXAMS.filter((e) => e.category === cat && e.origin !== 'school');
    const catSkeletons = new Set<string>();
    let adjOverlapSum = 0;
    let maxAdjOverlap = 0;
    let minDiagramsPerExam = Infinity;

    for (let i = 0; i < catExams.length; i += 1) {
      const ex = catExams[i];
      const examSkeletons = new Set<string>();
      let diagCnt = 0;
      for (const q of ex.questions) {
        const sk = getQuestionSkeleton(q.prompt);
        catSkeletons.add(sk);
        if (examSkeletons.has(sk)) {
          errors.push(`${ex.id}/${q.id}: Duplicate template skeleton inside same exam`);
        }
        examSkeletons.add(sk);
        if (q.diagram || q.solutionDiagram) diagCnt += 1;
      }
      if (diagCnt < minDiagramsPerExam) minDiagramsPerExam = diagCnt;
      if (diagCnt < 2) {
        errors.push(`${ex.id}: Only ${diagCnt} diagrams (minimum 2 required per exam)`);
      }

      if (i > 0) {
        const prevSkeletons = new Set(catExams[i - 1].questions.map((q) => getQuestionSkeleton(q.prompt)));
        let ov = 0;
        for (const q of ex.questions) {
          if (prevSkeletons.has(getQuestionSkeleton(q.prompt))) ov += 1;
        }
        adjOverlapSum += ov;
        if (ov > maxAdjOverlap) maxAdjOverlap = ov;
      }
    }

    const avgAdjOverlap = adjOverlapSum / Math.max(catExams.length - 1, 1);
    const maxAllowed = cat.startsWith('toan') ? 3 : 4;
    const avgAllowed = cat.startsWith('toan') ? 1.5 : 2.0;

    console.log(
      ` - ${cat}: uniqueTemplates=${catSkeletons.size}, avgAdjOverlap=${avgAdjOverlap.toFixed(2)}, maxAdjOverlap=${maxAdjOverlap}, minDiagramsPerExam=${minDiagramsPerExam}`
    );

    if (maxAdjOverlap > maxAllowed) {
      errors.push(`${cat}: maxAdjOverlap=${maxAdjOverlap} exceeds limit ${maxAllowed}`);
    }
    if (avgAdjOverlap > avgAllowed) {
      errors.push(`${cat}: avgAdjOverlap=${avgAdjOverlap.toFixed(2)} exceeds limit ${avgAllowed}`);
    }
  }

  console.log('=== EXAM VERIFICATION SUMMARY ===');
  console.log('Exams per category:', categoryCounts);
  console.log(`School exams: ${schoolExamCount} | Practice exams: ${practiceExamCount}`);
  console.log(`Total exams: ${ALL_EXAMS.length}`);
  console.log(`Total questions: ${totalQuestions}`);
  console.log(`Diagrams (prompt / solution): ${diagramCount} / ${solutionDiagramCount}`);

  if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const err of errors.slice(0, 60)) {
      console.error(' -', err);
    }
    process.exit(1);
  }

  console.log(
    `\nPASS: All ${ALL_EXAMS.length} exams and ${totalQuestions} questions verified (curriculum scope, KaTeX, options, explanations, diagrams, secret-strip, and 10.0 grading).`
  );
}

main();
