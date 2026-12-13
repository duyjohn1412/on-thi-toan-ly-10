import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, shuffleWithSeed } from './helpers';

const EXAM_TITLES = [
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 01 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 02 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 03 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 04 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 05 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 06 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 07 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 08 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 09 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Toán 10 — Đề số 10 (Tổng hợp chuẩn cấu trúc 2025)',
];

// 10 distinct quantifier negation / proposition prompts (Ch. I)
const Q1_BANK = [
  {
    prompt: 'Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + 2x + 3 > 0"$ là mệnh đề nào sau đây?',
    correct: '$\\exists x \\in \\mathbb{R},\\; x^2 + 2x + 3 \\le 0$',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 + 2x + 3 \\le 0$',
      '$\\exists x \\in \\mathbb{R},\\; x^2 + 2x + 3 < 0$',
      '$\\forall x \\in \\mathbb{R},\\; x^2 + 2x + 3 < 0$',
    ] as [string, string, string],
    explanation: 'Phủ định của $\\forall$ là $\\exists$ và phủ định của dấu $>$ là $\\le$. Do đó $\\overline{P}: "\\exists x \\in \\mathbb{R},\\; x^2 + 2x + 3 \\le 0"$.',
  },
  {
    prompt: 'Phủ định của mệnh đề $P: "\\exists x \\in \\mathbb{Q},\\; 2x^2 - 5x + 2 = 0"$ là:',
    correct: '$\\forall x \\in \\mathbb{Q},\\; 2x^2 - 5x + 2 \\ne 0$',
    wrongs: [
      '$\\exists x \\in \\mathbb{Q},\\; 2x^2 - 5x + 2 \\ne 0$',
      '$\\forall x \\in \\mathbb{Q},\\; 2x^2 - 5x + 2 > 0$',
      '$\\forall x \\notin \\mathbb{Q},\\; 2x^2 - 5x + 2 \\ne 0$',
    ] as [string, string, string],
    explanation: 'Phủ định của lượng từ $\\exists$ là $\\forall$ (giữ nguyên miền $x \\in \\mathbb{Q}$) và phủ định của $=$ là $\\ne$.',
  },
  {
    prompt: 'Trong các câu sau, câu nào là một mệnh đề toán học đúng?',
    correct: 'Số $2025$ chia hết cho $9$.',
    wrongs: [
      'Hôm nay trời mát quá!',
      '$x + 3 > 5$ với mọi số thực $x$.',
      'Bạn đã làm xong bài tập Toán chưa?',
    ] as [string, string, string],
    explanation: 'Tổng các chữ số của $2025$ là $2+0+2+5=9$ chia hết cho $9$, nên $2025 \\vdots 9$ là mệnh đề đúng. Câu cảm thán và câu hỏi không phải mệnh đề.',
  },
  {
    prompt: 'Cho mệnh đề $P: "\\forall n \\in \\mathbb{N},\\; n^2 \\ge n"$. Mệnh đề phủ định $\\overline{P}$ là:',
    correct: '$\\exists n \\in \\mathbb{N},\\; n^2 < n$',
    wrongs: [
      '$\\forall n \\in \\mathbb{N},\\; n^2 < n$',
      '$\\exists n \\in \\mathbb{N},\\; n^2 \\le n$',
      '$\\nexists n \\in \\mathbb{N},\\; n^2 < n$',
    ] as [string, string, string],
    explanation: 'Phủ định $\\forall$ thành $\\exists$, phủ định $\\ge$ thành $<$. Vậy $\\overline{P}: "\\exists n \\in \\mathbb{N},\\; n^2 < n"$.',
  },
  {
    prompt: 'Xét các mệnh đề sau, mệnh đề nào SAI?',
    correct: '$\\exists x \\in \\mathbb{Z},\\; 2x^2 - 3x + 1 = 0$ và $x < 0$.',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 - 4x + 5 > 0$.',
      '$\\exists n \\in \\mathbb{N},\\; n(n+1)$ là số chẵn.',
      'Số $2$ là số nguyên tố chẵn duy nhất.',
    ] as [string, string, string],
    explanation: 'Phương trình $2x^2 - 3x + 1 = 0$ có hai nghiệm $x = 1$ và $x = \\frac{1}{2}$, không có nghiệm nguyên âm.',
  },
  {
    prompt: 'Phủ định của mệnh đề $P: "\\exists n \\in \\mathbb{N}^*,\\; n^2 + n + 1$ là số chẵn" là:',
    correct: '$\\forall n \\in \\mathbb{N}^*,\\; n^2 + n + 1$ là số lẻ.',
    wrongs: [
      '$\\exists n \\in \\mathbb{N}^*,\\; n^2 + n + 1$ là số lẻ.',
      '$\\forall n \\in \\mathbb{N}^*,\\; n^2 + n + 1$ là số nguyên tố.',
      '$\\forall n \\in \\mathbb{N},\\; n^2 + n + 1$ không chia hết cho $2$.',
    ] as [string, string, string],
    explanation: 'Với số tự nhiên, phủ định của "là số chẵn" là "là số lẻ" và $\\exists$ đổi thành $\\forall$.',
  },
  {
    prompt: 'Mệnh đề nào sau đây là mệnh đề ĐÚNG?',
    correct: '$\\exists x \\in \\mathbb{R},\\; x^2 < x$.',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 > 0$.',
      '$\\forall n \\in \\mathbb{N},\\; 2n + 1$ là số nguyên tố.',
      '$\\exists x \\in \\mathbb{Q},\\; x^2 = 3$.',
    ] as [string, string, string],
    explanation: 'Chọn $x = 0{,}5 \\in \\mathbb{R}$, ta có $x^2 = 0{,}25 < 0{,}5 = x$, nên mệnh đề $\\exists x \\in \\mathbb{R}, x^2 < x$ đúng.',
  },
  {
    prompt: 'Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; |x| \\ge x"$ là:',
    correct: '$\\exists x \\in \\mathbb{R},\\; |x| < x$',
    wrongs: [
      '$\\exists x \\in \\mathbb{R},\\; |x| \\le x$',
      '$\\forall x \\in \\mathbb{R},\\; |x| < x$',
      '$\\exists x \\in \\mathbb{R},\\; |x| > x$',
    ] as [string, string, string],
    explanation: 'Đổi $\\forall$ thành $\\exists$ và dấu $\\ge$ thành $<$.',
  },
  {
    prompt: 'Với giá trị nào của $x \\in \\mathbb{R}$ thì mệnh đề chứa biến $P(x): "x^2 - 5x + 6 = 0"$ trở thành mệnh đề đúng?',
    correct: '$x = 2$ hoặc $x = 3$',
    wrongs: [
      '$x = -2$ hoặc $x = -3$',
      '$x = 1$ hoặc $x = 6$',
      '$x = 0$ hoặc $x = 5$',
    ] as [string, string, string],
    explanation: 'Giải phương trình $x^2 - 5x + 6 = 0 \\Leftrightarrow (x-2)(x-3) = 0 \\Leftrightarrow x = 2$ hoặc $x = 3$.',
  },
  {
    prompt: 'Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + 1 \\ne 0"$ là:',
    correct: '$\\exists x \\in \\mathbb{R},\\; x^2 + 1 = 0$',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 + 1 = 0$',
      '$\\exists x \\in \\mathbb{R},\\; x^2 + 1 > 0$',
      '$\\exists x \\in \\mathbb{R},\\; x^2 + 1 < 0$',
    ] as [string, string, string],
    explanation: 'Phủ định của $\\forall$ là $\\exists$, và phủ định của $\\ne$ là $=$.',
  },
];

