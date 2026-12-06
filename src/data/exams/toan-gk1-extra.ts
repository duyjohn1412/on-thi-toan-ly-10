import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, uniqueWrongs } from './helpers';

const EXTRA_TITLES = [
  'Đề thi Giữa HK1 Toán 10 — Đề số 11 (THPT Ngô Quyền – TP.HCM)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 12 (THPT Ngô Gia Tự – Đắk Lắk)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 13 (THPT Hoàng Diệu – Đồng Nai)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 14 (THPT Gia Bình 1 – Bắc Ninh)',
  'Đề thi Giữa HK1 Toán 10 — Đề số 15 (THPT Trần Quốc Tuấn – Gia Lai)',
];

const SET_CONTAINMENT_BANK = [
  {
    prompt: 'Cho tập hợp $X = \\{a; b; c; d\\}$. Số tập hợp con gồm $2$ phần tử của tập $X$ là:',
    correct: '$6$',
    wrongs: ['$4$', '$8$', '$16$'] as [string, string, string],
    explanation: 'Các tập con có $2$ phần tử của $X$ là $\\{a;b\\}, \\{a;c\\}, \\{a;d\\}, \\{b;c\\}, \\{b;d\\}, \\{c;d\\}$, gồm $6$ tập hợp.',
  },
  {
    prompt: 'Cho tập hợp $A = \\{1; 2; 3; 4; 5\\}$. Số tất cả các tập hợp con của $A$ (kể cả tập rỗng và chính nó) là:',
    correct: '$32$',
    wrongs: ['$10$', '$25$', '$31$'] as [string, string, string],
    explanation: 'Một tập hợp có $n$ phần tử thì có $2^n$ tập hợp con. Với $n = 5$, số tập con là $2^5 = 32$.',
  },
  {
    prompt: 'Trong các tập hợp sau, tập hợp nào là tập rỗng $\\emptyset$?',
    correct: '$M = \\{x \\in \\mathbb{R} \\mid x^2 + 4x + 5 = 0\\}$',
    wrongs: [
      '$N = \\{x \\in \\mathbb{Z} \\mid x^2 - 9 = 0\\}$',
      '$P = \\{x \\in \\mathbb{N} \\mid 2x - 1 < 3\\}$',
      '$Q = \\{x \\in \\mathbb{Q} \\mid 3x - 2 = 0\\}$',
    ] as [string, string, string],
    explanation: 'Phương trình $x^2 + 4x + 5 = (x+2)^2 + 1 = 0$ vô nghiệm trên $\\mathbb{R}$, nên $M = \\emptyset$.',
  },
  {
    prompt: 'Cho tập hợp $A = \\{x \\in \\mathbb{Z} \\mid -2 \\le x < 3\\}$. Tập hợp $A$ có bao nhiêu phần tử?',
    correct: '$5$',
    wrongs: ['$4$', '$6$', '$3$'] as [string, string, string],
    explanation: 'Các số nguyên $x$ thỏa mãn $-2 \\le x < 3$ là $-2; -1; 0; 1; 2$, gồm $5$ phần tử.',
  },
  {
    prompt: 'Cho hai tập hợp $E = \\{1; 2; 3; 4; 5; 6\\}$ và $A = \\{2; 4; 6\\}$. Phần bù $C_E A$ là tập hợp nào?',
    correct: '$\\{1; 3; 5\\}$',
    wrongs: ['$\\{2; 4; 6\\}$', '$\\{1; 2; 3; 4; 5; 6\\}$', '$\\emptyset$'] as [string, string, string],
    explanation: 'Phần bù $C_E A = E \\setminus A$ gồm các phần tử thuộc $E$ nhưng không thuộc $A$, tức $\\{1; 3; 5\\}$.',
  },
];

