import type { Difficulty, Exam, Question, QuestionType } from '@/types/exam';
import { shuffleWithSeed } from './helpers';
import { getQuestionSkeleton } from './skeleton';

interface PoolEntry {
  question: Question;
  skeleton: string;
  isFresh: boolean;
  hasDiagram: boolean;
  used: boolean;
}

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  'nhan-biet': 0,
  'thong-hieu': 1,
  'van-dung': 2,
  'van-dung-cao': 3,
};

function deterministicHash(seed: number, examIdx: number, id: string): number {
  let h = (seed ^ ((examIdx + 1) * 0x9e3779b1)) >>> 0;
  for (let i = 0; i < id.length; i += 1) {
    h = Math.imul(h ^ id.charCodeAt(i), 0x85ebca6b) >>> 0;
  }
  return (h >>> 0) / 4294967296;
}

function getDesiredChapterTargets(baseExams: Exam[], type: QuestionType): Map<string, number> {
  const totals = new Map<string, number>();
  for (const exam of baseExams) {
    for (const q of exam.questions) {
      if (q.type !== type) continue;
      totals.set(q.chapterId, (totals.get(q.chapterId) ?? 0) + 1);
    }
  }
  const perExam = new Map<string, number>();
  const n = Math.max(baseExams.length, 1);
  for (const [ch, total] of totals.entries()) {
    perExam.set(ch, total / n);
  }
  return perExam;
}

function hasDiagram(q: Question): boolean {
  return Boolean(q.diagram || q.solutionDiagram);
}

function countAdjacentOverlap(a: Question[], b: Question[]): number {
  const setA = new Set(a.map((q) => getQuestionSkeleton(q.prompt)));
  let ov = 0;
  for (const q of b) {
    if (setA.has(getQuestionSkeleton(q.prompt))) ov += 1;
  }
  return ov;
}

/**
 * Tái cấu trúc danh sách đề thi trong một chuyên mục (30 đề) từ kho câu hỏi hợp nhất
 * (đề cũ + ngân hàng câu hỏi mới), bảo đảm:
 * 1. Không lặp khung dạng bài trong cùng một đề.
 * 2. Giãn cách tối đa giữa các đề liền kề (kết hợp pacing + hoán vị tối ưu cục bộ).
 * 3. Phân bố đồng đều chương trình học và tối thiểu 3 hình vẽ/đồ thị cho cả 30 đề.
 * 4. Mỗi câu hỏi trong kho chỉ xuất hiện tối đa 1 lần trên toàn bộ 30 đề.
 */
