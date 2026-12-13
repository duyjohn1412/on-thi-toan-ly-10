import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, shuffleWithSeed, uniqueWrongs } from './helpers';

const EXAM_TITLES = [
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 01 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 02 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 03 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 04 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 05 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 06 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 07 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 08 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 09 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Toán 10 — Đề số 10 (Tổng hợp chuẩn cấu trúc 2025)',
];

const VEC_THEORY_BANK = [
  {
    prompt: 'Cho hình bình hành $ABCD$. Khẳng định nào sau đây ĐÚNG?',
    correct: '$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$',
    wrongs: [
      '$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{BD}$',
      '$\\overrightarrow{AB} - \\overrightarrow{AD} = \\overrightarrow{AC}$',
      '$\\overrightarrow{AB} + \\overrightarrow{CD} = \\overrightarrow{AC}$',
    ] as [string, string, string],
    explanation: 'Theo quy tắc hình bình hành, với hình bình hành $ABCD$ ta có $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.',
  },
  {
    prompt: 'Cho tam giác $ABC$ có $M$ là trung điểm của cạnh $BC$ và $G$ là trọng tâm tam giác. Khẳng định nào sau đây SAI?',
    correct: '$\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = 3\\overrightarrow{GM}$',
    wrongs: [
      '$\\overrightarrow{AB} + \\overrightarrow{AC} = 2\\overrightarrow{AM}$',
      '$\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0}$',
      '$\\overrightarrow{AG} = \\dfrac{2}{3}\\overrightarrow{AM}$',
    ] as [string, string, string],
    explanation: 'Vì $G$ là trọng tâm tam giác $ABC$ nên $\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0}$, không bằng $3\\overrightarrow{GM}$ (vì $\\overrightarrow{GM} \\ne \\vec{0}$).',
  },
  {
    prompt: 'Cho ba điểm phân biệt $A, B, C$. Đẳng thức vectơ nào sau đây luôn đúng?',
    correct: '$\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$',
    wrongs: [
      '$\\overrightarrow{AB} + \\overrightarrow{AC} = \\overrightarrow{BC}$',
      '$\\overrightarrow{AB} - \\overrightarrow{BC} = \\overrightarrow{AC}$',
      '$\\overrightarrow{CA} + \\overrightarrow{AB} = \\overrightarrow{BC}$',
    ] as [string, string, string],
    explanation: 'Theo quy tắc ba điểm về phép cộng vectơ: $\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$.',
  },
  {
    prompt: 'Cho hình chữ nhật $ABCD$ có $AB = 3$, $AD = 4$. Độ dài của vectơ $\\overrightarrow{AB} + \\overrightarrow{AD}$ bằng:',
    correct: '$5$',
    wrongs: ['$7$', '$1$', '$\\sqrt{7}$'] as [string, string, string],
    explanation: 'Theo quy tắc hình chữ nhật (hình bình hành), $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$, suy ra $|\\overrightarrow{AB} + \\overrightarrow{AD}| = AC = \\sqrt{3^2 + 4^2} = 5$.',
  },
  {
    prompt: 'Cho lục giác đều $ABCDEF$ tâm $O$. Số vectơ khác vectơ-không cùng phương với $\\overrightarrow{OA}$ có điểm đầu và điểm cuối là các đỉnh của lục giác bằng:',
    correct: '$6$',
    wrongs: ['$4$', '$3$', '$2$'] as [string, string, string],
    explanation: 'Các đoạn thẳng nối hai đỉnh của lục giác song song hoặc trùng với đường thẳng $OA$ gồm $AD, BC, EF$ (mỗi đoạn tạo $2$ vectơ ngược hướng nhau), tổng cộng $3 \\times 2 = 6$ vectơ.',
  },
  {
    prompt: 'Cho tam giác đều $ABC$ cạnh $a$. Độ dài của vectơ $\\overrightarrow{AB} - \\overrightarrow{AC}$ bằng:',
    correct: '$a$',
    wrongs: ['$a\\sqrt{3}$', '$0$', '$2a$'] as [string, string, string],
    explanation: 'Ta có $\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}$, suy ra $|\\overrightarrow{AB} - \\overrightarrow{AC}| = CB = a$.',
  },
  {
    prompt: 'Điều kiện cần và đủ để $I$ là trung điểm của đoạn thẳng $AB$ là:',
    correct: '$\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0}$',
    wrongs: [
      '$IA = IB$',
      '$\\overrightarrow{IA} = \\overrightarrow{IB}$',
      '$\\overrightarrow{AI} + \\overrightarrow{BI} = \\overrightarrow{AB}$',
    ] as [string, string, string],
    explanation: '$I$ là trung điểm của đoạn thẳng $AB$ khi và chỉ khi $\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0}$.',
  },
  {
    prompt: 'Cho hai vectơ $\\vec{a}, \\vec{b}$ khác $\\vec{0}$. Khi nào thì $\\vec{a} \\cdot \\vec{b} = -|\\vec{a}|\\cdot|\\vec{b}|$?',
    correct: 'Hai vectơ $\\vec{a}$ và $\\vec{b}$ ngược hướng.',
    wrongs: [
      'Hai vectơ $\\vec{a}$ và $\\vec{b}$ cùng hướng.',
      'Hai vectơ $\\vec{a}$ và $\\vec{b}$ vuông góc.',
      'Góc giữa $\\vec{a}$ và $\\vec{b}$ bằng $60^\\circ$.',
    ] as [string, string, string],
    explanation: '$\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos(\\vec{a},\\vec{b}) = -|\\vec{a}||\\vec{b}| \\Leftrightarrow \\cos(\\vec{a},\\vec{b}) = -1 \\Leftrightarrow (\\vec{a},\\vec{b}) = 180^\\circ$, tức hai vectơ ngược hướng.',
  },
  {
    prompt: 'Cho hình vuông $ABCD$ cạnh $a$. Tích vô hướng $\\overrightarrow{AB} \\cdot \\overrightarrow{AC}$ bằng:',
    correct: '$a^2$',
    wrongs: ['$a^2\\sqrt{2}$', '$\\dfrac{a^2\\sqrt{2}}{2}$', '$0$'] as [string, string, string],
    explanation: 'Ta có $AC = a\\sqrt{2}$ và góc $(\\overrightarrow{AB}, \\overrightarrow{AC}) = 45^\\circ$, nên $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = a\\cdot a\\sqrt{2}\\cdot\\cos 45^\\circ = a^2$.',
  },
  {
    prompt: 'Trong mặt phẳng $Oxy$, hai vectơ $\\vec{u} = (x_1; y_1)$ và $\\vec{v} = (x_2; y_2)$ cùng phương khi và chỉ khi:',
    correct: '$x_1 y_2 - x_2 y_1 = 0$',
    wrongs: [
      '$x_1 x_2 + y_1 y_2 = 0$',
      '$x_1 x_2 - y_1 y_2 = 0$',
      '$x_1 + x_2 = y_1 + y_2$',
    ] as [string, string, string],
    explanation: 'Hai vectơ $\\vec{u} = (x_1; y_1)$ và $\\vec{v} = (x_2; y_2)$ cùng phương khi và chỉ khi $x_1 y_2 - x_2 y_1 = 0$.',
  },
];

