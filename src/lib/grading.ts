import type {
  Exam,
  ExamScoring,
  GradedQuestionResult,
  GradeSummary,
  PublicExam,
  PublicQuestion,
  Question,
  StatementId,
  StudentAnswers,
  Subject,
  TfStudentAnswer,
} from '@/types/exam';

const TF_SCORE_TABLE: Record<number, number> = {
  0: 0,
  1: 0.1,
  2: 0.25,
  3: 0.5,
  4: 1.0,
};

export function roundScore(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function normalizeShortAnswerInput(raw: string): string {
  return raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/^\+/, '');
}

export function parseNumericAnswer(raw: string): number | null {
  const normalized = normalizeShortAnswerInput(raw);
  if (!normalized) return null;

  // Support simple fractions like "3/4" or "-5/2"
  const fractionMatch = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(normalized);
  if (fractionMatch) {
    const num = Number(fractionMatch[1]);
    const den = Number(fractionMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
    return null;
  }

  if (!/^-?\d+(?:\.\d+)?$/.test(normalized)) {
    return null;
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

export function stripQuestionSecret(q: Question): PublicQuestion {
  const baseDiagram = q.diagram ? { diagram: q.diagram } : {};
  if (q.type === 'mcq') {
    return {
      id: q.id,
      type: 'mcq',
      chapterId: q.chapterId,
      lesson: q.lesson,
      difficulty: q.difficulty,
      prompt: q.prompt,
      ...baseDiagram,
      options: q.options,
    };
  }
  if (q.type === 'tf') {
    return {
      id: q.id,
      type: 'tf',
      chapterId: q.chapterId,
      lesson: q.lesson,
      difficulty: q.difficulty,
      prompt: q.prompt,
      ...baseDiagram,
      statements: [
        { id: q.statements[0].id, text: q.statements[0].text },
        { id: q.statements[1].id, text: q.statements[1].text },
        { id: q.statements[2].id, text: q.statements[2].text },
        { id: q.statements[3].id, text: q.statements[3].text },
      ],
    };
  }
  return {
    id: q.id,
    type: 'short',
    chapterId: q.chapterId,
    lesson: q.lesson,
    difficulty: q.difficulty,
    prompt: q.prompt,
    ...baseDiagram,
    unit: q.unit,
  };
}

export function stripExamSecrets(exam: Exam): PublicExam {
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
    ...(exam.origin ? { origin: exam.origin } : {}),
    ...(exam.sourceUrl ? { sourceUrl: exam.sourceUrl } : {}),
    ...(exam.scoring ? { scoring: exam.scoring } : {}),
    questions: exam.questions.map(stripQuestionSecret),
  };
}

export function gradeSingleQuestion(
  question: Question,
  subject: Subject,
  answers: StudentAnswers,
  scoring?: ExamScoring
): GradedQuestionResult {
  const mcqPoints = scoring?.mcq ?? 0.25;
  const tfMaxPoints = scoring?.tf ?? 1.0;
  const shortMaxScore = scoring?.short ?? (subject === 'toan' ? 0.5 : 0.25);

  const solDiagram = question.solutionDiagram ? { solutionDiagram: question.solutionDiagram } : {};

  if (question.type === 'mcq') {
    const picked = answers.mcq?.[question.id] ?? null;
    const isCorrect = picked === question.correctOption;
    return {
      questionId: question.id,
      type: 'mcq',
      chapterId: question.chapterId,
      score: isCorrect ? mcqPoints : 0,
      maxScore: mcqPoints,
      isCorrect,
      studentAnswer: picked,
      correctAnswer: question.correctOption,
      explanation: question.explanation,
      ...solDiagram,
    };
  }

  if (question.type === 'tf') {
    const studentMap: TfStudentAnswer = answers.tf?.[question.id] ?? {};
    let matched = 0;
    const correctMap: Record<StatementId, boolean> = {
      a: false,
      b: false,
      c: false,
      d: false,
    };

    for (const stmt of question.statements) {
      correctMap[stmt.id] = stmt.isTrue;
      if (typeof studentMap[stmt.id] === 'boolean' && studentMap[stmt.id] === stmt.isTrue) {
        matched += 1;
      }
    }

    const score = (TF_SCORE_TABLE[matched] ?? 0) * tfMaxPoints;
    return {
      questionId: question.id,
      type: 'tf',
      chapterId: question.chapterId,
      score,
      maxScore: tfMaxPoints,
      isCorrect: matched === 4,
      studentAnswer: studentMap,
      correctAnswer: correctMap,
      explanation: question.explanation,
      ...solDiagram,
      tfMatchedCount: matched,
    };
  }

  const rawInput = answers.short?.[question.id] ?? '';
  const normalizedInput = normalizeShortAnswerInput(rawInput);
  const normalizedAccepted = question.acceptedAnswers.map(normalizeShortAnswerInput);

  let isCorrect = false;
  if (normalizedInput.length > 0) {
    if (normalizedAccepted.includes(normalizedInput)) {
      isCorrect = true;
    } else {
      const numericVal = parseNumericAnswer(normalizedInput);
      const tol = question.tolerance ?? 0.01;
      if (numericVal !== null && Math.abs(numericVal - question.correctValue) <= tol) {
        isCorrect = true;
      }
    }
  }

  return {
    questionId: question.id,
    type: 'short',
    chapterId: question.chapterId,
    score: isCorrect ? shortMaxScore : 0,
    maxScore: shortMaxScore,
    isCorrect,
    studentAnswer: rawInput.trim() || null,
    correctAnswer: question.acceptedAnswers[0] ?? String(question.correctValue),
    explanation: question.explanation,
    ...solDiagram,
  };
}

export function gradeExamSubmission(exam: Exam, answers: StudentAnswers): GradeSummary {
  let part1Score = 0;
  let part2Score = 0;
  let part3Score = 0;
  let correctCount = 0;
  let maxScore = 0;

  const results: GradedQuestionResult[] = exam.questions.map((question) => {
    const res = gradeSingleQuestion(question, exam.subject, answers, exam.scoring);
    maxScore += res.maxScore;
    if (question.type === 'mcq') part1Score += res.score;
    else if (question.type === 'tf') part2Score += res.score;
    else part3Score += res.score;

    if (res.isCorrect) correctCount += 1;
    return res;
  });

  const totalScore = roundScore(part1Score + part2Score + part3Score);

  return {
    examId: exam.id,
    examTitle: exam.title,
    subject: exam.subject,
    term: exam.term,
    category: exam.category,
    score: totalScore,
    maxScore: roundScore(maxScore),
    part1Score: roundScore(part1Score),
    part2Score: roundScore(part2Score),
    part3Score: roundScore(part3Score),
    correctCount,
    totalQuestions: exam.questions.length,
    results,
  };
}
