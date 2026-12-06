import type { Exam, Question } from '@/types/exam';
import {
  fmtNum,
  makeMcq,
  makeShort,
  makeTf,
  shuffleWithSeed,
  uniqueWrongs,
} from './helpers';

const EXAM_TITLES = [
  'Đề thi Giữa HK1 Toán 10 — Đề số 16 (Dạng Tối ưu Chi phí & Lượng giác)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 17 (Dạng Tứ giác & Biểu thức thuần nhất)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 18 (Dạng Thực tế Hàng hải & Tập hợp)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 19 (Dạng Đo đạc Chiều cao & Tham số)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 20 (Tổng hợp Nâng cao Giữa HK1)',
];

const QUANTIFIER_BANK = [
  {
    prompt:
      'Cho mệnh đề chứa biến $P(x): "x^2 - 5x + 6 = 0"$ với $x \\in \\mathbb{R}$. Mệnh đề nào sau đây ĐÚNG?',
    correct: '$\\exists x \\in \\mathbb{R},\\; x^2 - 5x + 6 = 0$.',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 - 5x + 6 = 0$.',
      '$\\exists x \\in \\mathbb{R},\\; x^2 - 5x + 6 < -10$.',
      '$\\forall x \\in \\mathbb{N},\\; x^2 - 5x + 6 > 0$.',
    ] as [string, string, string],
    explanation:
      'Phương trình $x^2 - 5x + 6 = 0$ có nghiệm $x = 2 \\in \\mathbb{R}$ (và $x = 3$) nên mệnh đề tồn tại là đúng.',
  },
  {
    prompt:
      'Phủ định của mệnh đề $Q: "\\exists n \\in \\mathbb{N},\\; n^2 + n \\text{ là số lẻ}"$ là:',
    correct: '$\\overline{Q}: "\\forall n \\in \\mathbb{N},\\; n^2 + n \\text{ là số chẵn}"$.',
    wrongs: [
      '$\\overline{Q}: "\\exists n \\in \\mathbb{N},\\; n^2 + n \\text{ là số chẵn}"$.',
      '$\\overline{Q}: "\\forall n \\in \\mathbb{N},\\; n^2 + n \\text{ là số lẻ}"$.',
      '$\\overline{Q}: "\\forall n \\notin \\mathbb{N},\\; n^2 + n \\text{ là số chẵn}"$.',
    ] as [string, string, string],
    explanation:
      'Phủ định của $\\exists$ là $\\forall$, và phủ định của "số lẻ" (trong $\\mathbb{N}$) là "số chẵn".',
  },
  {
    prompt:
      'Trong các phát biểu sau về điều kiện cần và đủ của hai tam giác, phát biểu nào ĐÚNG?',
    correct:
      'Điều kiện cần và đủ để tam giác $ABC$ cân tại $A$ là hai góc ở đáy $\\widehat{B} = \\widehat{C}$.',
    wrongs: [
      'Tam giác $ABC$ vuông tại $A$ là điều kiện cần để $\\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ$.',
      '$AB = AC$ là điều kiện cần và đủ để tam giác $ABC$ đều.',
      '$\\widehat{A} = 60^\\circ$ là điều kiện đủ để tam giác $ABC$ đều.',
    ] as [string, string, string],
    explanation:
      'Tam giác cân tại $A$ tương đương với $\\widehat{B} = \\widehat{C}$, do đó đây là điều kiện cần và đủ.',
  },
  {
    prompt:
      'Phủ định của mệnh đề $R: "\\forall x \\in \\mathbb{R},\\; |x| \\ge x"$ là:',
    correct: '$\\overline{R}: "\\exists x \\in \\mathbb{R},\\; |x| < x"$.',
    wrongs: [
      '$\\overline{R}: "\\exists x \\in \\mathbb{R},\\; |x| \\le x"$.',
      '$\\overline{R}: "\\forall x \\in \\mathbb{R},\\; |x| < x"$.',
      '$\\overline{R}: "\\exists x \\in \\mathbb{R},\\; |x| > x"$.',
    ] as [string, string, string],
    explanation:
      'Phủ định của $\\forall x \\in \\mathbb{R}, P(x)$ là $\\exists x \\in \\mathbb{R}, \\overline{P(x)}$; phủ định của $\\ge$ là $<$.',
  },
  {
    prompt:
      'Mệnh đề đảo của mệnh đề "Nếu số tự nhiên $n$ chia hết cho $6$ thì $n$ chia hết cho $3$" là:',
    correct: '"Nếu số tự nhiên $n$ chia hết cho $3$ thì $n$ chia hết cho $6$" (mệnh đề sai).',
    wrongs: [
      '"Nếu số tự nhiên $n$ không chia hết cho $3$ thì $n$ không chia hết cho $6$" (mệnh đề đúng).',
      '"Nếu số tự nhiên $n$ chia hết cho $3$ thì $n$ chia hết cho $6$" (mệnh đề đúng).',
      '"Số tự nhiên $n$ chia hết cho $6$ khi và chỉ khi $n$ chia hết cho $3$" (mệnh đề đúng).',
    ] as [string, string, string],
    explanation:
      'Mệnh đề đảo là $Q \\Rightarrow P$: "Nếu $n$ chia hết cho $3$ thì $n$ chia hết cho $6$". Mệnh đề này sai vì $n = 9$ chia hết cho $3$ nhưng không chia hết cho $6$.',
  },
];

