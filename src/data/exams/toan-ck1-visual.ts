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
    'Tọa độ Vectơ Oxy & Biểu đồ Tần số',
    'Quy tắc Trung tuyến – Trọng tâm & Tứ phân vị',
    'Hình chữ nhật – Hình vuông & Sai số Làm tròn',
    'Tích vô hướng & Biểu diễn Góc Vectơ',
    'Cân bằng Ba lực Đồng quy & Phương sai',
    'Tích hợp Tập hợp – Tam giác – Thống kê',
    'Chia đoạn Thẳng theo Tỉ số & Mốt – Trung vị',
    'Trực tâm Tam giác Vuông Oxy & Độ lệch chuẩn',
    'Tổng hợp Hình học Phẳng & Xử lí Số liệu',
    'Đề Tổng duyệt Cuối HK1 (Chuẩn Đồ họa 2025)',
  ];
  return `Đề thi Cuối HK1 Toán 10 — Đề số ${n} (${themes[i]})`;
});

export const TOAN_CK1_VISUAL_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const num = 21 + idx;
  const examId = `toan-ck1-${num}`;
  const prefix = `tck1-${num}`;

  // Q1 (C1 review)
  const a1 = -2 + (idx % 4);
  const b1 = 5 + (idx % 3);
  const c1 = 1 + (idx % 3);
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Cho hai tập hợp $A = [${a1}; ${b1})$ và $B = (${c1}; +\\infty)$. Tập hợp $A \\cap B$ là:`,
    correct: `$(${c1}; ${b1})$`,
    wrongs: [`$[${c1}; ${b1})$`, `$[${a1}; ${c1}]$`, `$[${a1}; +\\infty)$`],
    rotateSeed: idx,
    explanation: `**Bước 1:** Biểu diễn $A$ và $B$ trên trục số với $${a1} < ${c1} < ${b1}$.\n**Bước 2:** Phần giao là các số vừa thuộc $[${a1}; ${b1})$ vừa lớn hơn hẳn $${c1}$, nên $A \\cap B = (${c1}; ${b1})$.`,
    solutionDiagram: {
      kind: 'number-line',
      caption: `Giao A ∩ B = (${c1}; ${b1})`,
      min: a1 - 2,
      max: b1 + 3,
      intervals: [
        { label: 'A', from: a1, to: b1, fromClosed: true, toClosed: false, color: 'blue' },
        { label: 'B', from: c1, to: null, fromClosed: false, color: 'emerald' },
        { label: 'A ∩ B', from: c1, to: b1, fromClosed: false, toClosed: false, color: 'rose' },
      ],
    },
  });

  // Q2 (C2 review)
  const k2 = 6 + idx;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3–4. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Điểm nào sau đây KHÔNG thuộc miền nghiệm của bất phương trình $3x + 2y \\le ${k2}$?`,
    correct: `$(${k2}; 1)$`,
    wrongs: [`$(0; 0)$`, `$(1; 1)$`, `$(0; 2)$`],
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Thay $x = ${k2}, y = 1$ vào vế trái: $3\\cdot ${k2} + 2\\cdot 1 = ${3 * k2 + 2} > ${k2}$.\n**Bước 2:** Vì bất đẳng thức bị vi phạm nên điểm $(${k2}; 1)$ không thuộc miền nghiệm.`,
  });

  // Q3 (C3 review)
  const sideA3 = 5 + (idx % 4);
  const cosA3 = 0.5; // cos 60
  const area3Num = (sideA3 * (sideA3 + 2)) / 4;
  const q3Correct = `$${fmtNum(area3Num, 2)}\\sqrt{3}$`;
  void cosA3;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có $AB = ${sideA3}$, $AC = ${sideA3 + 2}$ và $\\widehat{A} = 60^\\circ$. Diện tích tam giác $ABC$ bằng:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [
        `$${fmtNum(area3Num * 2, 2)}\\sqrt{3}$`,
        `$${fmtNum(area3Num, 2)}$`,
        `$${fmtNum(sideA3 + 1, 1)}\\sqrt{3}$`,
      ],
      ['$1\\sqrt{3}$', '$99\\sqrt{3}$', '$50$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Áp dụng công thức $S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin A$.\n**Bước 2:** $S = \\dfrac{1}{2}\\cdot ${sideA3}\\cdot ${sideA3 + 2}\\cdot\\dfrac{\\sqrt{3}}{2} = ${fmtNum(area3Num, 2)}\\sqrt{3}$.`,
  });

  // Q4 (C4): Coordinate vector from diagram
  const pxA = 1 + (idx % 3);
  const pyA = 1 + (idx % 2);
  const pxB = pxA + 3 + (idx % 3);
  const pyB = pyA + 2 + (idx % 3);
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt: `Trên mặt phẳng tọa độ $Oxy$, cho $A(${pxA}; ${pyA})$ và $B(${pxB}; ${pyB})$ (minh họa ở hình vẽ). Tọa độ vectơ $\\overrightarrow{AB}$ là:`,
    diagram: {
      kind: 'coord-vectors',
      caption: `Vectơ AB đi từ A(${pxA}; ${pyA}) đến B(${pxB}; ${pyB})`,
      xMin: -1,
      xMax: pxB + 2,
      yMin: -1,
      yMax: pyB + 2,
      points: [
        { x: pxA, y: pyA, label: `A(${pxA};${pyA})` },
        { x: pxB, y: pyB, label: `B(${pxB};${pyB})` },
      ],
      vectors: [{ from: [pxA, pyA], to: [pxB, pyB], label: 'AB', color: 'blue' }],
    },
    correct: `$(${pxB - pxA}; ${pyB - pyA})$`,
    wrongs: [
      `$(${pxA - pxB}; ${pyA - pyB})$`,
      `$(${pxA + pxB}; ${pyA + pyB})$`,
      `$(${pxB}; ${pyB})$`,
    ],
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Áp dụng công thức $\\overrightarrow{AB} = (x_B - x_A; y_B - y_A)$.\n**Bước 2:** Thay tọa độ: $\\overrightarrow{AB} = (${pxB} - ${pxA}; ${pyB} - ${pyA}) = (${pxB - pxA}; ${pyB - pyA})$.`,
  });

  // Q5 (C4): Magnitude of sum of two perpendicular vectors in rectangle
  const rectW5 = 3 * (1 + (idx % 3));
  const rectH5 = 4 * (1 + (idx % 3));
  const rectDiag5 = 5 * (1 + (idx % 3));
  const q5Correct = `$${rectDiag5}$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c4',
    lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Cho hình chữ nhật $ABCD$ có $AB = ${rectW5}$, $AD = ${rectH5}$ (như hình vẽ). Độ lớn của vectơ $\\overrightarrow{AB} + \\overrightarrow{AD}$ bằng:`,
    diagram: {
      kind: 'quadrilateral',
      shape: 'rectangle',
      caption: `Hình chữ nhật ABCD với AB = ${rectW5}, AD = ${rectH5}`,
      vertices: ['A', 'B', 'C', 'D'],
      sideLabels: [`${rectW5}`, undefined, undefined, `${rectH5}`],
      rightAtA: true,
    },
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [`$${rectW5 + rectH5}$`, `$${rectH5 - rectW5}$`, `$${rectDiag5 * 2}$`],
      ['$8$', '$12$', '$25$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Theo quy tắc hình bình hành: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.\n**Bước 2:** Vì $\\triangle ABC$ vuông tại $B$ nên $|\\overrightarrow{AC}| = \\sqrt{${rectW5}^2 + ${rectH5}^2} = ${rectDiag5}$.`,
  });

  // Q6 (C4): Collinear coordinate parameter m
  // u = (2 + (idx%3), 3), v = (4 + 2*(idx%3), m) => m = 6!
  const ux6 = 2 + (idx % 3);
  const vx6 = 3 * ux6;
  const q6Correct = `$m = 9$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, cho $\\vec{u} = (${ux6}; 3)$ và $\\vec{v} = (${vx6}; m)$. Giá trị của $m$ để hai vectơ $\\vec{u}$ và $\\vec{v}$ cùng phương là:`,
    correct: q6Correct,
    wrongs: [`$m = 6$`, `$m = -9$`, `$m = 1$`],
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Hai vectơ cùng phương khi hoành độ và tung độ tỉ lệ thuận: $\\dfrac{${vx6}}{${ux6}} = \\dfrac{m}{3}$.\n**Bước 2:** Suy ra $3 = \\dfrac{m}{3} \\Leftrightarrow m = 9$.`,
  });

  // Q7 (C4): Dot product in right triangle
  const catA7 = 6 + (idx % 3) * 2;
  const q7Correct = `$${catA7 * catA7}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác vuông cân $ABC$ tại $A$ có cạnh góc vuông $AB = AC = ${catA7}$. Giá trị của tích vô hướng $\\overrightarrow{BA} \\cdot \\overrightarrow{BC}$ bằng:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$0$`, `$${(catA7 * catA7) / 2}$`, `$${-catA7 * catA7}$`],
      ['$10$', '$20$', '$150$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Trong tam giác vuông cân tại $A$, $BC = ${catA7}\\sqrt{2}$ và $\\widehat{ABC} = 45^\\circ$.\n**Bước 2:** $\\overrightarrow{BA}\\cdot\\overrightarrow{BC} = BA\\cdot BC\\cdot\\cos 45^\\circ = ${catA7}\\cdot ${catA7}\\sqrt{2}\\cdot\\dfrac{\\sqrt{2}}{2} = ${catA7 * catA7}$.`,
  });

  // Q8 (C4): Midpoint coordinates
  const ax8 = 2 + idx;
  const ay8 = -4 + idx;
  const bx8 = 8 + idx;
  const by8 = 6 + idx;
  const mx8 = (ax8 + bx8) / 2;
  const my8 = (ay8 + by8) / 2;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng $Oxy$, tọa độ trung điểm $I$ của đoạn thẳng $AB$ với $A(${ax8}; ${ay8})$ và $B(${bx8}; ${by8})$ là:`,
    correct: `$I(${mx8}; ${my8})$`,
    wrongs: [
      `$I(${ax8 + bx8}; ${ay8 + by8})$`,
      `$I(${bx8 - ax8}; ${by8 - ay8})$`,
      `$I(${mx8 + 1}; ${my8 - 1})$`,
    ],
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Tọa độ trung điểm $I$ là trung bình cộng tọa độ $A$ và $B$.\n**Bước 2:** $x_I = \\dfrac{${ax8}+${bx8}}{2} = ${mx8}$, $y_I = \\dfrac{${ay8}+${by8}}{2} = ${my8}$, nên $I(${mx8}; ${my8})$.`,
  });

  // Q9 (C5): Rounding with absolute precision bound
  const roundBank = [
    { raw: '31827', d: '200', ans: '32000', w1: '31800', w2: '31900', w3: '30000' },
    { raw: '4,7684', d: '0,005', ans: '4,77', w1: '4,76', w2: '4,768', w3: '4,8' },
    { raw: '854200', d: '3000', ans: '850000', w1: '854000', w2: '860000', w3: '900000' },
    { raw: '0,2946', d: '0,002', ans: '0,29', w1: '0,3', w2: '0,295', w3: '0,28' },
    { raw: '12,849', d: '0,04', ans: '12,8', w1: '12,85', w2: '12,9', w3: '13' },
  ];
  const rb = roundBank[idx % 5];
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'nhan-biet',
    prompt: `Quy tròn số gần đúng $a = ${rb.raw}$ với độ chính xác $d = ${rb.d}$ ta được kết quả nào sau đây?`,
    correct: `$${rb.ans}$`,
    wrongs: [`$${rb.w1}$`, `$${rb.w2}$`, `$${rb.w3}$`],
    rotateSeed: idx,
    explanation: `**Bước 1:** Xác định hàng khác $0$ đầu tiên bên trái của $d = ${rb.d}$, sau đó tiến sang trái một hàng để làm hàng quy tròn.\n**Bước 2:** Thực hiện làm tròn chuẩn theo chữ số ngay sau hàng quy tròn, thu được $${rb.ans}$.`,
  });

  // Q10 (C5): Mode directly read from SVG freq-chart
  const bars10 = [
    [3, 7, 11, 5, 2],
    [4, 12, 8, 3, 1],
    [2, 5, 9, 13, 4],
    [5, 6, 14, 4, 2],
    [3, 10, 6, 4, 1],
  ][idx % 5];
  const maxB10 = Math.max(...bars10);
  const modeVal10 = 6 + bars10.indexOf(maxB10);
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'nhan-biet',
    prompt: `Cho biểu đồ cột thống kê điểm kiểm tra của một lớp (như hình vẽ). Mốt $M_o$ của mẫu số liệu là:`,
    diagram: {
      kind: 'freq-chart',
      caption: 'Biểu đồ phân bố tần số điểm kiểm tra',
      xLabel: 'Điểm',
      yLabel: 'Số HS',
      bars: bars10.map((v, i) => ({ label: `${6 + i}`, value: v })),
    },
    correct: `$${modeVal10}$`,
    wrongs: [6, 7, 8, 9, 10]
      .filter((s) => s !== modeVal10)
      .slice(0, 3)
      .map((s) => `$${s}$`) as [string, string, string],
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Quan sát cột cao nhất trên biểu đồ (tần số lớn nhất là $${maxB10}$ học sinh).\n**Bước 2:** Giá trị tương ứng là điểm $${modeVal10}$, vậy mốt $M_o = ${modeVal10}$.`,
  });

  // Q11 (C5): Variance and std dev relation s = sqrt(s^2)
  const varVal11 = [4, 9, 16, 25, 36][idx % 5];
  const stdVal11 = Math.sqrt(varVal11);
  const q11Correct = `$${stdVal11}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'nhan-biet',
    prompt: `Nếu phương sai của một mẫu số liệu bằng $s^2 = ${varVal11}$ thì độ lệch chuẩn $s$ của mẫu số liệu đó bằng:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${varVal11}$`, `$${varVal11 * varVal11}$`, `$${stdVal11 * 2}$`],
      ['$1$', '$7$', '$10$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Độ lệch chuẩn bằng căn bậc hai số học của phương sai: $s = \\sqrt{s^2}$.\n**Bước 2:** $s = \\sqrt{${varVal11}} = ${stdVal11}$.`,
  });

  // Q12 (C5): IQR from 9 sorted numbers
  const baseS12 = 10 + idx;
  const arr12 = [
    baseS12,
    baseS12 + 2,
    baseS12 + 3,
    baseS12 + 5,
    baseS12 + 6,
    baseS12 + 8,
    baseS12 + 9,
    baseS12 + 12,
    baseS12 + 15,
  ];
  // N = 9 -> median is arr[4] = base + 6. Lower 4: [b, b+2, b+3, b+5] -> Q1 = b + 2.5. Upper 4: [b+8, b+9, b+12, b+15] -> Q3 = b + 10.5. IQR = 8!
  const q1Stat12 = baseS12 + 2.5;
  const q3Stat12 = baseS12 + 10.5;
  const iqr12 = 8;
  const q12Correct = `$${iqr12}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Cho mẫu số liệu đã sắp xếp: $${arr12.join(';\\; ')}$. Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu này bằng:`,
    correct: q12Correct,
    wrongs: [`$15$`, `$6$`, `$10$`],
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Với $9$ số, trung vị là số thứ $5$ ($${arr12[4]}$). Nửa dưới gồm $4$ số đầu có $Q_1 = \\dfrac{${arr12[1]} + ${arr12[2]}}{2} = ${fmtNum(q1Stat12, 1)}$; nửa trên có $Q_3 = \\dfrac{${arr12[6]} + ${arr12[7]}}{2} = ${fmtNum(q3Stat12, 1)}$.\n**Bước 2:** $\\Delta_Q = Q_3 - Q_1 = ${fmtNum(q3Stat12, 1)} - ${fmtNum(q1Stat12, 1)} = ${iqr12}$.`,
  });

  // TF1 (C1-C3): Triangle / Set review
  const tfSide1 = 4 + (idx % 4);
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c3',
    lesson: 'Ôn tập Hệ thức lượng & Tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác đều $ABC$ cạnh $a = ${tfSide1}$ và tập hợp $T = \\{x \\in \\mathbb{N} \\mid 1 \\le x \\le ${tfSide1}\\}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Tập hợp $T$ có đúng $${tfSide1}$ phần tử.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ bằng $\\dfrac{${tfSide1 * tfSide1}\\sqrt{3}}{4}$.`, isTrue: true },
      { text: `Tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${fmtNum((tfSide1 * tfSide1) / 2, 1)}$.`, isTrue: true },
      { text: `Chiều cao tam giác $ABC$ bằng $${tfSide1}\\sqrt{3}$.`, isTrue: false }, // a*sqrt(3)/2
    ],
    explanation: `**Bước 1:** Kiểm tra từng ý:\n(a) $T = \\{1; \\dots; ${tfSide1}\\}$ có $${tfSide1}$ phần tử (Đúng).\n(b) $S = \\dfrac{a^2\\sqrt{3}}{4} = \\dfrac{${tfSide1 * tfSide1}\\sqrt{3}}{4}$ (Đúng).\n(c) $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${tfSide1}^2\\cos 60^\\circ = ${fmtNum((tfSide1 * tfSide1) / 2, 1)}$ (Đúng).\n(d) Sai vì chiều cao $h = \\dfrac{a\\sqrt{3}}{2} = ${fmtNum(tfSide1 / 2, 1)}\\sqrt{3}$.`,
  });

  // TF2 (C4): Parallelogram vectors with visual diagram
  const sideP1 = 5 + (idx % 3);
  const sideP2 = 7 + (idx % 4);
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 8–9. Tổng hiệu và tích một số với vectơ',
    difficulty: 'van-dung',
    prompt: `Cho hình bình hành $ABCD$ có tâm $O$, cạnh $AB = ${sideP1}$, $AD = ${sideP2}$ (như hình vẽ) và $M$ là trung điểm của cạnh $BC$. Xét tính đúng, sai của các khẳng định sau:`,
    diagram: {
      kind: 'quadrilateral',
      shape: 'parallelogram',
      caption: `Hình bình hành ABCD tâm O`,
      vertices: ['A', 'B', 'C', 'D'],
      sideLabels: [`${sideP1}`, undefined, undefined, `${sideP2}`],
      centerLabel: 'O',
    },
    statements: [
      { text: `$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.`, isTrue: true },
      { text: `$\\overrightarrow{OA} + \\overrightarrow{OC} = \\vec{0}$.`, isTrue: true },
      { text: `$\\overrightarrow{AM} = \\overrightarrow{AB} + \\dfrac{1}{2}\\overrightarrow{AD}$.`, isTrue: true },
      { text: `$|\\overrightarrow{AB} - \\overrightarrow{CD}| = 0$.`, isTrue: false }, // AB - CD = AB + DC = 2 AB != 0
    ],
    explanation: `**Bước 1:** Xét tính chất hình bình hành:\n(a) Quy tắc hình bình hành: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$ (Đúng).\n(b) $O$ là trung điểm $AC$ nên $\\overrightarrow{OA} + \\overrightarrow{OC} = \\vec{0}$ (Đúng).\n(c) $\\overrightarrow{AM} = \\overrightarrow{AB} + \\overrightarrow{BM} = \\overrightarrow{AB} + \\dfrac{1}{2}\\overrightarrow{AD}$ (Đúng).\n(d) Sai vì $\\overrightarrow{CD} = -\\overrightarrow{AB}$, nên $\\overrightarrow{AB} - \\overrightarrow{CD} = 2\\overrightarrow{AB}$ có độ lớn $2\\cdot ${sideP1} = ${2 * sideP1} \\ne 0$.`,
  });

  // TF3 (C4): Coordinate Oxy points & vectors with diagram
  const oX = 2 + (idx % 3);
  const oY = 3 + (idx % 3);
  // A(0, 0), B(oX, 0), C(0, oY)
  const lenSq3 = oX * oX + oY * oY;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10–11. Tọa độ và Tích vô hướng',
    difficulty: 'van-dung',
    prompt: `Trong mặt phẳng $Oxy$, cho $O(0; 0)$, $B(${oX}; 0)$ và $C(0; ${oY})$ (như hình vẽ). Xét tính đúng, sai của các khẳng định sau:`,
    diagram: {
      kind: 'coord-vectors',
      caption: `Tam giác vuông OBC trên mặt phẳng tọa độ Oxy`,
      xMin: -1,
      xMax: oX + 2,
      yMin: -1,
      yMax: oY + 2,
      points: [
        { x: oX, y: 0, label: `B(${oX};0)` },
        { x: 0, y: oY, label: `C(0;${oY})` },
      ],
      vectors: [
        { from: [0, 0], to: [oX, 0], label: 'OB', color: 'blue' },
        { from: [0, 0], to: [0, oY], label: 'OC', color: 'emerald' },
      ],
    },
    statements: [
      { text: `$\\overrightarrow{OB} \\cdot \\overrightarrow{OC} = 0$.`, isTrue: true },
      { text: `Tọa độ vectơ $\\overrightarrow{BC} = (-${oX}; ${oY})$.`, isTrue: true },
      { text: `Điểm $D(${oX}; ${oY})$ làm cho $OBDC$ là hình chữ nhật.`, isTrue: true },
      { text: `Độ dài đoạn $BC$ bằng $${lenSq3}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Xét trên hệ tọa độ:\n(a) $\\overrightarrow{OB}\\cdot\\overrightarrow{OC} = ${oX}\\cdot 0 + 0\\cdot ${oY} = 0$ (Đúng).\n(b) $\\overrightarrow{BC} = C - B = (-${oX}; ${oY})$ (Đúng).\n(c) $\\overrightarrow{OB} = \\overrightarrow{CD} = (${oX};0)$ và $\\widehat{O} = 90^\\circ$ nên $OBDC$ là hình chữ nhật (Đúng).\n(d) Sai vì $BC = \\sqrt{${oX}^2 + ${oY}^2} = \\sqrt{${lenSq3}}$.`,
  });

  // TF4 (C5): Symmetric frequency chart with mean, median, variance
  const shift4 = idx % 4;
  const xVals4 = [4 + shift4, 6 + shift4, 8 + shift4, 10 + shift4, 12 + shift4];
  const freqs4 = [2, 5, 6, 5, 2]; // N = 20, symmetric around 8 + shift4
  const mean4Tf = 8 + shift4;
  // Var = [2*16 + 5*4 + 6*0 + 5*4 + 2*16] / 20 = (32 + 20 + 0 + 20 + 32)/20 = 104/20 = 5.2
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13–14. Thống kê mô tả',
    difficulty: 'van-dung',
    prompt: `Cho biểu đồ cột ghi lại kết quả điểm của $20$ học sinh (giá trị lần lượt là $${xVals4.join('; ')}$ tương ứng với các cột tần số $2; 5; 6; 5; 2$). Xét tính đúng, sai của các khẳng định:`,
    diagram: {
      kind: 'freq-chart',
      caption: 'Biểu đồ tần số điểm của 20 học sinh',
      xLabel: 'Điểm',
      yLabel: 'Tần số',
      bars: xVals4.map((x, k) => ({ label: `${x}`, value: freqs4[k] })),
    },
    statements: [
      { text: `Số trung bình cộng của mẫu số liệu là $\\bar{x} = ${mean4Tf}$.`, isTrue: true },
      { text: `Trung vị và mốt của mẫu số liệu đều bằng $${mean4Tf}$.`, isTrue: true },
      { text: `Phương sai của mẫu số liệu bằng $s^2 = 5{,}2$.`, isTrue: true },
      { text: `Khoảng biến thiên của mẫu số liệu bằng $10$.`, isTrue: false }, // 12 - 4 = 8
    ],
    explanation: `**Bước 1:** Do bảng tần số đối xứng quanh giá trị giữa $${mean4Tf}$ nên $\\bar{x} = M_e = M_o = ${mean4Tf}$ (ý a, b đúng).\n**Bước 2:** $s^2 = \\dfrac{2(-4)^2 + 5(-2)^2 + 6\\cdot 0 + 5\\cdot 2^2 + 2\\cdot 4^2}{20} = \\dfrac{104}{20} = 5{,}2$ (ý c đúng).\n**Bước 3:** Khoảng biến thiên $R = ${xVals4[4]} - ${xVals4[0]} = 8$ (ý d sai).`,
  });

  // Short 1 (C4): Dot product of 2 coordinate vectors
  const u1S = 2 + idx;
  const u2S = -3 + (idx % 3);
  const v1S = 4 - (idx % 2);
  const v2S = 5 + idx;
  const dotS1 = u1S * v1S + u2S * v2S;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng $Oxy$, tính tích vô hướng $\\vec{u}\\cdot\\vec{v}$ của hai vectơ $\\vec{u} = (${u1S}; ${u2S})$ và $\\vec{v} = (${v1S}; ${v2S})$.`,
    value: dotS1,
    maxDecimals: 0,
    explanation: `**Bước 1:** Áp dụng công thức $\\vec{u}\\cdot\\vec{v} = x_1 x_2 + y_1 y_2$.\n**Bước 2:** $\\vec{u}\\cdot\\vec{v} = ${u1S}\\cdot ${v1S} + (${u2S})\\cdot ${v2S} = ${u1S * v1S} + (${u2S * v2S}) = ${dotS1}$.`,
  });

  // Short 2 (C4): Length of vector sum |a + b| at 120° angle
  // |a| = 5 + idx, |b| = 3 + idx -> |a + b| = sqrt(a^2 + b^2 - ab)
  const la2 = 5 + idx;
  const lb2 = 3 + idx;
  const sumSq2 = la2 * la2 + lb2 * lb2 - la2 * lb2;
  const lenSum2 = Math.sqrt(sumSq2);
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng',
    difficulty: 'thong-hieu',
    prompt: `Cho hai vectơ $\\vec{a}, \\vec{b}$ có độ dài $|\\vec{a}| = ${la2}$, $|\\vec{b}| = ${lb2}$ và góc giữa chúng bằng $120^\\circ$. Tính độ dài $|\\vec{a} + \\vec{b}|$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(lenSum2 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `**Bước 1:** Bình phương độ dài: $|\\vec{a}+\\vec{b}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 + 2|\\vec{a}||\\vec{b}|\\cos 120^\\circ$.\n**Bước 2:** Thay số với $\\cos 120^\\circ = -\\dfrac{1}{2}$: $|\\vec{a}+\\vec{b}|^2 = ${la2}^2 + ${lb2}^2 - ${la2}\\cdot ${lb2} = ${sumSq2} \\Rightarrow |\\vec{a}+\\vec{b}| = \\sqrt{${sumSq2}} \\approx ${fmtNum(lenSum2, 2)}$.`,
  });

  // Short 3 (C4): Coordinate of parallelogram vertex D
  const paX = 1 + (idx % 3);
  const paY = 2 + (idx % 2);
  const pbX = 5 + (idx % 4);
  const pbY = 3 + (idx % 3);
  const pcX = 4 + (idx % 3);
  const pcY = 7 + (idx % 2);
  const pdX = paX + pcX - pbX;
  const pdY = paY + pcY - pbY;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, cho $A(${paX}; ${paY})$, $B(${pbX}; ${pbY})$, $C(${pcX}; ${pcY})$. Biết $ABCD$ là hình bình hành, tính hoành độ $x_D$ của đỉnh $D$.`,
    diagram: {
      kind: 'quadrilateral',
      shape: 'parallelogram',
      caption: 'Hình bình hành ABCD trong mặt phẳng Oxy',
      vertices: ['A', 'B', 'C', 'D'],
    },
    value: pdX,
    maxDecimals: 0,
    explanation: `**Bước 1:** $ABCD$ là hình bình hành khi và chỉ khi $\\overrightarrow{AB} = \\overrightarrow{DC} \\Leftrightarrow x_B - x_A = x_C - x_D$.\n**Bước 2:** Suy ra $x_D = x_A + x_C - x_B = ${paX} + ${pcX} - ${pbX} = ${pdX}$ (và $y_D = ${pdY}$).`,
  });

  // Short 4 (C5): Weighted mean of asymmetric frequency chart
  const fS4 = [
    [2, 4, 8, 4, 2],
    [1, 5, 7, 5, 2],
    [3, 4, 6, 4, 3],
    [2, 6, 5, 5, 2],
    [1, 4, 9, 4, 2],
  ][idx % 5];
  const xS4 = [5, 6, 7, 8, 9];
  const sumS4 = xS4.reduce((s, v, k) => s + v * fS4[k], 0);
  const meanS4 = sumS4 / 20;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Số trung bình của mẫu số liệu',
    difficulty: 'nhan-biet',
    prompt: `Từ biểu đồ cột điểm số của $20$ học sinh (như hình vẽ), hãy tính điểm trung bình cộng $\\bar{x}$ của lớp (làm tròn đến hàng phần trăm).`,
    diagram: {
      kind: 'freq-chart',
      caption: 'Biểu đồ tần số điểm của 20 học sinh',
      xLabel: 'Điểm',
      yLabel: 'Số HS',
      bars: xS4.map((v, k) => ({ label: `${v}`, value: fS4[k] })),
    },
    value: Math.round(meanS4 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `**Bước 1:** Tổng điểm của $20$ học sinh là $\\sum n_i x_i = ${xS4.map((v, k) => `${v}\\cdot ${fS4[k]}`).join(' + ')} = ${sumS4}$.\n**Bước 2:** Điểm trung bình $\\bar{x} = \\dfrac{${sumS4}}{20} = ${fmtNum(meanS4, 2)}$.`,
  });

  // Short 5 (C5): Standard deviation of 5 symmetric data points
  const cMid5 = 12 + idx;
  const step5 = 2 + (idx % 2);
  const arrS5 = [cMid5 - 2 * step5, cMid5 - step5, cMid5, cMid5 + step5, cMid5 + 2 * step5];
  const varS5 = 2 * step5 * step5;
  const stdS5 = Math.sqrt(varS5);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Độ lệch chuẩn',
    difficulty: 'thong-hieu',
    prompt: `Tính độ lệch chuẩn $s$ của mẫu số liệu sau: $${arrS5.join(';\\; ')}$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(stdS5 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `**Bước 1:** Số trung bình $\\bar{x} = ${cMid5}$.\n**Bước 2:** Phương sai $s^2 = \\dfrac{(-${2 * step5})^2 + (-${step5})^2 + 0 + ${step5}^2 + ${2 * step5}^2}{5} = ${varS5}$.\n**Bước 3:** Độ lệch chuẩn $s = \\sqrt{${varS5}} \\approx ${fmtNum(stdS5, 2)}$.`,
  });

  // Short 6 (C3 review): Area of triangle with 2 sides + angle 60° or median
  const rSide1 = 6 + (idx % 3) * 2;
  const rSide2 = 8 + (idx % 2) * 2;
  // Angle = 30° -> S = 0.5 * a * b * 0.5 = ab / 4
  const areaS6 = (rSide1 * rSide2) / 4;
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Diện tích tam giác',
    difficulty: 'nhan-biet',
    prompt: `Cho tam giác $ABC$ có $AB = ${rSide1}\\text{ cm}$, $AC = ${rSide2}\\text{ cm}$ và $\\widehat{BAC} = 30^\\circ$. Tính diện tích tam giác $ABC$ (đơn vị $\\text{cm}^2$).`,
    diagram: {
      kind: 'triangle',
      caption: `Tam giác ABC có AB = ${rSide1} cm, AC = ${rSide2} cm, góc A = 30°`,
      vertices: ['A', 'B', 'C'],
      sides: [`${rSide1}`, `${rSide2}`],
      angles: ['30°'],
    },
    value: areaS6,
    maxDecimals: 1,
    unit: 'cm^2',
    explanation: `**Bước 1:** Áp dụng công thức $S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin A$.\n**Bước 2:** Thay số: $S = \\dfrac{1}{2}\\cdot ${rSide1}\\cdot ${rSide2}\\cdot\\sin 30^\\circ = \\dfrac{1}{2}\\cdot ${rSide1 * rSide2}\\cdot \\dfrac{1}{2} = ${fmtNum(areaS6, 1)}\\text{ cm}^2$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12], idx + 2201),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 2251),
  ];

  return {
    id: examId,
    code: `TOAN10-CK1-${num}`,
    title: EXAM_TITLES[idx],
    subject: 'toan',
    term: 'ck1',
    category: 'toan-ck1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
    sourceNote: 'Bộ đề trực quan có hệ trục Oxy, hình học & biểu đồ thống kê (SGK KNTT Toán 10 Tập 1, Ch.I–V).',
    questions,
  };
});