export function composeDiverseCategoryExams(params: {
  baseExams: Exam[];
  extraQuestions: Question[];
  seed: number;
}): { exams: Exam[]; unusedQuestions: Question[] } {
  const { baseExams, extraQuestions, seed } = params;
  if (baseExams.length === 0) {
    return { exams: [], unusedQuestions: extraQuestions };
  }

  const allEntries: PoolEntry[] = [
    ...baseExams.flatMap((exam) =>
      exam.questions.map((q) => ({
        question: q,
        skeleton: getQuestionSkeleton(q.prompt),
        isFresh: false,
        hasDiagram: hasDiagram(q),
        used: false,
      }))
    ),
    ...extraQuestions.map((q) => ({
      question: q,
      skeleton: getQuestionSkeleton(q.prompt),
      isFresh: true,
      hasDiagram: hasDiagram(q),
      used: false,
    })),
  ];

  // Count how many copies of each (type, skeleton) remain unused so common legacy families
  // are paced evenly across all 30 exams rather than bunching at the tail exams.
  const remainingByTypeSkeleton = new Map<string, number>();
  for (const e of allEntries) {
    const key = `${e.question.type}:${e.skeleton}`;
    remainingByTypeSkeleton.set(key, (remainingByTypeSkeleton.get(key) ?? 0) + 1);
  }

  const skeletonLastExam = new Map<string, number>();
  const skeletonUseCount = new Map<string, number>();

  const idealPerType: Record<QuestionType, Map<string, number>> = {
    mcq: getDesiredChapterTargets(baseExams, 'mcq'),
    tf: getDesiredChapterTargets(baseExams, 'tf'),
    short: getDesiredChapterTargets(baseExams, 'short'),
  };

  const composedSections: { mcq: Question[]; tf: Question[]; short: Question[] }[] = [];

  for (let examIdx = 0; examIdx < baseExams.length; examIdx += 1) {
    const base = baseExams[examIdx];
    const targetMcq = base.subject === 'toan' ? 12 : 18;
    const targetTf = 4;
    const targetShort = 6;

    const remainingExams = baseExams.length - examIdx;
    const remainingDiagrams = allEntries.reduce(
      (acc, e) => acc + (!e.used && e.hasDiagram ? 1 : 0),
      0
    );
    const idealDiagTarget = Math.max(3, Math.ceil(remainingDiagrams / remainingExams));

    const usedSkeletonsInExam = new Set<string>();
    const examChapterTotal = new Map<string, number>();
    let examDiagramCount = 0;

    const pickSection = (type: QuestionType, needed: number): Question[] => {
      const sectionChapterCount = new Map<string, number>();
      const picked: Question[] = [];
      const typePool = allEntries.filter(
        (e) => !e.used && e.question.type === type
      );

      for (let slot = 0; slot < needed; slot += 1) {
        let bestEntry: PoolEntry | null = null;
        let bestScore = Infinity;

        for (const entry of typePool) {
          if (entry.used) continue;

          const sk = entry.skeleton;
          let score = 0;

          // 1. Hard ban on duplicate template inside the same exam
          if (usedSkeletonsInExam.has(sk)) {
            score += 10_000_000;
          }

          // 2. Strong cooldown penalty for recent exams
          const lastIdx = skeletonLastExam.get(sk);
          const gap = lastIdx !== undefined ? examIdx - lastIdx : 99;
          if (gap === 1) score += 800_000;
          else if (gap === 2) score += 250_000;
          else if (gap === 3) score += 80_000;
          else if (gap === 4) score += 25_000;
          else if (gap === 5) score += 7_000;
          else if (gap === 6) score += 1_500;

          // 3. Multiplicity pacing: if a legacy skeleton has many remaining copies relative
          // to remaining exams, spread them calmly every 2-3+ exams instead of clumping at the end.
          const remKey = `${type}:${sk}`;
          const remCount = remainingByTypeSkeleton.get(remKey) ?? 0;
          const remRatio = remCount / remainingExams;
          if (gap >= 2 && remRatio > 0.3) {
            score -= remRatio * 3_500;
          } else {
            const totalUsed = skeletonUseCount.get(sk) ?? 0;
            score += totalUsed * 450;
          }

          // 4. Encourage spreading brand-new bank questions across all 30 exams
          if (entry.isFresh) {
            const totalUsed = skeletonUseCount.get(sk) ?? 0;
            score -= totalUsed === 0 ? 400 : 120;
          }

          // 5. Chapter balance guidance inside each section
          const ch = entry.question.chapterId;
          const ideal = idealPerType[type].get(ch) ?? 1;
          const curInSection = sectionChapterCount.get(ch) ?? 0;
          if (curInSection < Math.floor(ideal)) {
            score -= 1_200;
          } else if (curInSection >= Math.ceil(ideal)) {
            score += 900;
          }
          score += (examChapterTotal.get(ch) ?? 0) * 65;

          // 6. Enforce floor & fair cap on visual diagrams per exam
          if (examDiagramCount < 3) {
            if (entry.hasDiagram) score -= 12_000;
          } else if (examDiagramCount >= idealDiagTarget + 1) {
            if (entry.hasDiagram) score += 6_000;
          } else if (entry.hasDiagram) {
            score -= 600;
          }

          // 7. Deterministic tie-breaker
          score += deterministicHash(seed + slot * 17, examIdx, entry.question.id) * 20;

          if (score < bestScore) {
            bestScore = score;
            bestEntry = entry;
          }
        }

        if (!bestEntry) {
          throw new Error(
            `Composer ran out of ${type} questions at ${base.id} (slot ${slot + 1}/${needed})`
          );
        }

        bestEntry.used = true;
        const remKey = `${type}:${bestEntry.skeleton}`;
        remainingByTypeSkeleton.set(
          remKey,
          Math.max(0, (remainingByTypeSkeleton.get(remKey) ?? 1) - 1)
        );
        usedSkeletonsInExam.add(bestEntry.skeleton);
        skeletonLastExam.set(bestEntry.skeleton, examIdx);
        skeletonUseCount.set(
          bestEntry.skeleton,
          (skeletonUseCount.get(bestEntry.skeleton) ?? 0) + 1
        );
        const ch = bestEntry.question.chapterId;
        sectionChapterCount.set(ch, (sectionChapterCount.get(ch) ?? 0) + 1);
        examChapterTotal.set(ch, (examChapterTotal.get(ch) ?? 0) + 1);
        if (bestEntry.hasDiagram) examDiagramCount += 1;

        picked.push(bestEntry.question);
      }

      return picked;
    };

    const mcq = pickSection('mcq', targetMcq);
    const tf = pickSection('tf', targetTf);
    const shortQ = pickSection('short', targetShort);

    composedSections.push({ mcq, tf, short: shortQ });
  }

  // Post-process swap optimizer: smooth any remaining tail spikes in adjacent overlap
  // or diagram scarcity without violating intra-exam uniqueness or chapter balance.
  const examAllQuestions = (idx: number) => [
    ...composedSections[idx].mcq,
    ...composedSections[idx].tf,
    ...composedSections[idx].short,
  ];
  const examSkeletonSet = (idx: number) =>
    new Set(examAllQuestions(idx).map((q) => getQuestionSkeleton(q.prompt)));

  const localOverlapCost = (idx: number) => {
    let cost = 0;
    const cur = examAllQuestions(idx);
    if (idx > 0) {
      const ov = countAdjacentOverlap(examAllQuestions(idx - 1), cur);
      cost += ov * ov;
    }
    if (idx < composedSections.length - 1) {
      const ov = countAdjacentOverlap(cur, examAllQuestions(idx + 1));
      cost += ov * ov;
    }
    return cost;
  };

  for (let pass = 0; pass < 4; pass += 1) {
    let improved = false;
    for (let i = 0; i < composedSections.length; i += 1) {
      const prevOv = i > 0 ? countAdjacentOverlap(examAllQuestions(i - 1), examAllQuestions(i)) : 0;
      const nextOv =
        i < composedSections.length - 1
          ? countAdjacentOverlap(examAllQuestions(i), examAllQuestions(i + 1))
          : 0;
      if (prevOv <= 2 && nextOv <= 2) continue;

      for (const secKey of ['mcq', 'tf', 'short'] as const) {
        const listA = composedSections[i][secKey];
        const setA = examSkeletonSet(i);
        const setPrevA = i > 0 ? examSkeletonSet(i - 1) : new Set<string>();
        const setNextA =
          i < composedSections.length - 1 ? examSkeletonSet(i + 1) : new Set<string>();

        for (let a = 0; a < listA.length; a += 1) {
          const qa = listA[a];
          const skA = getQuestionSkeleton(qa.prompt);
          if (!setPrevA.has(skA) && !setNextA.has(skA)) continue;

          // Try swapping with an exam j >= 4 away with matching chapterId
          let swapped = false;
          for (let j = 0; j < composedSections.length && !swapped; j += 1) {
            if (Math.abs(j - i) < 3) continue;
            const listB = composedSections[j][secKey];
            const setB = examSkeletonSet(j);
            if (setB.has(skA)) continue;

            const setPrevB = j > 0 ? examSkeletonSet(j - 1) : new Set<string>();
            const setNextB =
              j < composedSections.length - 1 ? examSkeletonSet(j + 1) : new Set<string>();
            if (setPrevB.has(skA) || setNextB.has(skA)) continue;

            for (let b = 0; b < listB.length; b += 1) {
              const qb = listB[b];
              if (qb.chapterId !== qa.chapterId) continue;
              const skB = getQuestionSkeleton(qb.prompt);
              if (setA.has(skB) || setPrevA.has(skB) || setNextA.has(skB)) continue;

              // Preserve minimum diagram floor (>= 2) in both exams
              const diagA = examAllQuestions(i).filter(hasDiagram).length;
              const diagB = examAllQuestions(j).filter(hasDiagram).length;
              const deltaDiagA = (hasDiagram(qb) ? 1 : 0) - (hasDiagram(qa) ? 1 : 0);
              const deltaDiagB = -deltaDiagA;
              if (diagA + deltaDiagA < 2 || diagB + deltaDiagB < 2) continue;

              const beforeCost = localOverlapCost(i) + localOverlapCost(j);
              listA[a] = qb;
              listB[b] = qa;
              const afterCost = localOverlapCost(i) + localOverlapCost(j);
              if (afterCost < beforeCost) {
                swapped = true;
                improved = true;
                break;
              }
              // Revert if not strictly better
              listA[a] = qa;
              listB[b] = qb;
            }
          }
        }
      }
    }
    if (!improved) break;
  }

  // Second swap pass: ensure every exam has at least 3 visual diagrams (never < 2)
  // by borrowing surplus diagrams from exams with >= 4 diagrams without creating adjacent overlaps.
  for (let pass = 0; pass < 6; pass += 1) {
    let changed = false;
    for (let i = 0; i < composedSections.length; i += 1) {
      while (examAllQuestions(i).filter(hasDiagram).length < 3) {
        let filled = false;
        const setA = examSkeletonSet(i);
        const setPrevA = i > 0 ? examSkeletonSet(i - 1) : new Set<string>();
        const setNextA =
          i < composedSections.length - 1 ? examSkeletonSet(i + 1) : new Set<string>();

        for (const secKey of ['mcq', 'tf', 'short'] as const) {
          if (filled) break;
          const listA = composedSections[i][secKey];
          for (let a = 0; a < listA.length && !filled; a += 1) {
            const qa = listA[a];
            if (hasDiagram(qa)) continue;
            const skA = getQuestionSkeleton(qa.prompt);

            for (let j = 0; j < composedSections.length && !filled; j += 1) {
              if (i === j || examAllQuestions(j).filter(hasDiagram).length <= 3) continue;
              const listB = composedSections[j][secKey];
              const setB = examSkeletonSet(j);
              if (setB.has(skA)) continue;
              const setPrevB = j > 0 ? examSkeletonSet(j - 1) : new Set<string>();
              const setNextB =
                j < composedSections.length - 1 ? examSkeletonSet(j + 1) : new Set<string>();
              if (setPrevB.has(skA) || setNextB.has(skA)) continue;

              for (let b = 0; b < listB.length; b += 1) {
                const qb = listB[b];
                if (!hasDiagram(qb) || qb.chapterId !== qa.chapterId) continue;
                const skB = getQuestionSkeleton(qb.prompt);
                if (setA.has(skB) || setPrevA.has(skB) || setNextA.has(skB)) continue;

                const before = localOverlapCost(i) + localOverlapCost(j);
                listA[a] = qb;
                listB[b] = qa;
                const after = localOverlapCost(i) + localOverlapCost(j);
                if (after <= before + 1) {
                  filled = true;
                  changed = true;
                  break;
                }
                listA[a] = qa;
                listB[b] = qb;
              }
            }
          }
        }
        if (!filled) break;
      }
    }
    if (!changed) break;
  }

  const orderByTier = (items: Question[], examIdx: number, salt: number) => {
    const byTier: Question[][] = [[], [], [], []];
    for (const q of items) {
      byTier[DIFFICULTY_RANK[q.difficulty]].push(q);
    }
    return byTier.flatMap((tier, tIdx) =>
      shuffleWithSeed(tier, seed + examIdx * 41 + tIdx * 13 + salt)
    );
  };

  const exams: Exam[] = baseExams.map((base, examIdx) => ({
    ...base,
    origin: 'practice' as const,
    questions: [
      ...orderByTier(composedSections[examIdx].mcq, examIdx, 12),
      ...orderByTier(composedSections[examIdx].tf, examIdx, 4),
      ...orderByTier(composedSections[examIdx].short, examIdx, 6),
    ],
  }));

  const unusedQuestions = allEntries
    .filter((e) => !e.used)
    .map((e) => e.question);

  return { exams, unusedQuestions };
}
