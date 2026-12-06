import type { Exam, Question } from '@/types/exam';
import {
  fmtNum,
  makeMcq,
  makeShort,
  makeTf,
  shuffleWithSeed,
  uniqueWrongs,
} from './helpers';

const EXAM_TITLES = Array.from({ length: 10 }, (_, i) => {
  const n = 21 + i;
  const themes = [
    'Trực quan Trục số & Miền nghiệm Đa giác',
    'Hình học Tam giác & Biểu đồ Ven',
    'Đo đạc Khoảng cách & Quy hoạch Tuyến tính',
    'Giá trị Lượng giác & Hệ thức Côsin',
    'Tứ giác Lồi & Tập hợp Mở rộng',
    'Tối ưu Lợi nhuận & Góc nhọn – Góc tù',
    'Giải Tam giác Bằng Hình Vẽ & Heron',
    'Bất phương trình Hai ẩn & Ứng dụng Thực tế',
    'Tổng hợp Đồ thị Lập luận Tập 1',
    'Đề Tổng duyệt Giữa HK1 (Chuẩn Đồ họa 2025)',
  ];
  return `Đề thi Giữa HK1 Toán 10 — Đề số ${n} (${themes[i]})`;
});

const LOGIC_SET_MCQS = [
  {
    prompt:
      'Cho mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + 4x + 5 > 0"$. Phủ định của mệnh đề $P$ và tính đúng sai của $\\overline{P}$ là:',
    correct: '$\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + 4x + 5 \\le 0"$ (mệnh đề sai).',
    wrongs: [
      '$\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + 4x + 5 \\le 0"$ (mệnh đề đúng).',
      '$\\overline{P}: "\\forall x \\in \\mathbb{R},\\; x^2 + 4x + 5 \\le 0"$ (mệnh đề sai).',
      '$\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + 4x + 5 < 0"$ (mệnh đề đúng).',
    ] as [string, string, string],
    explanation:
      '**Bước 1:** Phủ định kí hiệu $\\forall$ thành $\\exists$ và dấu $>$ thành $\\le$.\n**Bước 2:** Vì $x^2 + 4x + 5 = (x+2)^2 + 1 \\ge 1 > 0\\; \\forall x \\in \\mathbb{R}$ nên $P$ đúng, suy ra $\\overline{P}$ sai.',
  },
  {
    prompt:
      'Trong các mệnh đề sau về số thực $a, b$, mệnh đề nào có mệnh đề đảo ĐÚNG?',
    correct: '"Nếu $a = b$ thì $a^3 = b^3$."',
    wrongs: [
      '"Nếu $a = b$ thì $a^2 = b^2$."',
      '"Nếu $a > b$ thì $a^2 > b^2$."',
      '"Nếu $a = 0$ thì $a\\cdot b = 0$."',
    ] as [string, string, string],
    explanation:
      '**Bước 1:** Mệnh đề đảo của "Nếu $a = b$ thì $a^3 = b^3$" là "Nếu $a^3 = b^3$ thì $a = b$".\n**Bước 2:** Hàm lập phương là đơn ánh trên $\\mathbb{R}$ nên $a^3 = b^3 \\Leftrightarrow a = b$ (đúng). Các mệnh đề còn lại có phản ví dụ với số âm hoặc $b = 0$.',
  },
];