// 10 distinct statistics datasets (odd/even length = 9 items, easy exact quartiles & mean)
const STAT_DATASETS = [
  { label: 'điểm kiểm tra Toán của 9 học sinh', vals: [5, 6, 7, 7, 8, 8, 9, 9, 10] },
  { label: 'số giờ tự học trong tuần của 9 học sinh', vals: [4, 6, 7, 8, 9, 10, 11, 12, 14] },
  { label: 'nhiệt độ buổi trưa (°C) trong 9 ngày', vals: [22, 24, 25, 26, 27, 28, 29, 30, 32] },
  { label: 'số sản phẩm làm được trong 9 ngày của một công nhân', vals: [12, 14, 15, 16, 18, 19, 20, 21, 27] },
  { label: 'chiều cao (cm) cây non sau 2 tuần của 9 mẫu', vals: [10, 12, 13, 14, 15, 16, 17, 18, 20] },
  { label: 'thời gian chạy 100m (giây) của 9 vận động viên', vals: [11, 12, 12, 13, 14, 14, 15, 16, 19] },
  { label: 'số quyển sách đọc trong học kì của 9 bạn', vals: [2, 3, 4, 5, 6, 7, 8, 9, 10] },
  { label: 'lượng điện tiêu thụ (kWh) của 9 hộ gia đình', vals: [80, 90, 100, 110, 120, 130, 140, 150, 160] },
  { label: 'tốc độ trung bình (km/h) trên 9 chặng đường', vals: [30, 35, 40, 42, 45, 48, 50, 55, 60] },
  { label: 'số điểm thưởng của 9 thành viên câu lạc bộ', vals: [15, 18, 20, 22, 24, 26, 28, 30, 33] },
];

