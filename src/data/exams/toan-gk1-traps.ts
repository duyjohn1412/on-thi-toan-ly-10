import type { Exam, Question } from '@/types/exam';
import { makeMcq, makeShort } from './helpers';

const TRAP_TITLES = [
  'Đề tự luyện nâng cao Giữa HK1 Toán 10 — Đề số 31 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Toán 10 — Đề số 32 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Toán 10 — Đề số 33 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Toán 10 — Đề số 34 (Bẫy & vận dụng cao)',
];

type Spec = {
  chapterId: string;
  lesson: string;
  difficulty: 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';
  prompt: string;
  correct: string;
  wrongs: [string, string, string];
  explanation: string;
};

const MCQ_BANK: Spec[] = [
  // Shell 31
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'thong-hieu',
    prompt:
      'Phủ định của mệnh đề $P: "\\exists x \\in \\mathbb{R},\\; x^2 - 2x + 3 = 0"$ là mệnh đề nào sau đây?',
    correct: '$\\forall x \\in \\mathbb{R},\\; x^2 - 2x + 3 \\ne 0$',
    wrongs: [
      '$\\forall x \\in \\mathbb{R},\\; x^2 - 2x + 3 = 0$',
      '$\\exists x \\in \\mathbb{R},\\; x^2 - 2x + 3 \\ne 0$',
      '$\\forall x \\in \\mathbb{R},\\; x^2 - 2x + 3 < 0$',
    ],
    explanation:
      'Phủ định $\\exists$ thành $\\forall$ và phủ định dấu "$=$" thành "$\\ne$". Thực chất $x^2-2x+3=(x-1)^2+2>0$ nên $P$ sai và $\\overline{P}$ đúng.',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt:
      'Đường thẳng biên của miền nghiệm bất phương trình $3x + 2y - 4 > 0$ có phương trình là:',
    correct: '$3x + 2y - 4 = 0$',
    wrongs: ['$3x + 2y + 4 = 0$', '$3x - 2y - 4 = 0$', '$2x + 3y - 4 = 0$'],
    explanation:
      'Miền nghiệm là nửa mặt phẳng không kể bờ, đường thẳng biên thu được bằng cách thay dấu $>$ bằng dấu $=$: $3x+2y-4=0$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tam giác $ABC$ có $BC = 5$, $CA = 6$, $AB = 7$. Số đo góc $C$ (làm tròn đến độ) bằng:',
    correct: '$78^\\circ$',
    wrongs: ['$79^\\circ$', '$60^\\circ$', '$102^\\circ$'],
    explanation:
      'Theo hệ quả định lí côsin: $\\cos C = \\dfrac{a^2+b^2-c^2}{2ab} = \\dfrac{5^2+6^2-7^2}{2\\cdot 5\\cdot 6} = \\dfrac{12}{60} = \\dfrac{1}{5}$, suy ra $C \\approx 78{,}46^\\circ \\approx 78^\\circ$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'van-dung-cao',
    prompt:
      'Giá trị nhỏ nhất của biểu thức $P = \\sin^4\\alpha + \\cos^4\\alpha$ với mọi góc $\\alpha$ là:',
    correct: '$\\dfrac{1}{2}$',
    wrongs: ['$1$', '$\\dfrac{3}{4}$', '$0$'],
    explanation:
      'Viết $P = (\\sin^2\\alpha+\\cos^2\\alpha)^2 - 2\\sin^2\\alpha\\cos^2\\alpha = 1 - \\dfrac{1}{2}\\sin^2 2\\alpha \\ge 1 - \\dfrac{1}{2} = \\dfrac{1}{2}$. Dấu bằng khi $|\\sin 2\\alpha| = 1$, tức $\\alpha = 45^\\circ$ chẳng hạn.',
  },
  // Shell 32
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: 'Cho hai tập hợp $A = (-\\infty; 3]$ và $B = (1; 7)$. Tập hợp $A \\setminus B$ là:',
    correct: '$(-\\infty; 1]$',
    wrongs: ['$(-\\infty; 1)$', '$(1; 3]$', '$(-\\infty; 3)$'],
    explanation:
      '$A \\setminus B$ gồm các số thuộc $A$ mà không thuộc $B$. Vì $1 \\in A$ nhưng $1 \\notin B$ (do $B$ mở tại $1$) nên $1 \\in A \\setminus B$. Do đó $A \\setminus B = (-\\infty; 1]$.',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt:
      'Giá trị nhỏ nhất của biểu thức $F = x + 2y$ trên miền nghiệm của hệ $\\begin{cases} x+y \\ge 2 \\\\ x \\ge 0,\\; y \\ge 0 \\end{cases}$ là:',
    correct: '$2$',
    wrongs: ['$4$', '$0$', '$6$'],
    explanation:
      'Miền nghiệm có các đỉnh $(2; 0)$ và $(0; 2)$. Tại $(2;0)$: $F = 2$; tại $(0;2)$: $F = 4$. Trên các tia biên $F$ tăng nên giá trị nhỏ nhất là $2$, đạt được tại $(2; 0)$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt:
      'Cho tam giác $ABC$ có $AB = 6$, $AC = 10$, $BC = 14$. Độ dài đường trung tuyến $AM$ xuất phát từ đỉnh $A$ là:',
    correct: '$\\sqrt{19}$',
    wrongs: ['$\\sqrt{29}$', '$\\sqrt{17}$', '$2\\sqrt{6}$'],
    explanation:
      'Theo công thức đường trung tuyến: $AM^2 = \\dfrac{AB^2+AC^2}{2} - \\dfrac{BC^2}{4} = \\dfrac{36+100}{2} - \\dfrac{196}{4} = 68 - 49 = 19$, suy ra $AM = \\sqrt{19}$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'van-dung',
    prompt:
      'Cho $\\tan\\alpha = 2$ với $0^\\circ < \\alpha < 90^\\circ$. Giá trị của biểu thức $P = \\sin^2\\alpha - \\cos^2\\alpha$ bằng:',
    correct: '$\\dfrac{3}{5}$',
    wrongs: ['$-\\dfrac{3}{5}$', '$\\dfrac{4}{5}$', '$\\dfrac{1}{5}$'],
    explanation:
      'Từ $1 + \\tan^2\\alpha = \\dfrac{1}{\\cos^2\\alpha}$ suy ra $\\cos^2\\alpha = \\dfrac{1}{1+4} = \\dfrac{1}{5}$, do đó $\\sin^2\\alpha = \\dfrac{4}{5}$. Vậy $P = \\dfrac{4}{5} - \\dfrac{1}{5} = \\dfrac{3}{5}$.',
  },
  // Shell 33
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'van-dung',
    prompt:
      'Cho tập hợp $A = \\{\\,x \\in \\mathbb{Z} \\mid |x - 1| < 2\\,\\}$. Số tập hợp con có đúng $2$ phần tử của $A$ là:',
    correct: '$3$',
    wrongs: ['$6$', '$8$', '$4$'],
    explanation:
      '$|x-1|<2 \\Leftrightarrow -2 < x-1 < 2 \\Leftrightarrow -1 < x < 3$. Do $x \\in \\mathbb{Z}$ nên $A = \\{0; 1; 2\\}$ có $3$ phần tử. Số tập con gồm $2$ phần tử là $C_3^2 = 3$.',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt:
      'Diện tích miền nghiệm của hệ bất phương trình $\\begin{cases} 3x + 4y \\le 2 \\\\ x \\ge 0 \\\\ y \\ge 0 \\end{cases}$ (đơn vị diện tích) bằng:',
    correct: '$\\dfrac{1}{6}$',
    wrongs: ['$\\dfrac{1}{12}$', '$\\dfrac{1}{3}$', '$\\dfrac{2}{3}$'],
    explanation:
      'Miền nghiệm là tam giác vuông có các đỉnh $(0;0)$, $\\left(\\dfrac{2}{3}; 0\\right)$ và $\\left(0; \\dfrac{1}{2}\\right)$. Diện tích $S = \\dfrac{1}{2}\\cdot\\dfrac{2}{3}\\cdot\\dfrac{1}{2} = \\dfrac{1}{6}$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Diện tích của tam giác có độ dài ba cạnh lần lượt là $5$, $6$, $7$ (tính theo công thức Heron) bằng:',
    correct: '$6\\sqrt{6}$',
    wrongs: ['$6\\sqrt{3}$', '$12$', '$10\\sqrt{3}$'],
    explanation:
      'Nửa chu vi $p = \\dfrac{5+6+7}{2} = 9$. Theo công thức Heron: $S = \\sqrt{9(9-5)(9-6)(9-7)} = \\sqrt{9\\cdot 4\\cdot 3\\cdot 2} = \\sqrt{216} = 6\\sqrt{6}$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Tam giác $ABC$ có $AB = 3$, $AC = 4$, $BC = 5$. Bán kính đường tròn ngoại tiếp tam giác $ABC$ bằng:',
    correct: '$2{,}5$',
    wrongs: ['$5$', '$2$', '$1{,}5$'],
    explanation:
      'Vì $3^2 + 4^2 = 5^2$ nên tam giác $ABC$ vuông tại $A$, cạnh huyền $BC = 5$. Bán kính đường tròn ngoại tiếp tam giác vuông bằng nửa cạnh huyền: $R = \\dfrac{5}{2} = 2{,}5$.',
  },
  // Shell 34
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt:
      'Cho hai tập hợp $A = (-\\infty; 1]$ và $B = (-2; 4)$. Tập hợp $(C_{\\mathbb{R}} A) \\cap B$ là:',
    correct: '$(1; 4)$',
    wrongs: ['$[1; 4)$', '$(1; 4]$', '$(-2; 1]$'],
    explanation:
      '$C_{\\mathbb{R}} A = (1; +\\infty)$. Giao với $B = (-2; 4)$ được $(1; 4)$ (không lấy $4$ vì $B$ mở tại $4$).',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt:
      'Cặp số nào sau đây **không** là nghiệm của hệ bất phương trình $\\begin{cases} x + y \\le 5 \\\\ 2x - y \\ge 1 \\end{cases}$?',
    correct: '$(1; 3)$',
    wrongs: ['$(2; 2)$', '$(3; 1)$', '$(2; 1)$'],
    explanation:
      'Với $(1; 3)$: $x+y = 4 \\le 5$ (đúng nhưng) $2x-y = 2-3 = -1 \\ge 1$ (sai). Các cặp còn lại đều thỏa mãn cả hai bất phương trình.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt:
      'Cho góc $\\alpha$ tù ($90^\\circ < \\alpha < 180^\\circ$) thỏa mãn $\\sin\\alpha = \\dfrac{3}{5}$. Giá trị của $\\tan\\alpha$ bằng:',
    correct: '$-\\dfrac{3}{4}$',
    wrongs: ['$\\dfrac{3}{4}$', '$-\\dfrac{4}{3}$', '$\\dfrac{4}{3}$'],
    explanation:
      'Vì $\\alpha$ tù nên $\\cos\\alpha < 0$. Ta có $\\cos\\alpha = -\\sqrt{1-\\left(\\dfrac{3}{5}\\right)^2} = -\\dfrac{4}{5}$, suy ra $\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha} = -\\dfrac{3}{4}$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt:
      'Cho tam giác $ABC$ có $AC = 6$, $\\widehat{A} = 30^\\circ$ và diện tích $S = 12$. Độ dài cạnh $AB$ bằng:',
    correct: '$8$',
    wrongs: ['$4$', '$6$', '$12$'],
    explanation:
      '$S = \\dfrac{1}{2}\\cdot AB\\cdot AC\\cdot\\sin A \\Rightarrow 12 = \\dfrac{1}{2}\\cdot AB\\cdot 6\\cdot\\sin 30^\\circ = \\dfrac{3}{2}AB$, suy ra $AB = 8$.',
  },
];

