/**
 * Chuẩn hoá nội dung câu hỏi thành "khung dạng bài" (bỏ các con số cụ thể)
 * để phát hiện và ngăn hai câu chỉ đổi số nằm trong cùng một đề hoặc các đề kề nhau.
 */
export function getQuestionSkeleton(prompt: string): string {
  return prompt
    .replace(/-?\d+(?:(?:[.,]|\{,\})\d+)?/g, '#')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Chọn tối đa `count` câu hỏi sao cho ưu tiên mỗi khung dạng bài (`skeleton`) xuất hiện
 * không quá 1 lần trước khi phải lặp lại sang vòng thứ 2.
 */
export function pickDiverseQuestions<T extends { prompt: string }>(
  items: T[],
  count: number,
  shuffleFn: (arr: T[]) => T[]
): T[] {
  if (count <= 0 || items.length === 0) return [];

  const groupsMap = new Map<string, T[]>();
  for (const item of items) {
    const sk = getQuestionSkeleton(item.prompt);
    const list = groupsMap.get(sk);
    if (list) {
      list.push(item);
    } else {
      groupsMap.set(sk, [item]);
    }
  }

  // Shuffle items inside each skeleton group, then shuffle the order of skeleton groups
  const rawGroups = Array.from(groupsMap.values()).map((grp) => shuffleFn(grp));
  // Shuffle group order by shuffling their first elements
  const firstReps = shuffleFn(rawGroups.map((grp) => grp[0]));
  const orderedGroups: T[][] = [];
  const usedGroups = new Set<T[]>();
  for (const rep of firstReps) {
    const grp = rawGroups.find((g) => g[0] === rep && !usedGroups.has(g));
    if (grp) {
      usedGroups.add(grp);
      orderedGroups.push(grp);
    }
  }

  const result: T[] = [];
  let layer = 0;
  while (result.length < count) {
    let addedInLayer = false;
    for (const grp of orderedGroups) {
      if (layer < grp.length) {
        result.push(grp[layer]);
        addedInLayer = true;
        if (result.length >= count) break;
      }
    }
    if (!addedInLayer) break;
    layer += 1;
  }

  return result;
}
