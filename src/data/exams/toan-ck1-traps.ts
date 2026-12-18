import type { Exam, Question } from '@/types/exam';
import { makeMcq, makeShort } from './helpers';

const TRAP_TITLES = [
  'Đề tự luyện nâng cao Cuối HK1 Toán 10 — Đề số 31 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Toán 10 — Đề số 32 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Toán 10 — Đề số 33 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Toán 10 — Đề số 34 (Bẫy & vận dụng cao)',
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
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: 'Cho hai tập hợp $A = (-1; 2)$ và $B = (0; 3)$. Tập hợp $A \\cap B$ là:',
    correct: '$(0; 2)$',
    wrongs: ['$[0; 2]$', '$(0; 2]$', '$(-1; 3)$'],
    explanation:
      'Giao của hai khoảng mở: $A \\cap B = (0; 2)$ (không lấy $0$ vì $A$ mở tại $0$, không lấy $2$ vì $A$ mở tại $2$).',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt:
      'Trong mặt phẳng tọa độ $Oxy$, điểm nào sau đây nằm trên đường thẳng biên của bất phương trình $3x + 2y - 4 > 0$?',
    correct: '$(0; 2)$',
    wrongs: ['$(1; 0)$', '$(2; 2)$', '$(2; 0)$'],
    explanation:
      'Thay tọa độ vào biểu thức $3x+2y-4$: tại $(0;2)$ được $0+4-4=0$, nên $(0;2)$ thuộc đường thẳng biên $3x+2y-4=0$. Các điểm khác cho giá trị khác $0$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
    difficulty: 'thong-hieu',
    prompt:
      'Cho $\\sin\\alpha = \\dfrac{4}{5}$ với $0^\\circ < \\alpha < 90^\\circ$. Giá trị của $\\cot\\alpha$ bằng:',
    correct: '$\\dfrac{3}{4}$',
    wrongs: ['$\\dfrac{4}{3}$', '$\\dfrac{3}{5}$', '$\\dfrac{4}{5}$'],
    explanation:
      '$\\cos\\alpha = \\sqrt{1-\\sin^2\\alpha} = \\dfrac{3}{5}$ (dương vì $\\alpha$ nhọn). Do đó $\\cot\\alpha = \\dfrac{\\cos\\alpha}{\\sin\\alpha} = \\dfrac{3}{4}$.',
  },
  {
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'nhan-biet',
    prompt:
      'Trong mặt phẳng tọa độ $Oxy$, cho hai điểm $A(3; -1)$ và $B(-1; 3)$. Tọa độ trung điểm $M$ của đoạn thẳng $AB$ là:',
    correct: '$(1; 1)$',
    wrongs: ['$(2; 2)$', '$(1; 2)$', '$(-1; 1)$'],
    explanation:
      '$x_M = \\dfrac{x_A+x_B}{2} = \\dfrac{3+(-1)}{2} = 1$; $y_M = \\dfrac{y_A+y_B}{2} = \\dfrac{-1+3}{2} = 1$. Vậy $M(1; 1)$.',
  },
  // Shell 32
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
    difficulty: 'thong-hieu',
    prompt: 'Tập hợp $A = \\{\\,x \\in \\mathbb{Z} \\mid -2 \\le x < 4\\,\\}$ có bao nhiêu phần tử?',
    correct: '$6$',
    wrongs: ['$5$', '$7$', '$4$'],
    explanation:
      'Các số nguyên thỏa mãn $-2 \\le x < 4$ là $-2; -1; 0; 1; 2; 3$, gồm $6$ phần tử (lưu ý không lấy $x = 4$ vì dấu $<$).',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    difficulty: 'van-dung',
    prompt:
      'Giá trị nhỏ nhất của biểu thức $F = 2x + y$ trên miền nghiệm của hệ $\\begin{cases} x+y \\ge 2 \\\\ x \\ge 0,\\; y \\ge 0 \\end{cases}$ là:',
    correct: '$2$',
    wrongs: ['$4$', '$0$', '$6$'],
    explanation:
      'Miền nghiệm có các đỉnh $(2; 0)$ và $(0; 2)$. Tại $(2;0)$: $F = 4$; tại $(0;2)$: $F = 2$. Trên các tia biên $F$ tăng nên giá trị nhỏ nhất là $2$, đạt tại $(0; 2)$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tam giác $ABC$ có $BC = 7$, $CA = 8$, $AB = 5$. Số đo góc $A$ bằng:',
    correct: '$60^\\circ$',
    wrongs: ['$30^\\circ$', '$45^\\circ$', '$120^\\circ$'],
    explanation:
      '$\\cos A = \\dfrac{AB^2+AC^2-BC^2}{2\\cdot AB\\cdot AC} = \\dfrac{25+64-49}{2\\cdot 5\\cdot 8} = \\dfrac{40}{80} = \\dfrac{1}{2}$, suy ra $A = 60^\\circ$.',
  },
  {
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt:
      'Cho hai vectơ $\\vec a = (2; -5)$ và $\\vec b = (x; -2)$. Giá trị của $x$ để $\\vec a \\perp \\vec b$ là:',
    correct: '$x = -5$',
    wrongs: ['$x = 5$', '$x = -10$', '$x = 10$'],
    explanation:
      '$\\vec a \\perp \\vec b \\Leftrightarrow \\vec a\\cdot\\vec b = 0 \\Leftrightarrow 2x + (-5)(-2) = 0 \\Leftrightarrow 2x + 10 = 0 \\Leftrightarrow x = -5$.',
  },
  // Shell 33
  {
    chapterId: 'toan-c1',
    lesson: 'Bài 1. Mệnh đề',
    difficulty: 'thong-hieu',
    prompt:
      'Phủ định của mệnh đề $P: "\\forall x \\in \\mathbb{R},\\; x^2 + x + 1 > 0"$ là:',
    correct: '$\\exists x \\in \\mathbb{R},\\; x^2 + x + 1 \\le 0$',
    wrongs: [
      '$\\exists x \\in \\mathbb{R},\\; x^2 + x + 1 < 0$',
      '$\\forall x \\in \\mathbb{R},\\; x^2 + x + 1 \\le 0$',
      '$\\exists x \\in \\mathbb{R},\\; x^2 + x + 1 > 0$',
    ],
    explanation:
      'Phủ định $\\forall$ thành $\\exists$ và phủ định dấu "$>$" thành "$\\le$" (không phải "$<$"). Do đó $\\overline{P}: \\exists x \\in \\mathbb{R},\\; x^2+x+1 \\le 0$.',
  },
  {
    chapterId: 'toan-c2',
    lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
    difficulty: 'thong-hieu',
    prompt: 'Bất phương trình nào sau đây có miền nghiệm **không** chứa điểm $M(0; 1)$?',
    correct: '$x + y \\ge 3$',
    wrongs: ['$x + y \\le 1$', '$y - x \\le 2$', '$2x + y < 4$'],
    explanation:
      'Thay $(0; 1)$ vào $x+y \\ge 3$ được $1 \\ge 3$ (vô lí). Các bất phương trình còn lại đều nhận $(0;1)$ làm nghiệm (chú ý $x+y\\le 1$ có $1\\le 1$ đúng, điểm nằm trên bờ nên vẫn thuộc miền nghiệm).',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tam giác $ABC$ có $AB = 2$, $BC = 3$ và $\\widehat{B} = 60^\\circ$. Độ dài cạnh $AC$ bằng:',
    correct: '$\\sqrt{7}$',
    wrongs: ['$\\sqrt{19}$', '$\\sqrt{13}$', '$7$'],
    explanation:
      'Theo định lí côsin: $AC^2 = AB^2 + BC^2 - 2\\cdot AB\\cdot BC\\cdot\\cos B = 4 + 9 - 2\\cdot 2\\cdot 3\\cdot\\dfrac{1}{2} = 13 - 6 = 7$, suy ra $AC = \\sqrt{7}$.',
  },
  {
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'van-dung',
    prompt:
      'Cho tam giác đều $ABC$ cạnh $a$, gọi $M$ là trung điểm cạnh $BC$. Tích vô hướng $\\overrightarrow{AB}\\cdot\\overrightarrow{AM}$ bằng:',
    correct: '$\\dfrac{3a^2}{4}$',
    wrongs: ['$\\dfrac{a^2}{2}$', '$\\dfrac{a^2}{4}$', '$a^2$'],
    explanation:
      'Trong tam giác đều cạnh $a$: $AM = \\dfrac{a\\sqrt{3}}{2}$ và $\\widehat{BAM} = 30^\\circ$. Do đó $\\overrightarrow{AB}\\cdot\\overrightarrow{AM} = AB\\cdot AM\\cdot\\cos 30^\\circ = a\\cdot\\dfrac{a\\sqrt{3}}{2}\\cdot\\dfrac{\\sqrt{3}}{2} = \\dfrac{3a^2}{4}$.',
  },
  // Shell 34
  {
    chapterId: 'toan-c4',
    lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
    difficulty: 'nhan-biet',
    prompt: 'Cho hình bình hành $ABCD$. Đẳng thức vectơ nào sau đây là đúng?',
    correct: '$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$',
    wrongs: [
      '$\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{BD}$',
      '$\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{BD}$',
      '$\\overrightarrow{AB} - \\overrightarrow{AD} = \\overrightarrow{AC}$',
    ],
    explanation:
      'Theo quy tắc hình bình hành: $\\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$. Ngoài ra $\\overrightarrow{AB}+\\overrightarrow{BC} = \\overrightarrow{AC}$ và $\\overrightarrow{AB}-\\overrightarrow{AD} = \\overrightarrow{DB}$, nên các phương án còn lại sai.',
  },
  {
    chapterId: 'toan-c5',
    lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
    difficulty: 'van-dung',
    prompt:
      'Cho mẫu số liệu đã sắp xếp theo thứ tự không giảm: $3;\\ 4;\\ 5;\\ 6;\\ 7;\\ 8;\\ 8;\\ 9;\\ 10;\\ 10;\\ 11;\\ 12$. Khoảng tứ phân vị $\\Delta_Q$ của mẫu số liệu bằng:',
    correct: '$4{,}5$',
    wrongs: ['$5{,}5$', '$5$', '$4$'],
    explanation:
      'Cỡ mẫu $n = 12$ (chẵn). Nửa đầu $3;4;5;6;7;8$ có trung vị $Q_1 = \\dfrac{5+6}{2} = 5{,}5$; nửa sau $8;9;10;10;11;12$ có trung vị $Q_3 = \\dfrac{10+10}{2} = 10$. Khoảng tứ phân vị $\\Delta_Q = Q_3 - Q_1 = 10 - 5{,}5 = 4{,}5$.',
  },
  {
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'thong-hieu',
    prompt:
      'Kết quả đo chiều dài một đoạn thẳng là $a = 12,35$ m với độ chính xác $0,05$ m. Số quy tròn của $a$ là:',
    correct: '$12{,}4$',
    wrongs: ['$12{,}3$', '$12$', '$12{,}35$'],
    explanation:
      'Độ chính xác $0,05 < 0,1$ nên quy tròn đến hàng phần chục. Chữ số hàng phần trăm là $5$ nên tăng chữ số hàng phần chục: $12,35 \\approx 12,4$.',
  },
  {
    chapterId: 'toan-c5',
    lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
    difficulty: 'thong-hieu',
    prompt:
      'Tứ phân vị thứ ba $Q_3$ của mẫu số liệu $3;\\ 4;\\ 5;\\ 6;\\ 7;\\ 8;\\ 8;\\ 9;\\ 9;\\ 10;\\ 12$ (đã sắp xếp không giảm) bằng:',
    correct: '$9$',
    wrongs: ['$8$', '$9{,}5$', '$10$'],
    explanation:
      'Cỡ mẫu $n = 11$. Vị trí của $Q_3$ là $\\dfrac{3(n+1)}{4} = 9$, giá trị thứ $9$ trong dãy là $9$. (Cũng có thể lấy trung vị nửa trên $8;9;9;10;12$, đều được $9$.)',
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
    chapterId: 'toan-c4',
    lesson: 'Bài 11. Tích vô hướng của hai vectơ',
    difficulty: 'thong-hieu',
    prompt:
      'Trong mặt phẳng tọa độ $Oxy$, cho hai vectơ $\\vec u = (2; -3)$ và $\\vec v = (-5; -2)$. Giá trị của tích vô hướng $\\vec u \\cdot \\vec v$ là bao nhiêu?',
    value: -4,
    maxDecimals: 0,
    explanation:
      'Áp dụng công thức tọa độ: $\\vec u\\cdot\\vec v = 2\\cdot(-5) + (-3)\\cdot(-2) = -10 + 6 = -4$.',
  },
  {
    chapterId: 'toan-c4',
    lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
    difficulty: 'thong-hieu',
    prompt: 'Cho vectơ $\\vec a = (3; x)$ với $x > 0$. Biết độ dài $|\\vec a| = 5$. Giá trị của $x$ là bao nhiêu?',
    value: 4,
    maxDecimals: 0,
    explanation:
      '$|\\vec a| = \\sqrt{3^2 + x^2} = 5 \\Rightarrow 9 + x^2 = 25 \\Rightarrow x^2 = 16$. Vì $x > 0$ nên $x = 4$.',
  },
  {
    chapterId: 'toan-c3',
    lesson: 'Bài 6. Hệ thức lượng trong tam giác',
    difficulty: 'thong-hieu',
    prompt:
      'Cho tam giác $ABC$ có $BC = 7$, $CA = 3$, $AB = 5$. Tính $\\cos A$ (nhập kết quả dạng số thập phân).',
    value: -0.5,
    maxDecimals: 1,
    explanation:
      'Theo hệ quả định lí côsin: $\\cos A = \\dfrac{AB^2+AC^2-BC^2}{2\\cdot AB\\cdot AC} = \\dfrac{25+9-49}{2\\cdot 5\\cdot 3} = \\dfrac{-15}{30} = -0,5$.',
  },
  {
    chapterId: 'toan-c5',
    lesson: 'Bài 12. Số gần đúng và sai số',
    difficulty: 'thong-hieu',
    prompt:
      'Kết quả đo chiều dài một đoạn thẳng là $a = 15,65$ m với độ chính xác $0,05$ m. Số quy tròn của $a$ là bao nhiêu?',
    value: 15.7,
    maxDecimals: 1,
    explanation:
      'Độ chính xác $0,05 < 0,1$ nên quy tròn đến hàng phần chục. Chữ số hàng phần trăm là $5$ nên tăng chữ số hàng phần chục: $15,65 \\approx 15,7$.',
  },
];

export const TOAN_CK1_TRAPS_EXAMS: Exam[] = Array.from({ length: 4 }, (_, idx) => {
  const numStr = String(idx + 31).padStart(2, '0');
  const examId = `toan-ck1-${numStr}`;
  const prefix = `tck1-${numStr}`;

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
    code: `TOAN10-CK1-${numStr}`,
    title: TRAP_TITLES[idx],
    subject: 'toan',
    term: 'ck1',
    category: 'toan-ck1',
    durationMinutes: 90,
    chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
    sourceNote:
      'Bộ đề tự luyện nâng cao biên soạn mới (câu bẫy & vận dụng cao, SGK Kết nối tri thức Toán 10 Tập 1, Ch.I–V).',
    questions,
  };
});
