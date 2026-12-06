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
  'Đề thi Cuối HK1 Toán 10 — Đề số 16 (Dạng Chia đoạn Vectơ & Ngoại lệ)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 17 (Dạng Hợp lực Vectơ & Bảng tần số)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 18 (Dạng Tích vô hướng & Biến đổi Thống kê)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 19 (Dạng Tọa độ Hình học & Số vô tỉ)',
  'Đề thi Cuối HK1 Toán 10 — Đề số 20 (Tổng hợp Đa dạng Cuối HK1)',
];

export const TOAN_CK1_DIVERSE_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const num = 16 + idx;
  const examId = `toan-ck1-${num}`;
  const prefix = `tck1-${num}`;

  // Q1 (C1 review): Subset / interval difference
  const sA1 = -4 + idx;
  const sA2 = 5 + idx;
  const sB1 = 1 + idx;
  // A = [sA1; sA2], B = [sB1; +infty) => A \ B = [sA1; sB1)
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'nhan-biet',
    prompt: `Cho hai tập hợp $A = [${sA1}; ${sA2}]$ và $B = [${sB1}; +\\infty)$. Tập hợp $A \\setminus B$ là:`,
    correct: `$[${sA1}; ${sB1})$`,
    wrongs: [`$[${sA1}; ${sB1}]$`, `$(${sB1}; ${sA2}]$`, `$[${sB1}; ${sA2}]$`],
    rotateSeed: idx + 1,
    explanation: `Tập $A \\setminus B$ gồm các phần tử thuộc $A$ nhưng không thuộc $B$, nên loại bỏ phần từ $${sB1}$ trở lên, thu được $[${sA1}; ${sB1})$.`,
  });

  // Q2 (C2 review): Inequality system half-plane test
  const rhsC2 = 4 + idx * 2;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'nhan-biet',
    prompt: `Điểm nào sau đây thuộc miền nghiệm của hệ $\\begin{cases} x - y \\ge 1 \\\\ 2x + y \\le ${rhsC2} \\end{cases}$?`,
    correct: `$(2; 0)$`,
    wrongs: [`$(0; 2)$`, `$(0; 0)$`, `$(10; 1)$`],
    rotateSeed: idx + 2,
    explanation: `Thử $(2; 0)$: $2 - 0 = 2 \\ge 1$ và $2(2) + 0 = 4 \\le ${rhsC2}$ (cả hai đều thỏa mãn).`,
  });

  // Q3 (C3 review): Law of sines R = a / (2 sin A)
  const sideBC = 6 * (idx + 1);
  const q3R = sideBC / Math.sqrt(3);
  const q3Correct = `$${2 * (idx + 1)}\\sqrt{3}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt: `Tam giác $ABC$ có cạnh $BC = ${sideBC}$ và góc $\\widehat{A} = 60^\\circ$. Bán kính đường tròn ngoại tiếp $R$ của tam giác $ABC$ bằng:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [
        `$${4 * (idx + 1)}\\sqrt{3}$`,
        `$${3 * (idx + 1)}$`,
        `$${Math.round(q3R)}$`,
      ],
      ['$15$', '$24$', '$30$']
    ),
    rotateSeed: idx + 3,
    explanation: `Theo định lí sin: $R = \\dfrac{BC}{2\\sin 60^\\circ} = \\dfrac{${sideBC}}{\\sqrt{3}} = ${2 * (idx + 1)}\\sqrt{3}$.`,
  });

  // Q4 (C4): Section division point on line segment (AM = k/(k+1) AB)
  // 2 MA + MB = 0 <=> M in segment AB with MA = 1/3 AB, i.e., AM = 1/3 AB
  // Let's parameterize ratio r = 2 + idx: r*MA + MB = 0 => M satisfies (r+1)*AM = AB? Wait: r*MA + (MA + AB) = 0 => (r+1)*MA + AB = 0 => AM = 1/(r+1) AB!
  const ratioR = 2 + idx; // 2..6
  const q4Correct = `$\\overrightarrow{AM} = \\dfrac{1}{${ratioR + 1}}\\overrightarrow{AB}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'toan-c4',
    lesson: 'Bài 9. Tích của một vectơ với một số',
    difficulty: 'thong-hieu',
    prompt: `Cho đoạn thẳng $AB$ và điểm $M$ thỏa mãn đẳng thức $${ratioR}\\overrightarrow{MA} + \\overrightarrow{MB} = \\vec{0}$. Khẳng định nào sau đây ĐÚNG?`,
    correct: q4Correct,
    wrongs: [
      `$\\overrightarrow{AM} = \\dfrac{1}{${ratioR}}\\overrightarrow{AB}$`,
      `$\\overrightarrow{AM} = \\dfrac{${ratioR}}{${ratioR + 1}}\\overrightarrow{AB}$`,
      `$\\overrightarrow{AM} = -\\dfrac{1}{${ratioR + 1}}\\overrightarrow{AB}$`,
    ],
    rotateSeed: idx,
    explanation: `Ta có $${ratioR}\\overrightarrow{MA} + (\\overrightarrow{MA} + \\overrightarrow{AB}) = \\vec{0} \\Leftrightarrow ${ratioR + 1}\\overrightarrow{MA} = -\\overrightarrow{AB} \\Leftrightarrow \\overrightarrow{AM} = \\dfrac{1}{${ratioR + 1}}\\overrightarrow{AB}$.`,
  });

  // Q5 (C4): Dot product in equilateral triangle or isosceles right triangle
  // Equilateral triangle ABC side a: AB . BC = a * a * cos(120°) = -a^2 / 2
  const sideEq = 2 + idx * 2; // 2, 4, 6, 8, 10
  const dotEq = -(sideEq * sideEq) / 2;
  const q5Correct = `$${dotEq}$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác đều $ABC$ cạnh $a = ${sideEq}$. Giá trị của tích vô hướng $\\overrightarrow{AB} \\cdot \\overrightarrow{BC}$ bằng:`,
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [`$${-dotEq}$`, `$${sideEq * sideEq}$`, `$${dotEq * 2}$`],
      ['$0$', '$-5$', '$15$']
    ),
    rotateSeed: idx + 1,
    explanation: `Góc giữa hai vectơ $\\overrightarrow{AB}$ và $\\overrightarrow{BC}$ là góc ngoài tại $B$, bằng $120^\\circ$. Do đó $\\overrightarrow{AB}\\cdot\\overrightarrow{BC} = ${sideEq}\\cdot ${sideEq}\\cdot\\cos 120^\\circ = ${dotEq}$.`,
  });

  // Q6 (C4): Three forces in equilibrium -> magnitude of third force
  // F1 = 3*k, F2 = 4*k perpendicular -> |F3| = |F1 + F2| = 5*k
  const fScale = idx + 2; // 2..6
  const f1Val = 3 * fScale;
  const f2Val = 4 * fScale;
  const f3Val = 5 * fScale;
  const q6Correct = `$${f3Val}\\text{ N}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'toan-c4',
    lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Một chất điểm đứng yên dưới tác dụng của ba lực $\\vec{F}_1, \\vec{F}_2, \\vec{F}_3$ đồng quy thỏa mãn $\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 = \\vec{0}$. Biết $\\vec{F}_1 \\perp \\vec{F}_2$, $|\\vec{F}_1| = ${f1Val}\\text{ N}$ và $|\\vec{F}_2| = ${f2Val}\\text{ N}$. Độ lớn của lực $\\vec{F}_3$ là:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${f1Val + f2Val}\\text{ N}$`, `$${f2Val - f1Val}\\text{ N}$`, `$${f3Val * 2}\\text{ N}$`],
      ['$25\\text{ N}$', '$50\\text{ N}$', '$75\\text{ N}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Từ $\\vec{F}_3 = -(\\vec{F}_1 + \\vec{F}_2)$ và $\\vec{F}_1 \\perp \\vec{F}_2$, suy ra $|\\vec{F}_3| = \\sqrt{|\\vec{F}_1|^2 + |\\vec{F}_2|^2} = \\sqrt{${f1Val}^2 + ${f2Val}^2} = ${f3Val}\\text{ N}$.`,
  });

  // Q7 (C4): Point C(x; 0) on Ox so that triangle ABC is right-angled at A
  // A(1, 2), B(3, 6): vec(AB) = (2, 4). Point C(x, 0): vec(AC) = (x - 1, -2).
  // AB perp AC <=> 2(x - 1) + 4(-2) = 0 <=> 2x - 2 - 8 = 0 <=> x = 5!
  // Let's parameterize A(1, k), B(3, k+4): vec(AB) = (2, 4), vec(AC) = (x-1, -k) => 2(x-1) - 4k = 0 => x = 1 + 2k!
  const ay7 = 2 + idx; // 2..6
  const xC7 = 1 + 2 * ay7;
  const q7Correct = `$C(${xC7}; 0)$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10–11. Tọa độ vectơ và Tích vô hướng',
    difficulty: 'van-dung',
    prompt: `Trong mặt phẳng $Oxy$, cho hai điểm $A(1; ${ay7})$ và $B(3; ${ay7 + 4})$. Tọa độ điểm $C$ nằm trên trục hoành $Ox$ sao cho tam giác $ABC$ vuông tại $A$ là:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$C(${xC7 + 2}; 0)$`, `$C(${-xC7}; 0)$`, `$C(0; ${xC7})$`],
      ['$C(1; 0)$', '$C(2; 0)$', '$C(-3; 0)$']
    ),
    rotateSeed: idx + 3,
    explanation: `Vì $C \\in Ox$ nên $C(x; 0)$. Ta có $\\overrightarrow{AB} = (2; 4)$ và $\\overrightarrow{AC} = (x - 1; -${ay7})$. Tam giác $ABC$ vuông tại $A \\Leftrightarrow \\overrightarrow{AB}\\cdot\\overrightarrow{AC} = 0 \\Leftrightarrow 2(x - 1) - 4\\cdot ${ay7} = 0 \\Leftrightarrow x = ${xC7}$.`,
  });

  // Q8 (C4): Angle between two coordinate vectors (45° or 135°)
  // u = (k, 0), v = (m, m) => cos = k*m / (|k| * m*sqrt(2)) = +/- 1/sqrt(2) -> 45° or 135°
  const uSign = idx % 2 === 0 ? 1 : -1;
  const uMag = 2 + idx;
  const angAns = uSign > 0 ? `$45^\\circ$` : `$135^\\circ$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, góc giữa hai vectơ $\\vec{u} = (${uSign * uMag}; 0)$ và $\\vec{v} = (${uMag}; ${uMag})$ bằng:`,
    correct: angAns,
    wrongs: [uSign > 0 ? `$135^\\circ$` : `$45^\\circ$`, `$60^\\circ$`, `$90^\\circ$`],
    rotateSeed: idx,
    explanation: `$\\cos(\\vec{u}, \\vec{v}) = \\dfrac{\\vec{u}\\cdot\\vec{v}}{|\\vec{u}||\\vec{v}|} = \\dfrac{${uSign * uMag * uMag}}{${uMag}\\cdot ${uMag}\\sqrt{2}} = ${uSign > 0 ? '\\dfrac{\\sqrt{2}}{2}' : '-\\dfrac{\\sqrt{2}}{2}'}$, suy ra góc bằng ${uSign > 0 ? '$45^\\circ$' : '$135^\\circ$'}.`,
  });

  // Q9 (C5): Rounding irrational constants
  const irrCases = [
    { name: '\\pi \\approx 3{,}1415926', d: '0{,}001', ans: '3{,}142', w1: '3{,}141', w2: '3{,}14', w3: '3{,}15' },
    { name: '\\sqrt{2} \\approx 1{,}4142135', d: '0{,}01', ans: '1{,}41', w1: '1{,}42', w2: '1{,}414', w3: '1{,}4' },
    { name: '\\sqrt{3} \\approx 1{,}7320508', d: '0{,}005', ans: '1{,}73', w1: '1{,}732', w2: '1{,}74', w3: '1{,}7' },
    { name: '\\sqrt{5} \\approx 2{,}2360679', d: '0{,}01', ans: '2{,}24', w1: '2{,}23', w2: '2{,}236', w3: '2{,}2' },
    { name: 'e \\approx 2{,}7182818', d: '0{,}002', ans: '2{,}72', w1: '2{,}718', w2: '2{,}71', w3: '2{,}7' },
  ];
  const ir = irrCases[idx];
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'nhan-biet',
    prompt: `Biết số gần đúng của hằng số $${ir.name}$ với độ chính xác $d = ${ir.d}$. Số quy tròn chuẩn của số gần đúng này là:`,
    correct: `$${ir.ans}$`,
    wrongs: [`$${ir.w1}$`, `$${ir.w2}$`, `$${ir.w3}$`],
    rotateSeed: idx + 1,
    explanation: `Với độ chính xác $d = ${ir.d}$, ta quy tròn đến hàng đứng ngay bên trái hàng khác $0$ đầu tiên của $d$, cho kết quả $${ir.ans}$.`,
  });

  // Q10 (C5): Mode of a frequency table
  const scoresMode = [6, 7, 8, 9, 10];
  const freqsMode = [
    [3, 5, 12, 7, 3],
    [2, 14, 8, 4, 2],
    [4, 6, 7, 11, 2],
    [5, 8, 15, 6, 1],
    [2, 13, 6, 5, 4],
  ][idx];
  const maxFreqIdx = freqsMode.indexOf(Math.max(...freqsMode));
  const modeVal = scoresMode[maxFreqIdx];
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'nhan-biet',
    prompt: `Điểm kiểm tra $15$ phút của một tổ học sinh được thống kê theo tần số: điểm $6$ (${freqsMode[0]} bạn), điểm $7$ (${freqsMode[1]} bạn), điểm $8$ (${freqsMode[2]} bạn), điểm $9$ (${freqsMode[3]} bạn), điểm $10$ (${freqsMode[4]} bạn). Mốt $M_o$ của mẫu số liệu là:`,
    correct: `$${modeVal}$`,
    wrongs: scoresMode
      .filter((s) => s !== modeVal)
      .slice(0, 3)
      .map((s) => `$${s}$`) as [string, string, string],
    rotateSeed: idx + 2,
    explanation: `Giá trị có tần số lớn nhất là điểm $${modeVal}$ (xuất hiện $${freqsMode[maxFreqIdx]}$ lần), nên mốt là $M_o = ${modeVal}$.`,
  });

  // Q11 (C5): Effect of scaling + shifting dataset on standard deviation / variance
  const oldStd = 2 + idx; // 2..6
  const multK = 2 + (idx % 2); // 2 or 3
  const newStd = oldStd * multK;
  const q11Correct = `$${newStd}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Một mẫu số liệu có độ lệch chuẩn bằng $${oldStd}$. Nếu nhân tất cả các giá trị trong mẫu với $${multK}$ rồi cộng thêm $5$, thì độ lệch chuẩn của mẫu số liệu mới bằng bao nhiêu?`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${newStd + 5}$`, `$${oldStd + 5}$`, `$${oldStd}$`],
      ['$1$', '$25$', '$30$']
    ),
    rotateSeed: idx + 3,
    explanation: `Cộng cùng một hằng số $5$ vào mọi giá trị không làm thay đổi độ phân tán; nhân mọi giá trị với $${multK}$ làm độ lệch chuẩn nhân lên $${multK}$ lần: $s_{\\text{mới}} = ${multK}\\cdot ${oldStd} = ${newStd}$.`,
  });

  // Q12 (C5): Comparing dispersion of two students/machines
  const varA = 1.2 + idx * 0.4;
  const varB = 3.5 + idx * 0.5;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'thong-hieu',
    prompt: `Hai xạ thủ $A$ và $B$ có điểm trung bình bằng nhau sau $20$ phát bắn. Phương sai điểm số của xạ thủ $A$ là $s_A^2 = ${fmtNum(varA, 1)}$ và của xạ thủ $B$ là $s_B^2 = ${fmtNum(varB, 1)}$. Kết luận nào sau đây ĐÚNG?`,
    correct: `Xạ thủ $A$ bắn ổn định hơn xạ thủ $B$ vì $s_A^2 < s_B^2$.`,
    wrongs: [
      `Xạ thủ $B$ bắn ổn định hơn xạ thủ $A$ vì $s_B^2 > s_A^2$.`,
      `Hai xạ thủ bắn ổn định như nhau vì có điểm trung bình bằng nhau.`,
      `Xạ thủ $B$ luôn đạt điểm cao nhất trong từng phát bắn.`,
    ],
    rotateSeed: idx,
    explanation: `Phương sai càng nhỏ thì mức độ phân tán quanh số trung bình càng thấp, tức kết quả càng đồng đều và ổn định hơn.`,
  });

  // TF1 (C1-C3): Integrated Ch. I-III review
  const tfSide = 5 + idx;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'toan-c3',
    lesson: 'Tổng ôn Kiến thức Chương I–III',
    difficulty: 'thong-hieu',
    prompt: `Cho tam giác đều $ABC$ có cạnh bằng $${tfSide}$ và xét tập $M = \\{x \\in \\mathbb{N}^* \\mid x \\le ${tfSide}\\}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Tập $M$ có $${tfSide}$ phần tử.`, isTrue: true },
      { text: `Diện tích tam giác $ABC$ là $\\dfrac{${tfSide * tfSide}\\sqrt{3}}{4}$.`, isTrue: true },
      { text: `Bán kính đường tròn ngoại tiếp tam giác $ABC$ là $R = \\dfrac{${tfSide}\\sqrt{3}}{3}$.`, isTrue: true },
      { text: `$\\cos 120^\\circ = \\dfrac{1}{2}$.`, isTrue: false },
    ],
    explanation: `(a), (b), (c) đều đúng ($S = \\dfrac{a^2\\sqrt{3}}{4}$, $R = \\dfrac{a}{\\sqrt{3}} = \\dfrac{a\\sqrt{3}}{3}$). (d) Sai vì $\\cos 120^\\circ = -\\dfrac{1}{2}$.`,
  });

  // TF2 (C4): Equilateral triangle / right isosceles triangle vector decomposition & dot product
  const eqSide2 = 6;
  const eqDot = (eqSide2 * eqSide2) / 2; // 18
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 9 & 11. Vectơ chia đoạn và tích vô hướng',
    difficulty: 'van-dung',
    prompt: `Cho tam giác đều $ABC$ cạnh $a = 6$, lấy điểm $D$ trên cạnh $BC$ sao cho $BD = 2DC$ và $M$ là trung điểm $AC$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\overrightarrow{BD} = \\dfrac{2}{3}\\overrightarrow{BC}$.`, isTrue: true },
      { text: `$\\overrightarrow{AD} = \\dfrac{1}{3}\\overrightarrow{AB} + \\dfrac{2}{3}\\overrightarrow{AC}$.`, isTrue: true },
      { text: `$\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = ${eqDot}$.`, isTrue: true },
      { text: `$\\overrightarrow{BM} = \\dfrac{1}{2}\\overrightarrow{BA} + \\overrightarrow{BC}$.`, isTrue: false }, // 1/2 BA + 1/2 BC
    ],
    explanation: `(a) $D$ nằm giữa $B, C$ và $BD = \\frac{2}{3}BC$ (Đúng); (b) $\\overrightarrow{AD} = \\overrightarrow{AB} + \\dfrac{2}{3}(\\overrightarrow{AC} - \\overrightarrow{AB}) = \\dfrac{1}{3}\\overrightarrow{AB} + \\dfrac{2}{3}\\overrightarrow{AC}$ (Đúng); (c) $\\overrightarrow{AB}\\cdot\\overrightarrow{AC} = 6\\cdot 6\\cdot\\cos 60^\\circ = 18$ (Đúng); (d) Sai vì $M$ là trung điểm $AC$ nên $\\overrightarrow{BM} = \\dfrac{1}{2}\\overrightarrow{BA} + \\dfrac{1}{2}\\overrightarrow{BC}$.`,
  });

  // TF3 (C4): Coordinate right-isosceles triangle in Oxy
  // A(1, 1), B(1 + L, 1), C(1, 1 + L) -> right isosceles at A with leg L = 3 + idx
  const legL = 3 + idx;
  const bx3 = 1 + legL;
  const cy3 = 1 + legL;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10–11. Tọa độ và Tích vô hướng',
    difficulty: 'van-dung',
    prompt: `Trong mặt phẳng $Oxy$, cho ba điểm $A(1; 1)$, $B(${bx3}; 1)$ và $C(1; ${cy3})$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `$\\overrightarrow{AB} = (${legL}; 0)$ và $\\overrightarrow{AC} = (0; ${legL})$.`, isTrue: true },
      { text: `Tam giác $ABC$ là tam giác vuông cân tại $A$.`, isTrue: true },
      { text: `Tọa độ điểm $D(${bx3}; ${cy3})$ làm cho $ABDC$ là hình vuông.`, isTrue: true },
      { text: `Góc $\\widehat{ABC} = 60^\\circ$.`, isTrue: false }, // 45°
    ],
    explanation: `$\\overrightarrow{AB} = (${legL};0)$ và $\\overrightarrow{AC} = (0;${legL})$ vuông góc và có cùng độ dài $${legL}$ nên $\\triangle ABC$ vuông cân tại $A$, $\\widehat{ABC} = 45^\\circ$ (ý d sai). Điểm $D(${bx3}; ${cy3})$ tạo thành hình vuông $ABDC$ (ý c đúng).`,
  });

  // TF4 (C5): Frequency table of 20 items: mean, median, variance
  // Values: 2, 4, 6, 8, 10 with freqs [2, 4, 8, 4, 2] -> N = 20, symmetric around 6!
  // Let's shift all values by centerOffset = idx*2 -> [2+c, 4+c, 6+c, 8+c, 10+c] -> mean = 6+c, median = 6+c, mode = 6+c!
  // Variance = [ 2*(16) + 4*(4) + 8*(0) + 4*(4) + 2*(16) ] / 20 = (32 + 16 + 0 + 16 + 32)/20 = 96/20 = 4.8!
  const cOff = idx * 2;
  const vList = [2 + cOff, 4 + cOff, 6 + cOff, 8 + cOff, 10 + cOff];
  const meanFreq = 6 + cOff;
  const varFreq = 4.8;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13–14. Thống kê bảng tần số',
    difficulty: 'van-dung',
    prompt: `Kết quả đo thời gian hoàn thành một bài tập (phút) của $20$ học sinh được cho trong bảng: giá trị $${vList[0]}$ ($2$ em), $${vList[1]}$ ($4$ em), $${vList[2]}$ ($8$ em), $${vList[3]}$ ($4$ em), $${vList[4]}$ ($2$ em). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Số trung bình của mẫu số liệu là $\\bar{x} = ${meanFreq}$.`, isTrue: true },
      { text: `Trung vị và mốt của mẫu số liệu đều bằng $${meanFreq}$.`, isTrue: true },
      { text: `Phương sai của mẫu số liệu là $s^2 = 4{,}8$.`, isTrue: true },
      { text: `Khoảng biến thiên của mẫu số liệu bằng $10$.`, isTrue: false }, // (10+cOff) - (2+cOff) = 8
    ],
    explanation: `Do bảng tần số đối xứng quanh $${meanFreq}$ nên $\\bar{x} = M_e = M_o = ${meanFreq}$. Phương sai $s^2 = \\dfrac{2\\cdot(-4)^2 + 4\\cdot(-2)^2 + 8\\cdot 0 + 4\\cdot 2^2 + 2\\cdot 4^2}{20} = \\dfrac{96}{20} = ${fmtNum(varFreq, 1)}$. Khoảng biến thiên $R = ${vList[4]} - ${vList[0]} = 8$ (ý d sai).`,
  });

  // Short 1 (C4): Magnitude of resultant of 3 coordinate forces
  // F1 = (2, 1), F2 = (3, -5), F3 = (1 + idx, 7) -> sum = (6 + idx, 3) -> magnitude = sqrt((6+idx)^2 + 9)
  const fxSum = 6 + idx;
  const fySum = 3;
  const fMag = Math.sqrt(fxSum * fxSum + fySum * fySum);
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: `Trong mặt phẳng $Oxy$, một vật chịu tác dụng đồng thời của ba lực $\\vec{F}_1 = (2; 1)$, $\\vec{F}_2 = (3; -5)$ và $\\vec{F}_3 = (${1 + idx}; 7)$ (đơn vị $\\text{N}$). Tính độ lớn hợp lực $\\vec{F} = \\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3$ (làm tròn đến hàng phần trăm, đơn vị $\\text{N}$).`,
    value: Math.round(fMag * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'N',
    explanation: `Hợp lực có tọa độ $\\vec{F} = (2+3+${1 + idx};\\; 1-5+7) = (${fxSum}; ${fySum})$. Độ lớn $|\\vec{F}| = \\sqrt{${fxSum}^2 + ${fySum}^2} = \\sqrt{${fxSum * fxSum + fySum * fySum}} \\approx ${fmtNum(fMag, 2)}\\text{ N}$.`,
  });

  // Short 2 (C4): Sum of x-coordinates where AM perp BM with M(x, 0)
  // A(1, 3), B(7, 2 + k): vec(MA) = (1 - x, 3), vec(MB) = (7 - x, 2 + k)
  // MA . MB = (1 - x)(7 - x) + 3*(2 + k) = x^2 - 8x + 7 + 6 + 3k = x^2 - 8x + (13 + 3k) = 0
  // Choose k such that discriminant > 0: e.g., A(1, 1), B(5+2*idx, 2): MA.MB = (1-x)(5+2*idx-x) + 2 = x^2 - (6+2*idx)x + 7+2*idx = 0
  // Delta = (6+2*idx)^2 - 4(7+2*idx) = 36 + 24*idx + 4*idx^2 - 28 - 8*idx = 8 + 16*idx + 4*idx^2 > 0!
  // Sum of roots by Vieta = 6 + 2*idx!
  const bx2 = 5 + 2 * idx;
  const sumRootsX = 1 + bx2;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'van-dung-cao',
    prompt: `Trong mặt phẳng $Oxy$, cho hai điểm $A(1; 1)$ và $B(${bx2}; 2)$. Biết có hai điểm $M_1(x_1; 0)$ và $M_2(x_2; 0)$ trên trục $Ox$ nhìn đoạn $AB$ dưới một góc vuông ($\\widehat{AM_1B} = \\widehat{AM_2B} = 90^\\circ$). Tính tổng $x_1 + x_2$.`,
    value: sumRootsX,
    maxDecimals: 0,
    explanation: `Với $M(x; 0)$, $\\overrightarrow{MA}\\cdot\\overrightarrow{MB} = 0 \\Leftrightarrow (1 - x)(${bx2} - x) + 1\\cdot 2 = 0 \\Leftrightarrow x^2 - ${sumRootsX}x + ${bx2 + 2} = 0$. Phương trình có $\\Delta > 0$ và theo hệ thức Vi-ét, $x_1 + x_2 = ${sumRootsX}$.`,
  });

  // Short 3 (C4): Coefficient sum x + y for AN = x AB + y AC
  // M is midpoint of BC, N satisfies AN = k * AM (wait: k = 1/3, 2/5, 3/4...)
  // Or N is on BC with BN = p/(p+q) BC => AN = (q/(p+q)) AB + (p/(p+q)) AC => x + y = 1! Too easy if x+y=1.
  // Better: CM = m * CB (m = 2+idx -> wait no, let M be midpoint of AB, N satisfies BN = 1/3 BC => AN = AB + 1/3(AC - AB) = 2/3 AB + 1/3 AC? Still x+y=1!).
  // Use point I inside triangle: AI = 1/(r+1) AB + r/(r+1) AC? No, scale AM: let P be midpoint of BM where M is midpoint of BC!
  // AP = 1/2(AB + AM) = 1/2 AB + 1/4(AB + AC) = 3/4 AB + 1/4 AC! Still 1!
  // Of course any point ON segment BC has x+y=1; make P NOT on BC: P satisfies BP = 2 PM => AP = 1/3(AB + 2AM)? Still 1? Wait: P is on BM so still on... no! M is midpoint of BC, so P is on median!
  // If P is midpoint of AM: AP = 1/2 AM = 1/4 AB + 1/4 AC => x + y = 0.5!
  // Let P satisfy AP = t * AM where M is midpoint of BC, t = 1/2, 2/3, 3/4, 3/5, 4/5 => x = t/2, y = t/2 => x + y = t!
  // Or more interesting: AQ = k * AB + n * AM (with M midpoint of BC) -> AQ = (k + n/2) AB + (n/2) AC -> x + y = k + n!
  // Wait: let vector u = (2+idx)*AB - AC + ... let's keep it purely geometric:
  // Cho tam giác ABC, M là trung điểm BC, điểm K thỏa mãn KA + 2KB + 2KC = 0 => AK = 2/5 AB + 2/5 AC => x + y = 4/5 = 0.8!
  // Parameterize: KA + w*KB + w*KC = 0 => AK*(1 + 2w) = w(AB + AC) => x + y = 2w / (1 + 2w)!
  const wCoef = idx + 1; // 1, 2, 3, 4, 5 -> 2/3, 4/5, 6/7, 8/9, 10/11
  const sumXY = (2 * wCoef) / (1 + 2 * wCoef);
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'toan-c4',
    lesson: 'Bài 9. Tích của một vectơ với một số',
    difficulty: 'van-dung',
    prompt: `Cho tam giác $ABC$ và điểm $K$ thỏa mãn $\\overrightarrow{KA} + ${wCoef}\\overrightarrow{KB} + ${wCoef}\\overrightarrow{KC} = \\vec{0}$. Biết $\\overrightarrow{AK} = x\\overrightarrow{AB} + y\\overrightarrow{AC}$, tính giá trị của $x + y$ (làm tròn đến hàng phần trăm).`,
    value: Math.round(sumXY * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Chèn điểm $A$: $\\overrightarrow{KA} + ${wCoef}(\\overrightarrow{KA}+\\overrightarrow{AB}) + ${wCoef}(\\overrightarrow{KA}+\\overrightarrow{AC}) = \\vec{0} \\Leftrightarrow ${1 + 2 * wCoef}\\overrightarrow{AK} = ${wCoef}\\overrightarrow{AB} + ${wCoef}\\overrightarrow{AC}$. Suy ra $x = y = \\dfrac{${wCoef}}{${1 + 2 * wCoef}}$ và $x + y = \\dfrac{${2 * wCoef}}{${1 + 2 * wCoef}} \\approx ${fmtNum(sumXY, 2)}$.`,
  });

  // Short 4 (C5): Mean from asymmetric frequency table (N = 25)
  const vals4 = [10, 12, 14, 16, 18];
  const freqs4 = [
    [2, 5, 10, 6, 2], // sum = 20+60+140+96+36 = 352 / 25 = 14.08
    [3, 4, 9, 5, 4], // sum = 30+48+126+80+72 = 356 / 25 = 14.24
    [1, 6, 8, 7, 3], // sum = 10+72+112+112+54 = 360 / 25 = 14.4
    [2, 7, 7, 6, 3], // sum = 20+84+98+96+54 = 352 / 25 = 14.08
    [4, 5, 7, 6, 3], // sum = 40+60+98+96+54 = 348 / 25 = 13.92
  ][idx];
  const sum4 = vals4.reduce((acc, v, k) => acc + v * freqs4[k], 0);
  const mean4 = sum4 / 25;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'nhan-biet',
    prompt: `Thời gian (giây) chạy $100\\text{ m}$ của $25$ học sinh được ghi lại theo bảng tần số: $10\\text{ s}$ (${freqs4[0]} em), $12\\text{ s}$ (${freqs4[1]} em), $14\\text{ s}$ (${freqs4[2]} em), $16\\text{ s}$ (${freqs4[3]} em), $18\\text{ s}$ (${freqs4[4]} em). Tính số trung bình cộng $\\bar{x}$ của mẫu số liệu (đơn vị giây).`,
    value: Math.round(mean4 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 's',
    explanation: `$\\bar{x} = \\dfrac{10\\cdot ${freqs4[0]} + 12\\cdot ${freqs4[1]} + 14\\cdot ${freqs4[2]} + 16\\cdot ${freqs4[3]} + 18\\cdot ${freqs4[4]}}{25} = \\dfrac{${sum4}}{25} = ${fmtNum(mean4, 2)}\\text{ s}$.`,
  });

  // Short 5 (C5): Count how many outliers exist in an 11-number sorted dataset
  // Odd N = 11 => Q1 is index 2 (3rd item), Q3 is index 8 (9th item)!
  // Make middle items [18, 19, 20, 21, 22, 23, 24, 25, 26] => Q1 = 20, Q3 = 24, IQR = 4 -> bounds [20 - 6, 24 + 6] = [14, 30]!
  // Let's vary outer values!
  const outlierDatasets = [
    { arr: [5, 19, 20, 21, 22, 23, 23, 24, 24, 25, 35], q1: 20, q3: 24, low: 14, high: 30, count: 2 },
    { arr: [18, 19, 20, 21, 22, 23, 23, 24, 24, 32, 40], q1: 20, q3: 24, low: 14, high: 30, count: 2 },
    { arr: [8, 12, 20, 21, 22, 23, 23, 24, 24, 25, 39], q1: 20, q3: 24, low: 14, high: 30, count: 3 },
    { arr: [16, 18, 20, 21, 22, 22, 23, 24, 24, 26, 33], q1: 20, q3: 24, low: 14, high: 30, count: 1 },
    { arr: [2, 10, 20, 21, 22, 23, 23, 24, 24, 36, 45], q1: 20, q3: 24, low: 14, high: 30, count: 4 },
  ];
  const od = outlierDatasets[idx];
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'van-dung',
    prompt: `Cho mẫu số liệu đã sắp xếp gồm $11$ giá trị: $${od.arr.join(';\\; ')}$. Theo quy tắc khoảng tứ phân vị ($x < Q_1 - 1{,}5\\Delta_Q$ hoặc $x > Q_3 + 1{,}5\\Delta_Q$), mẫu số liệu này có tất cả bao nhiêu giá trị ngoại lệ?`,
    value: od.count,
    maxDecimals: 0,
    unit: 'giá trị',
    explanation: `Với $N = 11$, trung vị là phần tử thứ $6$ nên nửa dưới gồm $5$ số đầu có $Q_1 = ${od.q1}$, nửa trên gồm $5$ số cuối có $Q_3 = ${od.q3}$. Suy ra $\\Delta_Q = ${od.q3 - od.q1}$. Miền hợp lệ là $[${od.low}; ${od.high}]$, ngoài khoảng này có $${od.count}$ giá trị ngoại lệ.`,
  });

  // Short 6 (C5): Standard deviation of frequency table
  const var4 =
    vals4.reduce((acc, v, k) => acc + freqs4[k] * (v - mean4) * (v - mean4), 0) / 25;
  const std4 = Math.sqrt(var4);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'van-dung',
    prompt: `Thời gian (giây) hoàn thành một bài tập của $25$ học sinh được cho trong bảng tần số: $10\\text{ s}$ (${freqs4[0]} em), $12\\text{ s}$ (${freqs4[1]} em), $14\\text{ s}$ (${freqs4[2]} em), $16\\text{ s}$ (${freqs4[3]} em), $18\\text{ s}$ (${freqs4[4]} em), có số trung bình $\\bar{x} = ${fmtNum(mean4, 2)}\\text{ s}$. Tính độ lệch chuẩn $s$ của mẫu số liệu (làm tròn đến hàng phần trăm).`,
    value: Math.round(std4 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Phương sai $s^2 = \\dfrac{1}{25}\\sum n_i(x_i - \\bar{x})^2 \\approx ${fmtNum(var4, 4)}$, suy ra độ lệch chuẩn $s = \\sqrt{s^2} \\approx ${fmtNum(std4, 2)}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed([q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12], idx + 1001),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 1051),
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
    sourceNote: 'Bộ đề mở rộng đa dạng hóa (ToanMath & SGK Kết nối tri thức Tập 1, Ch.I–V).',
    questions,
  };
});