const SHORT_BANK: {
  chapterId: string;
  lesson: string;
  difficulty: 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';
  prompt: string;
  value: number;
  maxDecimals: number;
  unit?: string;
  explanation: string;
}[] = [
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tập hợp $A = \\{\\,x \\in \\mathbb{Z} \\mid -2 \\le x \\le 2\\,\\}$. Số tập hợp con của $A$ (kể cả tập rỗng) là bao nhiêu?',
    value: 32,
    maxDecimals: 0,
    unit: 'tập hợp',
    explanation:
      '$A = \\{-2; -1; 0; 1; 2\\}$ có $5$ phần tử. Số tập con của $A$ là $2^5 = 32$.',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung-cao',
    prompt:
      'Tìm giá trị lớn nhất của biểu thức $F = 3x + 2y$ trên miền nghiệm của hệ $\\begin{cases} x + y \\le 4 \\\\ 2x + y \\le 6 \\\\ x \\ge 0,\\; y \\ge 0 \\end{cases}$.',
    value: 10,
    maxDecimals: 0,
    explanation:
      'Miền nghiệm là tứ giác có các đỉnh $(0;0)$, $(3;0)$, $(2;2)$ (giao của $x+y=4$ và $2x+y=6$) và $(0;4)$. Tính $F$ tại các đỉnh: $0$; $9$; $10$; $8$. Vậy $\\max F = 10$ tại $(2;2)$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tam giác $ABC$ có $AB = 5$, $AC = 3$ và $\\widehat{A} = 60^\\circ$. Tính bình phương độ dài cạnh $BC$ (tức $BC^2$).',
    value: 19,
    maxDecimals: 0,
    explanation:
      'Theo định lí côsin: $BC^2 = AB^2 + AC^2 - 2\\cdot AB\\cdot AC\\cdot\\cos A = 25 + 9 - 2\\cdot 5\\cdot 3\\cdot\\dfrac{1}{2} = 34 - 15 = 19$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'van-dung',
    prompt:
      'Tính diện tích của tam giác có độ dài ba cạnh là $13$, $14$, $15$ (theo công thức Heron).',
    value: 84,
    maxDecimals: 0,
    unit: 'đvdt',
    explanation:
      'Nửa chu vi $p = \\dfrac{13+14+15}{2} = 21$. Diện tích $S = \\sqrt{21(21-13)(21-14)(21-15)} = \\sqrt{21\\cdot 8\\cdot 7\\cdot 6} = \\sqrt{7056} = 84$.',
  },
];