// 10 distinct implication / condition questions (Ch. I)
const Q2_BANK = [
  {
    prompt: 'Cho định lí: "Nếu tứ giác $ABCD$ là hình thoi thì hai đường chéo của nó vuông góc với nhau". Phát biểu nào sau đây dùng đúng thuật ngữ điều kiện cần / điều kiện đủ?',
    correct: 'Tứ giác $ABCD$ là hình thoi là điều kiện đủ để hai đường chéo vuông góc với nhau.',
    wrongs: [
      'Tứ giác $ABCD$ là hình thoi là điều kiện cần để hai đường chéo vuông góc với nhau.',
      'Hai đường chéo vuông góc với nhau là điều kiện cần và đủ để tứ giác là hình thoi.',
      'Hai đường chéo vuông góc với nhau là điều kiện đủ để tứ giác là hình thoi.',
    ] as [string, string, string],
    explanation: 'Trong định lí $P \\Rightarrow Q$, $P$ là điều kiện đủ để có $Q$, còn $Q$ là điều kiện cần để có $P$.',
  },
  {
    prompt: 'Phát biểu nào sau đây là mệnh đề đảo của mệnh đề: "Nếu số tự nhiên $n$ chia hết cho $6$ thì $n$ chia hết cho $3$"?',
    correct: 'Nếu số tự nhiên $n$ chia hết cho $3$ thì $n$ chia hết cho $6$.',
    wrongs: [
      'Nếu số tự nhiên $n$ không chia hết cho $6$ thì $n$ không chia hết cho $3$.',
      'Nếu số tự nhiên $n$ không chia hết cho $3$ thì $n$ không chia hết cho $6$.',
      'Số tự nhiên $n$ chia hết cho $6$ khi và chỉ khi $n$ chia hết cho $3$.',
    ] as [string, string, string],
    explanation: 'Mệnh đề đảo của $P \\Rightarrow Q$ là $Q \\Rightarrow P$: "Nếu $n$ chia hết cho $3$ thì $n$ chia hết cho $6$".',
  },
  {
    prompt: 'Trong các cặp mệnh đề $P \\Leftrightarrow Q$ sau, cặp nào là mệnh đề tương đương ĐÚNG?',
    correct: '$\\triangle ABC$ cân tại $A$ $\\Leftrightarrow$ $\\widehat{B} = \\widehat{C}$.',
    wrongs: [
      '$a > b$ $\\Leftrightarrow$ $a^2 > b^2$ (với $a, b \\in \\mathbb{R}$).',
      'Tứ giác $ABCD$ là hình vuông $\\Leftrightarrow$ $ABCD$ có hai đường chéo bằng nhau.',
      '$n$ chia hết cho $4$ $\\Leftrightarrow$ $n$ là số chẵn.',
    ] as [string, string, string],
    explanation: 'Tam giác $ABC$ cân tại $A$ khi và chỉ khi hai góc đáy $\\widehat{B} = \\widehat{C}$. Các cặp còn lại đều sai chiều đảo.',
  },
  {
    prompt: 'Cho mệnh đề $P \\Rightarrow Q$ là "Nếu $a + b > 2$ thì $a > 1$ hoặc $b > 1$". Phát biểu điều kiện cần tương ứng là:',
    correct: '"$a > 1$ hoặc $b > 1$" là điều kiện cần để có $a + b > 2$.',
    wrongs: [
      '"$a > 1$ hoặc $b > 1$" là điều kiện đủ để có $a + b > 2$.',
      '"$a > 1$ hoặc $b > 1$" là điều kiện cần và đủ để có $a + b > 2$.',
      '"$a + b > 2$" là điều kiện cần để có "$a > 1$ hoặc $b > 1$".',
    ] as [string, string, string],
    explanation: 'Trong phép kéo theo $P \\Rightarrow Q$, vế kết luận $Q$ là điều kiện cần để có $P$.',
  },
  {
    prompt: 'Mệnh đề nào sau đây có mệnh đề đảo ĐÚNG?',
    correct: 'Nếu tam giác $ABC$ có ba cạnh bằng nhau thì tam giác $ABC$ có ba góc bằng $60^\\circ$.',
    wrongs: [
      'Nếu $x = 2$ thì $x^2 = 4$.',
      'Nếu tứ giác $ABCD$ là hình chữ nhật thì $ABCD$ là hình bình hành.',
      'Nếu hai tam giác bằng nhau thì diện tích của chúng bằng nhau.',
    ] as [string, string, string],
    explanation: 'Tam giác có ba góc bằng $60^\\circ$ là tam giác đều, suy ra ba cạnh bằng nhau nên mệnh đề đảo đúng.',
  },
  {
    prompt: 'Điều kiện cần và đủ để số tự nhiên $n$ chia hết cho $10$ là:',
    correct: 'Chữ số tận cùng của $n$ là $0$.',
    wrongs: [
      '$n$ là số chẵn.',
      '$n$ chia hết cho $5$.',
      '$n$ chia hết cho $2$.',
    ] as [string, string, string],
    explanation: 'Một số tự nhiên chia hết cho $10$ khi và chỉ khi chữ số tận cùng của nó bằng $0$.',
  },
  {
    prompt: 'Cho $P$: "Tứ giác $ABCD$ là hình bình hành" và $Q$: "Tứ giác $ABCD$ có hai cặp cạnh đối song song". Mệnh đề đúng là:',
    correct: '$P$ là điều kiện cần và đủ để có $Q$.',
    wrongs: [
      '$P$ là điều kiện cần nhưng không phải điều kiện đủ để có $Q$.',
      '$P$ là điều kiện đủ nhưng không phải điều kiện cần để có $Q$.',
      '$P \\Rightarrow Q$ đúng nhưng $Q \\Rightarrow P$ sai.',
    ] as [string, string, string],
    explanation: 'Theo định nghĩa hình bình hành, $P \\Leftrightarrow Q$ đều đúng nên $P$ là điều kiện cần và đủ để có $Q$.',
  },
  {
    prompt: 'Với mọi số thực $a, b$, khẳng định nào sau đây là SAI?',
    correct: 'Nếu $a < b$ thì $a^2 < b^2$.',
    wrongs: [
      'Nếu $a > b > 0$ thì $a^2 > b^2$.',
      'Nếu $a + c > b + c$ thì $a > b$.',
      'Nếu $a \\cdot b = 0$ thì $a = 0$ hoặc $b = 0$.',
    ] as [string, string, string],
    explanation: 'Chọn $a = -3, b = 1$ ta có $-3 < 1$ nhưng $(-3)^2 = 9 > 1^2 = 1$.',
  },
  {
    prompt: 'Cho hai mệnh đề $P: "x^2 = 9"$ và $Q: "x = 3"$. Phát biểu nào sau đây đúng?',
    correct: '$Q \\Rightarrow P$ đúng nhưng $P \\Rightarrow Q$ sai.',
    wrongs: [
      '$P \\Rightarrow Q$ đúng và $Q \\Rightarrow P$ đúng.',
      '$P \\Rightarrow Q$ đúng nhưng $Q \\Rightarrow P$ sai.',
      'Cả $P \\Rightarrow Q$ và $Q \\Rightarrow P$ đều sai.',
    ] as [string, string, string],
    explanation: '$x = 3 \\Rightarrow x^2 = 9$ đúng; ngược lại $x^2 = 9$ còn có $x = -3 \\ne 3$ nên $P \\Rightarrow Q$ sai.',
  },
  {
    prompt: 'Phát biểu nào sau đây dùng đúng khái niệm "điều kiện cần"?',
    correct: 'Tứ giác là hình bình hành là điều kiện cần để tứ giác đó là hình chữ nhật.',
    wrongs: [
      'Tứ giác là hình bình hành là điều kiện đủ để tứ giác đó là hình chữ nhật.',
      'Số $n$ chia hết cho $3$ là điều kiện đủ để $n$ chia hết cho $9$.',
      '$x > 0$ là điều kiện cần để $x^2 > 0$.',
    ] as [string, string, string],
    explanation: 'Mọi hình chữ nhật đều là hình bình hành ($HCN \\Rightarrow HBH$), nên HBH là điều kiện cần để là HCN.',
  },
];

