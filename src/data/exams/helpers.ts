import type {
  DiagramSpec,
  Difficulty,
  McqQuestion,
  OptionKey,
  ShortQuestion,
  TfQuestion,
  TfStatement,
} from '@/types/exam';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export function fmtNum(n: number, maxDecimals = 2): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round((n + Number.EPSILON) * factor) / factor;
  if (Object.is(rounded, -0)) return '0';
  return String(rounded).replace('.', ',');
}

export function fmtDot(n: number, maxDecimals = 2): string {
  const factor = Math.pow(10, maxDecimals);
  const rounded = Math.round((n + Number.EPSILON) * factor) / factor;
  if (Object.is(rounded, -0)) return '0';
  return String(rounded);
}

export function makeAcceptedAnswers(val: number, maxDecimals = 2): string[] {
  const dot = fmtDot(val, maxDecimals);
  const comma = fmtNum(val, maxDecimals);
  const set = new Set<string>([dot, comma]);
  return Array.from(set);
}

export function uniqueWrongs(
  correctStr: string,
  candidates: string[],
  fallbacks: string[]
): [string, string, string] {
  const picked: string[] = [];
  for (const item of [...candidates, ...fallbacks]) {
    if (item !== correctStr && !picked.includes(item)) {
      picked.push(item);
      if (picked.length === 3) break;
    }
  }
  return [picked[0], picked[1], picked[2]];
}

export function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const copy = [...items];
  let s = (Math.floor(seed) + 0x6d2b79f5) | 0;
  for (let i = copy.length - 1; i > 0; i -= 1) {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    const rand = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    const j = Math.floor(rand * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeMcq(params: {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  correct: string;
  wrongs: [string, string, string];
  rotateSeed: number;
  explanation: string;
  diagram?: DiagramSpec;
  solutionDiagram?: DiagramSpec;
}): McqQuestion {
  const items = [params.correct, params.wrongs[0], params.wrongs[1], params.wrongs[2]];
  const shift = ((params.rotateSeed % 4) + 4) % 4;
  // Deterministic permutation without duplicates
  const order = [0, 1, 2, 3].map((i) => (i + shift) % 4);
  const options = {} as Record<OptionKey, string>;
  let correctOption: OptionKey = 'A';

  order.forEach((srcIdx, pos) => {
    const key = OPTION_KEYS[pos];
    options[key] = items[srcIdx];
    if (srcIdx === 0) {
      correctOption = key;
    }
  });

  return {
    id: params.id,
    type: 'mcq',
    chapterId: params.chapterId,
    lesson: params.lesson,
    difficulty: params.difficulty,
    prompt: params.prompt,
    ...(params.diagram ? { diagram: params.diagram } : {}),
    options,
    correctOption,
    explanation: params.explanation,
    ...(params.solutionDiagram ? { solutionDiagram: params.solutionDiagram } : {}),
  };
}

export function makeTf(params: {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  statements: [
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
  ];
  explanation: string;
  diagram?: DiagramSpec;
  solutionDiagram?: DiagramSpec;
}): TfQuestion {
  const ids = ['a', 'b', 'c', 'd'] as const;
  const statements = params.statements.map((s, idx) => ({
    id: ids[idx],
    text: s.text,
    isTrue: s.isTrue,
  })) as [TfStatement, TfStatement, TfStatement, TfStatement];

  return {
    id: params.id,
    type: 'tf',
    chapterId: params.chapterId,
    lesson: params.lesson,
    difficulty: params.difficulty,
    prompt: params.prompt,
    ...(params.diagram ? { diagram: params.diagram } : {}),
    statements,
    explanation: params.explanation,
    ...(params.solutionDiagram ? { solutionDiagram: params.solutionDiagram } : {}),
  };
}

export function makeShort(params: {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  value: number;
  maxDecimals?: number;
  tolerance?: number;
  unit?: string;
  explanation: string;
  diagram?: DiagramSpec;
  solutionDiagram?: DiagramSpec;
}): ShortQuestion {
  const dec = params.maxDecimals ?? 2;
  const factor = Math.pow(10, dec);
  const rounded = Math.round((params.value + Number.EPSILON) * factor) / factor;
  return {
    id: params.id,
    type: 'short',
    chapterId: params.chapterId,
    lesson: params.lesson,
    difficulty: params.difficulty,
    prompt: params.prompt,
    ...(params.diagram ? { diagram: params.diagram } : {}),
    correctValue: rounded,
    acceptedAnswers: makeAcceptedAnswers(rounded, dec),
    tolerance: params.tolerance ?? 0.02,
    unit: params.unit,
    explanation: params.explanation,
    ...(params.solutionDiagram ? { solutionDiagram: params.solutionDiagram } : {}),
  };
}