export const TOAN_GK1_VISUAL_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const num = 21 + idx;
  const examId = `toan-gk1-${num}`;
  const prefix = `tgk1-${num}`;

  // Q1 (C1): Logic quantifier / equivalence
  const lb = LOGIC_SET_MCQS[idx % 2];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'nhan-biet',
    prompt: lb.prompt,
    correct: lb.correct,
    wrongs: lb.wrongs,
    rotateSeed: idx,
    explanation: lb.explanation,
  });

  // Q2 (C1): Set intersection / union with visual solution number-line
  const x1 = -4 + (idx % 4);
  const x2 = 3 + (idx % 3);
  const y1 = -1 + (idx % 3);
  const y2 = 6 + (idx % 4);
  // Ensure x1 < y1 < x2 < y2
  const interStr = `[${y1}; ${x2})`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = (${x1}; ${x2})$ và $B = [${y1}; ${y2}]$. Tập hợp $A \\cap B$ là:`,
    correct: `$${interStr}$`,
    wrongs: [
      `$(${x1}; ${y2}]$`,
      `$(${y1}; ${x2})$`,
      `$[${y1}; ${x2}]$`,
    ],
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Biểu diễn $A = (${x1}; ${x2})$ và $B = [${y1}; ${y2}]$ trên trục số (với $${x1} < ${y1} < ${x2} < ${y2}$).\n**Bước 2:** Phần chung của hai khoảng là từ mút vuông $${y1}$ đến trước mút tròn $${x2}$, tức $A \\cap B = ${interStr}$.`,
    solutionDiagram: {
      kind: 'number-line',
      caption: `Giao của A = (${x1}; ${x2}) và B = [${y1}; ${y2}]`,
      min: x1 - 2,
      max: y2 + 2,
      intervals: [
        { label: 'A', from: x1, to: x2, fromClosed: false, toClosed: false, color: 'blue' },
        { label: 'B', from: y1, to: y2, fromClosed: true, toClosed: true, color: 'emerald' },
        { label: 'A ∩ B', from: y1, to: x2, fromClosed: true, toClosed: false, color: 'rose' },
      ],
      resultLabel: `A ∩ B = ${interStr}`,
    },
  });

  // Q3 (C1): Element count in set defined by quadratic inequality |x| <= k or integer roots
  const limInt = 2 + (idx % 4); // 2, 3, 4, 5 -> 2*lim + 1 elements
  const ansCount3 = 2 * limInt + 1;
  const q3Correct = `$${ansCount3}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Tập hợp $M = \\{x \\in \\mathbb{Z} \\mid x^2 \\le ${limInt * limInt}\\}$ có bao nhiêu phần tử?`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${limInt + 1}$`, `$${2 * limInt}$`, `$${limInt}$`],
      ['$4$', '$12$', '$15$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Giải bất phương trình $x^2 \\le ${limInt * limInt} \\Leftrightarrow -${limInt} \\le x \\le ${limInt}$.\n**Bước 2:** Do $x \\in \\mathbb{Z}$ nên $M = \\{${-limInt}; \\dots; ${limInt}\\}$ gồm $${limInt} - (-${limInt}) + 1 = ${ansCount3}$ phần tử.`,
  });

  // Q4 (C1): Set A \ B with infinity ray
  const cutK = 1 + (idx % 5);
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Phần bù của tập hợp $A = (-\\infty; ${cutK}]$ trong $\\mathbb{R}$ là:`,
    correct: `$(${cutK}; +\\infty)$`,
    wrongs: [
      `$[${cutK}; +\\infty)$`,
      `$(-\\infty; ${cutK})$`,
      `$\\mathbb{R} \\setminus \\{${cutK}\\}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Phần bù $C_{\\mathbb{R}} A = \\mathbb{R} \\setminus A$ gồm các số thực không thuộc $(-\\infty; ${cutK}]$.\n**Bước 2:** Vì đầu mút $${cutK}$ đã thuộc $A$ nên đầu mút của phần bù mở: $C_{\\mathbb{R}} A = (${cutK}; +\\infty)$.`,
  });

  // Q5 (C2): Linear inequality test
  const coeffA = 2 + (idx % 3);
  const coeffB = 3 + (idx % 2);
  const rhsIn = 5 + idx;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Cặp số $(x; y)$ nào sau đây là nghiệm của bất phương trình $${coeffA}x - ${coeffB}y \\ge ${rhsIn}$?`,
    correct: `$(${rhsIn + 2}; 0)$`,
    wrongs: [`$(0; 0)$`, `$(0; 2)$`, `$(1; 3)$`],
    rotateSeed: idx,
    explanation: `**Bước 1:** Thay từng cặp tọa độ vào vế trái của $${coeffA}x - ${coeffB}y \\ge ${rhsIn}$.\n**Bước 2:** Với $(${rhsIn + 2}; 0)$, ta được $${coeffA}(${rhsIn + 2}) - 0 = ${coeffA * (rhsIn + 2)} \\ge ${rhsIn}$ (thỏa mãn). Các điểm còn lại đều cho giá trị nhỏ hơn $${rhsIn}$.`,
  });

  // Q6 (C2): Polygon LP region read directly from diagram!
  // Triangle vertices (0, 0), (5 + k, 0), (2, 4 + k) with k = idx % 4
  const lpK = idx % 4;
  const vx1 = 5 + lpK;
  const vy2 = 4 + lpK;
  const wX = 2 + (idx % 3);
  const wY = 3 + (idx % 2);
  const valAtA = wX * vx1;
  const valAtB = wX * 2 + wY * vy2;
  const maxVal6 = Math.max(valAtA, valAtB);
  const q6Correct = `$${maxVal6}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Cho miền nghiệm $S$ là miền tam giác $OAB$ (như hình vẽ) với các đỉnh $O(0; 0)$, $A(${vx1}; 0)$ và $B(2; ${vy2})$. Giá trị lớn nhất của biểu thức $F(x; y) = ${wX}x + ${wY}y$ trên miền $S$ bằng:`,
    diagram: {
      kind: 'lp-region',
      caption: `Miền nghiệm tam giác OAB với O(0;0), A(${vx1};0), B(2;${vy2})`,
      xMax: vx1 + 2,
      yMax: vy2 + 2,
      vertices: [
        { x: 0, y: 0, label: 'O(0;0)' },
        { x: vx1, y: 0, label: `A(${vx1};0)` },
        { x: 2, y: vy2, label: `B(2;${vy2})` },
      ],
    },
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${Math.min(valAtA, valAtB)}$`, `$${valAtA + valAtB}$`, `$${maxVal6 + 3}$`],
      ['$4$', '$9$', '$35$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Giá trị lớn nhất của hàm bậc nhất $F(x;y) = ${wX}x + ${wY}y$ đạt được tại một trong các đỉnh $O, A, B$.\n**Bước 2:** Tính $F(O) = 0$, $F(A) = ${wX}\\cdot ${vx1} = ${valAtA}$, $F(B) = ${wX}\\cdot 2 + ${wY}\\cdot ${vy2} = ${valAtB}$.\n**Kết luận:** Giá trị lớn nhất bằng $${maxVal6}$.`,
  });

  // Q7 (C2): Area of quadrilateral LP feasible region
  // 0 <= x <= 4 + (idx%3), 0 <= y <= 3 + (idx%2)
  const rectX = 4 + (idx % 3);
  const rectY = 3 + (idx % 2);
  const rectArea7 = rectX * rectY;
  const q7Correct = `$${rectArea7}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Diện tích miền nghiệm của hệ bất phương trình $\\begin{cases} 0 \\le x \\le ${rectX} \\\\ 0 \\le y \\le ${rectY} \\end{cases}$ trên mặt phẳng $Oxy$ bằng:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$${rectX + rectY}$`, `$${2 * (rectX + rectY)}$`, `$${rectArea7 / 2}$`],
      ['$5$', '$25$', '$30$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Miền nghiệm là hình chữ nhật kích thước $${rectX} \\times ${rectY}$ nằm ở góc phần tư thứ nhất.\n**Bước 2:** Diện tích $S = ${rectX}\\cdot ${rectY} = ${rectArea7}$ (đơn vị diện tích).`,
  });

  // Q8 (C3): Trig identity sin^2 + cos^2 or obtuse cos from sin
  const pythTriples = [
    { s: 3, d: 5, c: -4 },
    { s: 5, d: 13, c: -12 },
    { s: 8, d: 17, c: -15 },
    { s: 7, d: 25, c: -24 },
    { s: 12, d: 13, c: -5 },
  ];
  const pt = pythTriples[idx % 5];
  const q8Correct = `$\\dfrac{${pt.c}}{${pt.d}}$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho góc tù $\\alpha$ ($90^\\circ < \\alpha < 180^\\circ$) thỏa mãn $\\sin\\alpha = \\dfrac{${pt.s}}{${pt.d}}$. Giá trị của $\\cos\\alpha$ là:`,
    correct: q8Correct,
    wrongs: [
      `$\\dfrac{${Math.abs(pt.c)}}{${pt.d}}$`,
      `$-\\dfrac{${pt.s}}{${pt.d}}$`,
      `$-\\dfrac{${pt.s}}{${Math.abs(pt.c)}}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Áp dụng hệ thức cơ bản $\\sin^2\\alpha + \\cos^2\\alpha = 1 \\Rightarrow \\cos^2\\alpha = 1 - \\left(\\dfrac{${pt.s}}{${pt.d}}\\right)^2 = \\dfrac{${pt.c * pt.c}}{${pt.d * pt.d}}$.\n**Bước 2:** Do $90^\\circ < \\alpha < 180^\\circ$ nên $\\cos\\alpha < 0$, suy ra $\\cos\\alpha = \\dfrac{${pt.c}}{${pt.d}}$.`,
  });

  // Q9 (C3): Law of cosines visual triangle finding third side
  const sB9 = 5 + (idx % 4);
  const sC9 = 8 + (idx % 3);
  // angle A = 60° -> a^2 = b^2 + c^2 - bc
  const aSq9 = sB9 * sB9 + sC9 * sC9 - sB9 * sC9;
  const q9Correct = `$\\sqrt{${aSq9}}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác $ABC$ có $AB = ${sC9}$, $AC = ${sB9}$ và $\\widehat{A} = 60^\\circ$ (như hình vẽ). Độ dài cạnh $BC$ bằng:`,
    diagram: {
      kind: 'triangle',
      caption: `Tam giác ABC có AB = ${sC9}, AC = ${sB9}, góc A = 60°`,
      vertices: ['A', 'B', 'C'],
      sides: [`${sC9}`, `${sB9}`, '?'],
      angles: ['60°'],
    },
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [
        `$\\sqrt{${sB9 * sB9 + sC9 * sC9 + sB9 * sC9}}$`,
        `$\\sqrt{${sB9 * sB9 + sC9 * sC9}}$`,
        `$${sB9 + sC9}$`,
      ],
      ['$5$', '$20$', '$25$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Theo định lí côsin: $BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos 60^\\circ$.\n**Bước 2:** Thay số: $BC^2 = ${sC9}^2 + ${sB9}^2 - ${sC9}\\cdot ${sB9} = ${aSq9} \\Rightarrow BC = \\sqrt{${aSq9}}$.`,
  });

  // Q10 (C3): Law of sines R = a / (2 sin A)
  const sideA10 = 10 + idx * 2;
  const rCirc10 = sideA10; // since sin 30 = 0.5 => R = a
  const q10Correct = `$${rCirc10}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'nhan-biet',
    prompt: `Tam giác $ABC$ có cạnh $BC = ${sideA10}$ và góc đối diện $\\widehat{A} = 30^\\circ$. Bán kính đường tròn ngoại tiếp $R$ bằng:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [`$${sideA10 / 2}$`, `$${sideA10 * 2}$`, `$${sideA10}\\sqrt{3}$`],
      ['$4$', '$9$', '$35$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Áp dụng định lí sin: $\\dfrac{BC}{\\sin A} = 2R$.\n**Bước 2:** Thay số: $R = \\dfrac{${sideA10}}{2\\sin 30^\\circ} = \\dfrac{${sideA10}}{2\\cdot\\frac{1}{2}} = ${rCirc10}$.`,
  });

  // Q11 (C3): Homogeneous trig expression given tan alpha = k
  const tanK11 = 2 + (idx % 4); // 2, 3, 4, 5
  // P = (2 sin + 3 cos) / (sin + cos) = (2 tan + 3) / (tan + 1)
  const pNum = 2 * tanK11 + 3;
  const pDen = tanK11 + 1;
  const q11Correct = pNum % pDen === 0 ? `$${pNum / pDen}$` : `$\\dfrac{${pNum}}{${pDen}}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác',
    difficulty: 'van-dung',
    prompt: `Cho $\\tan\\alpha = ${tanK11}$. Giá trị của biểu thức $P = \\dfrac{2\\sin\\alpha + 3\\cos\\alpha}{\\sin\\alpha + \\cos\\alpha}$ là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [
        `$\\dfrac{${2 * tanK11 - 3}}{${tanK11 + 1}}$`,
        `$\\dfrac{${2 * tanK11 + 3}}{${tanK11 - 1 || 2}}$`,
        `$${tanK11 + 1}$`,
      ],
      ['$1$', '$8$', '$10$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Vì $\\tan\\alpha = ${tanK11}$ nên $\\cos\\alpha \\ne 0$. Chia cả tử và mẫu cho $\\cos\\alpha$:\n$$P = \\dfrac{2\\tan\\alpha + 3}{\\tan\\alpha + 1}$$\n**Bước 2:** Thay $\\tan\\alpha = ${tanK11}$ vào được $P = \\dfrac{2\\cdot ${tanK11} + 3}{${tanK11} + 1} = \\dfrac{${pNum}}{${pDen}}${pNum % pDen === 0 ? ` = ${pNum / pDen}` : ''}$.`,
  });

  // Q12 (C3): Area of triangle with 2 sides and 150° angle (sin 150° = 0.5)
  const b12 = 6 + (idx % 4) * 2;
  const c12 = 8 + (idx % 3) * 2;
  const area12 = (b12 * c12) / 4; // 0.5 * b * c * sin 150° = bc/4
  const q12Correct = `$${area12}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có $AB = ${b12}$, $AC = ${c12}$ và góc tù $\\widehat{BAC} = 150^\\circ$. Diện tích tam giác $ABC$ bằng:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$${area12 * 2}$`, `$${area12}\\sqrt{3}$`, `$${b12 + c12}$`],
      ['$6$', '$45$', '$55$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Áp dụng công thức diện tích $S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin A$.\n**Bước 2:** Vì $\\sin 150^\\circ = \\sin 30^\\circ = \\dfrac{1}{2}$, nên $S = \\dfrac{1}{2}\\cdot ${b12}\\cdot ${c12}\\cdot \\dfrac{1}{2} = ${area12}$.`,
  });

  // TF1 (C1): Number line interval operations
  const t1A = -3 + idx;
  const t1B = 4 + idx;
  const t1C = 0 + idx;
  const t1D = 7 + idx;
  const cntT1 = t1B - t1C; // integers in [t1C; t1B) = t1B - t1C
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = (${t1A}; ${t1B})$ và $B = [${t1C}; ${t1D}]$ (với $${t1A} < ${t1C} < ${t1B} < ${t1D}$). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$A \\cap B = [${t1C}; ${t1B})$.`, isTrue: true },
      { text: `$A \\cup B = (${t1A}; ${t1D}]$.`, isTrue: true },
      { text: `$A \\setminus B = (${t1A}; ${t1C})$.`, isTrue: true },
      { text: `Số phần tử nguyên thuộc tập $A \\cap B$ là $${cntT1 + 1}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Vẽ trục số hai tập $A$ và $B$:\n(a) Đúng: giao từ mút vuông $${t1C}$ đến trước $${t1B}$.\n(b) Đúng: hợp trải dài từ sau $${t1A}$ đến $${t1D}$.\n(c) Đúng: loại phần $[${t1C}; ${t1D}]$ khỏi $A$ còn $(${t1A}; ${t1C})$.\n(d) Sai: các số nguyên trong $[${t1C}; ${t1B})$ chạy từ $${t1C}$ đến $${t1B - 1}$, gồm đúng $${cntT1}$ số.`,
    solutionDiagram: {
      kind: 'number-line',
      caption: `Trục số minh họa các tập A, B và A ∩ B`,
      min: t1A - 2,
      max: t1D + 2,
      intervals: [
        { label: 'A', from: t1A, to: t1B, fromClosed: false, toClosed: false, color: 'blue' },
        { label: 'B', from: t1C, to: t1D, fromClosed: true, toClosed: true, color: 'emerald' },
        { label: 'A ∩ B', from: t1C, to: t1B, fromClosed: true, toClosed: false, color: 'rose' },
      ],
      resultLabel: `A \\ B = (${t1A}; ${t1C})`,
    },
  });

  // TF2 (C2): Linear programming pentagon diagram directly shown
  // Vertices O(0,0), A(6,0), B(6,2), C(2,5), D(0,5) parameterized by +s = idx % 3
  const pS = idx % 3;
  const maxX2 = 6 + pS;
  const maxY2 = 5 + pS;
  const sumLim2 = 8 + 2 * pS; // at x=maxX2 -> y=2+pS; at y=maxY2 -> x=3+pS
  const by2 = sumLim2 - maxX2; // 2 + pS
  const cx2 = sumLim2 - maxY2; // 3 + pS
  const wA2 = 2;
  const wB2 = 3;
  const valB2 = wA2 * maxX2 + wB2 * by2;
  const valC2 = wA2 * cx2 + wB2 * maxY2;
  const bestF2 = Math.max(valB2, valC2);
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Xét hệ bất phương trình $\\begin{cases} 0 \\le x \\le ${maxX2} \\\\ 0 \\le y \\le ${maxY2} \\\\ x + y \\le ${sumLim2} \\end{cases}$ có miền nghiệm là ngũ giác $OABCD$ (như hình vẽ) và hàm mục tiêu $F(x; y) = ${wA2}x + ${wB2}y$. Xét tính đúng, sai của các khẳng định:`,
    diagram: {
      kind: 'lp-region',
      caption: `Miền nghiệm OABCD với O(0;0), A(${maxX2};0), B(${maxX2};${by2}), C(${cx2};${maxY2}), D(0;${maxY2})`,
      xMax: maxX2 + 2,
      yMax: maxY2 + 2,
      vertices: [
        { x: 0, y: 0, label: 'O(0;0)' },
        { x: maxX2, y: 0, label: `A(${maxX2};0)` },
        { x: maxX2, y: by2, label: `B(${maxX2};${by2})` },
        { x: cx2, y: maxY2, label: `C(${cx2};${maxY2})` },
        { x: 0, y: maxY2, label: `D(0;${maxY2})` },
      ],
    },
    statements: [
      { text: `Điểm $M(2; 2)$ nằm trong miền nghiệm của hệ bất phương trình.`, isTrue: true },
      { text: `Tọa độ đỉnh $C$ là $(${cx2}; ${maxY2})$.`, isTrue: true },
      { text: `Giá trị của $F$ tại đỉnh $A(${maxX2}; 0)$ bằng $${wA2 * maxX2}$.`, isTrue: true },
      { text: `Giá trị lớn nhất của $F(x; y)$ trên miền $OABCD$ bằng $${bestF2 + 5}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Kiểm tra $(2;2)$ thỏa mãn cả $3$ bất phương trình (ý a đúng), $C(${cx2};${maxY2})$ đúng.\n**Bước 2:** Tính $F$ tại $5$ đỉnh: $F(O)=0$, $F(A)=${wA2 * maxX2}$, $F(B)=${valB2}$, $F(C)=${valC2}$, $F(D)=${wB2 * maxY2}$.\n**Kết luận:** Giá trị lớn nhất của $F$ bằng $${bestF2}$ (nên ý d sai).`,
  });

  // TF3 (C3): Quadrilateral split into 2 right triangles along BD (diagram provided!)
  const scQ = 1 + (idx % 3); // 1, 2, 3
  const qAB = 6 * scQ;
  const qAD = 8 * scQ;
  const qBD = 10 * scQ;
  const qBC = 24 * scQ;
  const qCD = 26 * scQ;
  const sABD = (qAB * qAD) / 2;
  const sBCD = (qBD * qBC) / 2;
  const sTotQ = sABD + sBCD;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tứ giác lồi $ABCD$ (như hình vẽ) có $AB = ${qAB}$, $AD = ${qAD}$, $BC = ${qBC}$, $CD = ${qCD}$ và $\\widehat{BAD} = 90^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    diagram: {
      kind: 'quadrilateral',
      shape: 'convex',
      caption: `Tứ giác lồi ABCD chia theo đường chéo BD`,
      vertices: ['A', 'B', 'C', 'D'],
      sideLabels: [`${qAB}`, `${qBC}`, `${qCD}`, `${qAD}`],
      diagonalLabel: 'BD',
      rightAtA: true,
    },
    statements: [
      { text: `Đường chéo $BD = ${qBD}$.`, isTrue: true },
      { text: `Diện tích tam giác $ABD$ bằng $${sABD}$.`, isTrue: true },
      { text: `Tam giác $BCD$ vuông tại $B$ vì $BD^2 + BC^2 = CD^2$.`, isTrue: true },
      { text: `Diện tích tứ giác $ABCD$ bằng $${sTotQ - 12}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Tam giác $ABD$ vuông tại $A \\Rightarrow BD = \\sqrt{${qAB}^2 + ${qAD}^2} = ${qBD}$ và $S_{\\triangle ABD} = \\dfrac{1}{2}\\cdot ${qAB}\\cdot ${qAD} = ${sABD}$.\n**Bước 2:** Kiểm tra Pitago trong $\\triangle BCD$: $BD^2 + BC^2 = ${qBD}^2 + ${qBC}^2 = ${qCD}^2 = CD^2$, nên vuông tại $B$ với $S_{\\triangle BCD} = ${sBCD}$.\n**Kết luận:** Tổng diện tích $S_{ABCD} = ${sABD} + ${sBCD} = ${sTotQ}$ (ý d sai).`,
  });

  // TF4 (C3): Heron triangle solution diagram
  const heronBank = [
    { a: 13, b: 14, c: 15, p: 21, area: 84, r: 4 },
    { a: 10, b: 17, c: 21, p: 24, area: 84, r: 3.5 },
    { a: 13, b: 20, c: 21, p: 27, area: 126, r: 14 / 3 },
    { a: 11, b: 13, c: 20, p: 22, area: 66, r: 3 },
    { a: 15, b: 26, c: 37, p: 39, area: 156, r: 4 },
  ];
  const hb = heronBank[idx % 5];
  const rCirc4 = (hb.a * hb.b * hb.c) / (4 * hb.area);
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh $a = BC = ${hb.a}$, $b = AC = ${hb.b}$ và $c = AB = ${hb.c}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Nửa chu vi của tam giác $ABC$ là $p = ${hb.p}$.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ tính theo công thức Heron là $S = ${hb.area}$.`, isTrue: true },
      { text: `Bán kính đường tròn ngoại tiếp tam giác là $R \\approx ${fmtNum(rCirc4, 2)}$.`, isTrue: true },
      { text: `Bán kính đường tròn nội tiếp tam giác là $r = ${fmtNum(hb.r + 1.5, 2)}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Tính nửa chu vi $p = \\dfrac{${hb.a}+${hb.b}+${hb.c}}{2} = ${hb.p}$.\n**Bước 2:** Diện tích $S = \\sqrt{p(p-a)(p-b)(p-c)} = ${hb.area}$.\n**Bước 3:** $R = \\dfrac{abc}{4S} \\approx ${fmtNum(rCirc4, 2)}$ (ý c đúng), còn $r = \\dfrac{S}{p} \\approx ${fmtNum(hb.r, 2)}$ (ý d sai).`,
    solutionDiagram: {
      kind: 'triangle',
      caption: `Tam giác ABC với a = ${hb.a}, b = ${hb.b}, c = ${hb.c}`,
      vertices: ['A', 'B', 'C'],
      sides: [`c = ${hb.c}`, `b = ${hb.b}`, `a = ${hb.a}`],
    },
  });

  // Short 1 (C1): Venn diagram survey
  const totS1 = 42 + (idx % 4) * 2;
  const engS1 = 26 + (idx % 3);
  const infS1 = 22 + (idx % 3);
  const outS1 = 4;
  const bothS1 = engS1 + infS1 - (totS1 - outS1);
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Một câu lạc bộ học sinh gồm $${totS1}$ thành viên, trong đó có $${engS1}$ bạn biết tiếng Anh, $${infS1}$ bạn biết lập trình và $${outS1}$ bạn chưa tham gia phân ban nào trong hai kỹ năng trên. Hỏi có bao nhiêu bạn biết cả tiếng Anh và lập trình?`,
    value: bothS1,
    maxDecimals: 0,
    unit: 'học sinh',
    explanation: `**Bước 1:** Số thành viên biết ít nhất một trong hai kỹ năng là $${totS1} - ${outS1} = ${totS1 - outS1}$.\n**Bước 2:** Áp dụng công thức cộng tập hợp: $n(A \\cap L) = ${engS1} + ${infS1} - ${totS1 - outS1} = ${bothS1}$ học sinh.`,
    solutionDiagram: {
      kind: 'venn',
      caption: 'Sơ đồ Ven phân bố học sinh câu lạc bộ',
      totalLabel: `Tổng: ${totS1} HS`,
      setA: { label: 'Tiếng Anh', onlyCount: engS1 - bothS1 },
      setB: { label: 'Lập trình', onlyCount: infS1 - bothS1 },
      bothCount: bothS1,
      outsideCount: outS1,
    },
  });

  // Short 2 (C1): Integer values count for A ∩ B = empty / non-empty
  const rightB2 = 8 + idx;
  // A = [m; m+3], B = [2; rightB2] -> A subset B iff 2 <= m <= rightB2 - 3 -> count = rightB2 - 3 - 2 + 1 = rightB2 - 4
  const cntSub2 = rightB2 - 4;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp',
    difficulty: 'van-dung',
    prompt: `Cho hai đoạn $A = [m; m + 3]$ và $B = [2; ${rightB2}]$. Có bao nhiêu giá trị nguyên của $m$ để $A \\subset B$?`,
    value: cntSub2,
    maxDecimals: 0,
    unit: 'giá trị',
    explanation: `**Bước 1:** Điều kiện $A \\subset B$ là $\\begin{cases} m \\ge 2 \\\\ m + 3 \\le ${rightB2} \\end{cases} \\Leftrightarrow 2 \\le m \\le ${rightB2 - 3}$.\n**Bước 2:** Vì $m \\in \\mathbb{Z}$ nên số giá trị là $${rightB2 - 3} - 2 + 1 = ${cntSub2}$.`,
  });

  // Short 3 (C2): Optimal LP cost / profit with visual diagram
  // Region: x >= 0, y >= 0, x <= 6, y <= 5, x + y <= 9 + (idx%2)
  // Actually let's use exact clean vertices: x >= 0, y >= 0, x + 2y <= 10 + 2*k, 2x + y <= 14 + 2*k?
  // Wait: x + 2y = 10 + 2k & 2x + y = 14 + 2k => 3x + 3y = 24 + 4k (not div by 3 if k!=0).
  // Better: x >= 0, y >= 0, x <= 5, y <= 6, x + y <= 9 => vertices (0,0), (5,0), (5,4), (3,6), (0,6).
  // Maximize F = (40 + idx*5)*x + (30 + idx*5)*y!
  // Compare F(5,4) = 5*(40+5k) + 4*(30+5k) = 320 + 45k vs F(3,6) = 3*(40+5k) + 6*(30+5k) = 300 + 45k -> F(5,4) = 320 + 45*idx is ALWAYS max!
  const pX3 = 40 + idx * 5;
  const pY3 = 30 + idx * 5;
  const maxProfit3 = 5 * pX3 + 4 * pY3;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung-cao',
    prompt: `Cho miền nghiệm ngũ giác $OABCD$ (như hình vẽ) với các đỉnh $O(0;0)$, $A(5;0)$, $B(5;4)$, $C(3;6)$, $D(0;6)$. Tìm giá trị lớn nhất của biểu thức $L(x; y) = ${pX3}x + ${pY3}y$ trên miền $OABCD$.`,
    diagram: {
      kind: 'lp-region',
      caption: 'Miền nghiệm OABCD và các tọa độ đỉnh',
      xMax: 7,
      yMax: 8,
      vertices: [
        { x: 0, y: 0, label: 'O(0;0)' },
        { x: 5, y: 0, label: 'A(5;0)' },
        { x: 5, y: 4, label: 'B(5;4)' },
        { x: 3, y: 6, label: 'C(3;6)' },
        { x: 0, y: 6, label: 'D(0;6)' },
      ],
    },
    value: maxProfit3,
    maxDecimals: 0,
    explanation: `**Bước 1:** Giá trị lớn nhất của $L(x;y)$ đạt tại một trong năm đỉnh của ngũ giác.\n**Bước 2:** Tính từng đỉnh: $L(O)=0$, $L(A)=${5 * pX3}$, $L(B)=5\\cdot ${pX3} + 4\\cdot ${pY3} = ${maxProfit3}$, $L(C)=3\\cdot ${pX3} + 6\\cdot ${pY3} = ${3 * pX3 + 6 * pY3}$, $L(D)=${6 * pY3}$.\n**Kết luận:** Giá trị lớn nhất bằng $${maxProfit3}$ tại $B(5;4)$.`,
  });

  // Short 4 (C3): Triangle area & altitude from diagram
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh $a = BC = ${hb.a}$, $b = AC = ${hb.b}$, $c = AB = ${hb.c}$. Tính độ dài đường cao $h_a$ kẻ từ đỉnh $A$ xuống cạnh $BC$ (làm tròn đến hàng phần trăm).`,
    diagram: {
      kind: 'triangle',
      caption: `Đường cao h_a kẻ từ A xuống cạnh đáy BC = ${hb.a}`,
      vertices: ['A', 'B', 'C'],
      sides: [`${hb.c}`, `${hb.b}`, `${hb.a}`],
      altitudeLabel: 'h_a',
    },
    value: Math.round(((2 * hb.area) / hb.a) * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `**Bước 1:** Tính nửa chu vi $p = ${hb.p}$ và diện tích theo Heron $S = ${hb.area}$.\n**Bước 2:** Đường cao $h_a = \\dfrac{2S}{a} = \\dfrac{${2 * hb.area}}{${hb.a}} \\approx ${fmtNum((2 * hb.area) / hb.a, 2)}$.`,
  });

  // Short 5 (C3): Surveying width of river / lake using cosine rule
  const distA5 = 30 + idx * 5;
  const distB5 = 40 + idx * 5;
  // Angle 120° -> c^2 = a^2 + b^2 + ab
  const lakeSq = distA5 * distA5 + distB5 * distB5 + distA5 * distB5;
  const lakeDist = Math.sqrt(lakeSq);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Từ điểm quan sát $A$ trên bờ, người ta đo khoảng cách tới hai cọc $B$ và $C$ ở hai đầu hòn đảo lần lượt là $AB = ${distA5}\\text{ m}$, $AC = ${distB5}\\text{ m}$ và góc $\\widehat{BAC} = 120^\\circ$. Tính khoảng cách $BC$ giữa hai cọc (làm tròn đến hàng phần mười, đơn vị mét).`,
    diagram: {
      kind: 'triangle',
      caption: `Đo khoảng cách BC với góc tù A = 120°`,
      vertices: ['A', 'B', 'C'],
      sides: [`${distA5} m`, `${distB5} m`, 'BC = ?'],
      angles: ['120°'],
    },
    value: Math.round(lakeDist * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm',
    explanation: `**Bước 1:** Áp dụng định lí côsin với $\\cos 120^\\circ = -\\dfrac{1}{2}$:\n$$BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos 120^\\circ = ${distA5}^2 + ${distB5}^2 + ${distA5}\\cdot ${distB5}$$\n**Bước 2:** $BC = \\sqrt{${lakeSq}} \\approx ${fmtNum(lakeDist, 1)}\\text{ m}$.`,
  });

  // Short 6 (C3): Homogeneous trig quadratic expression given tan alpha = k
  const tVal6 = 2 + (idx % 3); // 2, 3, 4
  // E = (3 sin^2 + 2 cos^2) / (sin^2 + cos^2) = 3 sin^2 + 2 cos^2 -> divide by cos^2 over (tan^2 + 1)
  const valE6 = (3 * tVal6 * tVal6 + 2) / (tVal6 * tVal6 + 1);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác',
    difficulty: 'van-dung',
    prompt: `Cho $\\tan\\alpha = ${tVal6}$. Tính giá trị biểu thức $E = 3\\sin^2\\alpha + 2\\cos^2\\alpha$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(valE6 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `**Bước 1:** Chia cả biểu thức cho $1 = \\sin^2\\alpha + \\cos^2\\alpha$, rồi chia tử và mẫu cho $\\cos^2\\alpha$:\n$$E = \\dfrac{3\\tan^2\\alpha + 2}{\\tan^2\\alpha + 1}$$\n**Bước 2:** Thay $\\tan\\alpha = ${tVal6}$: $E = \\dfrac{3\\cdot ${tVal6 * tVal6} + 2}{${tVal6 * tVal6} + 1} = \\dfrac{${3 * tVal6 * tVal6 + 2}}{${tVal6 * tVal6 + 1}} \\approx ${fmtNum(valE6, 2)}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12], idx + 2101),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 2151),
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
    sourceNote: 'Bộ đề trực quan có hình vẽ minh họa & lời giải từng bước (SGK KNTT Toán 10 Tập 1, Ch.I–III).',
    questions,
  };
});