// Real-line interval presets for Q5 & TF1
const INTERVAL_BANK = [
  { a: -3, b: 4, c: 1, d: 7 },
  { a: -2, b: 5, c: 0, d: 8 },
  { a: -5, b: 2, c: -1, d: 6 },
  { a: -4, b: 3, c: 1, d: 5 },
  { a: -1, b: 6, c: 2, d: 9 },
  { a: -6, b: 1, c: -2, d: 4 },
  { a: 0, b: 5, c: 2, d: 7 },
  { a: -3, b: 6, c: 3, d: 8 },
  { a: -4, b: 4, c: 0, d: 6 },
  { a: -2, b: 7, c: 4, d: 10 },
];

// Pythagorean / Heron nice integer triangles for Q12 & TF4
const NICE_TRIANGLES = [
  { a: 13, b: 14, c: 15, area: 84 },
  { a: 10, b: 17, c: 21, area: 84 },
  { a: 11, b: 13, c: 20, area: 66 },
  { a: 9, b: 10, c: 17, area: 36 },
  { a: 7, b: 15, c: 20, area: 42 },
  { a: 13, b: 20, c: 21, area: 126 },
  { a: 17, b: 25, c: 28, area: 210 },
  { a: 8, b: 15, c: 17, area: 60 },
  { a: 7, b: 24, c: 25, area: 84 },
  { a: 12, b: 16, c: 20, area: 96 },
];

// Obtuse or acute exact sin values (3-4-5, 5-12-13, 8-15-17, 7-24-25...)
const TRIG_CASES = [
  { num: 3, den: 5, cosNum: -4, obtuse: true },
  { num: 4, den: 5, cosNum: -3, obtuse: true },
  { num: 5, den: 13, cosNum: -12, obtuse: true },
  { num: 12, den: 13, cosNum: -5, obtuse: true },
  { num: 8, den: 17, cosNum: -15, obtuse: true },
  { num: 15, den: 17, cosNum: -8, obtuse: true },
  { num: 7, den: 25, cosNum: -24, obtuse: true },
  { num: 24, den: 25, cosNum: -7, obtuse: true },
  { num: 3, den: 5, cosNum: 4, obtuse: false },
  { num: 5, den: 13, cosNum: 12, obtuse: false },
];