const NOT_LINEAR_SYS_BANK = [
  {
    prompt: 'Hệ bất phương trình nào sau đây KHÔNG phải là hệ bất phương trình bậc nhất hai ẩn?',
    correct: '$\\begin{cases} x^2 + y \\le 3 \\\\ x - 2y > 1 \\end{cases}$',
    wrongs: [
      '$\\begin{cases} 2x - y \\le 5 \\\\ x + 3y \\ge 0 \\end{cases}$',
      '$\\begin{cases} x \\ge 0 \\\\ y \\le 4 \\end{cases}$',
      '$\\begin{cases} x + y < 7 \\\\ 3x - y > 2 \\end{cases}$',
    ] as [string, string, string],
    explanation: 'Bất phương trình $x^2 + y \\le 3$ chứa số hạng bậc hai $x^2$ nên không phải bất phương trình bậc nhất hai ẩn.',
  },
  {
    prompt: 'Bất phương trình nào sau đây là bất phương trình bậc nhất hai ẩn?',
    correct: '$\\dfrac{x}{2} - 3y + 1 \\ge 0$',
    wrongs: [
      '$x y + 2x - 1 < 0$',
      '$x^2 + y^2 \\le 4$',
      '$\\dfrac{1}{x} + y > 2$',
    ] as [string, string, string],
    explanation: 'Bất phương trình $\\dfrac{x}{2} - 3y + 1 \\ge 0$ có dạng $ax + by + c \\ge 0$ với $a = \\dfrac{1}{2}, b = -3$.',
  },
  {
    prompt: 'Cho bất phương trình $3x - 2y > 6$. Cặp số $(x; y)$ nào sau đây KHÔNG thuộc miền nghiệm của bất phương trình?',
    correct: '$(1; -1)$',
    wrongs: ['$(3; 0)$', '$(4; 1)$', '$(2; -2)$'] as [string, string, string],
    explanation: 'Thay $(1; -1)$ vào vế trái: $3(1) - 2(-1) = 5 > 6$ (sai). Các cặp còn lại đều cho vế trái lớn hơn $6$.',
  },
  {
    prompt: 'Miền nghiệm của bất phương trình $x + 2y \\le 4$ là nửa mặt phẳng chứa điểm nào dưới đây?',
    correct: '$(1; 1)$',
    wrongs: ['$(3; 1)$', '$(0; 3)$', '$(5; 0)$'] as [string, string, string],
    explanation: 'Thay $(1; 1)$ vào ta được $1 + 2(1) = 3 \\le 4$ (đúng).',
  },
  {
    prompt: 'Bất phương trình nào sau đây có miền nghiệm là nửa mặt phẳng (kể cả bờ) KHÔNG chứa gốc tọa độ $O(0; 0)$?',
    correct: '$2x + y \\ge 3$',
    wrongs: ['$2x + y \\le 3$', '$x - y \\le 2$', '$x + 3y > -1$'] as [string, string, string],
    explanation: 'Thay $O(0;0)$ vào $2x + y \\ge 3$ được $0 \\ge 3$ (vô lí), nên $O(0;0)$ không thuộc miền nghiệm.',
  },
];

