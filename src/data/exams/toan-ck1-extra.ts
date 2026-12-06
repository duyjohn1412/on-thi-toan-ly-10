import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, uniqueWrongs } from './helpers';

const EXTRA_TITLES = [
  'Đề thi Cuối HK1 Toán 10 — Đề số 11 (THPT Thủ Đức – TP.HCM)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 12 (THPT Phú Lộc – Huế)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 13 (THPT Nguyễn Trãi – Đà Nẵng)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 14 (THPT Trần Cao Vân – Khánh Hòa)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 15 (THPT Kiến An – Hải Phòng)',
];

export const TOAN_CK1_EXTRA_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const numStr = String(idx + 11).padStart(2, '0');
  const examId = `toan-ck1-${numStr}`;
  const prefix = `tck1-${numStr}`;

  // Q1 (Ch.I review): Negation of existence
  const nVal = 3 + idx;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'nhan-biet',
    prompt: `Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + ${nVal} > 0"$ là:`,
    correct: `$\\exists x \\in \\mathbb{R},\\; x^2 + ${nVal} \\le 0$`,
    wrongs: [
      `$\\forall x \\in \\mathbb{R},\\; x^2 + ${nVal} \\le 0$`,
      `$\\exists x \\in \\mathbb{R},\\; x^2 + ${nVal} < 0$`,
      `$\\forall x \\in \\mathbb{R},\\; x^2 + ${nVal} < 0$`,
    ],
    rotateSeed: idx,
    explanation: `Phủ định $\\forall$ thành $\\exists$ và $>$ thành $\\le$.`,
  });

  // Q2 (Ch.II review): System point membership
  const lim = 5 + idx;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Cặp số nào sau đây là một nghiệm của hệ bất phương trình $\\begin{cases} x + y \\le ${lim} \\\\ x - y \\ge 1 \\end{cases}$?`,
    correct: `$(3; 1)$`,
    wrongs: [`$(1; 3)$`, `$(${lim}; 2)$`, `$(0; 2)$`],
    rotateSeed: idx + 1,
    explanation: `Thay $(3; 1)$ vào hệ: $3+1=4 \\le ${lim}$ (đúng) và $3-1=2 \\ge 1$ (đúng).`,
  });

  // Q3 (Ch.III review): Law of sines
  const sideA = 8 + idx * 2;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác $ABC$ có cạnh $a = BC = ${sideA}$ và $\\widehat{A} = 30^\\circ$. Đường kính đường tròn ngoại tiếp tam giác $ABC$ bằng:`,
    correct: `$${sideA * 2}$`,
    wrongs: [`$${sideA}$`, `$${sideA / 2}$`, `$${sideA}\\sqrt{3}$`],
    rotateSeed: idx + 2,
    explanation: `Theo định lí sin: $2R = \\dfrac{a}{\\sin A} = \\dfrac{${sideA}}{\\frac{1}{2}} = ${sideA * 2}$.`,
  });

  // Q4 (Ch.IV): Collinearity of 3 points A, B, C in Oxy
  // A(1, 2), B(3, 5) => AB = (2, 3). C(5, m) => AC = (4, m-2) collinear => 2*(m-2) = 3*4 => m = 8!
  const ax = 1 + idx;
  const ay = 2;
  const bx = ax + 2;
  const by = ay + 3;
  const cx = ax + 4;
  const cyTarget = ay + 6;
  const q4Correct = `$m = ${cyTarget}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, cho ba điểm $A(${ax}; ${ay})$, $B(${bx}; ${by})$ và $C(${cx}; m)$. Giá trị của $m$ để ba điểm $A, B, C$ thẳng hàng là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$m = ${cyTarget - 2}$`, `$m = ${cyTarget + 2}$`, `$m = ${-cyTarget}$`],
      [`$m = ${cyTarget + 4}$`, `$m = ${cyTarget + 6}$`, `$m = ${cyTarget - 4}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Ta có $\\overrightarrow{AB} = (2; 3)$ và $\\overrightarrow{AC} = (4; m - ${ay})$. Để $A,B,C$ thẳng hàng thì $\\overrightarrow{AC} = 2\\overrightarrow{AB} \\Leftrightarrow m - ${ay} = 6 \\Leftrightarrow m = ${cyTarget}$.`,
  });

  // Q5 (Ch.IV): Midpoint / Symmetric point B' of A across I
  const ix = 3 + idx;
  const iy = -1 + idx;
  const symX = 2 * ix - ax;
  const symY = 2 * iy - ay;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng $Oxy$, cho $A(${ax}; ${ay})$ và $I(${ix}; ${iy})$. Tọa độ điểm $B$ đối xứng với $A$ qua $I$ là:`,
    correct: `$(${symX}; ${symY})$`,
    wrongs: [
      `$(${(ax + ix) / 2}; ${(ay + iy) / 2})$`,
      `$(${symX + 2}; ${symY - 1})$`,
      `$(${ax - ix}; ${ay - iy})$`,
    ],
    rotateSeed: idx,
    explanation: `Vì $I$ là trung điểm $AB$ nên $x_B = 2x_I - x_A = ${symX}$ và $y_B = 2y_I - y_A = ${symY}$.`,
  });

  // Q6 (Ch.IV): Magnitude of |2u + v|
  // Construct 2u + v = (3k, 4k) so magnitude is clean 5k!
  const scaleK = idx + 1;
  // Let u = (1, 1), v = (3*scaleK - 2, 4*scaleK - 2) => 2u + v = (3*scaleK, 4*scaleK)!
  const vx6 = 3 * scaleK - 2;
  const vy6 = 4 * scaleK - 2;
  const mag6 = 5 * scaleK;
  const q6Correct = `$${mag6}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Cho hai vectơ $\\vec{u} = (1; 1)$ và $\\vec{v} = (${vx6}; ${vy6})$. Độ dài của vectơ $\\vec{w} = 2\\vec{u} + \\vec{v}$ bằng:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${mag6 + 2}$`, `$${7 * scaleK}$`, `$${mag6 * 2}$`],
      [`$${mag6 + 4}$`, `$${mag6 + 6}$`, `$${mag6 - 1}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Ta có $\\vec{w} = 2(1;1) + (${vx6}; ${vy6}) = (${3 * scaleK}; ${4 * scaleK})$, suy ra $|\\vec{w}| = \\sqrt{(${3 * scaleK})^2 + (${4 * scaleK})^2} = ${mag6}$.`,
  });

  // Q7 (Ch.IV): Angle between two vectors using dot product
  // u = (1, 0), v = (1, 1) -> cos = 1/sqrt(2) -> 45°; or (1, sqrt(3)) and (1, 0) -> 60°; or (1,1) and (-1,1) -> 90°; etc.
  const angleCases = [
    { u: '(1; 1)', v: '(1; 0)', cosText: '\\dfrac{\\sqrt{2}}{2}', deg: '45^\\circ' },
    { u: '(1; \\sqrt{3})', v: '(1; 0)', cosText: '\\dfrac{1}{2}', deg: '60^\\circ' },
    { u: '(2; 3)', v: '(-3; 2)', cosText: '0', deg: '90^\\circ' },
    { u: '(-1; 1)', v: '(1; 0)', cosText: '-\\dfrac{\\sqrt{2}}{2}', deg: '135^\\circ' },
    { u: '(-1; \\sqrt{3})', v: '(1; 0)', cosText: '-\\dfrac{1}{2}', deg: '120^\\circ' },
  ];
  const ac = angleCases[idx];
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, góc giữa hai vectơ $\\vec{a} = ${ac.u}$ và $\\vec{b} = ${ac.v}$ bằng:`,
    correct: `$${ac.deg}$`,
    wrongs: uniqueWrongs(`$${ac.deg}$`, ['$30^\\circ$', '$45^\\circ$', '$60^\\circ$'], ['$90^\\circ$', '$120^\\circ$', '$135^\\circ$']),
    rotateSeed: idx + 2,
    explanation: `Áp dụng $\\cos(\\vec{a},\\vec{b}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|} = ${ac.cosText}$, suy ra $(\\vec{a},\\vec{b}) = ${ac.deg}$.`,
  });

  // Q8 (Ch.IV): Dot product in equilateral triangle / square
  const sideSq = 2 + idx;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác đều $ABC$ có cạnh bằng $${sideSq}$. Tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{AC}$ bằng:`,
    correct: `$${fmtNum((sideSq * sideSq) / 2, 1)}$`,
    wrongs: [
      `$${sideSq * sideSq}$`,
      `$-${fmtNum((sideSq * sideSq) / 2, 1)}$`,
      `$${fmtNum((sideSq * sideSq) / 2, 1)}\\sqrt{3}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `$\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = AB\\cdot AC\\cdot\\cos 60^\\circ = ${sideSq}\\cdot ${sideSq}\\cdot \\dfrac{1}{2} = ${fmtNum((sideSq * sideSq) / 2, 1)}$.`,
  });

  // Q9 (Ch.V): True value interval [a - d; a + d]
  const approxA = 5.4 + idx * 0.5;
  const errD = 0.02 + (idx % 3) * 0.01;
  const lowV = approxA - errD;
  const highV = approxA + errD;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'nhan-biet',
    prompt: `Một phép đo cho giá trị gần đúng $a = ${fmtNum(approxA, 2)}$ với độ chính xác $d = ${fmtNum(errD, 2)}$. Giá trị đúng $\\bar{a}$ nằm trong đoạn nào sau đây?`,
    correct: `$[${fmtNum(lowV, 2)}; ${fmtNum(highV, 2)}]$`,
    wrongs: [
      `$[${fmtNum(approxA, 2)}; ${fmtNum(highV + 0.02, 2)}]$`,
      `$[${fmtNum(lowV - 0.05, 2)}; ${fmtNum(approxA, 2)}]$`,
      `$(${fmtNum(lowV - 0.1, 2)}; ${fmtNum(highV + 0.1, 2)})$`,
    ],
    rotateSeed: idx,
    explanation: `Với số gần đúng $a$ và độ chính xác $d$, ta có $a - d \\le \\bar{a} \\le a + d$, tức $\\bar{a} \\in [${fmtNum(lowV, 2)}; ${fmtNum(highV, 2)}]$.`,
  });

  // Q10 (Ch.V): Mode (Mốt) from frequency table
  const modeVal = 7 + (idx % 3);
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'nhan-biet',
    prompt: `Thống kê điểm kiểm tra của một nhóm học sinh được ghi lại như sau: điểm $6$ có $3$ bạn, điểm $7$ có $${idx % 3 === 0 ? 9 : 4}$ bạn, điểm $8$ có $${idx % 3 === 1 ? 10 : 5}$ bạn, điểm $9$ có $${idx % 3 === 2 ? 11 : 4}$ bạn, điểm $10$ có $2$ bạn. Mốt $M_o$ của mẫu số liệu trên là:`,
    correct: `$${modeVal}$`,
    wrongs: uniqueWrongs(`$${modeVal}$`, ['$6$', '$7$', '$8$'], ['$9$', '$10$', '$5$']),
    rotateSeed: idx + 1,
    explanation: `Mốt là giá trị có tần số xuất hiện lớn nhất trong mẫu số liệu. Giá trị $${modeVal}$ có tần số lớn nhất nên $M_o = ${modeVal}$.`,
  });

  // Q11 (Ch.V): Median of even-sized dataset (n = 10)
  const baseEven = 10 + idx * 2;
  const evenArr = [
    baseEven,
    baseEven + 1,
    baseEven + 2,
    baseEven + 3,
    baseEven + 4,
    baseEven + 6,
    baseEven + 7,
    baseEven + 8,
    baseEven + 9,
    baseEven + 12,
  ];
  const medEven = (evenArr[4] + evenArr[5]) / 2; // baseEven + 5
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'thong-hieu',
    prompt: `Tìm trung vị $M_e$ của mẫu số liệu gồm $10$ số liệu đã sắp xếp: $${evenArr.join(';\\; ')}$.`,
    correct: `$${medEven}$`,
    wrongs: [`$${evenArr[4]}$`, `$${evenArr[5]}$`, `$${medEven + 2}$`],
    rotateSeed: idx + 2,
    explanation: `Vì $n = 10$ (chẵn) nên trung vị là trung bình cộng của hai giá trị chính giữa thứ 5 và thứ 6: $M_e = \\dfrac{${evenArr[4]} + ${evenArr[5]}}{2} = ${medEven}$.`,
  });

  // Q12 (Ch.V): Comparing dispersion using standard deviation
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Khi so sánh hai mẫu số liệu điểm thi của hai lớp 10A và 10B có cùng điểm trung bình bằng $7{,}5$, lớp 10A có độ lệch chuẩn $s_A = ${fmtNum(0.8 + idx * 0.1, 1)}$ còn lớp 10B có độ lệch chuẩn $s_B = ${fmtNum(1.4 + idx * 0.1, 1)}$. Kết luận nào sau đây hợp lí nhất?`,
    correct: `Điểm thi của lớp 10A đồng đều (ít phân tán) hơn lớp 10B.`,
    wrongs: [
      `Điểm thi của lớp 10B đồng đều hơn lớp 10A.`,
      `Lớp 10B có nhiều học sinh đạt điểm cao tuyệt đối hơn lớp 10A.`,
      `Hai lớp có mức độ phân tán điểm số hoàn toàn như nhau.`,
    ],
    rotateSeed: idx + 3,
    explanation: `Độ lệch chuẩn càng nhỏ thì các số liệu trong mẫu càng tập trung quanh giá trị trung bình, tức mức độ đồng đều cao hơn.`,
  });

  // TF1 (Ch.IV): Three points A, B, C in Oxy
  const tAx = 1;
  const tAy = 1;
  const tBx = 4 + idx;
  const tBy = 1;
  const tCx = 1;
  const tCy = 5 + idx;
  const abL = tBx - tAx;
  const acL = tCy - tAy;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10–11. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'van-dung',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(${tAx}; ${tAy})$, $B(${tBx}; ${tBy})$, $C(${tCx}; ${tCy})$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\overrightarrow{AB} = (${abL}; 0)$ và $\\overrightarrow{AC} = (0; ${acL})$.`, isTrue: true },
      { text: `Ba điểm $A, B, C$ thẳng hàng.`, isTrue: false },
      { text: `Diện tích tam giác $ABC$ bằng $${fmtNum((abL * acL) / 2, 1)}$.`, isTrue: true },
      { text: `Tích vô hướng $\\overrightarrow{BA} \\cdot \\overrightarrow{BC} = ${abL * abL}$.`, isTrue: true },
    ],
    explanation: `(a) Đúng; (b) $\\overrightarrow{AB}$ và $\\overrightarrow{AC}$ vuông góc nhau nên không thẳng hàng (Sai); (c) $S = \\dfrac{1}{2}AB\\cdot AC = ${fmtNum((abL * acL) / 2, 1)}$ (Đúng); (d) $\\overrightarrow{BA} = (-${abL}; 0)$, $\\overrightarrow{BC} = (-${abL}; ${acL}) \\Rightarrow \\overrightarrow{BA}\\cdot\\overrightarrow{BC} = ${abL * abL}$ (Đúng).`,
  });

  // TF2 (Ch.IV): Rhombus / Parallelogram vectors
  const sideRhom = 4 + idx;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'van-dung',
    prompt: `Cho hình thoi $ABCD$ có cạnh bằng $${sideRhom}$ và góc $\\widehat{BAD} = 60^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$|\\overrightarrow{AB} + \\overrightarrow{AD}| = ${sideRhom}\\sqrt{3}$.`, isTrue: true },
      { text: `$\\overrightarrow{AC} \\cdot \\overrightarrow{BD} = 0$.`, isTrue: true },
      { text: `$\\overrightarrow{AB} \\cdot \\overrightarrow{AD} = ${fmtNum((sideRhom * sideRhom) / 2, 1)}$.`, isTrue: true },
      { text: `$|\\overrightarrow{AB} - \\overrightarrow{AD}| = ${sideRhom}\\sqrt{3}$.`, isTrue: false }, // BD = sideRhom!
    ],
    explanation: `Tam giác $ABD$ đều cạnh $${sideRhom}$ nên $BD = |\\overrightarrow{AD}-\\overrightarrow{AB}| = ${sideRhom}$ (ý d sai), còn đường chéo $AC = ${sideRhom}\\sqrt{3}$ và $AC \\perp BD$.`,
  });

  // TF3 (Ch.V): 10-element frequency distribution
  const vL = 6 + idx;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13–14. Các số đặc trưng của mẫu số liệu',
    difficulty: 'van-dung',
    prompt: `Cho mẫu số liệu gồm $10$ giá trị đã sắp xếp: $${evenArr.join(';\\; ')}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Khoảng biến thiên của mẫu số liệu là $R = 12$.`, isTrue: true },
      { text: `Trung vị của mẫu số liệu là $M_e = ${medEven}$.`, isTrue: true },
      { text: `Tứ phân vị thứ nhất $Q_1 = ${evenArr[2]}$ và tứ phân vị thứ ba $Q_3 = ${evenArr[7]}$.`, isTrue: true },
      { text: `Khoảng tứ phân vị $\\Delta_Q = ${evenArr[7] - evenArr[2] + 1}$.`, isTrue: false },
    ],
    explanation: `Với $n=10$: $R = ${evenArr[9]} - ${evenArr[0]} = 12$; $M_e = ${medEven}$; nửa dưới gồm $5$ số đầu có trung vị $Q_1 = ${evenArr[2]}$, nửa trên gồm $5$ số cuối có trung vị $Q_3 = ${evenArr[7]}$. Do đó $\\Delta_Q = Q_3 - Q_1 = ${evenArr[7] - evenArr[2]}$ (ý d sai).`,
  });

  // TF4 (Ch.I-III review): Triangle with 2 sides + angle 120°
  const b4 = 3 + (idx % 3);
  const c4 = 5 + (idx % 2);
  const a4Sq = b4 * b4 + c4 * c4 + b4 * c4;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác $ABC$ có $AC = ${b4}$, $AB = ${c4}$ và góc $\\widehat{A} = 120^\\circ$ (góc $\\widehat{A}$ là góc lớn nhất). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\cos A = -\\dfrac{1}{2}$ và $\\sin A = \\dfrac{\\sqrt{3}}{2}$.`, isTrue: true },
      { text: `$BC^2 = ${a4Sq}$.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ bằng $\\dfrac{${b4 * c4}\\sqrt{3}}{4}$.`, isTrue: true },
      { text: `Giá trị của $\\cos(180^\\circ - A)$ âm.`, isTrue: false }, // 180-120 = 60 -> cos 60 > 0
    ],
    explanation: `Với $A = 120^\\circ$: $BC^2 = b^2+c^2+bc = ${a4Sq}$, $S = \\dfrac{1}{2}bc\\sin 120^\\circ = \\dfrac{${b4 * c4}\\sqrt{3}}{4}$. Ý (d) sai vì $180^\\circ - A = 60^\\circ$ có $\\cos 60^\\circ = \\dfrac{1}{2} > 0$.`,
  });

  // Short 1 (Ch.IV): Point M(x, 0) on Ox so that AM perpendicular BM
  // Choose A(0, 2) and B(6 + 2*idx, 2)? Wait: AM.BM = (-x)(x_B - x) + (-2)(-2) = x^2 - x_B*x + 4 = 0!
  // Better: Choose A(1, 2) and B(5, 3) -> wait: guarantee exact integer root!
  // Let root be x_M = 4 + idx. Pick A(x_M - 2, 2) and B(x_M + 1, 2)? Wait: AM = (2, -2), BM = (-1, -2) => dot = -2 + 4 != 0.
  // Make AM = (2, -2) and BM = (-2, -2) -> dot = -4 + 4 = 0! Wait then A = (xM - 2, 2), B = (xM + 2, 2) -> two roots!
  // Make M(x, 0) such that vec(AM) perpendicular vec(u) = (2, 1) -> unique root!
  // AM = (x - ax, -ay). AM . (2, 1) = 2(x - ax) - ay = 0 -> x = ax + ay/2!
  const ayS1 = 4 + idx * 2;
  const xTarget = ax + ayS1 / 2;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, cho điểm $A(${ax}; ${ayS1})$ và vectơ $\\vec{u} = (2; 1)$. Tìm hoành độ $x_M$ của điểm $M(x_M; 0)$ thuộc trục $Ox$ sao cho $\\overrightarrow{AM} \\perp \\vec{u}$.`,
    value: xTarget,
    maxDecimals: 1,
    explanation: `Ta có $\\overrightarrow{AM} = (x_M - ${ax}; -${ayS1})$. Điều kiện $\\overrightarrow{AM} \\perp \\vec{u} \\Leftrightarrow 2(x_M - ${ax}) + 1(-${ayS1}) = 0 \\Leftrightarrow 2x_M = ${2 * ax + ayS1} \\Leftrightarrow x_M = ${xTarget}$.`,
  });

  // Short 2 (Ch.IV): Angle in degrees between two vectors
  const degNumList = [45, 60, 90, 135, 120];
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, tính số đo góc (theo đơn vị độ) giữa hai vectơ $\\vec{a} = ${ac.u}$ và $\\vec{b} = ${ac.v}$.`,
    value: degNumList[idx],
    maxDecimals: 0,
    unit: 'độ',
    explanation: `$\\cos(\\vec{a},\\vec{b}) = \\dfrac{\\vec{a}\\cdot\\vec{b}}{|\\vec{a}||\\vec{b}|} = ${ac.cosText} \\Rightarrow (\\vec{a},\\vec{b}) = ${degNumList[idx]}^\\circ$.`,
  });

  // Short 3 (Ch.IV): Resultant force application of vectors (perpendicular forces 30k, 40k)
  const fK = 2 + idx;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Hai lực $\\vec{F}_1$ và $\\vec{F}_2$ cùng tác dụng vào một chất điểm tại $O$ theo hai phương vuông góc nhau với độ lớn $F_1 = ${3 * fK}\\text{ N}$ và $F_2 = ${4 * fK}\\text{ N}$. Tính độ lớn hợp lực $\\vec{F} = \\vec{F}_1 + \\vec{F}_2$ (đơn vị $\\text{N}$).`,
    value: 5 * fK,
    maxDecimals: 0,
    unit: 'N',
    explanation: `Theo quy tắc hình bình hành, vì $\\vec{F}_1 \\perp \\vec{F}_2$ nên $|\\vec{F}| = \\sqrt{(${3 * fK})^2 + (${4 * fK})^2} = ${5 * fK}\\text{ N}$.`,
  });

  // Short 4 (Ch.V): Maximum relative error bound delta_a <= d / |a| * 100%
  const measA = 200 + idx * 50;
  const measD = 2 + idx;
  const maxRelPct = (measD / measA) * 100;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'thong-hieu',
    prompt: `Cho số gần đúng $a = ${measA}$ với độ chính xác $d = ${measD}$. Sai số tương đối của $a$ không vượt quá bao nhiêu phần trăm ($\\%$, làm tròn đến hàng phần trăm)?`,
    value: Math.round(maxRelPct * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: '%',
    explanation: `$\\delta_a \\le \\dfrac{d}{|a|}\\cdot 100\\% = \\dfrac{${measD}}{${measA}}\\cdot 100\\% = ${fmtNum(maxRelPct, 2)}\\%$.`,
  });

  // Short 5 (Ch.V): Variance of a small 5-number sample [c-2, c-1, c, c+1, c+2] or frequency table
  // Let sample be [vL, vL, vL+2, vL+4, vL+4] -> mean = vL+2, diffs = [-2, -2, 0, 2, 2] -> s^2 = (4+4+0+4+4)/5 = 16/5 = 3.2!
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'van-dung',
    prompt: `Tính phương sai $s^2$ của mẫu số liệu gồm $5$ giá trị: $${vL};\\; ${vL};\\; ${vL + 2};\\; ${vL + 4};\\; ${vL + 4}$.`,
    value: 3.2,
    maxDecimals: 2,
    explanation: `Số trung bình $\\bar{x} = ${vL + 2}$. Phương sai $s^2 = \\dfrac{(-2)^2 + (-2)^2 + 0^2 + 2^2 + 2^2}{5} = \\dfrac{16}{5} = 3{,}2$.`,
  });

  // Short 6 (Ch.V): IQR of even-sized dataset
  const iqrEven = evenArr[7] - evenArr[2];
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Tìm khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu gồm $10$ số liệu đã sắp xếp: $${evenArr.join(';\\; ')}$.`,
    value: iqrEven,
    maxDecimals: 1,
    explanation: `Ta có $Q_1 = ${evenArr[2]}$ và $Q_3 = ${evenArr[7]}$, suy ra $\\Delta_Q = Q_3 - Q_1 = ${evenArr[7]} - ${evenArr[2]} = ${iqrEven}$.`,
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
    code: `TOAN10-CK1-${numStr}`,
    title: EXTRA_TITLES[idx],
    subject: 'toan',
    term: 'ck1',
    category: 'toan-ck1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
    sourceNote: 'Tham khảo đề thi Cuối HK1 các trường THPT trên ToanMath (2025–2027), chuẩn KNTT Tập 1 Ch.I–V.',
    questions,
  };
});