export const TOAN_GK1_DIVERSE_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const num = 16 + idx;
  const examId = `toan-gk1-${num}`;
  const prefix = `tgk1-${num}`;

  // Q1 (C1): Quantifiers & implication logic
  const qb = QUANTIFIER_BANK[idx];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'nhan-biet',
    prompt: qb.prompt,
    correct: qb.correct,
    wrongs: qb.wrongs,
    rotateSeed: idx + 1,
    explanation: qb.explanation,
  });

  // Q2 (C1): Non-empty subsets count 2^n - 1 or quadratic equation set elements
  const nElems = 3 + (idx % 3); // 3, 4, 5
  const nonEmptySubsets = Math.pow(2, nElems) - 1;
  const setSample = Array.from({ length: nElems }, (_, k) => k + 1).join('; ');
  const q2Correct = `$${nonEmptySubsets}$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Cho tập hợp $A = \\{${setSample}\\}$. Số tập hợp con khác rỗng của tập hợp $A$ là:`,
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [
        `$${Math.pow(2, nElems)}$`,
        `$${Math.pow(2, nElems) - 2}$`,
        `$${nElems * 2}$`,
      ],
      ['$10$', '$14$', '$30$']
    ),
    rotateSeed: idx + 2,
    explanation: `Tập hợp gồm $n = ${nElems}$ phần tử có $2^n = ${Math.pow(2, nElems)}$ tập con. Trừ đi $1$ tập rỗng $\\varnothing$, số tập con khác rỗng là $2^{${nElems}} - 1 = ${nonEmptySubsets}$.`,
  });

  // Q3 (C1): Three-set interval operation (A \cap B) \cup C
  const a1 = -3 + idx;
  const a2 = 4 + idx;
  const b1 = 0 + idx;
  const b2 = 7 + idx;
  const c1 = 3 + idx;
  const c2 = 9 + idx;
  // A = [a1; a2], B = (b1; b2) => A ∩ B = (b1; a2]
  // C = [c1; c2] => since b1 < c1 <= a2 < c2, (A ∩ B) ∪ C = (b1; c2]
  const q3Correct = `$(${b1}; ${c2}]$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho ba tập hợp $A = [${a1}; ${a2}]$, $B = (${b1}; ${b2})$ và $C = [${c1}; ${c2}]$. Tập hợp $(A \\cap B) \\cup C$ là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$[${a1}; ${c2}]$`, `$(${c1}; ${a2}]$`, `$[${c1}; ${b2})$`],
      [`$[${b1}; ${c2})$`, `$(${a1}; ${b2}]$`, `$[${c1}; ${a2}]$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Ta có $A \\cap B = (${b1}; ${a2}]$. Hợp với $C = [${c1}; ${c2}]$ (vì $${b1} < ${c1} \\le ${a2} < ${c2}$) thu được $(${b1}; ${c2}]$.`,
  });

  // Q4 (C1): Disjoint interval parameter m for A ∩ B = empty
  // A = (-infty; m], B = (2 + idx; 8 + idx) -> A ∩ B = empty iff m <= 2 + idx
  const boundB = 2 + idx;
  const q4Correct = `$m \\le ${boundB}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'van-dung',
    prompt: `Cho hai tập hợp $A = (-\\infty; m]$ và $B = (${boundB}; ${boundB + 6})$. Tất cả các giá trị thực của $m$ để $A \\cap B = \\varnothing$ là:`,
    correct: q4Correct,
    wrongs: [
      `$m < ${boundB}$`,
      `$m \\ge ${boundB}$`,
      `$m > ${boundB + 6}$`,
    ],
    rotateSeed: idx,
    explanation: `Vì khoảng $B = (${boundB}; ${boundB + 6})$ không chứa đầu mút $${boundB}$, nên $A \\cap B = \\varnothing \\Leftrightarrow m \\le ${boundB}$.`,
  });

  // Q5 (C2): Linear inequality half-plane boundary check
  const kA = 2 + (idx % 2);
  const kB = 3 - (idx % 2);
  const kRhs = 6 + idx * 2;
  // Test (1, 1) -> kA + kB = 5 < kRhs
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Điểm nào sau đây thuộc miền nghiệm của bất phương trình $${kA}x + ${kB}y > ${kRhs}$?`,
    correct: `$(${kRhs}; 0)$`,
    wrongs: [`$(0; 0)$`, `$(1; 1)$`, `$(1; 0)$`],
    rotateSeed: idx + 1,
    explanation: `Thay $(${kRhs}; 0)$ vào vế trái: $${kA}\\cdot ${kRhs} + ${kB}\\cdot 0 = ${kA * kRhs} > ${kRhs}$ (đúng). Các điểm $(0;0), (1;1), (1;0)$ đều cho giá trị $\\le ${kRhs}$.`,
  });

  // Q6 (C2): System of inequalities parameter m such that (2; m) in solution set
  // { x + 2y <= 10 + 2*idx, 2x - y <= 5 } at x=2 -> { 2y <= 8 + 2*idx -> y <= 4+idx; 4 - y <= 5 -> y >= -1 }
  // Integer count in [-1; 4 + idx] is (4+idx) - (-1) + 1 = 6 + idx
  const upperY = 4 + idx;
  const intMCount = upperY - -1 + 1;
  const q6Correct = `$${intMCount}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Có bao nhiêu giá trị nguyên của $m$ để điểm $M(2; m)$ thuộc miền nghiệm của hệ bất phương trình $\\begin{cases} x + 2y \\le ${10 + 2 * idx} \\\\ 2x - y \\le 5 \\end{cases}$?`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${intMCount - 1}$`, `$${intMCount + 1}$`, `$${intMCount + 2}$`],
      ['$4$', '$12$', '$15$']
    ),
    rotateSeed: idx + 2,
    explanation: `Thay $x = 2, y = m$ vào hệ: $\\begin{cases} 2 + 2m \\le ${10 + 2 * idx} \\\\ 4 - m \\le 5 \\end{cases} \\Leftrightarrow \\begin{cases} m \\le ${upperY} \\\\ m \\ge -1 \\end{cases}$. Do $m \\in \\mathbb{Z}$ nên có $${upperY} - (-1) + 1 = ${intMCount}$ giá trị nguyên.`,
  });

  // Q7 (C2): Minimization of F(x, y) over bounded quadrilateral
  // Region: x >= 1, y >= 1, x <= 5, x + y >= 4 + idx
  // Actually let's use exact vertices of: x >= 1, y >= 1, x <= 5, y <= 6, x + y >= 5
  // Vertices: (1, 4), (4, 1), (5, 1), (5, 6), (1, 6).
  // Minimize F = (2+idx)*x + (3+idx)*y: candidate (1, 4) -> (2+idx)+4(3+idx) = 14+5*idx vs (4, 1) -> 4(2+idx)+(3+idx) = 11+5*idx -> min is ALWAYS (4, 1)!
  const cX = 2 + idx;
  const cY = 3 + idx;
  const minF = 4 * cX + 1 * cY;
  const q7Correct = `$${minF}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Biết miền nghiệm của hệ bất phương trình $\\begin{cases} 1 \\le x \\le 5 \\\\ 1 \\le y \\le 6 \\\\ x + y \\ge 5 \\end{cases}$ là một ngũ giác. Giá trị nhỏ nhất của biểu thức $F(x; y) = ${cX}x + ${cY}y$ trên miền nghiệm đó bằng:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$${cX + 4 * cY}$`, `$${5 * cX + cY}$`, `$${cX + cY}$`],
      ['$40$', '$45$', '$50$']
    ),
    rotateSeed: idx + 3,
    explanation: `Các đỉnh của miền nghiệm là $(4;1)$, $(5;1)$, $(5;6)$, $(1;6)$, $(1;4)$. Tính $F$ tại các đỉnh: $F(4;1) = ${minF}$ nhỏ nhất (do $F(1;4) = ${cX + 4 * cY} > ${minF}$).`,
  });

  // Q8 (C3): Homogeneous trig expression (a sin + b cos)/(c sin + d cos) given tan alpha = t
  const tanVal = 2 + (idx % 3); // 2, 3, 4
  // Num = 3 tan + 1, Den = tan - 1 (always >= 1)
  const exprNum = 3 * tanVal + 1;
  const exprDen = tanVal - 1;
  const exprStr = exprNum % exprDen === 0 ? `$${exprNum / exprDen}$` : `$\\dfrac{${exprNum}}{${exprDen}}$`;
  const wrongFrac1 = `$\\dfrac{${exprNum + 1}}{${exprDen + 1}}$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho góc $\\alpha$ thỏa mãn $\\tan\\alpha = ${tanVal}$. Giá trị của biểu thức $M = \\dfrac{3\\sin\\alpha + \\cos\\alpha}{\\sin\\alpha - \\cos\\alpha}$ bằng:`,
    correct: exprStr,
    wrongs: uniqueWrongs(
      exprStr,
      [
        `$\\dfrac{${3 * tanVal - 1}}{${tanVal + 1}}$`,
        `$${tanVal + 2}$`,
        wrongFrac1,
      ],
      ['$1$', '$5$', '$9$']
    ),
    rotateSeed: idx,
    explanation: `Vì $\\tan\\alpha = ${tanVal}$ nên $\\cos\\alpha \\ne 0$. Chia cả tử và mẫu cho $\\cos\\alpha$: $M = \\dfrac{3\\tan\\alpha + 1}{\\tan\\alpha - 1} = \\dfrac{3\\cdot ${tanVal} + 1}{${tanVal} - 1} = \\dfrac{${exprNum}}{${exprDen}}${exprNum % exprDen === 0 ? ` = ${exprNum / exprDen}` : ''}$.`,
  });

  // Q9 (C3): Complementary & supplementary identity evaluation
  // E = sin^2(20) + sin^2(70) + k = 1 + k
  const kId = 2 + idx;
  const q9Correct = `$${1 + kId}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'nhan-biet',
    prompt: `Giá trị của biểu thức $P = \\sin^2 25^\\circ + \\sin^2 65^\\circ - ${kId}\\cos 180^\\circ$ bằng:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${1 - kId}$`, `$${kId}$`, `$${2 + kId}$`],
      ['$0$', '$-1$', '$10$']
    ),
    rotateSeed: idx + 1,
    explanation: `Vì $25^\\circ + 65^\\circ = 90^\\circ$ nên $\\sin 65^\\circ = \\cos 25^\\circ$, suy ra $\\sin^2 25^\\circ + \\sin^2 65^\\circ = \\sin^2 25^\\circ + \\cos^2 25^\\circ = 1$. Do $\\cos 180^\\circ = -1$, nên $P = 1 - ${kId}(-1) = ${1 + kId}$.`,
  });

  // Q10 (C3): Two ships leaving port at 60° or 120° angle
  // d1 = 30*(t=2) = 60? Let's vary v1, v2, angle=60° for t=2 hours
  const sV1 = 15 + idx * 5; // 15, 20, 25, 30, 35 km/h -> after 2h: 30, 40, 50, 60, 70
  const sV2 = 20 + idx * 5;
  const dShip1 = sV1 * 2;
  const dShip2 = sV2 * 2;
  const shipDistSq = dShip1 * dShip1 + dShip2 * dShip2 - dShip1 * dShip2; // angle 60°
  const q10Correct = `$\\sqrt{${shipDistSq}}\\text{ km}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Hai tàu thủy cùng xuất phát từ một bến cảng theo hai hướng thẳng hợp với nhau một góc $60^\\circ$ với vận tốc không đổi lần lượt là $${sV1}\\text{ km/h}$ và $${sV2}\\text{ km/h}$. Khoảng cách giữa hai tàu sau $2$ giờ kể từ lúc xuất phát là:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [
        `$\\sqrt{${dShip1 * dShip1 + dShip2 * dShip2 + dShip1 * dShip2}}\\text{ km}$`,
        `$\\sqrt{${dShip1 * dShip1 + dShip2 * dShip2}}\\text{ km}$`,
        `$${dShip1 + dShip2}\\text{ km}$`,
      ],
      ['$50\\text{ km}$', '$100\\text{ km}$', '$120\\text{ km}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Sau $2$ giờ, hai tàu đi được $AB = ${dShip1}\\text{ km}$ và $AC = ${dShip2}\\text{ km}$. Áp dụng định lí côsin: $BC = \\sqrt{${dShip1}^2 + ${dShip2}^2 - 2\\cdot ${dShip1}\\cdot ${dShip2}\\cdot\\cos 60^\\circ} = \\sqrt{${shipDistSq}}\\text{ km}$.`,
  });

  // Q11 (C3): Circumradius R using Law of Sines
  const sideA = 6 + idx * 2; // 6, 8, 10, 12, 14
  const q11Correct = `$${sideA}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'nhan-biet',
    prompt: `Tam giác $ABC$ có cạnh $BC = ${sideA}$ và góc $\\widehat{A} = 30^\\circ$. Bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$ bằng:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${sideA / 2}$`, `$${sideA * 2}$`, `$${sideA}\\sqrt{3}$`],
      ['$3$', '$15$', '$24$']
    ),
    rotateSeed: idx + 3,
    explanation: `Theo định lí sin: $\\dfrac{BC}{\\sin A} = 2R \\Rightarrow R = \\dfrac{${sideA}}{2\\sin 30^\\circ} = \\dfrac{${sideA}}{2\\cdot\\frac{1}{2}} = ${sideA}$.`,
  });

  // Q12 (C3): Median length formula or finding angle from area
  // Given triangle ABC with AB = c, AC = b, Area = bc/4 -> sin A = 1/2 -> A = 30° or 150°!
  // Better: AB = 4 + idx, AC = 6 + idx, S = (4+idx)*(6+idx)*sqrt(3)/4 -> obtuse A = 120° or acute 60° (say acute triangle)
  const b12 = 4 + idx;
  const c12 = 6 + idx;
  const areaCoef = (b12 * c12) / 4;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác nhọn $ABC$ có $AB = ${b12}$, $AC = ${c12}$ và diện tích $S = ${fmtNum(areaCoef, 2)}\\sqrt{3}$. Số đo góc $\\widehat{A}$ bằng:`,
    correct: `$60^\\circ$`,
    wrongs: [`$30^\\circ$`, `$45^\\circ$`, `$75^\\circ$`],
    rotateSeed: idx,
    explanation: `Từ $S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin A \\Rightarrow \\sin A = \\dfrac{2S}{AB\\cdot AC} = \\dfrac{\\sqrt{3}}{2}$. Vì tam giác $ABC$ nhọn nên $\\widehat{A} = 60^\\circ$.`,
  });

  // TF1 (C1): Discrete integer sets from quadratic / absolute inequalities
  const root1 = 1 + idx;
  const root2 = 4 + idx;
  const absBound = 2 + idx;
  // A = {x in Z | root1 <= x <= root2} (4 elements: idx+1, idx+2, idx+3, idx+4)
  // B = {x in Z | -absBound <= x <= absBound}
  // A ∩ B = [root1; absBound] => count = absBound - root1 + 1 = 2 elements: {idx+1, idx+2}
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = \\{x \\in \\mathbb{Z} \\mid ${root1} \\le x \\le ${root2}\\}$ và $B = \\{x \\in \\mathbb{Z} \\mid |x| \\le ${absBound}\\}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Tập hợp $A$ có đúng $4$ phần tử.`, isTrue: true },
      { text: `Tập hợp $B$ có $${2 * absBound + 1}$ phần tử.`, isTrue: true },
      { text: `$A \\cap B = \\{${root1}; ${absBound}\\}$.`, isTrue: true },
      { text: `Số phần tử của tập $A \\setminus B$ là $3$.`, isTrue: false }, // 4 - 2 = 2
    ],
    explanation: `$A = \\{${root1}; ${root1 + 1}; ${root1 + 2}; ${root2}\\}$ ($4$ phần tử); $B = \\{${-absBound}; \\dots; ${absBound}\\}$ ($${2 * absBound + 1}$ phần tử). Do đó $A \\cap B = \\{${root1}; ${absBound}\\}$ và $A \\setminus B = \\{${root1 + 2}; ${root2}\\}$ chỉ có $2$ phần tử (ý d sai).`,
  });

  // TF2 (C2): Minimization linear programming (truck rental)
  // Type X trucks carry 3 tons, 2 crates, cost (4 + idx) million
  // Type Y trucks carry 1 ton, 2 crates, cost (3 + idx) million
  // Constraints: 0 <= x <= 5, 0 <= y <= 6, 3x + y >= 9, 2x + 2y >= 10 (i.e. x + y >= 5)
  // Vertices of {0<=x<=5, 0<=y<=6, 3x+y>=9, x+y>=5}:
  // Intersection of 3x+y=9 & x+y=5 => 2x = 4 => x=2, y=3!
  // Intersection of 3x+y=9 & y=6 => 3x=3 => x=1, y=6!
  // Intersection of x+y=5 & y=0 => x=5, y=0!
  // Other vertices: (5, 6), (0, 6)? Wait: at (0, 6), 3(0)+6 = 6 < 9! So (0,6) not in region.
  // Vertices: (1, 6), (2, 3), (5, 0), (5, 6).
  // Evaluate F = cX*x + cY*y where cX = 4+idx, cY = 3+idx:
  // F(2, 3) = 2(4+idx) + 3(3+idx) = 17 + 5*idx
  // F(1, 6) = 1(4+idx) + 6(3+idx) = 22 + 7*idx (larger!)
  // F(5, 0) = 5(4+idx) = 20 + 5*idx (larger than 17 + 5*idx!)
  // F(5, 6) = 38 + 11*idx
  // So unique minimum is ALWAYS at (2, 3) = 17 + 5*idx!
  const costX = 4 + idx;
  const costY = 3 + idx;
  const minTruckCost = 2 * costX + 3 * costY;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Một công ty cần thuê $x$ xe tải loại $A$ và $y$ xe tải loại $B$ để chở ít nhất $9$ tấn hàng và $10$ kiện máy công nghiệp. Mỗi xe loại $A$ chở được $3$ tấn hàng, $2$ kiện máy với giá thuê $${costX}$ triệu đồng/xe (tối đa $5$ xe). Mỗi xe loại $B$ chở được $1$ tấn hàng, $2$ kiện máy với giá thuê $${costY}$ triệu đồng/xe (tối đa $6$ xe). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Các ẩn $x, y$ thỏa mãn hệ điều kiện: $0 \\le x \\le 5$, $0 \\le y \\le 6$, $3x + y \\ge 9$ và $x + y \\ge 5$.`, isTrue: true },
      { text: `Phương án $(x; y) = (2; 2)$ đáp ứng đủ yêu cầu vận chuyển của công ty.`, isTrue: false }, // 3*2+2 = 8 < 9
      { text: `Tổng chi phí thuê xe là $F(x; y) = ${costX}x + ${costY}y$ (triệu đồng).`, isTrue: true },
      { text: `Chi phí thuê xe nhỏ nhất có thể đạt được là $${minTruckCost}$ triệu đồng khi thuê $2$ xe loại $A$ và $3$ xe loại $B$.`, isTrue: true },
    ],
    explanation: `(a) Chia bất phương trình $2x + 2y \\ge 10$ cho $2$ được $x + y \\ge 5$ (Đúng); (b) Tại $(2;2)$, khối lượng hàng chỉ là $3(2)+2 = 8 < 9$ tấn (Sai); (c) Đúng; (d) Miền nghiệm là tứ giác có các đỉnh $(1;6), (2;3), (5;0), (5;6)$, tại $(2;3)$ chi phí đạt nhỏ nhất $F(2;3) = ${minTruckCost}$ triệu đồng (Đúng).`,
  });

  // TF3 (C3): Given cos alpha = -k/d (obtuse), verify sin, tan, sin(180-a), linear combination
  const cosCases = [
    { cosN: -3, den: 5, sinN: 4 },
    { cosN: -5, den: 13, sinN: 12 },
    { cosN: -8, den: 17, sinN: 15 },
    { cosN: -7, den: 25, sinN: 24 },
    { cosN: -12, den: 13, sinN: 5 },
  ];
  const cc = cosCases[idx];
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho góc $\\alpha$ với $90^\\circ < \\alpha < 180^\\circ$ và $\\cos\\alpha = \\dfrac{${cc.cosN}}{${cc.den}}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\sin\\alpha > 0$.`, isTrue: true },
      { text: `$\\sin\\alpha = \\dfrac{${cc.sinN}}{${cc.den}}$.`, isTrue: true },
      { text: `$\\tan\\alpha = \\dfrac{${cc.sinN}}{${Math.abs(cc.cosN)}}$.`, isTrue: false }, // negative!
      { text: `$\\sin(180^\\circ - \\alpha) + \\cos(180^\\circ - \\alpha) = \\dfrac{${cc.sinN - cc.cosN}}{${cc.den}}$.`, isTrue: true }, // sin(a) - cos(a) = (sinN - (-|cosN|))/den = (sinN + |cosN|)/den!Wait: cc.cosN is negative so -cc.cosN is +|cosN|! Correct!
    ],
    explanation: `Với $90^\\circ < \\alpha < 180^\\circ$, $\\sin\\alpha = \\sqrt{1 - \\cos^2\\alpha} = \\dfrac{${cc.sinN}}{${cc.den}} > 0$. Do đó $\\tan\\alpha = -\\dfrac{${cc.sinN}}{${Math.abs(cc.cosN)}} < 0$ (ý c sai). Lại có $\\sin(180^\\circ - \\alpha) = \\sin\\alpha$ và $\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$, nên tổng bằng $\\dfrac{${cc.sinN} - (${cc.cosN})}{${cc.den}} = \\dfrac{${cc.sinN - cc.cosN}}{${cc.den}}$ (ý d đúng).`,
  });

  // TF4 (C3): Convex quadrilateral split into 2 right triangles along diagonal BD
  // Let triangle ABD right at A: AB = 3*k, AD = 4*k => BD = 5*k, Area1 = 6*k^2
  // Let triangle BCD have sides BD = 5*k, BC = 5*k? Even better: Heron 5*k, 6*k, 7*k? No, Pythagorean 5-12-13!
  // Right triangle BCD right at B: BD = 5*k, BC = 12*k => CD = 13*k, Area2 = 30*k^2!
  // Total area = 36*k^2! Check convexity: since A is on one side of BD with angle A=90 and C is on the other side with angle CBD=90, it's always a convex quadrilateral!
  const qScale = idx + 1; // 1..5
  const sAB = 3 * qScale;
  const sAD = 4 * qScale;
  const sBD = 5 * qScale;
  const sBC = 12 * qScale;
  const sCD = 13 * qScale;
  const areaABD = (sAB * sAD) / 2;
  const areaBCD = (sBD * sBC) / 2;
  const totalQuadArea = areaABD + areaBCD;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tứ giác lồi $ABCD$ có $AB = ${sAB}$, $AD = ${sAD}$, $BC = ${sBC}$, $CD = ${sCD}$ và $\\widehat{BAD} = 90^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Độ dài đường chéo $BD = ${sBD}$.`, isTrue: true },
      { text: `Tam giác $BCD$ là tam giác vuông tại $B$.`, isTrue: true },
      { text: `Diện tích tam giác $ABD$ bằng $${areaABD}$.`, isTrue: true },
      { text: `Tổng diện tích tứ giác $ABCD$ bằng $${totalQuadArea + 10}$.`, isTrue: false },
    ],
    explanation: `Tam giác $ABD$ vuông tại $A$ nên $BD = \\sqrt{${sAB}^2 + ${sAD}^2} = ${sBD}$ và $S_{\\triangle ABD} = \\dfrac{1}{2}\\cdot ${sAB}\\cdot ${sAD} = ${areaABD}$. Trong $\\triangle BCD$ có $BD^2 + BC^2 = ${sBD}^2 + ${sBC}^2 = ${sCD}^2 = CD^2$ nên vuông tại $B$, $S_{\\triangle BCD} = ${areaBCD}$. Suy ra $S_{ABCD} = ${areaABD} + ${areaBCD} = ${totalQuadArea}$ (ý d sai).`,
  });

  // Short 1 (C1): Percentage Venn diagram
  // 100% students: 60+idx% play football, 45+idx% play basketball, 10% neither -> both = (60+45 + 2*idx) - 90 = 15 + 2*idx %
  const pctFoot = 55 + idx * 3;
  const pctBask = 45 + idx * 2;
  const pctBoth = pctFoot + pctBask - 90;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Khảo sát học sinh khối 10 tại một trường THPT cho thấy có $${pctFoot}\\%$ số học sinh thích bóng đá, $${pctBask}\\%$ thích bóng rổ và $10\\%$ không thích cả hai môn trên. Hỏi có bao nhiêu phần trăm học sinh khối 10 thích cả hai môn bóng đá và bóng rổ?`,
    value: pctBoth,
    maxDecimals: 0,
    unit: '%',
    explanation: `Tỉ lệ học sinh thích ít nhất một trong hai môn là $100\\% - 10\\% = 90\\%$. Tỉ lệ thích cả hai môn là $${pctFoot}\\% + ${pctBask}\\% - 90\\% = ${pctBoth}\\%$.`,
  });

  // Short 2 (C1): Count integer values of m in [-8; 8] so that (m - 2; m + 3) ∩ [2; 7] != empty
  // Non-empty iff m + 3 > 2 AND m - 2 < 7  <=> -1 < m < 9 <=> m in [0; 8] -> 9 integers!
  // Let's vary upper bound of B: [2; 6 + idx] -> m - 2 < 6 + idx <=> m < 8 + idx => integers from 0 to 7 + idx -> 8 + idx!
  const bRight = 6 + idx;
  const intCountS2 = 7 + idx - 0 + 1;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'van-dung',
    prompt: `Có bao nhiêu giá trị nguyên của tham số $m$ sao cho giao của hai tập hợp $A = (m - 2; m + 3)$ và $B = [2; ${bRight}]$ khác rỗng?`,
    value: intCountS2,
    maxDecimals: 0,
    unit: 'giá trị',
    explanation: `Vì $A$ là khoảng mở nên $A \\cap B \\ne \\varnothing \\Leftrightarrow \\begin{cases} m + 3 > 2 \\\\ m - 2 < ${bRight} \\end{cases} \\Leftrightarrow -1 < m < ${bRight + 2}$. Do $m \\in \\mathbb{Z}$ nên $m \\in \\{0; 1; \\dots; ${bRight + 1}\\}$, gồm $${intCountS2}$ giá trị.`,
  });

  // Short 3 (C2): Diet cost minimization
  // Feed A: 2 unit protein, 1 unit mineral, cost 20 + 2*idx (nghìn đồng)
  // Feed B: 1 unit protein, 3 unit mineral, cost 15 + 2*idx (nghìn đồng)
  // Need at least 8 unit protein and 9 unit mineral: x>=0, y>=0, 2x+y >= 8, x+3y >= 9
  // Intersection of 2x+y=8 and x+3y=9: y = 8 - 2x => x + 24 - 6x = 9 => 5x = 15 => x = 3, y = 2!
  // Boundary intercepts: (9, 0) and (0, 8). Compare cost at (3,2) vs (9,0) vs (0,8):
  // At (3,2): 3(20+2k) + 2(15+2k) = 90 + 10k.
  // At (9,0): 9(20+2k) = 180 + 18k.
  // At (0,8): 8(15+2k) = 120 + 16k.
  // Minimum is ALWAYS at (3, 2) = 90 + 10*idx!
  const feedCostA = 20 + 2 * idx;
  const feedCostB = 15 + 2 * idx;
  const minFeedCost = 3 * feedCostA + 2 * feedCostB;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Một trang trại trộn $x\\text{ kg}$ thức ăn loại I (giá $${feedCostA}$ nghìn đồng/kg, chứa $2$ đơn vị đạm và $1$ đơn vị khoáng) với $y\\text{ kg}$ thức ăn loại II (giá $${feedCostB}$ nghìn đồng/kg, chứa $1$ đơn vị đạm và $3$ đơn vị khoáng) để có ít nhất $8$ đơn vị đạm và $9$ đơn vị khoáng. Chi phí thấp nhất cần bỏ ra là bao nhiêu nghìn đồng?`,
    value: minFeedCost,
    maxDecimals: 0,
    unit: 'nghìn đồng',
    explanation: `Ta cần tối thiểu hóa $F(x;y) = ${feedCostA}x + ${feedCostB}y$ với $x, y \\ge 0$, $2x + y \\ge 8$, $x + 3y \\ge 9$. Các điểm biên cực trị của miền nghiệm là $(0;8)$, $(3;2)$ và $(9;0)$. Tại $(3;2)$, chi phí nhỏ nhất $F = 3\\cdot ${feedCostA} + 2\\cdot ${feedCostB} = ${minFeedCost}$ nghìn đồng.`,
  });

  // Short 4 (C3): Surveying tower height using two elevation angles from A, B collinear with base H
  // Angle at A = 30°, angle at B = 45° (closer to base), AB = d
  // h = BH, AH = h * sqrt(3) => AB = h*(sqrt(3) - 1) => h = AB / (sqrt(3) - 1) = AB*(sqrt(3) + 1)/2
  const dSurvey = 20 + idx * 10;
  const towerH = (dSurvey * (Math.sqrt(3) + 1)) / 2;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung-cao',
    prompt: `Để đo chiều cao $CH$ của một tháp truyền hình mà không thể đến gần chân tháp $H$, người ta chọn hai điểm $A, B$ thẳng hàng với $H$ sao cho $B$ nằm giữa $A$ và $H$, cách nhau $AB = ${dSurvey}\\text{ m}$. Từ $A$ và $B$ ngắm đỉnh $C$ lần lượt dưới góc nâng $30^\\circ$ và $45^\\circ$ so với mặt đất ngang. Tính chiều cao $CH$ của tháp (làm tròn đến hàng phần mười, đơn vị mét).`,
    value: Math.round(towerH * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm',
    explanation: `Trong hai tam giác vuông tại $H$: $BH = CH$ (vì $\\widehat{CBH}=45^\\circ$) và $AH = CH\\sqrt{3}$ (vì $\\widehat{CAH}=30^\\circ$). Do đó $AB = AH - BH = CH(\\sqrt{3} - 1) \\Rightarrow CH = \\dfrac{${dSurvey}}{\\sqrt{3}-1} \\approx ${fmtNum(towerH, 1)}\\text{ m}$.`,
  });

  // Short 5 (C3): Heron triangle circumradius R = abc / (4S)
  const pythScales = [1, 2, 3, 4, 5]; // 3-4-5 triangles scaled -> R = c/2 = 2.5*k
  const kScale = pythScales[idx];
  const triA = 5 * kScale;
  const triB = 12 * kScale;
  const triC = 13 * kScale;
  // Let's use 5k, 12k, 13k? Too obviously right. Use 13, 14, 15 scaled?
  // For 13, 14, 15: S = 84 => R = (13*14*15)/(4*84) = 2730/336 = 8.125!
  // Let's use clean triangles: [ (13,14,15)->8.125, (10,17,21)->10.625, (7,15,20)->12.5, (11,13,20)->10.83, (9,10,17)->10.625 ]
  // Wait: let's just verify S and R programmatically!
  const herons = [
    { a: 13, b: 14, c: 15, s: 84 },
    { a: 7, b: 15, c: 20, s: 42 },
    { a: 10, b: 17, c: 21, s: 84 },
    { a: 9, b: 10, c: 17, s: 36 },
    { a: 13, b: 20, c: 21, s: 126 },
  ];
  const ht = herons[idx];
  const rCirc = (ht.a * ht.b * ht.c) / (4 * ht.s);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh là $a = ${ht.a}$, $b = ${ht.b}$, $c = ${ht.c}$. Tính bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$ (làm tròn đến hàng phần trăm nếu lẻ).`,
    value: Math.round(rCirc * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Áp dụng công thức Heron, nửa chu vi $p = ${(ht.a + ht.b + ht.c) / 2}$, diện tích $S = ${ht.s}$. Suy ra bán kính đường tròn ngoại tiếp $R = \\dfrac{abc}{4S} = \\dfrac{${ht.a}\\cdot ${ht.b}\\cdot ${ht.c}}{4\\cdot ${ht.s}} = ${fmtNum(rCirc, 2)}$.`,
  });

  // Short 6 (C3): Quadratic homogeneous trig expression given cot alpha = cVal
  // P = (sin^2 + k*cos^2) / (sin^2 + 2*sin*cos) -> divide by sin^2 -> (1 + k*cot^2) / (1 + 2*cot)
  const cotVal = 2 + idx; // 2, 3, 4, 5, 6
  const kTrig = 3;
  const valS6 = (1 + kTrig * cotVal * cotVal) / (1 + 2 * cotVal);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'van-dung',
    prompt: `Cho $\\cot\\alpha = ${cotVal}$. Tính giá trị biểu thức $T = \\dfrac{\\sin^2\\alpha + 3\\cos^2\\alpha}{\\sin^2\\alpha + 2\\sin\\alpha\\cos\\alpha}$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(valS6 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Vì $\\cot\\alpha = ${cotVal}$ nên $\\sin\\alpha \\ne 0$. Chia cả tử và mẫu cho $\\sin^2\\alpha$: $T = \\dfrac{1 + 3\\cot^2\\alpha}{1 + 2\\cot\\alpha} = \\dfrac{1 + 3\\cdot ${cotVal}^2}{1 + 2\\cdot ${cotVal}} = \\dfrac{${1 + 3 * cotVal * cotVal}}{${1 + 2 * cotVal}} \\approx ${fmtNum(valS6, 2)}$.`,
  });

  // Ensure unused helpers triA..triC are not left around
  void triA;
  void triB;
  void triC;

  const questions: Question[] = [
    ...shuffleWithSeed([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12], idx + 901),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 951),
  ];

  return {
    id: examId,
    code: `TOAN10-GK1-${num}`,
    title: EXAM_TITLES[idx],
    subject: 'toan',
    term: 'gk1',
    category: 'toan-gk1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
    sourceNote: 'Bộ đề mở rộng đa dạng hóa (ToanMath & SGK Kết nối tri thức Tập 1, Ch.I–III).',
    questions,
  };
});