export const TOAN_GK1_EXTRA_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const numStr = String(idx + 11).padStart(2, '0');
  const examId = `toan-gk1-${numStr}`;
  const prefix = `tgk1-${numStr}`;

  // Q1 (Ch.I): Complement in R
  const cutA = -3 + idx;
  const cutB = 4 + idx;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho tập hợp $A = (${cutA}; ${cutB}]$. Phần bù của $A$ trong $\\mathbb{R}$ là tập hợp nào sau đây?`,
    correct: `$(-\\infty; ${cutA}] \\cup (${cutB}; +\\infty)$`,
    wrongs: [
      `$(-\\infty; ${cutA}) \\cup [${cutB}; +\\infty)$`,
      `$(-\\infty; ${cutA}] \\cup [${cutB}; +\\infty)$`,
      `$(-\\infty; ${cutA}) \\cup (${cutB}; +\\infty)$`,
    ],
    rotateSeed: idx,
    explanation: `Phần bù $C_{\\mathbb{R}}A = \\mathbb{R} \\setminus (${cutA}; ${cutB}] = (-\\infty; ${cutA}] \\cup (${cutB}; +\\infty)$.`,
  });

  // Q2 (Ch.I): Subset / Set count
  const sc = SET_CONTAINMENT_BANK[idx];
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: sc.prompt,
    correct: sc.correct,
    wrongs: sc.wrongs,
    rotateSeed: idx + 1,
    explanation: sc.explanation,
  });

  // Q3 (Ch.I): Quantifier truth value with parameter
  const kParam = 2 + idx;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'thong-hieu',
    prompt: `Với giá trị thực nào của $m$ thì mệnh đề $P: "\\exists x \\in \\mathbb{R},\\; x^2 + 2x + m = 0"$ là mệnh đề ĐÚNG?`,
    correct: `$m \\le 1$`,
    wrongs: [`$m > 1$`, `$m \\ge ${kParam}$`, `$m < 0$`],
    rotateSeed: idx + 2,
    explanation: `Mệnh đề $\\exists x \\in \\mathbb{R},\\; x^2 + 2x + m = 0$ đúng khi phương trình có ít nhất một nghiệm thực $\\Leftrightarrow \\Delta' = 1 - m \\ge 0 \\Leftrightarrow m \\le 1$.`,
  });

  // Q4 (Ch.I): Union/Intersection counting in Venn diagram (only 1 subject)
  const nTotal = 38 + idx * 2;
  const nA = 22 + idx;
  const nB = 18 + idx;
  const nBoth = nA + nB - nTotal; // assuming everyone likes at least 1
  const onlyA = nA - nBoth;
  const q4Correct = `$${onlyA}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Một lớp có $${nTotal}$ học sinh, mỗi bạn đều thích ít nhất một trong hai môn Văn hoặc Toán. Biết có $${nA}$ bạn thích Toán và $${nB}$ bạn thích Văn. Số học sinh CHỈ thích môn Toán (không thích môn Văn) là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(q4Correct, [`$${nBoth}$`, `$${nB - nBoth}$`, `$${nA}$`], [`$${onlyA + 3}$`, `$${onlyA + 5}$`, `$${onlyA + 7}$`]),
    rotateSeed: idx + 3,
    explanation: `Số học sinh thích cả hai môn là $${nA} + ${nB} - ${nTotal} = ${nBoth}$. Số học sinh chỉ thích môn Toán là $${nA} - ${nBoth} = ${onlyA}$.`,
  });

  // Q5 (Ch.II): Recognize non-linear inequality or half-plane
  const nls = NOT_LINEAR_SYS_BANK[idx];
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3–4. Bất phương trình và hệ BPT bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: nls.prompt,
    correct: nls.correct,
    wrongs: nls.wrongs,
    rotateSeed: idx,
    explanation: nls.explanation,
  });

  // Q6 (Ch.II): Point in system of 3 inequalities with parameter m
  const x0 = 1 + idx;
  const y0 = 2;
  const minM = 2 * x0 + 3 * y0;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Tìm điều kiện của tham số $m$ để điểm $A(${x0}; ${y0})$ thuộc miền nghiệm của hệ $\\begin{cases} x + y \\ge 1 \\\\ 2x + 3y \\le m \\end{cases}$.`,
    correct: `$m \\ge ${minM}$`,
    wrongs: [`$m > ${minM}$`, `$m \\le ${minM}$`, `$m \\ge ${minM - 2}$`],
    rotateSeed: idx + 1,
    explanation: `Điểm $A(${x0}; ${y0})$ thỏa mãn $x+y = ${x0 + y0} \\ge 1$ và $2(${x0}) + 3(${y0}) = ${minM} \\le m \\Leftrightarrow m \\ge ${minM}$.`,
  });

  // Q7 (Ch.II): Boundary equation from half-plane intercept
  const xInt = 2 + idx;
  const yInt = 3 + idx;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Đường thẳng biên $d$ của miền nghiệm một bất phương trình bậc nhất hai ẩn đi qua hai điểm $A(${xInt}; 0)$ và $B(0; ${yInt})$. Biết miền nghiệm chứa gốc tọa độ $O(0; 0)$ và không lấy bờ $d$. Bất phương trình tương ứng là:`,
    correct: `$${yInt}x + ${xInt}y < ${xInt * yInt}$`,
    wrongs: [
      `$${yInt}x + ${xInt}y \\le ${xInt * yInt}$`,
      `$${yInt}x + ${xInt}y > ${xInt * yInt}$`,
      `$${xInt}x + ${yInt}y < ${xInt * yInt}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Đường thẳng qua $(${xInt};0)$ và $(0;${yInt})$ có phương trình $\\dfrac{x}{${xInt}} + \\dfrac{y}{${yInt}} = 1 \\Leftrightarrow ${yInt}x + ${xInt}y = ${xInt * yInt}$. Vì chứa $O(0;0)$ và không lấy bờ nên bất phương trình là $${yInt}x + ${xInt}y < ${xInt * yInt}$.`,
  });

  // Q8 (Ch.III): Supplementary & complementary trig identity
  const trigIdentities = [
    {
      prompt: 'Với mọi góc $\\alpha$ thỏa mãn $0^\\circ < \\alpha < 180^\\circ$, khẳng định nào sau đây ĐÚNG?',
      correct: '$\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$',
      wrongs: [
        '$\\sin(180^\\circ - \\alpha) = -\\sin\\alpha$',
        '$\\tan(180^\\circ - \\alpha) = \\tan\\alpha$',
        '$\\cot(180^\\circ - \\alpha) = \\cot\\alpha$',
      ] as [string, string, string],
      explanation: 'Hai góc bù nhau $\\alpha$ và $180^\\circ - \\alpha$ có $\\sin$ bằng nhau, còn $\\cos, \\tan, \\cot$ đối nhau.',
    },
    {
      prompt: 'Giá trị của biểu thức $M = \\sin^2 25^\\circ + \\sin^2 65^\\circ + \\cos 60^\\circ$ bằng:',
      correct: '$1{,}5$',
      wrongs: ['$1$', '$2$', '$0{,}5$'] as [string, string, string],
      explanation: 'Vì $25^\\circ + 65^\\circ = 90^\\circ$ nên $\\sin 65^\\circ = \\cos 25^\\circ \\Rightarrow \\sin^2 25^\\circ + \\cos^2 25^\\circ = 1$. Do đó $M = 1 + 0{,}5 = 1{,}5$.',
    },
    {
      prompt: 'Giá trị của biểu thức $N = \\cos 20^\\circ + \\cos 40^\\circ + \\cos 140^\\circ + \\cos 160^\\circ$ bằng:',
      correct: '$0$',
      wrongs: ['$1$', '$2$', '$-1$'] as [string, string, string],
      explanation: '$\\cos 160^\\circ = -\\cos 20^\\circ$ và $\\cos 140^\\circ = -\\cos 40^\\circ$, nên tổng bằng $0$.',
    },
    {
      prompt: 'Cho $0^\\circ < \\alpha < 90^\\circ$ và $\\cos\\alpha = \\dfrac{4}{5}$. Giá trị của $\\tan\\alpha$ bằng:',
      correct: '$\\dfrac{3}{4}$',
      wrongs: ['$-\\dfrac{3}{4}$', '$\\dfrac{4}{3}$', '$\\dfrac{3}{5}$'] as [string, string, string],
      explanation: 'Do $0^\\circ < \\alpha < 90^\\circ$ nên $\\sin\\alpha = \\sqrt{1 - \\frac{16}{25}} = \\frac{3}{5}$, suy ra $\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = \\dfrac{3}{4}$.',
    },
    {
      prompt: 'Cho $\\tan\\alpha = -2$ ($90^\\circ < \\alpha < 180^\\circ$). Giá trị của biểu thức $P = \\dfrac{\\sin\\alpha + 2\\cos\\alpha}{\\sin\\alpha - \\cos\\alpha}$ bằng:',
      correct: '$0$',
      wrongs: ['$1$', '$\\dfrac{4}{3}$', '$-\\dfrac{2}{3}$'] as [string, string, string],
      explanation: 'Chia cả tử và mẫu cho $\\cos\\alpha \\ne 0$: $P = \\dfrac{\\tan\\alpha + 2}{\\tan\\alpha - 1} = \\dfrac{-2 + 2}{-2 - 1} = 0$.',
    },
  ];
  const ti = trigIdentities[idx];
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: ti.prompt,
    correct: ti.correct,
    wrongs: ti.wrongs,
    rotateSeed: idx + 3,
    explanation: ti.explanation,
  });

  // Q9 (Ch.III): Obtuse angle area 120° or 150°
  const b9 = 6 + idx * 2;
  const c9 = 8 + idx;
  const areaCoef = (b9 * c9) / 4; // since 0.5 * b * c * sin 150 = b*c/4
  const q9Correct = `$${fmtNum(areaCoef, 1)}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'nhan-biet',
    prompt: `Cho tam giác $ABC$ có $AB = ${c9}$, $AC = ${b9}$ và $\\widehat{A} = 150^\\circ$. Diện tích tam giác $ABC$ bằng:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${fmtNum(areaCoef * 2, 1)}$`, `$${fmtNum(areaCoef, 1)}\\sqrt{3}$`, `$${b9 + c9}$`],
      [`$${fmtNum(areaCoef + 4, 1)}$`, `$${fmtNum(areaCoef + 8, 1)}$`, `$${fmtNum(areaCoef + 12, 1)}$`]
    ),
    rotateSeed: idx,
    explanation: `Diện tích $S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin 150^\\circ = \\dfrac{1}{2}\\cdot ${c9}\\cdot ${b9}\\cdot \\dfrac{1}{2} = ${fmtNum(areaCoef, 1)}$.`,
  });

  // Q10 (Ch.III): Law of cosines finding cos A from 3 sides
  // Triangle (5, 7, 8) -> cos B = (25+64-49)/80 = 40/80 = 1/2 -> B = 60°! Scaled by k = 1..5
  const kScale = idx + 1;
  const sA = 5 * kScale;
  const sB = 7 * kScale;
  const sC = 8 * kScale;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có ba cạnh $a = ${sA}$, $b = ${sB}$, $c = ${sC}$. Số đo góc $\\widehat{B}$ bằng:`,
    correct: `$60^\\circ$`,
    wrongs: [`$30^\\circ$`, `$45^\\circ$`, `$120^\\circ$`],
    rotateSeed: idx + 1,
    explanation: `Theo hệ quả định lí côsin: $\\cos B = \\dfrac{a^2 + c^2 - b^2}{2ac} = \\dfrac{${sA}^2 + ${sC}^2 - ${sB}^2}{2\\cdot ${sA}\\cdot ${sC}} = \\dfrac{1}{2} \\Rightarrow \\widehat{B} = 60^\\circ$.`,
  });

  // Q11 (Ch.III): Law of sines finding side from two angles
  // A = 45°, B = 30°, BC = a = 6 + 2*idx -> b = a * sin 30 / sin 45 = a / sqrt(2) = (a/2)*sqrt(2)
  const sideA11 = 6 + idx * 2;
  const sideB11 = `${sideA11 / 2}\\sqrt{2}`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác $ABC$ có $BC = ${sideA11}$, $\\widehat{A} = 45^\\circ$ và $\\widehat{B} = 30^\\circ$. Độ dài cạnh $AC$ bằng:`,
    correct: `$${sideB11}$`,
    wrongs: [`$${sideA11}\\sqrt{2}$`, `$${sideA11 / 2}$`, `$${sideA11 / 2}\\sqrt{3}$`],
    rotateSeed: idx + 2,
    explanation: `Theo định lí sin: $\\dfrac{AC}{\\sin B} = \\dfrac{BC}{\\sin A} \\Rightarrow AC = \\dfrac{${sideA11}\\cdot\\sin 30^\\circ}{\\sin 45^\\circ} = \\dfrac{${sideA11}\\cdot \\frac{1}{2}}{\\frac{\\sqrt{2}}{2}} = ${sideB11}$.`,
  });

  // Q12 (Ch.III): Circumradius R = abc / (4S) for 3-4-5 scaled right triangle
  const rScale = idx + 2; // 2,3,4,5,6 -> sides 3r, 4r, 5r -> R = 2.5*r
  const rVal = 2.5 * rScale;
  const q12Correct = `$${fmtNum(rVal, 1)}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'nhan-biet',
    prompt: `Tam giác $ABC$ có độ dài ba cạnh lần lượt là $${3 * rScale}$, $${4 * rScale}$, $${5 * rScale}$. Bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$ là:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$${5 * rScale}$`, `$${rScale}$`, `$${fmtNum(rVal * 2, 1)}$`],
      [`$${fmtNum(rVal + 1.5, 1)}$`, `$${fmtNum(rVal + 3, 1)}$`, `$${fmtNum(rVal + 4.5, 1)}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Nhận thấy $(${3 * rScale})^2 + (${4 * rScale})^2 = (${5 * rScale})^2$ nên đây là tam giác vuông có cạnh huyền $${5 * rScale}$. Do đó $R = \\dfrac{${5 * rScale}}{2} = ${fmtNum(rVal, 1)}$.`,
  });

  // TF1 (Ch.I): Complement & difference of intervals
  const pL = -4 + idx;
  const pR = 3 + idx;
  const qL = 0 + idx;
  const qR = 7 + idx;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = (-\\infty; ${pR}]$ và $B = (${qL}; ${qR})$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$C_{\\mathbb{R}}A = (${pR}; +\\infty)$.`, isTrue: true },
      { text: `$A \\cap B = (${qL}; ${pR}]$.`, isTrue: true },
      { text: `$A \\cup B = (-\\infty; ${qR})$.`, isTrue: true },
      { text: `$B \\setminus A = [${pR}; ${qR})$.`, isTrue: false }, // true is (pR; qR) because pR in A
    ],
    explanation: `(a), (b), (c) đều đúng. Ý (d) sai vì $${pR} \\in A$ nên $${pR} \\notin B \\setminus A$, kết quả đúng là $B \\setminus A = (${pR}; ${qR})$ (lưu ý đoạn $[${pL}; ${pR}]$ nằm trong $A$).`,
  });

  // TF2 (Ch.II): Real-world drink/nutrition formulation system of inequalities
  const maxSugar = 120 + idx * 20;
  const maxWater = 10 + idx;
  // Let x = liters of Drink I (needs 20g sugar/L, 1L water), y = liters of Drink II (needs 10g sugar/L, 1L water)
  // System: x>=0, y>=0, x+y <= maxWater, 20x + 10y <= maxSugar <=> 2x + y <= maxSugar/10
  const maxS10 = maxSugar / 10;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Một quán pha chế dùng $x$ lít nước cam và $y$ lít nước chanh ($x \\ge 0, y \\ge 0$). Mỗi lít nước cam cần $20\\text{ g}$ đường, mỗi lít nước chanh cần $10\\text{ g}$ đường. Quán chỉ còn tối đa $${maxSugar}\\text{ g}$ đường và tổng lượng nước pha chế không vượt quá $${maxWater}$ lít. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Điều kiện về tổng lượng nước pha chế là $x + y \\le ${maxWater}$.`, isTrue: true },
      { text: `Điều kiện về lượng đường tối đa rút gọn được là $2x + y \\le ${maxS10}$.`, isTrue: true },
      { text: `Cặp $(x; y) = (4; 4)$ luôn thỏa mãn cả hai điều kiện trên.`, isTrue: true },
      { text: `Quán có thể pha chế được $${maxWater}$ lít nước cam nguyên chất ($x = ${maxWater}, y = 0$).`, isTrue: false },
    ],
    explanation: `Thay $x=${maxWater}, y=0$ vào bất phương trình lượng đường: $2(${maxWater}) + 0 = ${2 * maxWater} > ${maxS10}$ (vô lí, nên ý d sai). Các ý (a), (b), (c) đều đúng.`,
  });

  // TF3 (Ch.III): Trig values in obtuse angle
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho góc $\\alpha$ tù ($90^\\circ < \\alpha < 180^\\circ$) thỏa mãn $\\cos\\alpha = -\\dfrac{3}{5}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\sin\\alpha = \\dfrac{4}{5}$.`, isTrue: true },
      { text: `$\\tan\\alpha = -\\dfrac{4}{3}$.`, isTrue: true },
      { text: `$\\cos(180^\\circ - \\alpha) = \\dfrac{3}{5}$.`, isTrue: true },
      { text: `$\\sin\\alpha + \\cos\\alpha = \\dfrac{7}{5}$.`, isTrue: false }, // 4/5 - 3/5 = 1/5
    ],
    explanation: `Với $90^\\circ < \\alpha < 180^\\circ$, $\\sin\\alpha = \\sqrt{1 - (-\\frac{3}{5})^2} = \\frac{4}{5}$, $\\tan\\alpha = -\\frac{4}{3}$, $\\cos(180^\\circ-\\alpha) = -\\cos\\alpha = \\frac{3}{5}$. Tổng $\\sin\\alpha + \\cos\\alpha = \\frac{1}{5}$ nên ý (d) sai.`,
  });

  // TF4 (Ch.III): Solving triangle given two angles and one side
  const sideBC = 10 + idx * 2; // A = 60°, B = 45° -> C = 75°
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có cạnh $BC = a = ${sideBC}$, góc $\\widehat{A} = 30^\\circ$ và $\\widehat{B} = 105^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Số đo góc $\\widehat{C} = 45^\\circ$.`, isTrue: true },
      { text: `Bán kính đường tròn ngoại tiếp tam giác $ABC$ bằng $R = ${sideBC}$.`, isTrue: true },
      { text: `Độ dài cạnh $AB = ${sideBC}\\sqrt{2}$.`, isTrue: true },
      { text: `Tam giác $ABC$ là tam giác nhọn.`, isTrue: false }, // B = 105° obtuse
    ],
    explanation: `$\\widehat{C} = 180^\\circ - 30^\\circ - 105^\\circ = 45^\\circ$. Vì $\\widehat{B} = 105^\\circ > 90^\\circ$ nên tam giác $ABC$ tù (d sai). Theo định lí sin: $R = \\dfrac{${sideBC}}{2\\sin 30^\\circ} = ${sideBC}$, và $AB = 2R\\sin C = 2\\cdot ${sideBC}\\cdot \\dfrac{\\sqrt{2}}{2} = ${sideBC}\\sqrt{2}$.`,
  });

  // Short 1 (Ch.I): Disjoint intervals A intersect B = empty
  // A = [m; m+3], B = [2; 8+idx] -> disjoint when m + 3 < 2 (m < -1) or m > 8+idx.
  // Or better: A = [m; m+4] and B = [-3; 5+idx] -> count integers m in [-6; 10] such that A intersect B != empty!
  // Let's do: A = [1; 6+idx] and B = [m; m+3]. How many integers m in [-5; 10+idx] satisfy A intersect B != empty?
  // Wait: simpler & super clean: Venn diagram with 3 subsets? No, let's do: Find count of integer m such that [m-1; m+2] subset [-5-idx; 6+idx]
  const lowB = -5 - idx;
  const highB = 6 + idx;
  const cntM = highB - 2 - (lowB + 1) + 1; // lowB + 1 <= m <= highB - 2
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'van-dung',
    prompt: `Cho hai tập hợp $A = [m - 1; m + 2]$ và $B = [${lowB}; ${highB}]$. Có bao nhiêu giá trị nguyên của tham số $m$ để $A \\subset B$?`,
    value: cntM,
    maxDecimals: 0,
    unit: 'giá trị',
    explanation: `Điều kiện $A \\subset B \\Leftrightarrow \\begin{cases} m - 1 \\ge ${lowB} \\\\ m + 2 \\le ${highB} \\end{cases} \\Leftrightarrow ${lowB + 1} \\le m \\le ${highB - 2}$. Có $${highB - 2} - (${lowB + 1}) + 1 = ${cntM}$ giá trị nguyên.`,
  });

  // Short 2 (Ch.I): Venn diagram (only B)
  const tot2 = 42 + idx * 2;
  const cA2 = 25 + idx;
  const cB2 = 23 + idx;
  const cNone2 = 4;
  const cBoth2 = cA2 + cB2 - (tot2 - cNone2);
  const onlyB2 = cB2 - cBoth2;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Khảo sát $${tot2}$ học sinh lớp 10 về sở thích thể thao: có $${cA2}$ bạn thích bóng đá, $${cB2}$ bạn thích cầu lông và $${cNone2}$ bạn không thích môn nào trong hai môn này. Hỏi có bao nhiêu học sinh CHỈ thích cầu lông?`,
    value: onlyB2,
    maxDecimals: 0,
    unit: 'học sinh',
    explanation: `Số bạn thích ít nhất 1 môn là $${tot2} - ${cNone2} = ${tot2 - cNone2}$. Số bạn thích cả 2 môn là $${cA2} + ${cB2} - ${tot2 - cNone2} = ${cBoth2}$. Số bạn chỉ thích cầu lông là $${cB2} - ${cBoth2} = ${onlyB2}$.`,
  });

  // Short 3 (Ch.II): Linear programming farming optimization
  // Area <= 8 + idx ha; Budget <= 20 + 2*idx million;
  // Crop X (1M/ha, profit 4M/ha? Wait 1x + 3y <= B, x + y <= A) -> let 2x + y <= 14 + idx, x + y <= 9 + idx => intersection x = 5, y = 4 + idx
  const areaMax = 9 + idx;
  const costMax = 14 + idx;
  const pX = 7 + idx; // million / ha
  const pY = 4 + idx;
  const optAtX = pX * (costMax / 2);
  const optAtY = pY * areaMax;
  const optAtInter = pX * 5 + pY * (4 + idx);
  const maxRev = Math.max(optAtX, optAtY, optAtInter);
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung-cao',
    prompt: `Một hộ nông dân dự định trồng $x$ hecta dứa và $y$ hecta mía trên diện tích tối đa $${areaMax}\\text{ ha}$. Chi phí đầu tư mỗi hecta dứa là $2$ triệu đồng, mỗi hecta mía là $1$ triệu đồng, và tổng vốn không quá $${costMax}$ triệu đồng. Biết lãi thu được từ mỗi hecta dứa là $${pX}$ triệu đồng, từ mỗi hecta mía là $${pY}$ triệu đồng. Tìm tổng số tiền lãi lớn nhất có thể thu được (đơn vị triệu đồng).`,
    value: maxRev,
    maxDecimals: 1,
    unit: 'triệu đồng',
    explanation: `Hệ điều kiện: $x,y \\ge 0$, $x+y \\le ${areaMax}$, $2x+y \\le ${costMax}$. Miền nghiệm có các đỉnh $(0;0)$, $(${fmtNum(costMax / 2, 1)};0)$, $(0;${areaMax})$ và $(5;${4 + idx})$. Tính $L = ${pX}x + ${pY}y$ tại các đỉnh thu được $\\max L = ${fmtNum(maxRev, 1)}$ triệu đồng.`,
  });

  // Short 4 (Ch.II): Triangle area bounded by x >= 0, y >= 0, and x + y <= k
  const sideK = 6 + idx * 2;
  const areaK = (sideK * sideK) / 2;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Tính diện tích miền nghiệm của hệ bất phương trình $\\begin{cases} x \\ge 0 \\\\ y \\ge 0 \\\\ x + y \\le ${sideK} \\end{cases}$ trên mặt phẳng tọa độ $Oxy$.`,
    value: areaK,
    maxDecimals: 1,
    unit: 'đvdt',
    explanation: `Miền nghiệm là tam giác vuông cân có hai cạnh góc vuông bằng $${sideK}$, nên diện tích $S = \\dfrac{1}{2}\\cdot ${sideK}^2 = ${areaK}$.`,
  });

  // Short 5 (Ch.III): Height of tower from two elevation angles 30° and 45° at distance d apart
  // From A: angle 30°, walk d meters closer to B: angle 45° => h*cot30 - h*cot45 = d => h(sqrt(3) - 1) = d => h = d / (sqrt(3) - 1)
  const dWalk = 20 + idx * 10;
  const towerH = dWalk / (Math.sqrt(3) - 1);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung-cao',
    prompt: `Để đo chiều cao $h$ của một tòa tháp trên mặt đất phẳng, tại vị trí $A$ người ta đo được góc nâng lên đỉnh tháp bằng $30^\\circ$. Tiến thẳng về phía chân tháp một đoạn $AB = ${dWalk}\\text{ m}$ tới vị trí $B$, đo được góc nâng bằng $45^\\circ$ (bỏ qua chiều cao giác kế). Tính chiều cao $h$ của tháp (làm tròn đến hàng phần mười, đơn vị mét).`,
    value: Math.round(towerH * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.2,
    unit: 'm',
    explanation: `Gọi $H$ là chân tháp. Ta có $BH = h\\cot 45^\\circ = h$ và $AH = h\\cot 30^\\circ = h\\sqrt{3}$. Do $AH - BH = AB = ${dWalk}$ nên $h(\\sqrt{3} - 1) = ${dWalk} \\Rightarrow h = \\dfrac{${dWalk}}{\\sqrt{3}-1} \\approx ${fmtNum(towerH, 1)}\\text{ m}$.`,
  });

  // Short 6 (Ch.III): Median length m_a = sqrt((2(b^2+c^2) - a^2)/4)
  const maA = 6 + idx * 2;
  const maB = 7 + idx;
  const maC = 9 + idx;
  const maLen = Math.sqrt((2 * (maB * maB + maC * maC) - maA * maA) / 4);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh $BC = ${maA}$, $AC = ${maB}$, $AB = ${maC}$. Tính độ dài đường trung tuyến $AM$ xuất phát từ đỉnh $A$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(maLen * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.03,
    explanation: `Áp dụng công thức đường trung tuyến (suy ra từ định lí côsin): $AM^2 = \\dfrac{2(AB^2 + AC^2) - BC^2}{4} = \\dfrac{2(${maC}^2 + ${maB}^2) - ${maA}^2}{4} = ${fmtNum((2 * (maB * maB + maC * maC) - maA * maA) / 4, 2)} \\Rightarrow AM \\approx ${fmtNum(maLen, 2)}$.`,
  });

  const questions: Question[] = [
    q1,
    q2,
    q3,
    q4,
    q5,
    q6,
    q7,
    q8,
    q9,
    q10,
    q11,
    q12,
    tf1,
    tf2,
    tf3,
    tf4,
    s1,
    s2,
    s3,
    s4,
    s5,
    s6,
  ];

  return {
    id: examId,
    code: `TOAN10-GK1-${numStr}`,
    title: EXTRA_TITLES[idx],
    subject: 'toan',
    term: 'gk1',
    category: 'toan-gk1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
    sourceNote: 'Tham khảo đề kiểm tra Giữa HK1 các trường THPT trên ToanMath (2026–2027), chuẩn KNTT Ch.I–III.',
    questions,
  };
});