export const TOAN_GK1_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const numStr = String(idx + 1).padStart(2, '0');
  const examId = `toan-gk1-${numStr}`;
  const prefix = `tgk1-${numStr}`;

  const q1 = Q1_BANK[idx];
  const q2 = Q2_BANK[idx];

  // Q3: Set enumeration from quadratic equation (x - r1)(x - r2) = 0
  const r1 = idx + 1;
  const r2 = idx + 3;
  const bSum = r1 + r2;
  const cProd = r1 * r2;
  const q3Question = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Hãy viết tập hợp $A = \\{x \\in \\mathbb{N} \\mid (x - ${r1})(x^2 - ${bSum}x + ${cProd}) = 0\\}$ dưới dạng liệt kê các phần tử.`,
    correct: `$A = \\{${r1}; ${r2}\\}$`,
    wrongs: [
      `$A = \\{${r1}\\}$`,
      `$A = \\{${r1}; ${r2}; ${r1 + r2}\\}$`,
      `$A = \\{-${r1}; -${r2}\\}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Ta có $(x - ${r1})(x^2 - ${bSum}x + ${cProd}) = 0 \\Leftrightarrow (x - ${r1})^2(x - ${r2}) = 0 \\Leftrightarrow x = ${r1}$ hoặc $x = ${r2}$. Cả hai đều thuộc $\\mathbb{N}$ nên $A = \\{${r1}; ${r2}\\}$.`,
  });

  // Q4: Finite set operations
  const sA = [1 + idx, 2 + idx, 4 + idx, 6 + idx, 8 + idx];
  const sB = [2 + idx, 3 + idx, 6 + idx, 9 + idx];
  const diffAB = sA.filter((x) => !sB.includes(x)); // [1+idx, 4+idx, 8+idx]
  const q4Question = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Cho hai tập hợp $A = \\{${sA.join('; ')}\\}$ và $B = \\{${sB.join('; ')}\\}$. Tập hợp $A \\setminus B$ là:`,
    correct: `$\\{${diffAB.join('; ')}\\}$`,
    wrongs: [
      `$\\{${sA.filter((x) => sB.includes(x)).join('; ')}\\}$`,
      `$\\{${sB.filter((x) => !sA.includes(x)).join('; ')}\\}$`,
      `$\\{${sA.join('; ')}\\}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Hiệu $A \\setminus B$ gồm các phần tử thuộc $A$ nhưng không thuộc $B$, do đó $A \\setminus B = \\{${diffAB.join('; ')}\\}$.`,
  });

  // Q5: Interval intersection
  const iv = INTERVAL_BANK[idx];
  const q5Question = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = [${iv.a}; ${iv.b})$ và $B = (${iv.c}; ${iv.d}]$. Tập hợp $A \\cap B$ bằng:`,
    correct: `$(${iv.c}; ${iv.b})$`,
    wrongs: [
      `$[${iv.a}; ${iv.d}]$`,
      `$[${iv.c}; ${iv.b}]$`,
      `$[${iv.a}; ${iv.c}]$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Vì ${iv.a} < ${iv.c} < ${iv.b} < ${iv.d}, giao của $[${iv.a}; ${iv.b})$ và $(${iv.c}; ${iv.d}]$ là khoảng $(${iv.c}; ${iv.b})$.`,
  });

  // Q6: Linear inequality point membership
  const coefX = 2 + (idx % 3);
  const coefY = 3 + (idx % 2);
  const rhs = 6 + idx;
  const goodPt = [1, 1];
  const badPt1 = [rhs, 1];
  const badPt2 = [0, rhs];
  const badPt3 = [2, rhs];
  const q6Question = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Cặp số $(x; y)$ nào sau đây là một nghiệm của bất phương trình $${coefX}x + ${coefY}y \\le ${rhs}$?`,
    correct: `$(${goodPt[0]}; ${goodPt[1]})$`,
    wrongs: [
      `$(${badPt1[0]}; ${badPt1[1]})$`,
      `$(${badPt2[0]}; ${badPt2[1]})$`,
      `$(${badPt3[0]}; ${badPt3[1]})$`,
    ],
    rotateSeed: idx,
    explanation: `Thay $(1; 1)$ vào vế trái: $${coefX}\\cdot 1 + ${coefY}\\cdot 1 = ${coefX + coefY} \\le ${rhs}$ (đúng). Các điểm còn lại đều cho vế trái lớn hơn $${rhs}$.`,
  });

  // Q7: System of linear inequalities point check
  const sysC = 5 + idx;
  const q7Question = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Điểm nào sau đây thuộc miền nghiệm của hệ bất phương trình $\\begin{cases} x + y \\le ${sysC} \\\\ 2x - y \\ge 1 \\\\ y \\ge 1 \\end{cases}$?`,
    correct: `$(2; 2)$`,
    wrongs: [
      `$(0; 2)$`,
      `$(${sysC}; 1)$`,
      `$(3; 0)$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Kiểm tra điểm $(2; 2)$: $2+2=4 \\le ${sysC}$ (đúng), $2(2)-2=2 \\ge 1$ (đúng), $2 \\ge 1$ (đúng). Điểm $(0;2)$ vi phạm $2x-y\\ge 1$, điểm $(3;0)$ vi phạm $y\\ge 1$, điểm $(${sysC};1)$ vi phạm $x+y\\le ${sysC}$.`,
  });

  // Q8: Parameter condition for point in half-plane
  const pX = 2;
  const pY = -1;
  const mVal = 3 + idx;
  const thresh = (mVal - 1) * pX + 2 * pY; // 2m - 4
  const q8Question = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Tìm tất cả các giá trị của tham số $m$ để điểm $M(2; -1)$ thuộc miền nghiệm của bất phương trình $mx + 2y - ${thresh} > 0$.`,
    correct: `$m > ${mVal - 1}$`,
    wrongs: [
      `$m \\ge ${mVal - 1}$`,
      `$m < ${mVal - 1}$`,
      `$m > ${mVal + 1}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Thay $x = 2, y = -1$ vào bất phương trình: $2m - 2 - ${thresh} > 0 \\Leftrightarrow 2m > ${thresh + 2} \\Leftrightarrow m > ${mVal - 1}$.`,
  });

  // Q9: Trig values 0° to 180°
  const tc = TRIG_CASES[idx];
  const trigExprA = 2;
  const trigExprB = 3;
  // Compute value of (2*cos + 3*sin) * den = 2*cosNum + 3*num
  const exprNum = trigExprA * tc.cosNum + trigExprB * tc.num;
  const angleRangeText = tc.obtuse ? '$90^\\circ < \\alpha < 180^\\circ$' : '$0^\\circ < \\alpha < 90^\\circ$';
  const q9Question = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho $\\sin\\alpha = \\dfrac{${tc.num}}{${tc.den}}$ với ${angleRangeText}. Giá trị của biểu thức $P = ${trigExprA}\\cos\\alpha + ${trigExprB}\\sin\\alpha$ bằng:`,
    correct: `$\\dfrac{${exprNum}}{${tc.den}}$`,
    wrongs: [
      `$\\dfrac{${-exprNum}}{${tc.den}}$`,
      `$\\dfrac{${trigExprA * (-tc.cosNum) + trigExprB * tc.num}}{${tc.den}}$`,
      `$\\dfrac{${exprNum + 2}}{${tc.den}}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Vì ${angleRangeText} nên $\\cos\\alpha ${tc.obtuse ? '< 0' : '> 0'}$. Ta có $\\cos\\alpha = ${tc.obtuse ? '-' : ''}\\sqrt{1 - \\left(\\dfrac{${tc.num}}{${tc.den}}\\right)^2} = \\dfrac{${tc.cosNum}}{${tc.den}}$. Suy ra $P = ${trigExprA}\\cdot\\dfrac{${tc.cosNum}}{${tc.den}} + ${trigExprB}\\cdot\\dfrac{${tc.num}}{${tc.den}} = \\dfrac{${exprNum}}{${tc.den}}$.`,
  });

  // Q10: Law of cosines (finding c^2 or c)
  const bLen = 5 + (idx % 4);
  const cLen = 8 + (idx % 3);
  // cos(60) = 1/2 -> a^2 = b^2 + c^2 - bc
  // cos(120) = -1/2 -> a^2 = b^2 + c^2 + bc
  const use120 = idx % 2 === 1;
  const aSq = use120 ? bLen * bLen + cLen * cLen + bLen * cLen : bLen * bLen + cLen * cLen - bLen * cLen;
  const angleStr = use120 ? '120^\\circ' : '60^\\circ';
  const wrongSignSq = use120 ? bLen * bLen + cLen * cLen - bLen * cLen : bLen * bLen + cLen * cLen + bLen * cLen;
  const q10Question = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'nhan-biet',
    prompt: `Cho tam giác $ABC$ có $AB = ${cLen}$, $AC = ${bLen}$ và $\\widehat{A} = ${angleStr}$. Độ dài cạnh $BC$ bằng:`,
    correct: `$\\sqrt{${aSq}}$`,
    wrongs: [
      `$\\sqrt{${wrongSignSq}}$`,
      `$\\sqrt{${bLen * bLen + cLen * cLen}}$`,
      `$${bLen + cLen - 2}$`,
    ],
    rotateSeed: idx,
    explanation: `Áp dụng định lí côsin: $BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos ${angleStr} = ${cLen}^2 + ${bLen}^2 - 2\\cdot ${cLen}\\cdot ${bLen}\\cdot\\left(${use120 ? '-\\dfrac{1}{2}' : '\\dfrac{1}{2}'}\\right) = ${aSq}$, nên $BC = \\sqrt{${aSq}}$.`,
  });

  // Q11: Law of sines R = a / (2 sin A)
  const sinAngles = [
    { deg: '30^\\circ', factor: 1, side: 6 + idx, rText: `${6 + idx}` }, // a / (2 * 1/2) = a
    { deg: '45^\\circ', factor: 2, side: 4 + idx, rText: `${(4 + idx) / 2}\\sqrt{2}` },
    { deg: '60^\\circ', factor: 3, side: 6 + 3 * (idx % 4), rText: `${(6 + 3 * (idx % 4)) / 3}\\sqrt{3}` },
  ];
  const sCase = idx % 3 === 0 ? sinAngles[0] : idx % 3 === 1 ? { deg: '45^\\circ', side: 2 * (3 + idx), rText: `${3 + idx}\\sqrt{2}` } : { deg: '60^\\circ', side: 3 * (2 + (idx % 4)), rText: `${2 + (idx % 4)}\\sqrt{3}` };
  const q11Question = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có cạnh $BC = ${sCase.side}$ và $\\widehat{A} = ${sCase.deg}$. Bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$ là:`,
    correct: `$${sCase.rText}$`,
    wrongs: [
      `$${sCase.side * 2}$`,
      `$${sCase.side / 2}$`,
      `$${sCase.side + 3}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Theo định lí sin: $\\dfrac{BC}{\\sin A} = 2R \\Rightarrow R = \\dfrac{${sCase.side}}{2\\sin ${sCase.deg}} = ${sCase.rText}$.`,
  });

  // Q12: Heron area & inradius
  const tri = NICE_TRIANGLES[idx];
  const pHalf = (tri.a + tri.b + tri.c) / 2;
  const inradius = tri.area / pHalf;
  const q12Question = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có độ dài ba cạnh lần lượt là $a = ${tri.a}$, $b = ${tri.b}$, $c = ${tri.c}$. Diện tích $S$ của tam giác $ABC$ là:`,
    correct: `$${tri.area}$`,
    wrongs: [
      `$${tri.area + 12}$`,
      `$${tri.area * 2}$`,
      `$${pHalf}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Nửa chu vi $p = \\dfrac{${tri.a} + ${tri.b} + ${tri.c}}{2} = ${pHalf}$. Áp dụng công thức Heron: $S = \\sqrt{${pHalf}(${pHalf - tri.a})(${pHalf - tri.b})(${pHalf - tri.c})} = ${tri.area}$.`,
  });

  // TF1 (Ch.I): Intervals A and B
  const tf1A1 = iv.a;
  const tf1A2 = iv.b;
  const tf1B1 = iv.c;
  const tf1B2 = iv.d;
  const countIntInInter = Math.max(0, iv.b - 1 - (iv.c + 1) + 1); // integers strictly inside (c, b)
  const tf1Question = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Cho hai tập hợp $A = [${tf1A1}; ${tf1A2})$ và $B = (${tf1B1}; ${tf1B2}]$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$A \\cap B = (${tf1B1}; ${tf1A2})$.`, isTrue: true },
      { text: `$A \\cup B = [${tf1A1}; ${tf1B2}]$.`, isTrue: true },
      { text: `$A \\setminus B = [${tf1A1}; ${tf1B1})$.`, isTrue: false }, // true is [a; c]
      { text: `Số phần tử nguyên thuộc tập $A \\cap B$ là $${countIntInInter}$.`, isTrue: true },
    ],
    explanation: `**Bước 1:** Biểu diễn $A$ và $B$ trên trục số với $${tf1A1} < ${tf1B1} < ${tf1A2} < ${tf1B2}$.\n**Bước 2:**\n(a) Đúng: phần chung là $(${tf1B1}; ${tf1A2})$.\n(b) Đúng: gộp hai tập được $[${tf1A1}; ${tf1B2}]$.\n(c) Sai vì $${tf1B1} \\notin B$ nên $${tf1B1} \\in A \\setminus B$, tức $A \\setminus B = [${tf1A1}; ${tf1B1}]$.\n(d) Đúng: các số nguyên trong $(${tf1B1}; ${tf1A2})$ gồm $${countIntInInter}$ số.`,
    solutionDiagram: {
      kind: 'number-line',
      caption: 'Biểu diễn trục số hai tập A và B',
      min: tf1A1 - 2,
      max: tf1B2 + 2,
      intervals: [
        { label: 'A', from: tf1A1, to: tf1A2, fromClosed: true, toClosed: false, color: 'blue' },
        { label: 'B', from: tf1B1, to: tf1B2, fromClosed: false, toClosed: true, color: 'emerald' },
        { label: 'A ∩ B', from: tf1B1, to: tf1A2, fromClosed: false, toClosed: false, color: 'rose' },
      ],
      resultLabel: `A \\ B = [${tf1A1}; ${tf1B1}]`,
    },
  });

  // TF2 (Ch.II): Linear programming triangle region
  // Region: x >= 0, y >= 0, x + 2y <= 2K, 2x + y <= 2K -> vertices (0,0), (K,0), (2K/3, 2K/3), (0,K)
  // Better: integer vertices! x >= 0, y >= 0, x <= Xm, y <= Ym, x + y <= S_max
  const xm = 4 + (idx % 3); // 4, 5, 6
  const ym = 4 + ((idx + 1) % 3);
  const sMax = xm + ym - 2; // guarantees both (xm, sMax-xm) and (sMax-ym, ym) on boundary
  // Vertices of {x>=0, y>=0, x<=xm, y<=ym, x+y<=sMax}:
  // O(0,0), A(xm, 0), B(xm, sMax-xm), C(sMax-ym, ym), D(0, ym)
  const fA = 3;
  const fB = 2;
  const valB = fA * xm + fB * (sMax - xm);
  const valC = fA * (sMax - ym) + fB * ym;
  const maxF = Math.max(valB, valC);
  const testPt = [1, 1];
  const tf2Question = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt: `Cho hệ bất phương trình bậc nhất hai ẩn $\\begin{cases} x \\ge 0,\\; y \\ge 0 \\\\ x \\le ${xm},\\; y \\le ${ym} \\\\ x + y \\le ${sMax} \\end{cases}$ có miền nghiệm là miền đa giác $S$, và biểu thức $F(x; y) = ${fA}x + ${fB}y$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Điểm $M(${testPt[0]}; ${testPt[1]})$ thuộc miền nghiệm $S$.`, isTrue: true },
      { text: `Miền nghiệm $S$ là một miền tứ giác.`, isTrue: false }, // It is a pentagon (5 vertices)!
      { text: `Điểm $B(${xm}; ${sMax - xm})$ là một đỉnh của miền nghiệm $S$.`, isTrue: true },
      { text: `Giá trị lớn nhất của $F(x; y)$ trên miền nghiệm $S$ bằng $${maxF}$.`, isTrue: true },
    ],
    explanation: `**Bước 1:** Xác định các đỉnh của miền nghiệm: $O(0;0)$, $A(${xm};0)$, $B(${xm};${sMax - xm})$, $C(${sMax - ym};${ym})$, $D(0;${ym})$.\n**Bước 2:** Miền nghiệm là một ngũ giác (nên ý b sai).\n**Bước 3:** Tính $F$ tại các đỉnh: $F(O)=0$, $F(A)=${fA * xm}$, $F(B)=${valB}$, $F(C)=${valC}$, $F(D)=${fB * ym} \\Rightarrow \\max F = ${maxF}$.`,
    solutionDiagram: {
      kind: 'lp-region',
      caption: 'Miền nghiệm ngũ giác OABCD và giá trị tối ưu F(x; y)',
      xMax: xm + 2,
      yMax: ym + 2,
      vertices: [
        { x: 0, y: 0, label: 'O(0;0)' },
        { x: xm, y: 0, label: `A(${xm};0)` },
        { x: xm, y: sMax - xm, label: `B(${xm};${sMax - xm})` },
        { x: sMax - ym, y: ym, label: `C(${sMax - ym};${ym})` },
        { x: 0, y: ym, label: `D(0;${ym})` },
      ],
      highlightVertex: {
        x: valB >= valC ? xm : sMax - ym,
        y: valB >= valC ? sMax - xm : ym,
        label: `max F = ${maxF}`,
      },
    },
  });

  // TF3 (Ch.III): Trig values
  const sinVal = tc.num;
  const denVal = tc.den;
  const cosVal = tc.cosNum;
  const tf3Question = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt: `Cho góc $\\alpha$ thỏa mãn ${angleRangeText} và $\\sin\\alpha = \\dfrac{${sinVal}}{${denVal}}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\cos\\alpha ${tc.obtuse ? '< 0' : '> 0'}$.`, isTrue: true },
      { text: `$\\cos\\alpha = \\dfrac{${cosVal}}{${denVal}}$.`, isTrue: true },
      { text: `$\\tan\\alpha = \\dfrac{${sinVal}}{${Math.abs(cosVal)}}$.`, isTrue: !tc.obtuse },
      { text: `$\\sin(180^\\circ - \\alpha) = \\dfrac{${sinVal}}{${denVal}}$.`, isTrue: true },
    ],
    explanation: `Với ${angleRangeText}: $\\cos\\alpha = \\dfrac{${cosVal}}{${denVal}}$, suy ra $\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = \\dfrac{${sinVal}}{${cosVal}}$. Luôn có $\\sin(180^\\circ - \\alpha) = \\sin\\alpha$.`,
  });

  // TF4 (Ch.III): Triangle solving
  const cosA_num = tri.b * tri.b + tri.c * tri.c - tri.a * tri.a;
  const cosA_den = 2 * tri.b * tri.c;
  const gcd = (x: number, y: number): number => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  const gA = gcd(cosA_num, cosA_den);
  const tf4Question = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh $BC = a = ${tri.a}$, $AC = b = ${tri.b}$, $AB = c = ${tri.c}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Nửa chu vi của tam giác $ABC$ là $p = ${pHalf}$.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ bằng $${tri.area}$.`, isTrue: true },
      { text: `Bán kính đường tròn nội tiếp tam giác $ABC$ là $r = ${fmtNum(inradius, 2)}$.`, isTrue: true },
      { text: `$\\cos A = \\dfrac{${cosA_num / gA + 1}}{${cosA_den / gA}}$.`, isTrue: false },
    ],
    explanation: `Ta có $p = ${pHalf}$, $S = ${tri.area}$, $r = \\dfrac{S}{p} = ${fmtNum(inradius, 2)}$. Định lí côsin cho $\\cos A = \\dfrac{b^2+c^2-a^2}{2bc} = \\dfrac{${cosA_num / gA}}{${cosA_den / gA}}$ nên ý d sai.`,
  });

  // Short 1 (Ch.I): Venn diagram
  const totalStu = 40 + (idx % 5) * 2;
  const mathStu = 24 + (idx % 4);
  const physStu = 20 + (idx % 3);
  const neitherStu = 4 + (idx % 3);
  const bothStu = mathStu + physStu - (totalStu - neitherStu);
  const s1Question = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: `Lớp 10A${idx + 1} có $${totalStu}$ học sinh, trong đó có $${mathStu}$ bạn thích môn Toán, $${physStu}$ bạn thích môn Vật lí và $${neitherStu}$ bạn không thích cả hai môn trên. Hỏi có bao nhiêu học sinh thích cả hai môn Toán và Vật lí?`,
    value: bothStu,
    maxDecimals: 0,
    unit: 'học sinh',
    explanation: `**Bước 1:** Số học sinh thích ít nhất một môn là $n(T \\cup L) = ${totalStu} - ${neitherStu} = ${totalStu - neitherStu}$.\n**Bước 2:** Áp dụng công thức $n(T \\cap L) = n(T) + n(L) - n(T \\cup L) = ${mathStu} + ${physStu} - ${totalStu - neitherStu} = ${bothStu}$ học sinh.`,
    solutionDiagram: {
      kind: 'venn',
      caption: 'Sơ đồ Ven phân bố học sinh thích Toán và Vật lí',
      totalLabel: `Tổng: ${totalStu} HS`,
      setA: { label: 'Toán', onlyCount: mathStu - bothStu },
      setB: { label: 'Vật lí', onlyCount: physStu - bothStu },
      bothCount: bothStu,
      outsideCount: neitherStu,
    },
  });

  // Short 2 (Ch.I): Parameter for A subset B
  const leftB = -2 - idx;
  const rightB = 10 + idx;
  const lenA = 4 + (idx % 3); // A = [m; m + lenA] subset [leftB; rightB] => leftB <= m <= rightB - lenA
  const countM = rightB - lenA - leftB + 1;
  const s2Question = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'van-dung',
    prompt: `Cho hai tập hợp $A = [m; m + ${lenA}]$ và $B = [${leftB}; ${rightB}]$. Có bao nhiêu giá trị nguyên của tham số $m$ để $A \\subset B$?`,
    value: countM,
    maxDecimals: 0,
    unit: 'giá trị',
    explanation: `Để $A \\subset B$ thì $\\begin{cases} m \\ge ${leftB} \\\\ m + ${lenA} \\le ${rightB} \\end{cases} \\Leftrightarrow ${leftB} \\le m \\le ${rightB - lenA}$. Số giá trị nguyên của $m$ là $${rightB - lenA} - (${leftB}) + 1 = ${countM}$.`,
  });

  // Short 3 (Ch.II): Optimization / Linear programming real-world problem
  // Resource 1: 2x + y <= 10 + 2*k (Wait: let's choose exact nice vertices!)
  // Production of x (product A) and y (product B):
  // x >= 0, y >= 0, x + y <= 8 + k, 2x + y <= 12 + k
  // Intersection: x = (12+k) - (8+k) = 4, y = 4 + k -> always integer vertex (4, 4+k)!
  const kOpt = idx;
  const maxUnits = 8 + kOpt;
  const maxHours = 12 + kOpt;
  const profitA = 50 + idx * 5; // nghìn đồng
  const profitB = 30 + idx * 3;
  // Evaluate at (0,0)=0, (6+k/2, 0), (0, 8+k), (4, 4+k)
  const cand1 = profitA * (maxHours / 2);
  const cand2 = profitB * maxUnits;
  const cand3 = profitA * 4 + profitB * (4 + kOpt);
  const bestProfit = Math.max(cand1, cand2, cand3);
  const s3Question = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung-cao',
    prompt: `Một xưởng thủ công làm hai loại sản phẩm I và II. Mỗi sản phẩm loại I cần $2$ giờ công và $1\\text{ kg}$ nguyên liệu; mỗi sản phẩm loại II cần $1$ giờ công và $1\\text{ kg}$ nguyên liệu. Xưởng có tối đa $${maxHours}$ giờ công và $${maxUnits}\\text{ kg}$ nguyên liệu. Biết lợi nhuận mỗi sản phẩm loại I là $${profitA}$ nghìn đồng, loại II là $${profitB}$ nghìn đồng. Tìm tổng lợi nhuận lớn nhất (theo đơn vị nghìn đồng) mà xưởng có thể thu được.`,
    value: bestProfit,
    maxDecimals: 1,
    unit: 'nghìn đồng',
    explanation: `Gọi $x, y \\ge 0$ là số sản phẩm loại I, II ($x,y \\in \\mathbb{N}$). Hệ điều kiện: $x+y \\le ${maxUnits}$ và $2x+y \\le ${maxHours}$. Miền nghiệm có các đỉnh $(0;0)$, $(${fmtNum(maxHours / 2, 1)};0)$, $(0;${maxUnits})$ và $(4;${4 + kOpt})$. Tính lợi nhuận $L = ${profitA}x + ${profitB}y$ tại các đỉnh thu được giá trị lớn nhất là $${fmtNum(bestProfit, 1)}$ nghìn đồng.`,
  });

  // Short 4 (Ch.II): Area of triangle x >= 0, y >= 0, x/a + y/b <= 1
  const legA = 4 + idx;
  const legB = 6 + (idx % 4) * 2;
  const triArea = (legA * legB) / 2;
  const s4Question = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: `Tính diện tích miền nghiệm của hệ bất phương trình $\\begin{cases} x \\ge 0 \\\\ y \\ge 0 \\\\ ${legB}x + ${legA}y \\le ${legA * legB} \\end{cases}$ trên mặt phẳng tọa độ $Oxy$.`,
    value: triArea,
    maxDecimals: 1,
    unit: 'đvdt',
    explanation: `Miền nghiệm là tam giác vuông $OAB$ với $O(0;0)$, $A(${legA};0)$, $B(0;${legB})$. Diện tích $S = \\dfrac{1}{2}\\cdot ${legA}\\cdot ${legB} = ${triArea}$.`,
  });

  // Short 5 (Ch.III): Real-world distance using law of cosines at 60° or 120°
  const d1 = 20 + idx * 5;
  const d2 = 30 + idx * 5;
  // angle 60°: d^2 = d1^2 + d2^2 - d1*d2
  const distExact = Math.sqrt(d1 * d1 + d2 * d2 - d1 * d2);
  const s5Question = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Từ vị trí $A$, người ta đo khoảng cách đến hai cây $B$ và $C$ ở hai bên hồ nước lần lượt là $AB = ${d1}\\text{ m}$, $AC = ${d2}\\text{ m}$ và góc $\\widehat{BAC} = 60^\\circ$. Tính khoảng cách $BC$ (làm tròn kết quả đến hàng phần mười, đơn vị mét).`,
    value: Math.round(distExact * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm',
    diagram: {
      kind: 'triangle',
      caption: 'Mô hình đo khoảng cách BC qua hồ nước từ điểm ngắm A',
      vertices: ['A', 'B', 'C'],
      sides: [`${d1} m`, `${d2} m`, 'BC = ?'],
      angles: ['60°'],
    },
    explanation: `**Bước 1:** Áp dụng định lí côsin trong tam giác $ABC$:\n$$BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos 60^\\circ$$\n**Bước 2:** Thay số: $BC = \\sqrt{${d1}^2 + ${d2}^2 - ${d1}\\cdot ${d2}} = \\sqrt{${d1 * d1 + d2 * d2 - d1 * d2}} \\approx ${fmtNum(distExact, 1)}\\text{ m}$.`,
  });

  // Short 6 (Ch.III): Altitude h_a = 2S / a of nice Heron triangle
  const altHa = (2 * tri.area) / tri.a;
  const s6Question = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ có độ dài ba cạnh $a = ${tri.a}$, $b = ${tri.b}$, $c = ${tri.c}$. Tính độ dài đường cao $h_a$ kẻ từ đỉnh $A$ (làm tròn đến hàng phần trăm nếu lẻ).`,
    value: Math.round(altHa * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Diện tích tam giác $S = ${tri.area}$ (tính theo công thức Heron). Ta có $h_a = \\dfrac{2S}{a} = \\dfrac{${2 * tri.area}}{${tri.a}} \\approx ${fmtNum(altHa, 2)}$.`,
  });

  const mcqs: Question[] = [
    makeMcq({
      id: `${prefix}-q1`,
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'nhan-biet',
      prompt: q1.prompt,
      correct: q1.correct,
      wrongs: q1.wrongs,
      rotateSeed: idx,
      explanation: q1.explanation,
    }),
    makeMcq({
      id: `${prefix}-q2`,
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'nhan-biet',
      prompt: q2.prompt,
      correct: q2.correct,
      wrongs: q2.wrongs,
      rotateSeed: idx + 1,
      explanation: q2.explanation,
    }),
    q3Question,
    q4Question,
    q5Question,
    q6Question,
    q7Question,
    q8Question,
    q9Question,
    q10Question,
    q11Question,
    q12Question,
  ];

  const questions: Question[] = [
    ...shuffleWithSeed(mcqs, idx + 701),
    tf1Question,
    tf2Question,
    tf3Question,
    tf4Question,
    ...shuffleWithSeed(
      [s1Question, s2Question, s3Question, s4Question, s5Question, s6Question],
      idx + 801
    ),
  ];

  return {
    id: examId,
    code: `TOAN10-GK1-${numStr}`,
    title: EXAM_TITLES[idx],
    subject: 'toan',
    term: 'gk1',
    category: 'toan-gk1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
    sourceNote: 'Bộ đề tự luyện biên soạn chuẩn cấu trúc 2025 (SGK Kết nối tri thức Toán 10 Tập 1, Ch.I–III).',
    questions,
  };
});