export const TOAN_CK1_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const numStr = String(idx + 1).padStart(2, '0');
  const examId = `toan-ck1-${numStr}`;
  const prefix = `tck1-${numStr}`;

  // Q1 (Ch.I review): Set operation
  const a1 = 1 + idx;
  const a2 = 5 + idx;
  const b1 = 3 + idx;
  const b2 = 8 + idx;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Cho hai tập hợp $A = [${a1}; ${a2}]$ và $B = (${b1}; ${b2}]$. Tập hợp $A \\cup B$ là:`,
    correct: `$[${a1}; ${b2}]$`,
    wrongs: [`$(${b1}; ${a2}]$`, `$[${a1}; ${b1}]$`, `$(${a1}; ${b2})$`],
    rotateSeed: idx,
    explanation: `Hợp của $[${a1}; ${a2}]$ và $(${b1}; ${b2}]$ là đoạn $[${a1}; ${b2}]$.`,
  });

  // Q2 (Ch.II review): Linear inequality system
  const bptRhs = 6 + idx;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Miền nghiệm của bất phương trình $2x + y > ${bptRhs}$ KHÔNG chứa điểm nào sau đây?`,
    correct: `$(1; 1)$`,
    wrongs: [`$(${bptRhs}; 2)$`, `$(4; ${bptRhs})$`, `$(${bptRhs + 1}; 0)$`],
    rotateSeed: idx + 1,
    explanation: `Thay $(1; 1)$ vào vế trái: $2(1) + 1 = 3 \\le ${bptRhs}$, nên $(1; 1)$ không thuộc miền nghiệm.`,
  });

  // Q3 (Ch.III review): Law of cosines
  const sideB = 4 + (idx % 3);
  const sideC = 6 + (idx % 4);
  const sideASq = sideB * sideB + sideC * sideC - sideB * sideC; // cos 60 = 1/2
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có $AB = ${sideC}$, $AC = ${sideB}$, $\\widehat{A} = 60^\\circ$. Diện tích tam giác $ABC$ bằng:`,
    correct: `$${fmtNum((sideB * sideC) / 4, 2)}\\sqrt{3}$`,
    wrongs: [
      `$${fmtNum((sideB * sideC) / 2, 2)}\\sqrt{3}$`,
      `$${fmtNum((sideB * sideC) / 4, 2)}$`,
      `$\\sqrt{${sideASq}}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `$S = \\dfrac{1}{2}AB\\cdot AC\\cdot\\sin 60^\\circ = \\dfrac{1}{2}\\cdot ${sideC}\\cdot ${sideB}\\cdot\\dfrac{\\sqrt{3}}{2} = ${fmtNum((sideB * sideC) / 4, 2)}\\sqrt{3}$.`,
  });

  // Q4 (Ch.IV): Vector theory
  const vt = VEC_THEORY_BANK[idx];
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c4',
    lesson: 'Bài 7–9. Vectơ và các phép toán vectơ',
    difficulty: 'nhan-biet',
    prompt: vt.prompt,
    correct: vt.correct,
    wrongs: vt.wrongs,
    rotateSeed: idx + 3,
    explanation: vt.explanation,
  });

  // Q5 (Ch.IV): Coordinates of vector AB and midpoint
  const ax = 1 + idx;
  const ay = -2 + (idx % 4);
  const bx = 5 + idx;
  const by = 4 + (idx % 4);
  const vx = bx - ax;
  const vy = by - ay;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $A(${ax}; ${ay})$ và $B(${bx}; ${by})$. Tọa độ của vectơ $\\overrightarrow{AB}$ là:`,
    correct: `$(${vx}; ${vy})$`,
    wrongs: [
      `$(${-vx}; ${-vy})$`,
      `$(${ax + bx}; ${ay + by})$`,
      `$(${(ax + bx) / 2}; ${(ay + by) / 2})$`,
    ],
    rotateSeed: idx,
    explanation: `$\\overrightarrow{AB} = (x_B - x_A; y_B - y_A) = (${bx} - ${ax}; ${by} - (${ay})) = (${vx}; ${vy})$.`,
  });

  // Q6 (Ch.IV): Linear combination of coordinate vectors 2u - 3v
  const ux = 2 + (idx % 3);
  const uy = -1 + (idx % 2);
  const vx2 = 1 + (idx % 4);
  const vy2 = 3 + (idx % 3);
  const rx = 2 * ux - 3 * vx2;
  const ry = 2 * uy - 3 * vy2;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong hệ tọa độ $Oxy$, cho $\\vec{u} = (${ux}; ${uy})$ và $\\vec{v} = (${vx2}; ${vy2})$. Tọa độ của vectơ $\\vec{w} = 2\\vec{u} - 3\\vec{v}$ là:`,
    correct: `$(${rx}; ${ry})$`,
    wrongs: [
      `$(${2 * ux + 3 * vx2}; ${2 * uy + 3 * vy2})$`,
      `$(${ux - vx2}; ${uy - vy2})$`,
      `$(${rx + 2}; ${ry - 1})$`,
    ],
    rotateSeed: idx + 1,
    explanation: `$2\\vec{u} = (${2 * ux}; ${2 * uy})$, $3\\vec{v} = (${3 * vx2}; ${3 * vy2})$, suy ra $\\vec{w} = (${rx}; ${ry})$.`,
  });

  // Q7 (Ch.IV): Dot product & perpendicular parameter
  // u = (m, 2), v = (3, -6 - 3*k) => m*3 + 2*(-6 - 3*k) = 0 => m = 4 + 2*k
  const kPerp = idx % 5;
  const v2y = -6 - 3 * kPerp;
  const mPerp = 4 + 2 * kPerp;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, cho $\\vec{a} = (m; 2)$ và $\\vec{b} = (3; ${v2y})$. Giá trị của $m$ để $\\vec{a} \\perp \\vec{b}$ là:`,
    correct: `$m = ${mPerp}$`,
    wrongs: [`$m = ${-mPerp}$`, `$m = ${mPerp + 2}$`, `$m = ${mPerp - 3}$`],
    rotateSeed: idx + 2,
    explanation: `Ta có $\\vec{a} \\perp \\vec{b} \\Leftrightarrow \\vec{a}\\cdot\\vec{b} = 0 \\Leftrightarrow 3m + 2(${v2y}) = 0 \\Leftrightarrow 3m = ${-2 * v2y} \\Leftrightarrow m = ${mPerp}$.`,
  });

  // Q8 (Ch.IV): Centroid of triangle
  const cx = 3 * (1 + (idx % 3)) - ax - bx;
  const cy = 3 * (2 + (idx % 3)) - ay - by;
  const gx = (ax + bx + cx) / 3;
  const gy = (ay + by + cy) / 3;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng $Oxy$, cho tam giác $ABC$ có $A(${ax}; ${ay})$, $B(${bx}; ${by})$, $C(${cx}; ${cy})$. Tọa độ trọng tâm $G$ của tam giác $ABC$ là:`,
    correct: `$G(${gx}; ${gy})$`,
    wrongs: [
      `$G(${gx + 1}; ${gy - 1})$`,
      `$G(${ax + bx + cx}; ${ay + by + cy})$`,
      `$G(${gx - 2}; ${gy + 1})$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Tọa độ trọng tâm $G$ là $x_G = \\dfrac{${ax}+${bx}+(${cx})}{3} = ${gx}$, $y_G = \\dfrac{${ay}+${by}+(${cy})}{3} = ${gy}$.`,
  });

  // Q9 (Ch.V): Rounding and absolute error bound
  const roundTargets = [
    { val: '12,3456', d: '0,01', ans: '12,35', w1: '12,34', w2: '12,3', w3: '12,4' },
    { val: '45678', d: '100', ans: '45700', w1: '45600', w2: '46000', w3: '45680' },
    { val: '3,14159', d: '0,001', ans: '3,142', w1: '3,141', w2: '3,14', w3: '3,15' },
    { val: '28430', d: '500', ans: '28000', w1: '28400', w2: '29000', w3: '28500' },
    { val: '7,6842', d: '0,02', ans: '7,7', w1: '7,68', w2: '7,6', w3: '8' },
    { val: '154620', d: '1000', ans: '155000', w1: '154000', w2: '150000', w3: '154600' },
    { val: '0,8473', d: '0,005', ans: '0,85', w1: '0,84', w2: '0,847', w3: '0,8' },
    { val: '91245', d: '200', ans: '91000', w1: '91200', w2: '92000', w3: '91300' },
    { val: '25,448', d: '0,05', ans: '25,4', w1: '25,45', w2: '25,5', w3: '25' },
    { val: '6378100', d: '10000', ans: '6380000', w1: '6370000', w2: '6400000', w3: '6378000' },
  ];
  const rt = roundTargets[idx];
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'nhan-biet',
    prompt: `Cho số gần đúng $a = ${rt.val}$ với độ chính xác $d = ${rt.d}$. Số quy tròn của $a$ là:`,
    correct: `$${rt.ans}$`,
    wrongs: [`$${rt.w1}$`, `$${rt.w2}$`, `$${rt.w3}$`],
    rotateSeed: idx,
    explanation: `Dựa vào độ chính xác $d = ${rt.d}$, ta quy tròn số $a$ đến hàng lớn hơn một bậc so với hàng của chữ số khác $0$ đầu tiên bên trái của $d$, được kết quả $${rt.ans}$.`,
  });

  // Q10 (Ch.V): Mean of dataset
  const ds = STAT_DATASETS[idx];
  const sumVals = ds.vals.reduce((acc, v) => acc + v, 0);
  const meanVal = sumVals / ds.vals.length;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'nhan-biet',
    prompt: `Cho mẫu số liệu về ${ds.label}: $${ds.vals.join(';\\; ')}$. Số trung bình cộng của mẫu số liệu này là:`,
    correct: `$${fmtNum(meanVal, 2)}$`,
    wrongs: [
      `$${fmtNum(meanVal + 1, 2)}$`,
      `$${fmtNum(meanVal - 1.5, 2)}$`,
      `$${fmtNum(meanVal + 2.5, 2)}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Số trung bình $\\bar{x} = \\dfrac{${ds.vals.join('+')}}{9} = \\dfrac{${sumVals}}{9} ${Number.isInteger(meanVal) ? '=' : '\\approx'} ${fmtNum(meanVal, 2)}$.`,
  });

  // Q11 (Ch.V): Median & Quartiles
  const sorted = [...ds.vals].sort((x, y) => x - y);
  const q1Stat = (sorted[1] + sorted[2]) / 2;
  const q2Stat = sorted[4];
  const q3Stat = (sorted[6] + sorted[7]) / 2;
  const iqrStat = q3Stat - q1Stat;
  const q11Correct = `$Q_1 = ${fmtNum(q1Stat, 1)},\\; Q_2 = ${q2Stat},\\; Q_3 = ${fmtNum(q3Stat, 1)}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'thong-hieu',
    prompt: `Cho mẫu số liệu đã sắp xếp: $${sorted.join(';\\; ')}$. Tứ phân vị $Q_1, Q_2, Q_3$ của mẫu số liệu lần lượt là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [
        `$Q_1 = ${sorted[2]},\\; Q_2 = ${q2Stat},\\; Q_3 = ${sorted[6]}$`,
        `$Q_1 = ${sorted[1]},\\; Q_2 = ${q2Stat},\\; Q_3 = ${sorted[7]}$`,
        `$Q_1 = ${fmtNum(q1Stat, 1)},\\; Q_2 = ${sorted[5]},\\; Q_3 = ${fmtNum(q3Stat, 1)}$`,
      ],
      [
        `$Q_1 = ${fmtNum(q1Stat + 1, 1)},\\; Q_2 = ${q2Stat},\\; Q_3 = ${fmtNum(q3Stat + 1, 1)}$`,
        `$Q_1 = ${fmtNum(q1Stat - 1, 1)},\\; Q_2 = ${q2Stat},\\; Q_3 = ${fmtNum(q3Stat - 1, 1)}$`,
        `$Q_1 = ${fmtNum(q1Stat, 1)},\\; Q_2 = ${q2Stat + 1},\\; Q_3 = ${fmtNum(q3Stat + 2, 1)}$`,
      ]
    ),
    rotateSeed: idx + 2,
    explanation: `Mẫu có $n=9$ nên $Q_2 = x_5 = ${q2Stat}$. Nửa dưới gồm $4$ số đầu nên $Q_1 = \\dfrac{x_2+x_3}{2} = ${fmtNum(q1Stat, 1)}$; nửa trên gồm $4$ số cuối nên $Q_3 = \\dfrac{x_7+x_8}{2} = ${fmtNum(q3Stat, 1)}$.`,
  });

  // Q12 (Ch.V): Range R and IQR
  const rangeR = sorted[8] - sorted[0];
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Cho mẫu số liệu: $${sorted.join(';\\; ')}$. Khoảng biến thiên $R$ và khoảng tứ phân vị $\\Delta_Q$ lần lượt là:`,
    correct: `$R = ${rangeR},\\; \\Delta_Q = ${fmtNum(iqrStat, 1)}$`,
    wrongs: [
      `$R = ${rangeR},\\; \\Delta_Q = ${fmtNum(iqrStat + 2, 1)}$`,
      `$R = ${rangeR - 2},\\; \\Delta_Q = ${fmtNum(iqrStat, 1)}$`,
      `$R = ${sorted[8]},\\; \\Delta_Q = ${fmtNum(q3Stat, 1)}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `$R = x_{\\max} - x_{\\min} = ${sorted[8]} - ${sorted[0]} = ${rangeR}$; $\\Delta_Q = Q_3 - Q_1 = ${fmtNum(q3Stat, 1)} - ${fmtNum(q1Stat, 1)} = ${fmtNum(iqrStat, 1)}$.`,
  });

  // TF1 (Ch.IV): Triangle in coordinate plane
  // A(0, 0), B(bCoordX, 0), C(0, cCoordY) or shifted -> super clean right/acute triangle!
  const pAx = 1 + (idx % 3);
  const pAy = 1 + (idx % 2);
  const dxAB = 3 + (idx % 3); // AB = (dxAB, 0)
  const dyAC = 4 + (idx % 2); // AC = (0, dyAC)
  const pBx = pAx + dxAB;
  const pBy = pAy;
  const pCx = pAx;
  const pCy = pAy + dyAC;
  const bcLenSq = dxAB * dxAB + dyAC * dyAC;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10–11. Tọa độ vectơ và Tích vô hướng',
    difficulty: 'van-dung',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(${pAx}; ${pAy})$, $B(${pBx}; ${pBy})$ và $C(${pCx}; ${pCy})$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\overrightarrow{AB} = (${dxAB}; 0)$ và $\\overrightarrow{AC} = (0; ${dyAC})$.`, isTrue: true },
      { text: `$\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 0$ nên tam giác $ABC$ vuông tại $A$.`, isTrue: true },
      { text: `Độ dài đoạn thẳng $BC$ bằng $${bcLenSq}$.`, isTrue: false }, // BC^2 = bcLenSq, not BC
      { text: `Điểm $D(${pBx}; ${pCy})$ thỏa mãn tứ giác $ABDC$ là hình chữ nhật.`, isTrue: true },
    ],
    explanation: `(a) Đúng; (b) $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${dxAB}\\cdot 0 + 0\\cdot ${dyAC} = 0$ nên vuông tại $A$ (Đúng); (c) Sai vì $BC = \\sqrt{${bcLenSq}}$ chứ không phải $${bcLenSq}$; (d) $\\overrightarrow{AB} = \\overrightarrow{CD} = (${dxAB};0)$ và $\\widehat{A}=90^\\circ$ nên $ABDC$ là hình chữ nhật (Đúng).`,
    solutionDiagram: {
      kind: 'coord-vectors',
      caption: 'Các điểm A, B, C và hình chữ nhật ABDC trên hệ trục Oxy',
      xMin: 0,
      xMax: pBx + 2,
      yMin: 0,
      yMax: pCy + 2,
      points: [
        { x: pAx, y: pAy, label: `A(${pAx};${pAy})` },
        { x: pBx, y: pBy, label: `B(${pBx};${pBy})` },
        { x: pCx, y: pCy, label: `C(${pCx};${pCy})` },
        { x: pBx, y: pCy, label: `D(${pBx};${pCy})` },
      ],
      vectors: [
        { from: [pAx, pAy], to: [pBx, pBy], label: 'AB', color: 'blue' },
        { from: [pAx, pAy], to: [pCx, pCy], label: 'AC', color: 'emerald' },
      ],
    },
  });

  // TF2 (Ch.IV): 5 distinct geometric vector setups cycled via idx % 5
  const tf2Variant = idx % 5;
  const tf2Configs = [
    makeTf({
      id: `${prefix}-tf2`,
      chapterId: 'toan-c4',
      lesson: 'Bài 9. Tích của một vectơ với một số',
      difficulty: 'van-dung',
      prompt: `Cho tam giác $ABC$ có $M$ là trung điểm $BC$, $I$ là trung điểm $AM$ và $G$ là trọng tâm tam giác $ABC$. Xét tính đúng, sai của các khẳng định sau:`,
      statements: [
        { text: `$\\overrightarrow{AB} + \\overrightarrow{AC} = 2\\overrightarrow{AM}$.`, isTrue: true },
        { text: `$\\overrightarrow{BI} = \\dfrac{1}{2}\\overrightarrow{BA} + \\dfrac{1}{4}\\overrightarrow{BC}$.`, isTrue: true },
        { text: `$\\overrightarrow{AG} = \\dfrac{1}{3}(\\overrightarrow{AB} + \\overrightarrow{AC})$.`, isTrue: true },
        { text: `$\\overrightarrow{GB} + \\overrightarrow{GC} = \\overrightarrow{GA}$.`, isTrue: false },
      ],
      explanation: `(a) Tính chất trung điểm (Đúng); (b) $2\\overrightarrow{BI} = \\overrightarrow{BA} + \\overrightarrow{BM} = \\overrightarrow{BA} + \\dfrac{1}{2}\\overrightarrow{BC}$ (Đúng); (c) $\\overrightarrow{AG} = \\dfrac{2}{3}\\overrightarrow{AM} = \\dfrac{1}{3}(\\overrightarrow{AB}+\\overrightarrow{AC})$ (Đúng); (d) Sai vì $\\overrightarrow{GB}+\\overrightarrow{GC} = -\\overrightarrow{GA} = \\overrightarrow{AG}$.`,
      solutionDiagram: {
        kind: 'triangle',
        caption: 'Tam giác ABC với trung tuyến AM và trọng tâm G',
        vertices: ['A', 'B', 'C'],
        medianTo: 'M',
        centroidLabel: 'G',
      },
    }),
    makeTf({
      id: `${prefix}-tf2`,
      chapterId: 'toan-c4',
      lesson: 'Bài 8–9. Tổng hiệu và tích một số với vectơ',
      difficulty: 'van-dung',
      prompt: `Cho hình bình hành $ABCD$ có tâm $O$ và $M$ là trung điểm cạnh $BC$. Xét tính đúng, sai của các khẳng định sau:`,
      statements: [
        { text: `$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$.`, isTrue: true },
        { text: `$\\overrightarrow{OA} + \\overrightarrow{OB} + \\overrightarrow{OC} + \\overrightarrow{OD} = \\vec{0}$.`, isTrue: true },
        { text: `$\\overrightarrow{AM} = \\overrightarrow{AB} + \\dfrac{1}{2}\\overrightarrow{AD}$.`, isTrue: true },
        { text: `$\\overrightarrow{AB} - \\overrightarrow{AD} = \\overrightarrow{BD}$.`, isTrue: false },
      ],
      explanation: `(a) Quy tắc hình bình hành (Đúng); (b) $O$ là trung điểm $AC$ và $BD$ nên tổng bốn vectơ bằng $\\vec{0}$ (Đúng); (c) $\\overrightarrow{AM} = \\overrightarrow{AB} + \\overrightarrow{BM} = \\overrightarrow{AB} + \\dfrac{1}{2}\\overrightarrow{AD}$ (Đúng); (d) Sai vì $\\overrightarrow{AB} - \\overrightarrow{AD} = \\overrightarrow{DB}$.`,
    }),
    makeTf({
      id: `${prefix}-tf2`,
      chapterId: 'toan-c4',
      lesson: 'Bài 10–11. Vectơ và tích vô hướng trong hình học',
      difficulty: 'van-dung',
      prompt: `Cho hình chữ nhật $ABCD$ tâm $O$ có $AB = 6$, $AD = 8$. Xét tính đúng, sai của các khẳng định sau:`,
      statements: [
        { text: `$|\\overrightarrow{AB} + \\overrightarrow{AD}| = 10$.`, isTrue: true },
        { text: `$\\overrightarrow{AB} \\cdot \\overrightarrow{AD} = 0$.`, isTrue: true },
        { text: `$|\\overrightarrow{AC} - \\overrightarrow{AD}| = 6$.`, isTrue: true },
        { text: `$|\\overrightarrow{OA} + \\overrightarrow{OB}| = 8$.`, isTrue: true },
      ],
      explanation: `(a) $|\\overrightarrow{AC}| = \\sqrt{6^2+8^2} = 10$ (Đúng); (b) $AB \\perp AD$ nên tích vô hướng bằng $0$ (Đúng); (c) $\\overrightarrow{AC} - \\overrightarrow{AD} = \\overrightarrow{DC}$ có độ dài $6$ (Đúng); (d) $\\overrightarrow{OA} + \\overrightarrow{OB} = 2\\overrightarrow{OM}$ với $M$ là trung điểm $AB$, nên độ dài bằng $AD = 8$ (Đúng).`,
    }),
    makeTf({
      id: `${prefix}-tf2`,
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'van-dung',
      prompt: `Cho hình vuông $ABCD$ cạnh $a = 4$, tâm $O$. Xét tính đúng, sai của các khẳng định sau:`,
      statements: [
        { text: `$\\overrightarrow{AC} \\cdot \\overrightarrow{BD} = 0$.`, isTrue: true },
        { text: `$\\overrightarrow{AB} \\cdot \\overrightarrow{AC} = 16$.`, isTrue: true },
        { text: `$|\\overrightarrow{AB} + \\overrightarrow{AC}| = 4\\sqrt{5}$.`, isTrue: true },
        { text: `$|\\overrightarrow{AB} - \\overrightarrow{BC}| = 8$.`, isTrue: false },
      ],
      explanation: `(a) Hai đường chéo hình vuông vuông góc (Đúng); (b) $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = AB\\cdot AC\\cdot\\cos 45^\\circ = 4\\cdot 4\\sqrt{2}\\cdot\\dfrac{\\sqrt{2}}{2} = 16$ (Đúng); (c) $|\\overrightarrow{AB}+\\overrightarrow{AC}|^2 = 16 + 32 + 2\\cdot 16 = 80 \\Rightarrow |\\overrightarrow{AB}+\\overrightarrow{AC}| = 4\\sqrt{5}$ (Đúng); (d) $|\\overrightarrow{AB} - \\overrightarrow{BC}| = |\\overrightarrow{AB} + \\overrightarrow{DA}| = |\\overrightarrow{DB}| = 4\\sqrt{2}$ (Sai).`,
    }),
    makeTf({
      id: `${prefix}-tf2`,
      chapterId: 'toan-c4',
      lesson: 'Bài 9. Tích của một vectơ với một số',
      difficulty: 'van-dung',
      prompt: `Cho hình thang $ABCD$ có hai đáy $AB$ và $CD$ thỏa mãn $AB = 2CD$, gọi $M$ là trung điểm của cạnh $AB$. Xét tính đúng, sai của các khẳng định sau:`,
      statements: [
        { text: `$\\overrightarrow{AB} = 2\\overrightarrow{DC}$.`, isTrue: true },
        { text: `Tứ giác $AMCD$ là hình bình hành nên $\\overrightarrow{AD} = \\overrightarrow{MC}$.`, isTrue: true },
        { text: `$\\overrightarrow{AC} + \\overrightarrow{BD} = 3\\overrightarrow{DC}$.`, isTrue: false },
        { text: `$\\overrightarrow{CM} = \\dfrac{1}{2}\\overrightarrow{CB} + \\dfrac{1}{2}\\overrightarrow{CA}$.`, isTrue: true },
      ],
      explanation: `(a) $\\overrightarrow{AB}$ và $\\overrightarrow{DC}$ cùng hướng và $AB = 2CD$ (Đúng); (b) $AM \\parallel CD$ và $AM = CD$ nên $AMCD$ là hình bình hành (Đúng); (c) Sai vì $\\overrightarrow{AC} + \\overrightarrow{DB} = 3\\overrightarrow{DC}$, còn $\\overrightarrow{AC}+\\overrightarrow{BD} = 2\\overrightarrow{BC} + \\overrightarrow{DC} \\ne 3\\overrightarrow{DC}$; (d) $M$ là trung điểm $AB$ nên $\\overrightarrow{CM} = \\dfrac{1}{2}(\\overrightarrow{CA}+\\overrightarrow{CB})$ (Đúng).`,
    }),
  ];
  const tf2 = tf2Configs[tf2Variant];

  // TF3 (Ch.V): Statistics variance & std dev on a small clean dataset
  // 5 numbers centered at centerVal: [c-2d, c-d, c, c+d, c+2d] -> mean = c, variance = 2*d^2
  const centerV = 10 + idx * 2;
  const stepD = 2 + (idx % 3);
  const miniData = [centerV - 2 * stepD, centerV - stepD, centerV, centerV + stepD, centerV + 2 * stepD];
  const miniVar = 2 * stepD * stepD; // (4d^2 + d^2 + 0 + d^2 + 4d^2)/5 = 10d^2/5 = 2d^2
  const miniStd = Math.sqrt(miniVar);
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13–14. Các số đặc trưng của mẫu số liệu',
    difficulty: 'thong-hieu',
    prompt: `Cho mẫu số liệu gồm $5$ giá trị: $${miniData.join(';\\; ')}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Số trung bình của mẫu số liệu bằng $${centerV}$.`, isTrue: true },
      { text: `Trung vị của mẫu số liệu bằng $${centerV}$.`, isTrue: true },
      { text: `Khoảng biến thiên của mẫu số liệu là $R = ${4 * stepD}$.`, isTrue: true },
      { text: `Phương sai của mẫu số liệu là $s^2 = ${miniVar + 2}$.`, isTrue: false },
    ],
    explanation: `Mẫu đối xứng quanh $${centerV}$ nên $\\bar{x} = M_e = ${centerV}$, $R = ${miniData[4]} - ${miniData[0]} = ${4 * stepD}$. Phương sai $s^2 = \\dfrac{(-${2 * stepD})^2 + (-${stepD})^2 + 0 + ${stepD}^2 + ${2 * stepD}^2}{5} = \\dfrac{${10 * stepD * stepD}}{5} = ${miniVar}$ (ý d sai).`,
  });

  // TF4 (Ch.I-III review): System of inequalities / triangle
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có $b = AC = ${4 + (idx % 3)}$, $c = AB = ${5 + (idx % 3)}$, và góc $\\widehat{A} = 60^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\cos A = \\dfrac{1}{2}$.`, isTrue: true },
      { text: `$BC^2 = b^2 + c^2 - bc$.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ bằng $\\dfrac{bc\\sqrt{3}}{4}$.`, isTrue: true },
      { text: `Bán kính đường tròn ngoại tiếp $R = \\dfrac{BC}{\\sin 60^\\circ}$.`, isTrue: false }, // 2R = BC / sin A -> R = BC / (2 sin 60)
    ],
    explanation: `(a), (b), (c) đều đúng theo định lí côsin và công thức diện tích $S = \\dfrac{1}{2}bc\\sin A$. Ý (d) sai vì theo định lí sin thì $2R = \\dfrac{BC}{\\sin 60^\\circ} \\Rightarrow R = \\dfrac{BC}{2\\sin 60^\\circ}$.`,
  });

  // Short 1 (Ch.IV): Dot product u . v
  const du1 = 3 + idx;
  const du2 = -2 + (idx % 3);
  const dv1 = 4 - (idx % 3);
  const dv2 = 5 + idx;
  const dotVal = du1 * dv1 + du2 * dv2;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'nhan-biet',
    prompt: `Trong mặt phẳng tọa độ $Oxy$, cho hai vectơ $\\vec{u} = (${du1}; ${du2})$ và $\\vec{v} = (${dv1}; ${dv2})$. Tính tích vô hướng $\\vec{u} \\cdot \\vec{v}$.`,
    value: dotVal,
    maxDecimals: 0,
    explanation: `$\\vec{u} \\cdot \\vec{v} = ${du1}\\cdot ${dv1} + (${du2})\\cdot ${dv2} = ${du1 * dv1} + (${du2 * dv2}) = ${dotVal}$.`,
  });

  // Short 2 (Ch.IV): Angle between two vectors or length of resultant vector
  // Let a, b have |a| = 3 + k, |b| = 4 + k, angle 60° or 120° -> |a + b|^2 = |a|^2 + |b|^2 + 2|a||b|cos(theta)
  const lenA = 3 + (idx % 4);
  const lenB = 5 + (idx % 3);
  const resSq = lenA * lenA + lenB * lenB + lenA * lenB; // angle = 60° -> 2 cos 60 = 1
  const resLen = Math.sqrt(resSq);
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Cho hai vectơ $\\vec{a}$ và $\\vec{b}$ có độ dài $|\\vec{a}| = ${lenA}$, $|\\vec{b}| = ${lenB}$ và góc giữa chúng bằng $60^\\circ$. Tính độ dài vectơ $\\vec{a} + \\vec{b}$ (làm tròn kết quả đến hàng phần trăm).`,
    value: Math.round(resLen * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Ta có $|\\vec{a} + \\vec{b}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 + 2\\vec{a}\\cdot\\vec{b} = ${lenA}^2 + ${lenB}^2 + 2\\cdot ${lenA}\\cdot ${lenB}\\cdot\\cos 60^\\circ = ${resSq}$, suy ra $|\\vec{a} + \\vec{b}| = \\sqrt{${resSq}} \\approx ${fmtNum(resLen, 2)}$.`,
  });

  // Short 3 (Ch.IV): Find point M on Ox such that MA^2 + MB^2 is minimum, or collinearity parameter
  // Let A(ax, ay), B(bx, by). Point M(x, 0) on Ox so that MA perpendicular MB or vec(AM) collinear vec(u).
  // Simpler & classic: Find x_D such that ABCD is parallelogram: D = A + C - B!
  const pxD = pAx + pCx - pBx;
  const pyD = pAy + pCy - pBy;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, cho ba điểm $A(${pAx}; ${pAy})$, $B(${pBx}; ${pBy})$, $C(${pCx}; ${pCy})$. Tìm tổng hoành độ và tung độ $x_D + y_D$ của điểm $D(x_D; y_D)$ sao cho tứ giác $ABCD$ là hình bình hành.`,
    value: pxD + pyD,
    maxDecimals: 0,
    explanation: `Tứ giác $ABCD$ là hình bình hành khi và chỉ khi $\\overrightarrow{AB} = \\overrightarrow{DC} \\Leftrightarrow \\begin{cases} x_D = x_A + x_C - x_B = ${pxD} \\\\ y_D = y_A + y_C - y_B = ${pyD} \\end{cases}$. Vậy $x_D + y_D = ${pxD + pyD}$.`,
  });

  // Short 4 (Ch.V): Standard deviation or variance calculation
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Tính độ lệch chuẩn $s$ của mẫu số liệu: $${miniData.join(';\\; ')}$ (làm tròn kết quả đến hàng phần trăm).`,
    value: Math.round(miniStd * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Số trung bình $\\bar{x} = ${centerV}$, phương sai $s^2 = ${miniVar}$, suy ra độ lệch chuẩn $s = \\sqrt{${miniVar}} \\approx ${fmtNum(miniStd, 2)}$.`,
  });

  // Short 5 (Ch.V): Outlier upper threshold Q3 + 1.5 * IQR
  const outlierThresh = q3Stat + 1.5 * iqrStat;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'van-dung',
    prompt: `Cho mẫu số liệu đã sắp xếp: $${sorted.join(';\\; ')}$. Theo quy tắc khoảng tứ phân vị, ngưỡng trên $Q_3 + 1{,}5\\Delta_Q$ để xác định giá trị ngoại lệ của mẫu số liệu này bằng bao nhiêu?`,
    value: Math.round(outlierThresh * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Ta có $Q_1 = ${fmtNum(q1Stat, 1)}$, $Q_3 = ${fmtNum(q3Stat, 1)}$, $\\Delta_Q = ${fmtNum(iqrStat, 1)}$. Ngưỡng trên là $Q_3 + 1{,}5\\Delta_Q = ${fmtNum(q3Stat, 1)} + 1{,}5\\cdot ${fmtNum(iqrStat, 1)} = ${fmtNum(outlierThresh, 2)}$.`,
  });

  // Short 6 (Ch.I-III integrated): Venn diagram or optimization
  const nTotal = 45 + (idx % 4) * 2;
  const nMath = 28 + (idx % 3);
  const nPhys = 24 + (idx % 3);
  const nBoth = nMath + nPhys - (nTotal - 3);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Một đội tuyển học sinh khối 10 có $${nTotal}$ bạn tham gia ôn thi Toán hoặc Vật lí (trong đó có $3$ bạn chưa đăng kí môn nào). Biết có $${nMath}$ bạn thi Toán và $${nPhys}$ bạn thi Vật lí. Hỏi có bao nhiêu bạn đăng kí thi cả hai môn?`,
    value: nBoth,
    maxDecimals: 0,
    unit: 'học sinh',
    explanation: `Số bạn đăng kí ít nhất một môn là $${nTotal} - 3 = ${nTotal - 3}$. Số bạn thi cả hai môn là $${nMath} + ${nPhys} - ${nTotal - 3} = ${nBoth}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12], idx + 301),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 401),
  ];

  return {
    id: examId,
    code: `TOAN10-CK1-${numStr}`,
    title: EXAM_TITLES[idx],
    subject: 'toan',
    term: 'ck1',
    category: 'toan-ck1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
    sourceNote: 'Bộ đề tự luyện biên soạn chuẩn cấu trúc 2025 (SGK Kết nối tri thức Toán 10 Tập 1, Ch.I–V).',
    questions,
  };
});