export const TOAN_GK1_TRAPS_EXAMS: Exam[] = Array.from({ length: 4 }, (_, idx) => {
  const numStr = String(idx + 31).padStart(2, '0');
  const examId = `toan-gk1-${numStr}`;
  const prefix = `tgk1-${numStr}`;

  const mcqs = MCQ_BANK.slice(idx * 4, idx * 4 + 4).map((spec, j) =>
    makeMcq({
      id: `${prefix}-q${j + 1}`,
      chapterId: spec.chapterId,
      lesson: spec.lesson,
      difficulty: spec.difficulty,
      prompt: spec.prompt,
      correct: spec.correct,
      wrongs: spec.wrongs,
      rotateSeed: idx + j,
      explanation: spec.explanation,
    })
  );

  const sh = SHORT_BANK[idx];
  const shortQ = makeShort({
    id: `${prefix}-s1`,
    chapterId: sh.chapterId,
    lesson: sh.lesson,
    difficulty: sh.difficulty,
    prompt: sh.prompt,
    value: sh.value,
    maxDecimals: sh.maxDecimals,
    ...(sh.unit ? { unit: sh.unit } : {}),
    explanation: sh.explanation,
  });

  const questions: Question[] = [...mcqs, shortQ];

  return {
    id: examId,
    code: `TOAN10-GK1-${numStr}`,
    title: TRAP_TITLES[idx],
    subject: 'toan',
    term: 'gk1',
    category: 'toan-gk1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
    sourceNote:
      'Bộ đề tự luyện nâng cao biên soạn mới (câu bẫy & vận dụng cao, SGK Kết nối tri thức Toán 10 Tập 1, Ch.I–III).',
    questions,
  };
});
