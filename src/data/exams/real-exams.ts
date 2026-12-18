import type {
  DiagramSpec,
  Difficulty,
  Exam,
  McqQuestion,
  OptionKey,
  Question,
  ShortQuestion,
  TfQuestion,
} from '@/types/exam';
import { makeShort, makeTf } from './helpers';

interface McqInput {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  options: [string, string, string, string];
  correct: OptionKey;
  explanation: string;
  diagram?: DiagramSpec;
}

function mq(input: McqInput): McqQuestion {
  return {
    id: input.id,
    type: 'mcq',
    chapterId: input.chapterId,
    lesson: input.lesson,
    difficulty: input.difficulty,
    prompt: input.prompt,
    ...(input.diagram ? { diagram: input.diagram } : {}),
    options: {
      A: input.options[0],
      B: input.options[1],
      C: input.options[2],
      D: input.options[3],
    },
    correctOption: input.correct,
    explanation: input.explanation,
  };
}

interface TfInput {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  statements: [
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
    { text: string; isTrue: boolean },
  ];
  explanation: string;
  diagram?: DiagramSpec;
}

function tf(input: TfInput): TfQuestion {
  return makeTf(input);
}

interface ShortInput {
  id: string;
  chapterId: string;
  lesson: string;
  difficulty: Difficulty;
  prompt: string;
  value: number;
  maxDecimals?: number;
  tolerance?: number;
  unit?: string;
  explanation: string;
  diagram?: DiagramSpec;
}

function sh(input: ShortInput): ShortQuestion {
  return makeShort(input);
}

// ---------------------------------------------------------------------------
// Toán 10 — Giữa HK1 — THPT Ngô Quyền (BR-VT), 2026–2027, mã đề 2001
// Nguồn: https://toanmath.com/2026/11/de-giua-hoc-ki-1-toan-10-nam-2026-2027-truong-thpt-ngo-quyen-tp-hcm.html
// ---------------------------------------------------------------------------
const TOAN_GK1_NGO_QUYEN_2001: Exam = {
  id: 'toan-gk1-ngoquyen-2026-2001',
  code: 'TOAN10-GK1-NQ-2001',
  title: 'Đề gốc Giữa HK1 Toán 10 — THPT Ngô Quyền (BR-VT), 2026–2027 (Mã 2001)',
  subject: 'toan',
  term: 'gk1',
  category: 'toan-gk1',
  durationMinutes: 90,
  chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
  origin: 'school',
  scoring: { mcq: 0.5, tf: 1, short: 0.5 },
  sourceUrl:
    'https://toanmath.com/2026/11/de-giua-hoc-ki-1-toan-10-nam-2026-2027-truong-thpt-ngo-quyen-tp-hcm.html',
  sourceNote:
    'Đề gốc Giữa HK1 Toán 10, THPT Ngô Quyền – Bà Rịa - Vũng Tàu, năm học 2026–2027, mã đề 2001. Hệ thống chấm tự động 12 câu TN + 2 câu Đ/S + 4 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q1',
      chapterId: 'toan-c3',
      lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      difficulty: 'nhan-biet',
      prompt: 'Trong các mệnh đề sau, mệnh đề nào **đúng**?',
      options: [
        '$\\tan(180^\\circ-\\alpha)=-\\tan\\alpha$',
        '$\\sin(180^\\circ-\\alpha)=-\\sin\\alpha$',
        '$\\cos(180^\\circ-\\alpha)=\\cos\\alpha$',
        '$\\cot(180^\\circ-\\alpha)=\\cot\\alpha$',
      ],
      correct: 'A',
      explanation:
        'Hai góc bù nhau có $\\sin$ bằng nhau, còn $\\cos$, $\\tan$, $\\cot$ đổi dấu. Vì vậy $\\tan(180^\\circ-\\alpha)=-\\tan\\alpha$ là mệnh đề đúng.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q2',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Điểm nào sau đây **không thuộc** miền nghiệm của bất phương trình $x+2y-3>0$?',
      options: ['$Q(-1;0)$', '$M(-2;3)$', '$P(4;0)$', '$N(-1;4)$'],
      correct: 'A',
      explanation:
        'Thay $Q(-1;0)$: $-1+2\\cdot 0-3=-4\\le 0$ nên $Q$ không thuộc miền nghiệm. Các điểm còn lại đều cho vế trái dương.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q3',
      chapterId: 'toan-c4',
      lesson: 'Bài 7. Các khái niệm mở đầu',
      difficulty: 'nhan-biet',
      prompt: 'Vectơ có điểm đầu là $A$, điểm cuối là $B$ được kí hiệu là',
      options: ['$AB$', '$\\left|\\overrightarrow{AB}\\right|$', '$\\overrightarrow{AB}$', '$\\overrightarrow{BA}$'],
      correct: 'C',
      explanation:
        'Vectơ có điểm đầu $A$, điểm cuối $B$ được kí hiệu là $\\overrightarrow{AB}$; $\\left|\\overrightarrow{AB}\\right|$ là độ dài vectơ.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q4',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'nhan-biet',
      prompt:
        'Trong các hệ bất phương trình sau, hệ nào **không phải** là hệ bất phương trình bậc nhất hai ẩn?',
      options: [
        '$\\begin{cases}-2x+y\\ge 3\\\\ x+5y<0\\end{cases}$',
        '$\\begin{cases}x+y<4\\\\ x-y\\ge 1\\end{cases}$',
        '$\\begin{cases}x^2+y>0\\\\ 2x-3y\\le 5\\end{cases}$',
        '$\\begin{cases}x>0\\\\ y\\le 2\\end{cases}$',
      ],
      correct: 'C',
      explanation:
        'Hệ ở phương án C chứa $x^2$ nên không phải hệ bất phương trình bậc nhất hai ẩn.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q5',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'nhan-biet',
      prompt:
        'Cho tam giác $ABC$ có $a=BC,\\ b=AC,\\ c=AB$. Trong các đẳng thức sau, đẳng thức nào đúng?',
      options: [
        '$a^2=b^2+c^2+2bc\\cos A$',
        '$a^2=b^2+c^2$',
        '$a^2=b^2+c^2-2bc\\sin A$',
        '$a^2=b^2+c^2-2bc\\cos A$',
      ],
      correct: 'D',
      explanation:
        'Theo định lí côsin: $a^2=b^2+c^2-2bc\\cos A$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q6',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tam giác $MNP$ có $MN=8,\\ MP=14,\\ \\widehat{M}=60^\\circ$. Độ dài cạnh $NP$ bằng',
      options: ['$2\\sqrt{51}$', '$2\\sqrt{79}$', '$2\\sqrt{93}$', '$2\\sqrt{37}$'],
      correct: 'D',
      explanation:
        '$NP^2=MN^2+MP^2-2\\cdot MN\\cdot MP\\cos 60^\\circ=64+196-112=148$. Suy ra $NP=\\sqrt{148}=2\\sqrt{37}$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q7',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'thong-hieu',
      prompt: 'Trong các mệnh đề sau, mệnh đề nào **đúng**?',
      options: [
        'Phương trình $x^2+5x-6=0$ có 2 nghiệm trái dấu.',
        '$15$ là số chẵn.',
        'Phương trình $x^2+x+9=0$ có nghiệm.',
        '$\\sqrt{2}$ là số hữu tỉ.',
      ],
      correct: 'A',
      explanation:
        'Phương trình $x^2+5x-6=0$ có $ac=-6<0$ nên có hai nghiệm trái dấu. Các mệnh đề còn lại đều sai.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q8',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'nhan-biet',
      prompt:
        'Trong các bất phương trình sau, bất phương trình nào là bất phương trình bậc nhất hai ẩn?',
      options: [
        '$x-5y+7z\\le 0$',
        '$x+3y\\le 1$',
        '$x^2+y>3$',
        '$4x^2+x-1>0$',
      ],
      correct: 'B',
      explanation:
        'Bất phương trình $x+3y\\le 1$ có dạng $ax+by\\le c$ với $a,b$ không đồng thời bằng $0$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q9',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Tập hợp $B=\\{x\\in\\mathbb{N}\\mid x^2-9=0\\}$ viết dưới dạng liệt kê là',
      options: ['$B=\\{3\\}$', '$B=\\{-3;3\\}$', '$B=\\{3;9\\}$', '$B=\\{-3\\}$'],
      correct: 'A',
      explanation:
        '$x^2-9=0\\Leftrightarrow x=\\pm 3$. Vì $x\\in\\mathbb{N}$ nên $x=3$, do đó $B=\\{3\\}$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q10',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'nhan-biet',
      prompt:
        'Cho tập hợp $A=\\{2;4;6;9\\}$, $B=\\{1;2;3;4\\}$. Tập $A\\setminus B$ là tập hợp nào sau đây?',
      options: [
        '$\\{1;2;3;4;6;9\\}$',
        '$\\varnothing$',
        '$\\{6;9\\}$',
        '$\\{1;2;3;5\\}$',
      ],
      correct: 'C',
      explanation:
        'Loại khỏi $A$ các phần tử thuộc $B$ (là $2$ và $4$), còn lại $A\\setminus B=\\{6;9\\}$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q11',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'thong-hieu',
      prompt:
        'Mệnh đề phủ định của mệnh đề $P:\\ \\exists x\\in\\mathbb{R},\\ x^2+3x-5<0$ là',
      options: [
        '$\\overline{P}:\\ \\forall x\\in\\mathbb{R},\\ x^2+3x-5>0$',
        '$\\overline{P}:\\ \\exists x\\in\\mathbb{R},\\ x^2+3x-5\\ge 0$',
        '$\\overline{P}:\\ \\exists x\\in\\mathbb{R},\\ x^2+3x-5>0$',
        '$\\overline{P}:\\ \\forall x\\in\\mathbb{R},\\ x^2+3x-5\\ge 0$',
      ],
      correct: 'D',
      explanation:
        'Phủ định $\\exists$ thành $\\forall$ và phủ định dấu $<$ thành $\\ge$. Do đó $\\overline{P}:\\ \\forall x\\in\\mathbb{R},\\ x^2+3x-5\\ge 0$.',
    }),
    mq({
      id: 'toan-gk1-ngoquyen-2026-2001-q12',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Cho tam giác $ABC$ có $AC=\\sqrt{6}$ cm, bán kính đường tròn ngoại tiếp tam giác bằng $\\sqrt{3}$ cm. Số đo góc $B$ bằng',
      options: ['$120^\\circ$', '$45^\\circ$', '$30^\\circ$', '$60^\\circ$'],
      correct: 'B',
      explanation:
        'Theo định lí sin: $AC=2R\\sin B$, suy ra $\\sin B=\\dfrac{\\sqrt{6}}{2\\sqrt{3}}=\\dfrac{\\sqrt{2}}{2}$. Do $0^\\circ<B<180^\\circ$ nên $B=45^\\circ$ hoặc $B=135^\\circ$; đối chiếu các phương án chỉ có $45^\\circ$ thỏa mãn (không có $135^\\circ$), chọn B.',
    }),
    tf({
      id: 'toan-gk1-ngoquyen-2026-2001-tf1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt: 'Cho tập hợp $A=\\{x\\in\\mathbb{R}\\mid 2\\le x<5\\}$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '"Tập hợp $A$ có 3 phần tử" là mệnh đề sai.', isTrue: true },
        { text: '"$5\\in A$" là một mệnh đề đúng.', isTrue: false },
        { text: '$A=(2;5]$.', isTrue: false },
        {
          text: '$C_{\\mathbb{R}}A=(-\\infty;2)\\cup[5;+\\infty)$.',
          isTrue: true,
        },
      ],
      explanation:
        '$A=[2;5)$ là một khoảng vô hạn phần tử nên câu a đúng. Vì $5\\notin A$ nên câu b sai. $A=[2;5)$ chứ không phải $(2;5]$ nên câu c sai. Phần bù của $A$ trong $\\mathbb{R}$ là $(-\\infty;2)\\cup[5;+\\infty)$ nên câu d đúng.',
    }),
    tf({
      id: 'toan-gk1-ngoquyen-2026-2001-tf2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Cho tam giác $ABC$ có $AB=4,\\ BC=6,\\ \\widehat{B}=60^\\circ$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '$\\sin(180^\\circ-C)=\\sin C$.', isTrue: true },
        { text: '$\\sin B=\\dfrac{1}{2}$.', isTrue: false },
        { text: 'Diện tích của tam giác $ABC$ là $S=6\\sqrt{3}$.', isTrue: true },
        { text: 'Chiều cao $AH$ có độ dài là $\\sqrt{3}$.', isTrue: false },
      ],
      explanation:
        'Hai góc bù nhau có sin bằng nhau nên câu a đúng. $\\sin 60^\\circ=\\dfrac{\\sqrt{3}}{2}$ nên câu b sai. $S=\\dfrac12\\cdot AB\\cdot BC\\cdot\\sin B=\\dfrac12\\cdot 4\\cdot 6\\cdot\\dfrac{\\sqrt{3}}{2}=6\\sqrt{3}$ nên câu c đúng. Tính $AC=2\\sqrt{7}$; từ $S=\\dfrac12 BC\\cdot AH$ suy ra $AH=2\\sqrt{3}$, nên câu d sai.',
    }),
    sh({
      id: 'toan-gk1-ngoquyen-2026-2001-s1',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'van-dung-cao',
      prompt:
        'Trong một cuộc thi pha chế, một đội chơi được cấp tối đa $24$ g hương liệu, $9$ lít nước và $210$ g đường để pha chế nước cam và nước táo. Để pha chế $1$ lít nước cam cần $30$ g đường, $1$ lít nước và $1$ g hương liệu; pha chế $1$ lít nước táo cần $10$ g đường, $1$ lít nước và $4$ g hương liệu. Mỗi lít nước cam nhận được $60$ điểm thưởng, mỗi lít nước táo nhận được $80$ điểm thưởng. Hỏi đội chơi cần pha chế bao nhiêu lít nước cam ($a$ lít) và bao nhiêu lít nước táo ($b$ lít) để dành được tổng số điểm thưởng cao nhất? Tính $a-b$.',
      value: -1,
      explanation:
        'Gọi $a,b$ lần lượt là số lít nước cam, nước táo. Ta có $a+b\\le 9$, $30a+10b\\le 210$ (tức $3a+b\\le 21$), $a+4b\\le 24$, $a,b\\ge 0$. Xét các đỉnh của miền nghiệm, điểm cho điểm thưởng cao nhất là $a=4,\\ b=5$ (thỏa mãn mọi ràng buộc). Khi đó $a-b=-1$.',
    }),
    sh({
      id: 'toan-gk1-ngoquyen-2026-2001-s2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Để đo khoảng cách từ vị trí $A$ trên bờ sông đến vị trí $B$ của con tàu bị mắc cạn gần một cồn lao giữa sông, bạn Minh đi dọc bờ sông từ $A$ đến $C$ cách $A$ một khoảng bằng $50$ m và đo được $\\widehat{BAC}=70^\\circ,\\ \\widehat{BCA}=50^\\circ$. Tính khoảng cách $AB$ theo đơn vị mét (làm tròn kết quả đến hàng phần mười).',
      value: 44.2,
      maxDecimals: 1,
      tolerance: 0.05,
      unit: 'm',
      diagram: {
        kind: 'triangle',
        caption: 'Tam giác ABC (hình minh họa)',
        vertices: ['A', 'B', 'C'],
        sides: [undefined, '50 m', undefined],
        angles: ['70°', undefined, '50°'],
      },
      explanation:
        'Trong tam giác $ABC$, $\\widehat{B}=180^\\circ-70^\\circ-50^\\circ=60^\\circ$. Theo định lí sin: $AB=\\dfrac{AC\\cdot\\sin C}{\\sin B}=\\dfrac{50\\sin 50^\\circ}{\\sin 60^\\circ}\\approx 44,2$ m.',
    }),
    sh({
      id: 'toan-gk1-ngoquyen-2026-2001-s3',
      chapterId: 'toan-c4',
      lesson: 'Bài 9. Tích của một vectơ với một số',
      difficulty: 'van-dung',
      prompt:
        'Cho tam giác $ABC$ vuông tại $A$ có trọng tâm $G$, $BC=12$, $M$ là trung điểm của $BC$. Tính $GM$.',
      value: 2,
      explanation:
        '$AM$ là trung tuyến ứng với cạnh huyền nên $AM=\\dfrac{BC}{2}=6$. Trọng tâm $G$ nằm trên $AM$ và $GM=\\dfrac13 AM=2$.',
    }),
    sh({
      id: 'toan-gk1-ngoquyen-2026-2001-s4',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'van-dung',
      prompt:
        'Một lớp học có $15$ học sinh giỏi môn Toán; $12$ học sinh giỏi môn Văn; $9$ học sinh giỏi cả hai môn Toán và Văn; $23$ học sinh không học giỏi môn nào trong hai môn Toán và Văn. Hỏi lớp học có bao nhiêu học sinh?',
      value: 41,
      explanation:
        'Số học sinh giỏi ít nhất một trong hai môn là $15+12-9=18$. Cộng $23$ học sinh không giỏi môn nào, lớp có $18+23=41$ học sinh.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Toán 10 — Cuối HK1 — THPT Nguyễn Trãi (Hội An, Đà Nẵng), 2025–2026
// Nguồn: https://toanmath.com/2026/01/de-cuoi-ky-1-toan-10-nam-2025-2026-truong-thpt-nguyen-trai-da-nang.html
// ---------------------------------------------------------------------------
const TOAN_CK1_NGUYEN_TRAI_COMMON = {
  subject: 'toan' as const,
  term: 'ck1' as const,
  category: 'toan-ck1' as const,
  durationMinutes: 90,
  chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
  origin: 'school' as const,
  scoring: { mcq: 0.5, tf: 1, short: 0.5 },
  sourceUrl:
    'https://toanmath.com/2026/01/de-cuoi-ky-1-toan-10-nam-2025-2026-truong-thpt-nguyen-trai-da-nang.html',
};

const TOAN_CK1_NGUYEN_TRAI_1001: Exam = {
  ...TOAN_CK1_NGUYEN_TRAI_COMMON,
  id: 'toan-ck1-nguyentrai-2025-1001',
  code: 'TOAN10-CK1-NT-1001',
  title: 'Đề gốc Cuối HK1 Toán 10 — THPT Nguyễn Trãi (Hội An), 2025–2026 (Mã 1001)',
  sourceNote:
    'Đề gốc Cuối HK1 Toán 10, THPT Nguyễn Trãi – Hội An (Đà Nẵng), năm học 2025–2026, mã đề 1001. Hệ thống chấm tự động 12 câu TN + 2 câu Đ/S + 4 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q1',
      chapterId: 'toan-c5',
      lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
      difficulty: 'nhan-biet',
      prompt:
        'Thống kê điểm kiểm tra môn Toán của một nhóm gồm $12$ học sinh thu được kết quả sau: $3;\\ 4;\\ 4,5;\\ 10;\\ 5;\\ 6;\\ 6,5;\\ 7;\\ 9;\\ 7,5;\\ 8;\\ 8,5$. Khoảng biến thiên của mẫu số liệu này bằng',
      options: ['$9$', '$8$', '$4$', '$7$'],
      correct: 'D',
      explanation:
        'Giá trị lớn nhất là $10$, giá trị nhỏ nhất là $3$, nên khoảng biến thiên là $10-3=7$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q2',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'thong-hieu',
      prompt: 'Cho ba điểm $A,B,C$ tùy ý. Mệnh đề nào dưới đây đúng?',
      options: [
        '$\\overrightarrow{BC}=\\overrightarrow{AB}-\\overrightarrow{AC}$',
        '$\\overrightarrow{CA}=\\overrightarrow{BA}-\\overrightarrow{BC}$',
        '$\\overrightarrow{AB}=\\overrightarrow{AC}+\\overrightarrow{BC}$',
        '$\\overrightarrow{AC}=\\overrightarrow{BA}+\\overrightarrow{BC}$',
      ],
      correct: 'B',
      explanation:
        '$\\overrightarrow{BA}-\\overrightarrow{BC}=\\overrightarrow{CA}$ theo quy tắc hiệu hai vectơ có cùng điểm đầu $B$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q3',
      chapterId: 'toan-c4',
      lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
      difficulty: 'nhan-biet',
      prompt:
        'Trong mặt phẳng tọa độ $Oxy$, tọa độ $\\vec a=5\\vec i+3\\vec j$ là',
      options: ['$(2;5)$', '$(5;3)$', '$(3;5)$', '$(-2;-2)$'],
      correct: 'B',
      explanation:
        'Vectơ $\\vec a=x\\vec i+y\\vec j$ có tọa độ $(x;y)$, nên $\\vec a=(5;3)$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q4',
      chapterId: 'toan-c4',
      lesson: 'Bài 9. Tích của một vectơ với một số',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tam giác $ABC$ có $M$ là trung điểm cạnh $AB$ và $N$ là trung điểm cạnh $AC$. Cặp vectơ nào sau đây là hai vectơ ngược hướng?',
      options: [
        '$\\overrightarrow{AN},\\ \\overrightarrow{CA}$',
        '$\\overrightarrow{MN},\\ \\overrightarrow{BC}$',
        '$\\overrightarrow{MA},\\ \\overrightarrow{CN}$',
        '$\\overrightarrow{MB},\\ \\overrightarrow{AB}$',
      ],
      correct: 'A',
      explanation:
        '$\\overrightarrow{AN}$ cùng hướng với $\\overrightarrow{AC}$, còn $\\overrightarrow{CA}$ ngược hướng với $\\overrightarrow{AC}$. Vậy $\\overrightarrow{AN}$ và $\\overrightarrow{CA}$ ngược hướng.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q5',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt: 'Cặp số $(-2;3)$ là nghiệm của bất phương trình nào dưới đây?',
      options: [
        '$2x-y-1\\ge 0$',
        '$2x+y+1>0$',
        '$x+3y+1<0$',
        '$x+y+1>0$',
      ],
      correct: 'D',
      explanation:
        'Thay $x=-2,\\ y=3$ vào $x+y+1>0$ được $-2+3+1=2>0$, thỏa mãn. Các bất phương trình còn lại đều không thỏa mãn.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q6',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'nhan-biet',
      prompt:
        'Trong $\\triangle ABC$ có $AB=c,\\ AC=b,\\ BC=a$. Đẳng thức nào sau đây đúng?',
      options: [
        '$b^2=a^2+c^2+2ac\\cos B$',
        '$b^2=a^2+c^2-2ac\\cos B$',
        '$b^2=a^2+b^2+2ab\\cos B$',
        '$b^2=a^2-c^2+2ac\\cos B$',
      ],
      correct: 'B',
      explanation:
        'Theo định lí côsin cho cạnh $b$ đối diện góc $B$: $b^2=a^2+c^2-2ac\\cos B$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q7',
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'nhan-biet',
      prompt:
        'Cho $\\vec a=(x_1;y_1),\\ \\vec b=(x_2;y_2)$. Khẳng định nào sau đây là **sai**?',
      options: [
        '$|\\vec a|=\\sqrt{x_1^2+y_1^2}$',
        '$\\vec a\\cdot\\vec b=x_1x_2+y_1y_2$',
        'Hai vectơ $\\vec a\\perp\\vec b\\Leftrightarrow x_1x_2+y_1y_2=0$',
        '$\\cos(\\vec a,\\vec b)=\\dfrac{x_1x_2-y_1y_2}{\\sqrt{x_1^2+y_1^2}\\cdot\\sqrt{x_2^2+y_2^2}}$',
      ],
      correct: 'D',
      explanation:
        'Công thức đúng là $\\cos(\\vec a,\\vec b)=\\dfrac{x_1x_2+y_1y_2}{\\sqrt{x_1^2+y_1^2}\\cdot\\sqrt{x_2^2+y_2^2}}$, không có dấu trừ ở tử số.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q8',
      chapterId: 'toan-c5',
      lesson: 'Bài 12. Số gần đúng và sai số',
      difficulty: 'thong-hieu',
      prompt:
        'Kết quả đo chiều dài một cây cầu là $a=152,65$ m với độ chính xác $0,05$ m. Số quy tròn của số $a$ là',
      options: ['$152$', '$152,7$', '$152,6$', '$153$'],
      correct: 'B',
      explanation:
        'Quy tắc làm tròn: độ chính xác $d=0,05<0,1$ nên phải quy tròn đến hàng phần chục (hàng cao nhất mà sai số làm tròn không vượt quá $0,05$). Chữ số hàng phần trăm là $5$ nên tăng chữ số hàng phần chục: $152,65\\approx 152,7$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q9',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'nhan-biet',
      prompt:
        'Cho $\\vec a=(5;-4),\\ \\vec b=(-1;2)$. Tọa độ của vectơ $\\vec a+\\vec b$ là',
      options: ['$(4;-2)$', '$(-4;2)$', '$(4;2)$', '$(1;1)$'],
      correct: 'A',
      explanation:
        '$\\vec a+\\vec b=(5-1;-4+2)=(4;-2)$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q10',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'nhan-biet',
      prompt:
        'Mệnh đề phủ định của mệnh đề $\\forall x\\in\\mathbb{R}:x^2+x+1>0$ là',
      options: [
        '$\\exists x\\in\\mathbb{R}:x^2+x+1\\le 0$',
        '$\\forall x\\in\\mathbb{R}:x^2+x+1>0$',
        '$\\exists x\\in\\mathbb{R}:x^2+x+1<0$',
        '$\\forall x\\in\\mathbb{R}:x^2+x+1\\ge 0$',
      ],
      correct: 'A',
      explanation:
        'Phủ định $\\forall$ thành $\\exists$ và phủ định $>$ thành $\\le$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q11',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Điểm nào sau đây thuộc miền nghiệm của hệ bất phương trình $\\begin{cases}x+y\\ge 2\\\\ 2x-y+1\\le 0\\end{cases}$?',
      options: ['$(1;3)$', '$(-1;0)$', '$(-1;1)$', '$(3;1)$'],
      correct: 'A',
      explanation:
        'Thay $(1;3)$: $1+3=4\\ge 2$ và $2\\cdot 1-3+1=0\\le 0$, thỏa mãn cả hai bất phương trình.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1001-q12',
      chapterId: 'toan-c4',
      lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
      difficulty: 'nhan-biet',
      prompt:
        'Trong hệ tọa độ $Oxy$, cho hai điểm $A(2;3),\\ B(-4;7)$. Tọa độ trung điểm $I$ của đoạn thẳng $AB$ là',
      options: ['$(-6;4)$', '$(-2;4)$', '$(-1;5)$', '$(-2;10)$'],
      correct: 'C',
      explanation:
        '$I\\left(\\dfrac{2+(-4)}{2};\\dfrac{3+7}{2}\\right)=(-1;5)$.',
    }),
    tf({
      id: 'toan-ck1-nguyentrai-2025-1001-tf1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tập hợp $A=\\{-3;1;3;5\\}$, $B=\\{-2;0;1;3;4\\}$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '$\\{-1;0\\}\\subset B$', isTrue: false },
        { text: '$A\\cap B=\\{1;3\\}$', isTrue: true },
        { text: '$A\\cup B=\\{-3;-2;0;1;2;3;4;5\\}$', isTrue: false },
        { text: '$A\\setminus B=\\{-3;5\\}$', isTrue: true },
      ],
      explanation:
        '$-1\\notin B$ nên câu a sai. $A\\cap B=\\{1;3\\}$ nên câu b đúng. Hợp của $A$ và $B$ không chứa $2$, nên câu c sai. Loại $1;3$ khỏi $A$ còn $\\{-3;5\\}$, nên câu d đúng.',
    }),
    tf({
      id: 'toan-ck1-nguyentrai-2025-1001-tf2',
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'van-dung',
      prompt:
        'Trong hệ tọa độ $Oxy$, cho ba điểm $A(-2;6),\\ B(3;2),\\ C(-1;7)$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '$\\overrightarrow{AB}=(-5;4)$', isTrue: false },
        { text: '$|\\overrightarrow{BC}|=|\\overrightarrow{AB}|$', isTrue: true },
        { text: '$\\overrightarrow{AB}\\cdot\\overrightarrow{BC}=0$', isTrue: false },
        { text: 'Tam giác $ABC$ vuông tại $B$.', isTrue: false },
      ],
      explanation:
        '$\\overrightarrow{AB}=(3-(-2);2-6)=(5;-4)$ nên câu a sai. $\\overrightarrow{BC}=(-4;5)$, $|BC|=|AB|=\\sqrt{41}$ nên câu b đúng. $\\overrightarrow{AB}\\cdot\\overrightarrow{BC}=5\\cdot(-4)+(-4)\\cdot 5=-40\\ne 0$ nên câu c sai. Tích vô hướng tại $B$ khác $0$ nên tam giác không vuông tại $B$, câu d sai.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1001-s1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hai tập hợp $A=(-\\infty;10]$, $B=(5;20)$. Tập hợp $B\\setminus A=(a;b)$. Tính $S=2a-3b$.',
      value: -40,
      explanation:
        '$B\\setminus A=(10;20)$ nên $a=10,\\ b=20$. Do đó $S=2\\cdot 10-3\\cdot 20=-40$.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1001-s2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Khoảng cách từ $C$ đến $B$ không thể đo trực tiếp được vì phải qua một đầm lầy. Người ta xác định được một điểm $A$ mà từ đó có thể nhìn được $C$ và $B$ dưới một góc $85^\\circ$. Biết $AC=290$ m, $AB=310$ m. Khoảng cách $CB$ bằng bao nhiêu mét (làm tròn đến hàng đơn vị)?',
      value: 406,
      unit: 'm',
      diagram: {
        kind: 'triangle',
        caption: 'Tam giác ABC (hình minh họa)',
        vertices: ['A', 'B', 'C'],
        sides: ['310 m', '290 m', undefined],
        angles: ['85°', undefined, undefined],
      },
      explanation:
        'Theo định lí côsin: $CB^2=AC^2+AB^2-2\\cdot AC\\cdot AB\\cos 85^\\circ\\approx 164529$, suy ra $CB\\approx 405,6\\approx 406$ m.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1001-s3',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'van-dung-cao',
      prompt:
        'Có hai nhà $A,B$ cùng ở một bên bờ sông. Khoảng cách từ hai nhà đó đến bờ sông lần lượt là $OA=200$ m, $BP=300$ m. Người ta đo được $OP=600$ m như hình vẽ. Các kỹ sư muốn xây dựng một trạm cung cấp nước sạch nằm cạnh bên bờ sông cho hai nhà sử dụng. Để tiết kiệm chi phí, các kỹ sư phải chọn một vị trí $M$ của trạm cung cấp nước sạch đó trên đoạn $OP$ sao cho tổng khoảng cách từ hai nhà đến vị trí $M$ là nhỏ nhất. Hãy tìm khoảng cách từ $M$ đến $O$.',
      value: 240,
      unit: 'm',
      explanation:
        'Lấy $B\'$ đối xứng với $B$ qua bờ sông, khi đó $B\'$ có tọa độ $(600;-300)$ nếu $O(0;0)$, $A(0;200)$. Đường thẳng $AB\'$ cắt $OP$ (trục hoành) tại $M$. Phương trình $AB\'$ cho $y=200-\\dfrac{500}{600}x$; cho $y=0$ được $x=240$. Vậy $OM=240$ m.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1001-s4',
      chapterId: 'toan-c5',
      lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
      difficulty: 'thong-hieu',
      prompt:
        'Trong đợt kiểm tra giữa học kì I năm học 2025–2026, thống kê điểm kiểm tra môn Toán của $11$ học sinh tổ 1 của lớp $10A$ thu được kết quả: $4;\\ 5;\\ 6;\\ 8;\\ 7;\\ 9;\\ 8;\\ 6;\\ 9;\\ 10;\\ 7$. Tìm tứ phân vị thứ nhất của mẫu số liệu đã cho.',
      value: 6,
      explanation:
        'Sắp xếp: $4;5;6;6;7;7;8;8;9;9;10$. Có $n=11$, tứ phân vị thứ nhất là giá trị thứ $\\dfrac{11+1}{4}=3$, tức $Q_1=6$.',
    }),
  ] as Question[],
};

const TOAN_CK1_NGUYEN_TRAI_1002: Exam = {
  ...TOAN_CK1_NGUYEN_TRAI_COMMON,
  id: 'toan-ck1-nguyentrai-2025-1002',
  code: 'TOAN10-CK1-NT-1002',
  title: 'Đề gốc Cuối HK1 Toán 10 — THPT Nguyễn Trãi (Hội An), 2025–2026 (Mã 1002)',
  sourceNote:
    'Đề gốc Cuối HK1 Toán 10, THPT Nguyễn Trãi – Hội An (Đà Nẵng), năm học 2025–2026, mã đề 1002. Hệ thống chấm tự động 12 câu TN + 2 câu Đ/S + 4 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q1',
      chapterId: 'toan-c4',
      lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
      difficulty: 'nhan-biet',
      prompt:
        'Trong mặt phẳng tọa độ $Oxy$, tọa độ $\\vec a=2\\vec i+4\\vec j$ là',
      options: ['$(4;2)$', '$(2;-4)$', '$(-2;4)$', '$(2;4)$'],
      correct: 'D',
      explanation: '$\\vec a=2\\vec i+4\\vec j$ nên $\\vec a=(2;4)$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q2',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'thong-hieu',
      prompt: 'Cho ba điểm $M,N,P$ tùy ý. Mệnh đề nào dưới đây đúng?',
      options: [
        '$\\overrightarrow{MP}=\\overrightarrow{NM}+\\overrightarrow{NP}$',
        '$\\overrightarrow{MN}=\\overrightarrow{PN}-\\overrightarrow{PM}$',
        '$\\overrightarrow{NP}=\\overrightarrow{MN}-\\overrightarrow{MP}$',
        '$\\overrightarrow{MN}=\\overrightarrow{MP}+\\overrightarrow{NP}$',
      ],
      correct: 'B',
      explanation:
        '$\\overrightarrow{PN}-\\overrightarrow{PM}=\\overrightarrow{PN}+\\overrightarrow{MP}=\\overrightarrow{MN}$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q3',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt: 'Điểm $A(2;1)$ thuộc miền nghiệm của bất phương trình nào sau đây?',
      options: [
        '$-2x+y-2>0$',
        '$2x-y+1>0$',
        '$x-2y>0$',
        '$x-y+1<0$',
      ],
      correct: 'B',
      explanation:
        'Thay $A(2;1)$ vào $2x-y+1>0$: $4-1+1=4>0$, thỏa mãn. Các bất phương trình còn lại không thỏa mãn.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q4',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'nhan-biet',
      prompt:
        'Cho $\\vec a=(2;-2),\\ \\vec b=(4;1)$. Tọa độ của vectơ $\\vec a+\\vec b$ là',
      options: ['$(-6;1)$', '$(6;-1)$', '$(2;3)$', '$(-2;3)$'],
      correct: 'B',
      explanation: '$\\vec a+\\vec b=(2+4;-2+1)=(6;-1)$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q5',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'nhan-biet',
      prompt:
        'Trong $\\triangle ABC$ có $AB=c,\\ AC=b,\\ BC=a$. Đẳng thức nào sau đây đúng?',
      options: [
        '$c^2=a^2+b^2+2ab\\cos C$',
        '$c^2=a^2+b^2-2ab\\cos C$',
        '$c^2=a^2-b^2+2ab\\cos C$',
        '$c^2=a^2+c^2-2ac\\cos B$',
      ],
      correct: 'B',
      explanation:
        'Theo định lí côsin cho cạnh $c$ đối diện góc $C$: $c^2=a^2+b^2-2ab\\cos C$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q6',
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'nhan-biet',
      prompt:
        'Cho hai vectơ $\\vec u=(x;y),\\ \\vec v=(x\';y\')$. Khẳng định nào sau đây là **sai**?',
      options: [
        '$|\\vec u|=\\sqrt{x^2-y^2}$',
        '$\\cos(\\vec u,\\vec v)=\\dfrac{\\vec u\\cdot\\vec v}{|\\vec u||\\vec v|}=\\dfrac{xx\'+yy\'}{\\sqrt{x^2+y^2}\\cdot\\sqrt{x\'^2+y\'^2}}$',
        '$\\vec u\\cdot\\vec v=xx\'+yy\'$',
        'Hai vectơ $\\vec u\\perp\\vec v\\Leftrightarrow xx\'+yy\'=0$',
      ],
      correct: 'A',
      explanation:
        'Độ dài vectơ là $|\\vec u|=\\sqrt{x^2+y^2}$, không phải $\\sqrt{x^2-y^2}$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q7',
      chapterId: 'toan-c4',
      lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
      difficulty: 'nhan-biet',
      prompt:
        'Trong hệ tọa độ $Oxy$, cho hai điểm $A(2;5),\\ B(-6;3)$. Tọa độ trung điểm $I$ của đoạn thẳng $AB$ là',
      options: ['$(-8;-2)$', '$(-2;4)$', '$(2;4)$', '$(-4;8)$'],
      correct: 'B',
      explanation:
        '$I\\left(\\dfrac{2+(-6)}{2};\\dfrac{5+3}{2}\\right)=(-2;4)$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q8',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Miền nghiệm của hệ bất phương trình $\\begin{cases}3-y<0\\\\ 2x-3y+1>0\\end{cases}$ chứa điểm nào sau đây?',
      options: ['$B(4;3)$', '$D(4;4)$', '$C(7;4)$', '$A(3;4)$'],
      correct: 'C',
      explanation:
        'Hệ tương đương $y>3$ và $2x-3y+1>0$. Thay $C(7;4)$: $4>3$ và $14-12+1=3>0$, thỏa mãn.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q9',
      chapterId: 'toan-c5',
      lesson: 'Bài 12. Số gần đúng và sai số',
      difficulty: 'thong-hieu',
      prompt:
        'Chiều dài của một mảnh đất hình chữ nhật là $\\bar a=19,385$ m $\\pm\\ 0,01$ m. Số quy tròn của số gần đúng $19,385$ là',
      options: ['$19,4$', '$19,3$', '$19,39$', '$20$'],
      correct: 'A',
      explanation:
        'Độ chính xác $d=0,01<0,1$ nên phải quy tròn đến hàng phần chục. Chữ số hàng phần trăm là $8\\ge 5$ nên tăng chữ số hàng phần chục: $19,385\\approx 19,4$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q10',
      chapterId: 'toan-c5',
      lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
      difficulty: 'nhan-biet',
      prompt:
        'Tiền lương hàng tháng của $12$ nhân viên trong một công ty du lịch lần lượt là: $5;\\ 6,5;\\ 10;\\ 7;\\ 6;\\ 8,5;\\ 8;\\ 11;\\ 9;\\ 7,5;\\ 7;\\ 10,5$ (đơn vị: triệu đồng). Khoảng biến thiên của mẫu số liệu này bằng',
      options: ['$8$', '$6$', '$5,5$', '$5$'],
      correct: 'B',
      explanation:
        'Giá trị lớn nhất là $11$, nhỏ nhất là $5$, nên khoảng biến thiên là $11-5=6$.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q11',
      chapterId: 'toan-c4',
      lesson: 'Bài 9. Tích của một vectơ với một số',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tam giác $ABC$ có $M$ là trung điểm cạnh $AB$ và $N$ là trung điểm cạnh $AC$. Cặp vectơ nào sau đây là hai vectơ ngược hướng?',
      options: [
        '$\\overrightarrow{MB},\\ \\overrightarrow{AB}$',
        '$\\overrightarrow{MA},\\ \\overrightarrow{AB}$',
        '$\\overrightarrow{NM},\\ \\overrightarrow{CB}$',
        '$\\overrightarrow{AN},\\ \\overrightarrow{AC}$',
      ],
      correct: 'B',
      explanation:
        '$\\overrightarrow{MA}$ hướng từ $M$ về $A$, còn $\\overrightarrow{AB}$ hướng từ $A$ về $B$, nên hai vectơ ngược hướng.',
    }),
    mq({
      id: 'toan-ck1-nguyentrai-2025-1002-q12',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'nhan-biet',
      prompt:
        'Cho mệnh đề $P:\\ \\forall x\\in\\mathbb{R}:x^2-x+7>0$. Mệnh đề phủ định của $P$ là',
      options: [
        '$\\exists x\\in\\mathbb{R}:x^2-x+7\\ge 0$',
        '$\\exists x\\in\\mathbb{R}:x^2-x+7\\le 0$',
        '$\\forall x\\in\\mathbb{R}:x^2-x+7>0$',
        '$\\forall x\\in\\mathbb{R}:x^2-x+7\\ge 0$',
      ],
      correct: 'B',
      explanation:
        'Phủ định $\\forall$ thành $\\exists$ và phủ định $>$ thành $\\le$.',
    }),
    tf({
      id: 'toan-ck1-nguyentrai-2025-1002-tf1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tập hợp $A=\\{-4;0;2;3\\}$, $B=\\{-1;0;1;3;5\\}$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '$\\{-1;2\\}\\subset B$', isTrue: false },
        { text: '$A\\cap B=\\{0;5\\}$', isTrue: false },
        { text: '$A\\cup B=\\{-4;-1;0;1;2;3;5\\}$', isTrue: true },
        { text: '$A\\setminus B=\\{-4;2\\}$', isTrue: true },
      ],
      explanation:
        '$2\\notin B$ nên câu a sai. $A\\cap B=\\{0;3\\}$ nên câu b sai. Hợp của hai tập là $\\{-4;-1;0;1;2;3;5\\}$ nên câu c đúng. $A\\setminus B=\\{-4;2\\}$ nên câu d đúng.',
    }),
    tf({
      id: 'toan-ck1-nguyentrai-2025-1002-tf2',
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'van-dung',
      prompt:
        'Trong mặt phẳng tọa độ $Oxy$, cho ba điểm $A(2;3),\\ B(-1;7),\\ C(-2;5)$. Xét tính đúng sai các mệnh đề sau:',
      statements: [
        { text: '$\\overrightarrow{AC}=(-4;2)$', isTrue: true },
        { text: '$|\\overrightarrow{AC}|=|\\overrightarrow{BC}|$', isTrue: false },
        { text: '$\\overrightarrow{AC}\\cdot\\overrightarrow{BC}=0$', isTrue: true },
        { text: 'Tam giác $ABC$ vuông tại $C$.', isTrue: true },
      ],
      explanation:
        '$\\overrightarrow{AC}=(-4;2)$ nên câu a đúng. $|AC|=\\sqrt{20}$, $|BC|=\\sqrt{5}$ nên câu b sai. $\\overrightarrow{AC}\\cdot\\overrightarrow{BC}=(-4)(-1)+2(-2)=0$ nên câu c đúng, do đó $AC\\perp BC$ và tam giác vuông tại $C$, câu d đúng.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1002-s1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hai tập hợp $A=(-40;40)$, $B=[20;+\\infty)$. Tập hợp $A\\setminus B=(a;b)$. Tính $S=3a+2b$.',
      value: -80,
      explanation:
        '$A\\setminus B=(-40;20)$ nên $a=-40,\\ b=20$. Do đó $S=3(-40)+2\\cdot 20=-80$.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1002-s2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Khoảng cách từ $C$ đến $A$ không thể đo trực tiếp được vì phải qua một đầm lầy. Người ta xác định được một điểm $B$ mà từ đó có thể nhìn được $C$ và $A$ dưới một góc $125^\\circ$. Biết $BC=280$ m, $BA=350$ m. Khoảng cách $CA$ bằng bao nhiêu mét (làm tròn đến hàng đơn vị)?',
      value: 560,
      unit: 'm',
      diagram: {
        kind: 'triangle',
        caption: 'Tam giác ABC (hình minh họa)',
        vertices: ['A', 'B', 'C'],
        sides: ['350 m', undefined, '280 m'],
        angles: [undefined, '125°', undefined],
      },
      explanation:
        'Theo định lí côsin: $CA^2=BC^2+BA^2-2\\cdot BC\\cdot BA\\cos 125^\\circ\\approx 313324$, suy ra $CA\\approx 559,8\\approx 560$ m.',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1002-s3',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'van-dung-cao',
      prompt:
        'Có hai nhà $A,B$ cùng ở một bên bờ sông. Khoảng cách từ hai nhà đó đến bờ sông lần lượt là $OA=300$ m, $BP=400$ m. Người ta đo được $OP=700$ m như hình vẽ. Các kỹ sư muốn xây dựng một trạm cung cấp nước sạch nằm cạnh bên bờ sông cho hai nhà sử dụng. Để tiết kiệm chi phí, các kỹ sư phải chọn một vị trí $M$ của trạm cung cấp nước sạch đó trên đoạn $OP$ sao cho tổng khoảng cách từ hai nhà đến vị trí $M$ là nhỏ nhất. Hãy tìm khoảng cách từ $M$ đến $O$.',
      value: 300,
      unit: 'm',
      explanation:
        'Chọn hệ trục $Oxy$ với bờ sông là trục $Ox$: $O(0;0)$, $A(0;300)$, $B(700;400)$. Lấy $B\'(700;-400)$ đối xứng với $B$ qua $Ox$; khi đó $MA+MB=MA+MB\'\\ge AB\'$, dấu bằng khi $A,M,B\'$ thẳng hàng. Đường thẳng $AB\'$ qua $A(0;300)$ và $B\'(700;-400)$ có hệ số góc $\\dfrac{-400-300}{700}=-1$, nên phương trình $y=300-x$. Cho $y=0$ được $x=300$. Vậy $OM=300$ m (và $M$ nằm trong đoạn $OP$ vì $0\\le 300\\le 700$).',
    }),
    sh({
      id: 'toan-ck1-nguyentrai-2025-1002-s4',
      chapterId: 'toan-c5',
      lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
      difficulty: 'thong-hieu',
      prompt:
        'Trong đợt kiểm tra giữa học kì I năm học 2025–2026, qua thống kê điểm kiểm tra môn Hóa của $11$ học sinh tổ 1 của lớp $10B$, điểm của $11$ bạn được thể hiện qua bảng số liệu: $5;\\ 8;\\ 6;\\ 7;\\ 9;\\ 8;\\ 7;\\ 6;\\ 8;\\ 10;\\ 6$. Tìm tứ phân vị thứ nhất của mẫu số liệu đã cho.',
      value: 6,
      explanation:
        'Sắp xếp: $5;6;6;6;7;7;8;8;8;9;10$. Với $n=11$, $Q_1$ là giá trị thứ $\\dfrac{11+1}{4}=3$, tức $Q_1=6$.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Toán 10 — Cuối HK1 — THPT Kiến An (Hải Phòng), 2025–2026, mã đề 101
// Nguồn: https://toanmath.com/2026/01/de-hoc-ki-1-toan-10-nam-2025-2026-truong-thpt-kien-an-hai-phong.html
// ---------------------------------------------------------------------------
const TOAN_CK1_KIEN_AN_101: Exam = {
  id: 'toan-ck1-kienan-2025-101',
  code: 'TOAN10-CK1-KA-101',
  title: 'Đề gốc Cuối HK1 Toán 10 — THPT Kiến An (Hải Phòng), 2025–2026 (Mã 101)',
  subject: 'toan',
  term: 'ck1',
  category: 'toan-ck1',
  durationMinutes: 90,
  chapters: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
  origin: 'school',
  scoring: { mcq: 0.5, tf: 1, short: 0.5 },
  sourceUrl:
    'https://toanmath.com/2026/01/de-hoc-ki-1-toan-10-nam-2025-2026-truong-thpt-kien-an-hai-phong.html',
  sourceNote:
    'Đề gốc Cuối HK1 Toán 10, THPT Kiến An – Hải Phòng, năm học 2025–2026, mã đề 101. Hệ thống chấm tự động 12 câu TN + 2 câu Đ/S + 4 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'toan-ck1-kienan-2025-101-q1',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'nhan-biet',
      prompt: 'Bất phương trình nào sau đây là bất phương trình bậc nhất hai ẩn?',
      options: [
        '$2x^2-5y-1>0$',
        '$x-2y+1\\ge 0$',
        '$x-y^3<0$',
        '$3x-y+5z<0$',
      ],
      correct: 'B',
      explanation:
        'Bất phương trình bậc nhất hai ẩn có dạng $ax+by\\le c$ (hoặc $<,>, \\ge$) với $a,b$ không đồng thời bằng $0$. Chỉ có $x-2y+1\\ge 0$ thỏa mãn; các phương án còn lại có ẩn bậc hai, bậc ba hoặc ba ẩn.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q2',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'thong-hieu',
      prompt:
        'Cho ba điểm $M,N,P$ thỏa mãn $\\overrightarrow{MN}=-2\\overrightarrow{MP}$. Với điểm $O$ bất kì, đẳng thức nào dưới đây đúng?',
      options: [
        '$\\overrightarrow{OM}=\\dfrac{1}{3}\\left(\\overrightarrow{ON}-2\\overrightarrow{OP}\\right)$',
        '$\\overrightarrow{OM}=\\dfrac{1}{3}\\left(\\overrightarrow{ON}+2\\overrightarrow{OP}\\right)$',
        '$\\overrightarrow{OM}=\\dfrac{1}{3}\\left(-\\overrightarrow{ON}+2\\overrightarrow{OP}\\right)$',
        '$\\overrightarrow{OM}=-\\dfrac{1}{3}\\left(\\overrightarrow{ON}+2\\overrightarrow{OP}\\right)$',
      ],
      correct: 'B',
      explanation:
        'Ta có $\\overrightarrow{MN}=\\overrightarrow{ON}-\\overrightarrow{OM}$ và $\\overrightarrow{MP}=\\overrightarrow{OP}-\\overrightarrow{OM}$. Từ $\\overrightarrow{ON}-\\overrightarrow{OM}=-2\\left(\\overrightarrow{OP}-\\overrightarrow{OM}\\right)$ suy ra $\\overrightarrow{ON}+2\\overrightarrow{OP}=3\\overrightarrow{OM}$, do đó $\\overrightarrow{OM}=\\dfrac{1}{3}\\left(\\overrightarrow{ON}+2\\overrightarrow{OP}\\right)$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q3',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hình vuông $ABCD$ có cạnh là $a$, $O$ là giao điểm của hai đường chéo. Tính $\\left|\\overrightarrow{OA}-\\overrightarrow{CB}\\right|$.',
      options: [
        '$a\\sqrt{3}$',
        '$\\dfrac{a\\sqrt{2}}{2}$',
        '$a\\sqrt{2}$',
        '$\\dfrac{a\\sqrt{3}}{2}$',
      ],
      correct: 'B',
      explanation:
        'Vì $\\overrightarrow{CB}=\\overrightarrow{DA}$ nên $\\overrightarrow{OA}-\\overrightarrow{CB}=\\overrightarrow{OA}-\\overrightarrow{DA}=\\overrightarrow{OA}+\\overrightarrow{AD}=\\overrightarrow{OD}$. Do $OD=\\dfrac{BD}{2}=\\dfrac{a\\sqrt{2}}{2}$ nên $\\left|\\overrightarrow{OA}-\\overrightarrow{CB}\\right|=\\dfrac{a\\sqrt{2}}{2}$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q4',
      chapterId: 'toan-c5',
      lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
      difficulty: 'thong-hieu',
      prompt:
        'Có $100$ học sinh tham dự kì thi học sinh giỏi Hóa (thang điểm $20$). Kết quả như sau: $\\begin{array}{c|ccccccccccc}\\text{Điểm} & 9 & 10 & 11 & 12 & 13 & 14 & 15 & 16 & 17 & 18 & 19 \\\\ \\hline \\text{Tần số} & 1 & 1 & 3 & 5 & 8 & 13 & 19 & 24 & 14 & 10 & 2\\end{array}$. Tính điểm trung bình.',
      options: ['$\\overline{x}=15,21$', '$\\overline{x}=15,22$', '$\\overline{x}=15,23$', '$\\overline{x}=15,25$'],
      correct: 'C',
      explanation:
        'Tổng điểm là $9\\cdot 1+10\\cdot 1+11\\cdot 3+12\\cdot 5+13\\cdot 8+14\\cdot 13+15\\cdot 19+16\\cdot 24+17\\cdot 14+18\\cdot 10+19\\cdot 2=1523$. Điểm trung bình $\\overline{x}=\\dfrac{1523}{100}=15,23$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q5',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'thong-hieu',
      prompt:
        'Cho $a,b,c$ là độ dài ba cạnh của tam giác $ABC$. Biết $b=7$, $c=5$, $\\cos A=\\dfrac{4}{5}$. Tính độ dài của $a$.',
      options: ['$3\\sqrt{2}$', '$\\dfrac{7\\sqrt{2}}{2}$', '$\\dfrac{23}{8}$', '$6$'],
      correct: 'A',
      explanation:
        'Theo định lí côsin: $a^2=b^2+c^2-2bc\\cos A=49+25-2\\cdot 7\\cdot 5\\cdot\\dfrac{4}{5}=74-56=18$, suy ra $a=\\sqrt{18}=3\\sqrt{2}$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q6',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hình bình hành $ABCD$. Số vectơ khác $\\vec{0}$, cùng phương với vectơ $\\overrightarrow{AB}$ và có điểm đầu, điểm cuối là đỉnh của hình bình hành $ABCD$ là',
      options: ['$3$', '$4$', '$2$', '$1$'],
      correct: 'A',
      explanation:
        'Không kể vectơ $\\overrightarrow{AB}$ đã cho và $\\vec{0}$, các vectơ có điểm đầu, điểm cuối là đỉnh của hình bình hành và cùng phương với $\\overrightarrow{AB}$ là $\\overrightarrow{BA}$, $\\overrightarrow{CD}$, $\\overrightarrow{DC}$, gồm $3$ vectơ.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q7',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Cặp số $(x;y)$ nào sau đây **không** là nghiệm của hệ bất phương trình $\\begin{cases}3x+4y-1>0\\\\ x+2y-3\\le 0\\end{cases}$?',
      options: ['$(0;0)$', '$(3;0)$', '$(-1;2)$', '$(2;0)$'],
      correct: 'A',
      explanation:
        'Với $(0;0)$: $3\\cdot 0+4\\cdot 0-1=-1>0$ sai nên $(0;0)$ không là nghiệm. Các cặp còn lại đều thỏa mãn cả hai bất phương trình.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q8',
      chapterId: 'toan-c5',
      lesson: 'Bài 13. Các số đặc trưng đo xu thế trung tâm',
      difficulty: 'nhan-biet',
      prompt:
        'Giá tiền của một số loại túi xách (đơn vị nghìn đồng) được cho như sau: $350;\\ 300;\\ 650;\\ 300;\\ 450;\\ 500;\\ 300;\\ 250$. Tìm số trung vị của mẫu số liệu trên.',
      options: ['$300$', '$400$', '$325$', '$450$'],
      correct: 'C',
      explanation:
        'Sắp xếp: $250;300;300;300;350;450;500;650$. Với $n=8$, trung vị là trung bình cộng của giá trị thứ $4$ và thứ $5$: $\\dfrac{300+350}{2}=325$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q9',
      chapterId: 'toan-c4',
      lesson: 'Bài 10. Vectơ trong mặt phẳng tọa độ',
      difficulty: 'thong-hieu',
      prompt:
        'Trong mặt phẳng tọa độ $Oxy$, cho tam giác $ABC$ với $A(3;-1)$, $B(-4;2)$, $C(4;3)$. Tìm tọa độ của điểm $D$ để $ABCD$ là hình bình hành.',
      options: ['$D(11;0)$', '$D(3;-6)$', '$D(-11;0)$', '$D(-3;6)$'],
      correct: 'A',
      explanation:
        '$ABCD$ là hình bình hành nên $\\overrightarrow{AB}=\\overrightarrow{DC}$, suy ra $D=C-\\overrightarrow{AB}=\\left(4-(-7);3-3\\right)=(11;0)$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q10',
      chapterId: 'toan-c3',
      lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      difficulty: 'van-dung',
      prompt:
        'Biết rằng $\\sin x+\\cos x=\\dfrac{2}{3}$. Giá trị của biểu thức $P=\\sin x\\cos x$ bằng',
      options: ['$-\\dfrac{5}{18}$', '$\\dfrac{5}{9}$', '$\\dfrac{5}{18}$', '$-\\dfrac{5}{9}$'],
      correct: 'A',
      explanation:
        'Bình phương hai vế: $1+2\\sin x\\cos x=\\dfrac{4}{9}$, suy ra $P=\\sin x\\cos x=\\dfrac{1}{2}\\left(\\dfrac{4}{9}-1\\right)=-\\dfrac{5}{18}$.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q11',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'thong-hieu',
      prompt:
        'Cho mệnh đề: "Có một học sinh trong lớp 10A không thích học môn Toán". Mệnh đề phủ định của mệnh đề này là',
      options: [
        '"Mọi học sinh trong lớp 10A đều không thích học môn Toán".',
        '"Có một học sinh trong lớp 10A thích học môn Toán".',
        '"Mọi học sinh trong lớp 10A đều thích học môn Văn".',
        '"Mọi học sinh trong lớp 10A đều thích học môn Toán".',
      ],
      correct: 'D',
      explanation:
        'Phủ định của "$\\exists x$, $P(x)$" là "$\\forall x$, $\\overline{P(x)}$": mọi học sinh lớp 10A đều thích học môn Toán.',
    }),
    mq({
      id: 'toan-ck1-kienan-2025-101-q12',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'nhan-biet',
      prompt: 'Cho tập hợp $A=\\{a;b;c;d\\}$. Tập $A$ có bao nhiêu tập con?',
      options: ['$10$', '$16$', '$15$', '$12$'],
      correct: 'B',
      explanation:
        'Tập $A$ có $4$ phần tử nên số tập con là $2^4=16$.',
    }),
    tf({
      id: 'toan-ck1-kienan-2025-101-tf1',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'van-dung',
      prompt:
        'Cho ba tập hợp $A=(1;5)$, $B=[2;+\\infty)$ và $C=(-\\infty;m+4)$ với $m$ là tham số thực.',
      statements: [
        { text: '$A\\cup B=[2;5)$', isTrue: false },
        { text: '$A\\setminus B=(1;2)$', isTrue: true },
        {
          text: 'Có đúng một giá trị nguyên của $m$ là số lẻ để $B\\cap C$ chứa đúng $7$ số nguyên.',
          isTrue: true,
        },
        { text: '$A\\cap B=(1;+\\infty)$', isTrue: false },
      ],
      explanation:
        'a) Sai: $A\\cup B=(1;+\\infty)$. b) Đúng: $A\\setminus B=(1;2)$. c) Đúng: $B\\cap C=[2;m+4)$; để chứa đúng $7$ số nguyên $2;3;\\dots;8$ cần $8<m+4\\le 9$, tức $4<m\\le 5$, chỉ có $m=5$ nguyên và lẻ. d) Sai: $A\\cap B=[2;5)$.',
    }),
    tf({
      id: 'toan-ck1-kienan-2025-101-tf2',
      chapterId: 'toan-c4',
      lesson: 'Bài 8. Tổng và hiệu của hai vectơ',
      difficulty: 'van-dung',
      prompt:
        'Cho hình bình hành $ABCD$ có tâm $O$. Gọi $M$ là điểm thỏa mãn $\\overrightarrow{CM}=2\\overrightarrow{MB}$ và $G$ là trọng tâm $\\triangle ABC$.',
      statements: [
        { text: '$\\overrightarrow{OA}+\\overrightarrow{OB}+\\overrightarrow{OC}+\\overrightarrow{OD}=\\vec{0}$', isTrue: true },
        { text: '$\\overrightarrow{GA}+\\overrightarrow{GC}+\\overrightarrow{GD}=\\dfrac{5}{3}\\overrightarrow{OD}$', isTrue: false },
        { text: '$\\overrightarrow{AB}+\\overrightarrow{AD}=\\overrightarrow{AC}$', isTrue: true },
        { text: '$\\overrightarrow{AM}=\\overrightarrow{AB}+\\dfrac{1}{2}\\overrightarrow{BC}$', isTrue: false },
      ],
      explanation:
        'a) Đúng vì $O$ là trung điểm của $AC$ và $BD$. b) Sai: $\\overrightarrow{GA}+\\overrightarrow{GB}+\\overrightarrow{GC}=\\vec{0}$ nên $\\overrightarrow{GA}+\\overrightarrow{GC}+\\overrightarrow{GD}=\\overrightarrow{BD}$, không bằng $\\dfrac{5}{3}\\overrightarrow{OD}$. c) Đúng theo quy tắc hình bình hành. d) Sai: từ $\\overrightarrow{CM}=2\\overrightarrow{MB}$ suy ra $M=\\dfrac{2B+C}{3}$, khi đó $\\overrightarrow{AM}=\\overrightarrow{AB}+\\dfrac{1}{3}\\overrightarrow{BC}$.',
    }),
    sh({
      id: 'toan-ck1-kienan-2025-101-s1',
      chapterId: 'toan-c5',
      lesson: 'Bài 14. Các số đặc trưng đo độ phân tán',
      difficulty: 'thong-hieu',
      prompt:
        'Tại một trạm y tế của phường, người ta khảo sát độ tuổi của các trẻ em có độ tuổi dưới $15$ và số liệu được ghi lại bởi bảng sau: $\\begin{array}{c|ccccccccc}\\text{Tuổi} & 6 & 7 & 8 & 9 & 10 & 11 & 12 & 13 & 14 \\\\ \\hline \\text{Số trẻ em} & 1 & 1 & 2 & 5 & 3 & 3 & 2 & 2 & 1\\end{array}$. Hãy xác định độ lệch chuẩn của mẫu số liệu trên. Làm tròn kết quả đến hàng phần trăm.',
      value: 2.04,
      maxDecimals: 2,
      explanation:
        'Cỡ mẫu $n=20$, tuổi trung bình $\\overline{x}=\\dfrac{201}{20}=10,05$. Phương sai $s^2\\approx 4,16$, do đó độ lệch chuẩn $s\\approx 2,04$.',
    }),
    sh({
      id: 'toan-ck1-kienan-2025-101-s2',
      chapterId: 'toan-c3',
      lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      difficulty: 'van-dung',
      prompt:
        'Cho góc $\\alpha$ $(90^\\circ<\\alpha<180^\\circ)$ thỏa mãn $\\sin(180^\\circ-\\alpha)=\\dfrac{\\sqrt{7}}{4}$. Tính giá trị của biểu thức $A=2\\cos\\alpha-3\\sin^3\\alpha$ (làm tròn kết quả đến hàng phần chục).',
      value: -2.4,
      maxDecimals: 1,
      tolerance: 0.05,
      explanation:
        '$\\sin\\alpha=\\sin(180^\\circ-\\alpha)=\\dfrac{\\sqrt{7}}{4}$. Vì $\\alpha$ tù nên $\\cos\\alpha=-\\sqrt{1-\\dfrac{7}{16}}=-\\dfrac{3}{4}$. Do đó $A=2\\cdot\\left(-\\dfrac{3}{4}\\right)-3\\cdot\\left(\\dfrac{\\sqrt{7}}{4}\\right)^3\\approx -2,4$.',
    }),
    sh({
      id: 'toan-ck1-kienan-2025-101-s3',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'van-dung',
      prompt:
        'Phần không bị gạch sọc trong hình vẽ bên dưới là miền nghiệm của bất phương trình $ax+by<6$ với $a,b\\in\\mathbb{Z}$. Tính $a-2b$.',
      value: -1,
      diagram: {
        kind: 'lp-region',
        caption: 'Miền nghiệm (phần không bị gạch sọc)',
        xMax: 3.5,
        yMax: 3.5,
        vertices: [
          { x: 0, y: 0, label: 'O' },
          { x: 2, y: 0, label: '2' },
          { x: 0, y: 3, label: '3' },
        ],
      },
      explanation:
        'Đường biên đi qua $A(0;3)$ và $B(2;0)$ nên có phương trình $\\dfrac{x}{2}+\\dfrac{y}{3}=1$, tức $3x+2y=6$. Miền nghiệm chứa gốc tọa độ nên $3x+2y<6$; vậy $a=3$, $b=2$ và $a-2b=3-4=-1$.',
    }),
    sh({
      id: 'toan-ck1-kienan-2025-101-s4',
      chapterId: 'toan-c4',
      lesson: 'Bài 11. Tích vô hướng của hai vectơ',
      difficulty: 'van-dung',
      prompt:
        'Chất điểm $A$ chịu tác động của ba lực $\\overrightarrow{F_1},\\overrightarrow{F_2},\\overrightarrow{F_3}$ và ở trạng thái cân bằng (tức là $\\overrightarrow{F_1}+\\overrightarrow{F_2}+\\overrightarrow{F_3}=\\vec{0}$). Biết $\\overrightarrow{F_1}$ hướng thẳng đứng xuống dưới và có độ lớn $30$ N, $\\overrightarrow{F_2}$ hướng nằm ngang sang phải, góc giữa $\\overrightarrow{F_2}$ và $\\overrightarrow{F_3}$ bằng $120^\\circ$. Hỏi độ lớn của lực $\\overrightarrow{F_3}$ là bao nhiêu Newton? (Kết quả làm tròn đến hàng phần chục)',
      value: 34.6,
      maxDecimals: 1,
      tolerance: 0.05,
      unit: 'N',
      explanation:
        'Chọn hệ trục tọa độ với $\\overrightarrow{F_2}$ hướng theo chiều dương trục $Ox$, $\\overrightarrow{F_1}$ hướng theo chiều âm trục $Oy$. Từ $\\overrightarrow{F_1}+\\overrightarrow{F_2}+\\overrightarrow{F_3}=\\vec{0}$ và góc giữa $\\overrightarrow{F_2},\\overrightarrow{F_3}$ bằng $120^\\circ$, chiếu lên hai trục được $F_2=\\dfrac{F_3}{2}$ và $\\dfrac{F_3\\sqrt{3}}{2}=30$, suy ra $F_3=\\dfrac{60}{\\sqrt{3}}=20\\sqrt{3}\\approx 34,6$ N.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Vật lí 10 — Giữa HK1 — THPT Trần Cao Vân (Đà Nẵng), 2026–2027, mã 0102
// Nguồn: https://thuvienhoclieu.com/de-kiem-tra-giua-hoc-ki-1-vat-li-10-thpt-tran-cao-van-da-nang-2026-2027-giai-chi-tiet/
// ---------------------------------------------------------------------------
const LY_GK1_TRAN_CAO_VAN_0102: Exam = {
  id: 'ly-gk1-trancaovan-2026-0102',
  code: 'LY10-GK1-TCV-0102',
  title: 'Đề gốc Giữa HK1 Vật lí 10 — THPT Trần Cao Vân (Đà Nẵng), 2026–2027 (Mã 0102)',
  subject: 'vat-li',
  term: 'gk1',
  category: 'ly-gk1',
  durationMinutes: 45,
  chapters: ['ly-c1', 'ly-c2'],
  origin: 'school',
  scoring: { mcq: 0.5, tf: 1, short: 0.5 },
  sourceUrl:
    'https://thuvienhoclieu.com/de-kiem-tra-giua-hoc-ki-1-vat-li-10-thpt-tran-cao-van-da-nang-2026-2027-giai-chi-tiet/',
  sourceNote:
    'Đề gốc Giữa HK1 Vật lí 10, THPT Trần Cao Vân – Đà Nẵng, năm học 2026–2027, mã đề 0102. Hệ thống chấm tự động 12 câu TN + 2 câu Đ/S + 4 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q1',
      chapterId: 'ly-c1',
      lesson: 'Bài 1. Làm quen với Vật lí',
      difficulty: 'nhan-biet',
      prompt: 'Đặc trưng cơ bản của cuộc cách mạng công nghiệp lần thứ tư là',
      options: [
        'sự xuất hiện các thiết bị điện dùng trong mọi lĩnh vực sản xuất và đời sống con người.',
        'sử dụng trí tuệ nhân tạo, robot, công nghệ vật liệu siêu nhỏ…',
        'thay thế sức lực cơ bắp bằng sức lực máy móc.',
        'thay thế sản xuất riêng lẻ bằng sản xuất dây chuyền.',
      ],
      correct: 'B',
      explanation:
        'Cách mạng công nghiệp lần thứ tư gắn với công nghệ số, trí tuệ nhân tạo, robot, kết nối thông minh và vật liệu tiên tiến.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q2',
      chapterId: 'ly-c1',
      lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Khi sử dụng các thiết bị nhiệt và thủy tinh trong phòng thí nghiệm Vật lí chúng ta cần lưu ý điều gì?',
      options: [
        'Quan sát các kí hiệu trên thiết bị, đặc điểm của các dụng cụ thí nghiệm, có thể dùng dụng cụ này thay thế cho dụng cụ khác.',
        'Có thể sử dụng mọi ống thủy tinh trong phòng thí nghiệm vào tất cả các thí nghiệm.',
        'Tiến hành thí nghiệm không cần quan sát vì tin tưởng vào dụng cụ phòng thí nghiệm.',
        'Quan sát kĩ các kí hiệu trên thiết bị, đặc điểm của dụng cụ thí nghiệm, chức năng của dụng cụ.',
      ],
      correct: 'D',
      explanation:
        'Trước khi dùng dụng cụ nhiệt và thủy tinh phải đọc kí hiệu an toàn, nhận biết đặc điểm, giới hạn làm việc và đúng chức năng của dụng cụ.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q3',
      chapterId: 'ly-c2',
      lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
      difficulty: 'nhan-biet',
      prompt: 'Trong hệ đơn vị SI, đơn vị của gia tốc là',
      options: ['km/h', '$\\text{m}\\cdot\\text{s}^{2}$', '$\\text{m/s}^2$', 'm/s'],
      correct: 'C',
      explanation:
        'Gia tốc $a=\\dfrac{\\Delta v}{\\Delta t}$ nên đơn vị trong hệ SI là $\\text{m/s}^2$ (tức $\\text{m}\\cdot\\text{s}^{-2}$; phương án B ghi sai số mũ dương $\\text{m}\\cdot\\text{s}^{2}$).',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q4',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'thong-hieu',
      prompt:
        'Gọi vật 1 là thuyền, vật 2 là dòng nước, vật 3 là bờ sông. Kí hiệu $\\vec v_{12}$ là vận tốc của thuyền so với dòng nước, $\\vec v_{23}$ là vận tốc của dòng nước so với bờ sông và $\\vec v_{13}$ là vận tốc của thuyền so với bờ sông thì hệ thức đúng là',
      options: [
        '$\\vec v_{23}=\\vec v_{12}+\\vec v_{13}$',
        '$\\vec v_{12}=\\vec v_{13}+\\vec v_{23}$',
        '$\\vec v_{13}=\\vec v_{12}-\\vec v_{23}$',
        '$\\vec v_{12}=\\vec v_{13}-\\vec v_{23}$',
      ],
      correct: 'D',
      explanation:
        'Công thức cộng vận tốc: $\\vec v_{13}=\\vec v_{12}+\\vec v_{23}$, tương đương $\\vec v_{12}=\\vec v_{13}-\\vec v_{23}$.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q5',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'nhan-biet',
      prompt:
        'Công thức liên hệ giữa độ dịch chuyển $d$, vận tốc $v$, vận tốc ban đầu $v_0$ và gia tốc $a$ của chuyển động thẳng biến đổi đều (công thức độc lập thời gian) là',
      options: [
        '$v^2-v_0^2=2ad$',
        '$v_0^2-v^2=2ad$',
        '$v^2-v_0^2=ad$',
        '$v-v_0=2ad$',
      ],
      correct: 'A',
      explanation:
        'Công thức độc lập thời gian của chuyển động thẳng biến đổi đều là $v^2-v_0^2=2ad$.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q6',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'thong-hieu',
      prompt:
        'Đồ thị nào dưới đây cho biết vật chuyển động thẳng nhanh dần đều theo chiều dương?',
      options: ['Hình 1.', 'Hình 4.', 'Hình 2.', 'Hình 3.'],
      correct: 'A',
      diagram: {
        kind: 'vt-graph-set',
        caption: 'Bốn đồ thị vận tốc – thời gian',
        tMax: 2,
        vMax: 4,
        vMin: -4,
        panels: [
          { label: 'Hình 1', points: [{ t: 0, v: 0 }, { t: 2, v: 4 }] },
          { label: 'Hình 2', points: [{ t: 0, v: 3 }, { t: 2, v: 3 }] },
          { label: 'Hình 3', points: [{ t: 0, v: 4 }, { t: 2, v: 0 }] },
          { label: 'Hình 4', points: [{ t: 0, v: 0 }, { t: 2, v: -4 }] },
        ],
      },
      explanation:
        'Nhanh dần đều theo chiều dương: vận tốc dương và tăng dần, đồ thị $v-t$ là đường thẳng đi lên từ gốc tọa độ (Hình 1).',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q7',
      chapterId: 'ly-c1',
      lesson: 'Bài 1. Làm quen với Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Hệ Mặt Trời có thể coi là mô hình phóng to của mẫu nguyên tử của Rutherford. Đây là ví dụ về việc áp dụng loại mô hình nào?',
      options: [
        'Mô hình thực nghiệm.',
        'Mô hình vật chất.',
        'Mô hình lí thuyết.',
        'Mô hình toán học.',
      ],
      correct: 'B',
      explanation:
        'Mô hình phóng to/thu nhỏ một vật thể để dễ quan sát là mô hình vật chất.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q8',
      chapterId: 'ly-c2',
      lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
      difficulty: 'nhan-biet',
      prompt:
        'Một xe ô tô xuất phát từ tỉnh $A$, đi đến tỉnh $B$, rồi lại trở về vị trí xuất phát ở tỉnh $A$. Xe này đã đi được quãng đường bằng',
      options: ['$\\dfrac{AB}{2}$', '$\\dfrac{AB}{4}$', '$2AB$', '$0$'],
      correct: 'C',
      explanation:
        'Quãng đường đi được là tổng độ dài đường đi: $AB+BA=2AB$ (độ dịch chuyển bằng $0$).',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q9',
      chapterId: 'ly-c2',
      lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
      difficulty: 'thong-hieu',
      prompt:
        'Theo đồ thị độ dịch chuyển – thời gian ở hình bên, vật chuyển động thẳng đều ngược chiều dương trong khoảng thời gian',
      options: [
        'từ $t_2$ đến $t_3$.',
        'từ $t_1$ đến $t_2$.',
        'từ $0$ đến $t_1$.',
        'từ $0$ đến $t_2$.',
      ],
      correct: 'A',
      diagram: {
        kind: 'dt-graph',
        caption: 'Đồ thị độ dịch chuyển – thời gian',
        tMax: 6.5,
        dMax: 4,
        points: [
          { t: 0, d: 0 },
          { t: 2, d: 4 },
          { t: 4, d: 4 },
          { t: 6, d: 0 },
        ],
        xTicks: [
          { t: 2, label: 't₁' },
          { t: 4, label: 't₂' },
          { t: 6, label: 't₃' },
        ],
        unitD: 'm',
      },
      explanation:
        'Trong khoảng $t_2$ đến $t_3$, độ dịch chuyển giảm đều nên vật chuyển động thẳng đều theo chiều âm.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q10',
      chapterId: 'ly-c1',
      lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
      difficulty: 'nhan-biet',
      prompt: 'Sai số tỉ đối của phép đo là',
      options: [
        'tổng của sai số ngẫu nhiên và sai số dụng cụ.',
        'tỉ lệ phần trăm giữa sai số tuyệt đối và giá trị trung bình của đại lượng đo.',
        'hiệu của sai số ngẫu nhiên và sai số dụng cụ.',
        'một nửa độ chia nhỏ nhất trên dụng cụ đo.',
      ],
      correct: 'B',
      explanation:
        'Sai số tỉ đối $\\delta A=\\dfrac{\\Delta A}{\\bar A}\\cdot 100\\%$, tức là tỉ lệ phần trăm giữa sai số tuyệt đối và giá trị trung bình.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q11',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'nhan-biet',
      prompt: 'Vận tốc tức thời là',
      options: [
        'vận tốc tại một thời điểm xác định trong quá trình chuyển động.',
        'vận tốc của một vật trong suốt quá trình chuyển động.',
        'vận tốc của vật trong một quãng đường rất ngắn.',
        'vận tốc của một vật được tính rất nhanh.',
      ],
      correct: 'A',
      explanation:
        'Vận tốc tức thời là vận tốc tại một thời điểm xác định (hoặc trên một quãng đường rất ngắn) trong quá trình chuyển động.',
    }),
    mq({
      id: 'ly-gk1-trancaovan-2026-0102-q12',
      chapterId: 'ly-c1',
      lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
      difficulty: 'thong-hieu',
      prompt: 'Trong các phép đo dưới đây, đâu là phép đo trực tiếp?',
      options: [
        'Đo diện tích của cái bàn hình chữ nhật.',
        'Đo gia tốc của vật chuyển động thẳng biến đổi đều.',
        'Đo tốc độ trung bình của một viên bi nhỏ bằng thước và đồng hồ.',
        'Đo thể tích của chất lỏng bằng bình chia độ.',
      ],
      correct: 'D',
      explanation:
        'Đọc trực tiếp thể tích chất lỏng trên bình chia độ là phép đo trực tiếp; các phép đo còn lại phải tính qua đại lượng khác.',
    }),
    tf({
      id: 'ly-gk1-trancaovan-2026-0102-tf1',
      chapterId: 'ly-c2',
      lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
      difficulty: 'van-dung',
      prompt:
        'Bạn Hải đi xe đạp điện từ nhà đến bến xe buýt cách nhà $9$ km về phía Nam hết $25$ phút. Đến bến xe, Hải lên xe buýt đi tiếp $12$ km về phía Đông hết $15$ phút. Biết trong cả hai giai đoạn trên bạn Hải chuyển động theo quỹ đạo thẳng.',
      statements: [
        {
          text: 'Độ dịch chuyển của bạn Hải có độ lớn nhỏ hơn quãng đường Hải đi được.',
          isTrue: true,
        },
        {
          text: 'Quãng đường đi được tổng cộng của bạn Hải là $15$ km.',
          isTrue: false,
        },
        {
          text: 'Vận tốc trung bình của bạn Hải trong cả chuyến đi là $22,5$ km/h.',
          isTrue: true,
        },
        {
          text: 'Hướng dịch chuyển của bạn Hải là Tây – Bắc.',
          isTrue: false,
        },
      ],
      explanation:
        'Quãng đường là $9+12=21$ km, còn độ dịch chuyển có độ lớn $\\sqrt{9^2+12^2}=15$ km nên câu a đúng, câu b sai. Tổng thời gian $40$ phút $=\\dfrac23$ h, vận tốc trung bình $15:\\dfrac23=22,5$ km/h nên câu c đúng. Hướng từ nhà đến bến xe buýt là Đông – Nam nên câu d sai.',
    }),
    tf({
      id: 'ly-gk1-trancaovan-2026-0102-tf2',
      chapterId: 'ly-c2',
      lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
      difficulty: 'van-dung',
      prompt:
        'Một vật chuyển động có đồ thị vận tốc theo thời gian ($v-t$) như hình vẽ.',
      statements: [
        {
          text: 'Trong khoảng thời gian $0$ s đến $4$ s vật chuyển động với gia tốc có giá trị $-2$ m/s$^2$.',
          isTrue: true,
        },
        {
          text: 'Vật chuyển động thẳng chậm dần đều trong khoảng thời gian từ $0$ s đến $6$ s.',
          isTrue: false,
        },
        {
          text: 'Để tính độ dịch chuyển của vật trong thời gian $t$ ta dùng công thức $d=v_0t+\\dfrac12at^2$.',
          isTrue: false,
        },
        {
          text: 'Từ giây thứ $6$ trở đi vật chuyển động thẳng đều theo chiều âm.',
          isTrue: true,
        },
      ],
      diagram: {
        kind: 'vt-graph',
        caption: 'Đồ thị vận tốc – thời gian',
        tMax: 9,
        vMax: 8,
        vMin: -2,
        points: [
          { t: 0, v: 8 },
          { t: 4, v: 0 },
          { t: 5, v: -2 },
          { t: 9, v: -2 },
        ],
      },
      explanation:
        'Gia tốc $a=\\dfrac{0-8}{4}=-2$ m/s$^2$ nên câu a đúng. Từ $4$ s đến $6$ s vật chuyển động nhanh dần theo chiều âm rồi đều, không phải chậm dần đều cả khoảng $0$–$6$ s nên câu b sai. Công thức $d=v_0t+\\dfrac12at^2$ chỉ đúng khi gia tốc không đổi; ở đây gia tốc đổi sau $4$ s nên câu c sai. Từ $6$ s trở đi $v=-2$ m/s không đổi nên vật chuyển động thẳng đều theo chiều âm, câu d đúng.',
    }),
    sh({
      id: 'ly-gk1-trancaovan-2026-0102-s1',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'thong-hieu',
      prompt:
        'Một chiếc xe đua được tăng tốc với gia tốc không đổi từ $10$ m/s đến $30$ m/s trên một đoạn đường thẳng dài $50$ m. Thời gian xe chạy trong sự tăng tốc này là bao nhiêu giây?',
      value: 2.5,
      maxDecimals: 1,
      unit: 's',
      explanation:
        'Dùng $v^2-v_0^2=2ad$: $a=\\dfrac{30^2-10^2}{2\\cdot 50}=8$ m/s$^2$. Khi đó $t=\\dfrac{v-v_0}{a}=\\dfrac{20}{8}=2,5$ s.',
    }),
    sh({
      id: 'ly-gk1-trancaovan-2026-0102-s2',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'van-dung',
      prompt:
        'Một xe chuyển động thẳng không đổi chiều có tốc độ trung bình là $20$ km/h trên $\\dfrac14$ đoạn đường đầu và $40$ km/h trên $\\dfrac34$ đoạn đường còn lại. Tốc độ trung bình của xe trên cả đoạn đường bằng bao nhiêu km/h?',
      value: 32,
      unit: 'km/h',
      explanation:
        'Thời gian đi $\\dfrac14$ đoạn đường là $\\dfrac{0,25s}{20}$, thời gian đi $\\dfrac34$ đoạn đường là $\\dfrac{0,75s}{40}$. Tốc độ trung bình $\\dfrac{s}{\\dfrac{0,25s}{20}+\\dfrac{0,75s}{40}}=32$ km/h.',
    }),
    sh({
      id: 'ly-gk1-trancaovan-2026-0102-s3',
      chapterId: 'ly-c1',
      lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
      difficulty: 'van-dung',
      prompt:
        'Trong giờ thực hành, một học sinh đo chu kì dao động của con lắc đơn bằng đồng hồ bấm giây và tính được sai số ngẫu nhiên trung bình của $5$ lần đo là $0,03$ s. Cho biết thang chia nhỏ nhất của đồng hồ là $0,02$ s. Sai số tuyệt đối của phép đo này có giá trị bằng bao nhiêu giây?',
      value: 0.04,
      maxDecimals: 2,
      unit: 's',
      explanation:
        'Sai số dụng cụ bằng nửa độ chia nhỏ nhất: $\\dfrac{0,02}{2}=0,01$ s. Sai số tuyệt đối là $0,03+0,01=0,04$ s.',
    }),
    sh({
      id: 'ly-gk1-trancaovan-2026-0102-s4',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'van-dung-cao',
      prompt:
        'Một người bơi từ bờ này sang bờ kia của một con sông rộng $50$ m theo hướng vuông góc với bờ sông. Do nước sông chảy mạnh nên quãng đường người đó bơi gấp $2$ lần so với khi bơi trong bể bơi. Vị trí điểm tới cách điểm đối diện với điểm khởi hành của người bơi là bao nhiêu mét? Kết quả được làm tròn đến hàng phần mười.',
      value: 86.6,
      maxDecimals: 1,
      tolerance: 0.1,
      unit: 'm',
      explanation:
        'Quãng đường bơi thực tế là $2\\cdot 50=100$ m. Độ lệch dọc bờ là $\\sqrt{100^2-50^2}=\\sqrt{7500}\\approx 86,6$ m.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Vật lí 10 — Cuối HK1 — Sở GD&ĐT Bắc Ninh, 2025–2026
// Nguồn: https://thuvienhoclieu.com/de-kiem-tra-hoc-ky-1-vat-li-10-so-gd-bac-ninh-2025-2026-co-dap-an/
// ---------------------------------------------------------------------------
const LY_CK1_BAC_NINH: Exam = {
  id: 'ly-ck1-bacninh-2025',
  code: 'LY10-CK1-BN-01',
  title: 'Đề gốc Cuối HK1 Vật lí 10 — Sở GD&ĐT Bắc Ninh, 2025–2026',
  subject: 'vat-li',
  term: 'ck1',
  category: 'ly-ck1',
  durationMinutes: 45,
  chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
  origin: 'school',
  scoring: { mcq: 0.4, tf: 1, short: 0.4 },
  sourceUrl:
    'https://thuvienhoclieu.com/de-kiem-tra-hoc-ky-1-vat-li-10-so-gd-bac-ninh-2025-2026-co-dap-an/',
  sourceNote:
    'Đề gốc Cuối HK1 Vật lí 10, Sở GD&ĐT Bắc Ninh, năm học 2025–2026. Hệ thống chấm tự động 18 câu TN + 2 câu Đ/S + 2 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'ly-ck1-bacninh-2025-q1',
      chapterId: 'ly-c1',
      lesson: 'Bài 1. Làm quen với Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Máy hơi nước do James Watt (Giêm Oát) sáng chế năm 1765 dựa trên những kết quả nghiên cứu về Nhiệt của Vật lí đã tạo nên bước khởi đầu cho cuộc cách mạng công nghiệp',
      options: ['lần thứ nhất.', 'lần thứ hai.', 'lần thứ ba.', 'lần thứ tư.'],
      correct: 'A',
      explanation:
        'Máy hơi nước của James Watt là thành tựu tiêu biểu mở đầu cuộc cách mạng công nghiệp lần thứ nhất.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q2',
      chapterId: 'ly-c1',
      lesson: 'Bài 1. Làm quen với Vật lí',
      difficulty: 'nhan-biet',
      prompt: 'Hiện tượng cảm ứng điện từ được tìm ra bởi nhà bác học nào sau đây?',
      options: ['Newton.', 'Jun.', 'Faraday.', 'Edison.'],
      correct: 'C',
      explanation:
        'Michael Faraday là người phát hiện hiện tượng cảm ứng điện từ.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q3',
      chapterId: 'ly-c1',
      lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
      difficulty: 'nhan-biet',
      prompt: 'Biển báo nào dưới đây cảnh báo nơi nguy hiểm về điện?',
      options: [
        'Biển tam giác vàng có kí hiệu tia chớp.',
        'Biển tam giác vàng có kí hiệu phóng xạ.',
        'Biển tam giác vàng có kí hiệu sinh học.',
        'Biển tam giác vàng có dấu chấm than.',
      ],
      correct: 'A',
      explanation:
        'Biển tam giác vàng có tia chớp là biển cảnh báo nguy hiểm về điện.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q4',
      chapterId: 'ly-c1',
      lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Nếu thấy có người bị điện giật chúng ta **không được**',
      options: [
        'tách người bị giật ra khỏi nguồn điện bằng dụng cụ cách điện.',
        'dùng tay không để kéo người bị giật ra khỏi nguồn điện.',
        'chạy nhanh ngắt nguồn điện.',
        'chạy đi gọi người tới cứu chữa.',
      ],
      correct: 'B',
      explanation:
        'Tuyệt đối không dùng tay không kéo người bị điện giật vì cơ thể người là vật dẫn điện, người cứu có thể bị điện giật theo.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q5',
      chapterId: 'ly-c1',
      lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
      difficulty: 'nhan-biet',
      prompt:
        'Gọi $\\bar A$ và $\\Delta A$ lần lượt là giá trị trung bình và sai số tuyệt đối của phép đo một đại lượng vật lí. Biểu thức nào dưới đây được dùng để biểu diễn kết quả đo của đại lượng $A$?',
      options: [
        '$A=\\bar A-\\Delta A$',
        '$A=\\bar A+\\Delta A$',
        '$A=\\bar A\\pm\\Delta A$',
        '$A=\\bar A$',
      ],
      correct: 'C',
      explanation:
        'Kết quả đo được biểu diễn dưới dạng $A=\\bar A\\pm\\Delta A$.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q6',
      chapterId: 'ly-c1',
      lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
      difficulty: 'thong-hieu',
      prompt:
        'Một học sinh thực hiện phép đo thời gian rơi tự do của một vật được kết quả: $t=(0,118\\pm 0,002)$ s. Sai số tỉ đối của phép đo đó bằng',
      options: ['$2,0\\%$', '$1,7\\%$', '$5,9\\%$', '$1,2\\%$'],
      correct: 'B',
      explanation:
        '$\\delta t=\\dfrac{0,002}{0,118}\\cdot 100\\%\\approx 1,7\\%$.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q7',
      chapterId: 'ly-c2',
      lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
      difficulty: 'thong-hieu',
      prompt:
        'Bạn An đi từ nhà $N$ tới trường $T$ rồi từ trường về siêu thị $S$. Biết trên cùng một đường thẳng, nhà $N$ ở vị trí $0$ m, siêu thị $S$ ở vị trí $800$ m và trường $T$ ở vị trí $1200$ m. Độ lớn độ dịch chuyển của bạn An trong cả chuyến đi trên là',
      options: ['$1200$ m.', '$1600$ m.', '$800$ m.', '$400$ m.'],
      correct: 'C',
      explanation:
        'Điểm đầu là $N$ (vị trí $0$), điểm cuối là $S$ (vị trí $800$ m) nên độ dịch chuyển có độ lớn $800$ m.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q8',
      chapterId: 'ly-c2',
      lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
      difficulty: 'thong-hieu',
      prompt:
        'Hình bên là đồ thị độ dịch chuyển – thời gian của bốn vật chuyển động thẳng theo một hướng xác định. Vật có tốc độ chuyển động lớn nhất là',
      options: ['vật 1.', 'vật 2.', 'vật 3.', 'vật 4.'],
      correct: 'B',
      diagram: {
        kind: 'dt-graph',
        caption: 'Đồ thị độ dịch chuyển – thời gian của bốn vật',
        tMax: 2,
        dMax: 70,
        points: [],
        series: [
          { label: '2', color: 'blue', points: [{ t: 0, d: 0 }, { t: 1, d: 70 }] },
          { label: '4', color: 'emerald', points: [{ t: 0, d: 0 }, { t: 1.3, d: 70 }] },
          { label: '1', color: 'rose', points: [{ t: 0, d: 0 }, { t: 1.6, d: 70 }] },
          { label: '3', color: 'amber', points: [{ t: 0, d: 0 }, { t: 2, d: 62 }] },
        ],
      },
      explanation:
        'Trong đồ thị $d-t$, độ dốc càng lớn thì tốc độ càng lớn. Đường của vật 2 dốc nhất nên vật 2 có tốc độ lớn nhất.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q9',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'nhan-biet',
      prompt:
        'Đại lượng được xác định bằng thương số giữa quãng đường đi được với thời gian chuyển động gọi là',
      options: [
        'tốc độ trung bình.',
        'vận tốc trung bình.',
        'gia tốc.',
        'độ dịch chuyển.',
      ],
      correct: 'A',
      explanation:
        'Tốc độ trung bình $v_{tb}=\\dfrac{s}{t}$ (quãng đường chia thời gian).',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q10',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'nhan-biet',
      prompt:
        'Công thức liên hệ giữa độ dịch chuyển, vận tốc và gia tốc của chuyển động thẳng biến đổi đều là',
      options: [
        '$v_t+v_0=2ad$',
        '$v_t^2+v_0^2=2ad$',
        '$v_t-v_0=2ad$',
        '$v_t^2-v_0^2=2ad$',
      ],
      correct: 'D',
      explanation:
        'Công thức độc lập thời gian: $v_t^2-v_0^2=2ad$.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q11',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'thong-hieu',
      prompt:
        'Một xe máy đang đứng yên, sau đó khởi động và bắt đầu tăng tốc. Nếu chọn chiều dương là chiều chuyển động của xe, nhận xét nào sau đây về gia tốc $a$ và vận tốc $v$ của xe là đúng?',
      options: [
        '$a<0,\\ v<0$',
        '$a>0,\\ v>0$',
        '$a>0,\\ v<0$',
        '$a<0,\\ v>0$',
      ],
      correct: 'B',
      explanation:
        'Xe chuyển động theo chiều dương và tăng tốc nên $v>0$ và $a>0$.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q12',
      chapterId: 'ly-c2',
      lesson: 'Bài 12. Chuyển động ném',
      difficulty: 'thong-hieu',
      prompt:
        'Một vật được ném theo phương ngang từ độ cao $H$ với vận tốc ban đầu $v_0$, tại nơi có gia tốc trọng trường là $g$. Tầm xa vật đạt được là',
      options: [
        '$L=v_0\\sqrt{\\dfrac{2H}{g}}$',
        '$L=v_0\\dfrac{2H}{g}$',
        '$L=v_0\\sqrt{\\dfrac{H}{2g}}$',
        '$L=v_0\\sqrt{\\dfrac{H}{g}}$',
      ],
      correct: 'A',
      explanation:
        'Thời gian rơi $t=\\sqrt{\\dfrac{2H}{g}}$, tầm xa $L=v_0t=v_0\\sqrt{\\dfrac{2H}{g}}$.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q13',
      chapterId: 'ly-c2',
      lesson: 'Bài 12. Chuyển động ném',
      difficulty: 'thong-hieu',
      prompt:
        'Trong thí nghiệm về chuyển động ném ngang, dùng búa đập nhẹ vào thanh thép khi đó bi $B$ sẽ rơi tự do, đồng thời đẩy bi $A$ theo phương ngang với vận tốc $v_0$. Theo thí nghiệm thì',
      options: [
        'thời gian rơi của bi $A$ tăng nếu gõ búa mạnh hơn.',
        'bi $A$ rơi chạm sàn trước bi $B$.',
        'hai bi chạm đất cùng lúc.',
        'bi $B$ rơi chạm sàn trước bi $A$.',
      ],
      correct: 'C',
      explanation:
        'Chuyển động ném ngang và rơi tự do có cùng thời gian rơi (thời gian rơi chỉ phụ thuộc độ cao), nên hai bi chạm đất cùng lúc.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q14',
      chapterId: 'ly-c2',
      lesson: 'Bài 10. Sự rơi tự do',
      difficulty: 'nhan-biet',
      prompt: 'Chuyển động rơi tự do **không có** đặc điểm nào sau đây?',
      options: [
        'Là chuyển động thẳng đều.',
        'Có gia tốc không đổi.',
        'Có chiều từ trên xuống.',
        'Có phương thẳng đứng.',
      ],
      correct: 'A',
      explanation:
        'Rơi tự do là chuyển động thẳng nhanh dần đều, không phải chuyển động thẳng đều.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q15',
      chapterId: 'ly-c3',
      lesson: 'Bài 16. Định luật 3 Newton',
      difficulty: 'nhan-biet',
      prompt: 'Lực và phản lực **không có** tính chất nào sau đây?',
      options: [
        'Luôn xuất hiện cùng lúc.',
        'Luôn cùng loại.',
        'Luôn cân bằng nhau.',
        'Luôn cùng giá và ngược chiều.',
      ],
      correct: 'C',
      explanation:
        'Lực và phản lực cùng giá, ngược chiều, cùng độ lớn nhưng đặt vào hai vật khác nhau nên không cân bằng nhau.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q16',
      chapterId: 'ly-c3',
      lesson: 'Bài 14. Định luật 1 Newton',
      difficulty: 'nhan-biet',
      prompt:
        'Một ô tô đang chuyển động thẳng nếu đột ngột phanh gấp thì người ngồi trong xe',
      options: [
        'ngả về phía trước.',
        'ngả về phía sau.',
        'ngả sang bên cạnh.',
        'không có hiện tượng gì.',
      ],
      correct: 'A',
      explanation:
        'Do quán tính, người có xu hướng giữ nguyên vận tốc cũ nên ngả về phía trước khi xe phanh gấp.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q17',
      chapterId: 'ly-c3',
      lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
      difficulty: 'thong-hieu',
      prompt:
        'Một vật đứng cân bằng dưới tác dụng của ba lực đồng quy có độ lớn $F_1=10$ N; $F_2=15$ N và $F_3=20$ N. Hợp lực của hai lực $\\vec F_1$ và $\\vec F_3$ có độ lớn',
      options: ['$10$ N.', '$15$ N.', '$30$ N.', '$25$ N.'],
      correct: 'B',
      explanation:
        'Vật cân bằng nên $\\vec F_1+\\vec F_2+\\vec F_3=\\vec 0$, suy ra hợp lực của $\\vec F_1$ và $\\vec F_3$ cân bằng với $\\vec F_2$, có độ lớn bằng $15$ N.',
    }),
    mq({
      id: 'ly-ck1-bacninh-2025-q18',
      chapterId: 'ly-c3',
      lesson: 'Bài 15. Định luật 2 Newton',
      difficulty: 'thong-hieu',
      prompt:
        'Một vật có khối lượng $20$ kg chịu tác dụng của một lực có độ lớn $15$ N. Độ lớn gia tốc của vật thu được là',
      options: ['$0,75$ m/s$^2$.', '$1,5$ m/s$^2$.', '$2$ m/s$^2$.', '$0,2$ m/s$^2$.'],
      correct: 'A',
      explanation:
        'Theo định luật II Newton: $a=\\dfrac{F}{m}=\\dfrac{15}{20}=0,75$ m/s$^2$.',
    }),
    tf({
      id: 'ly-ck1-bacninh-2025-tf1',
      chapterId: 'ly-c2',
      lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
      difficulty: 'van-dung',
      prompt:
        'Thầy Nam muốn đi từ Quảng trường Ba Đình (Hà Nội) đến phường Bắc Giang (TP Bắc Giang) bằng ô tô. Theo chỉ đường của Google Maps, thầy Nam có thể đi theo CT09 hoặc CT01. Biết tuyến CT09 dài $71,3$ km với thời gian $1$ giờ $25$ phút; tuyến CT01 dài $57,8$ km với thời gian $1$ giờ $29$ phút.',
      statements: [
        {
          text: 'Đi theo CT09 thì chiều dài quãng đường đi là $71,3$ km.',
          isTrue: true,
        },
        {
          text: 'Độ lớn độ dịch chuyển là $71,3$ km.',
          isTrue: false,
        },
        {
          text: 'Đi theo CT01 thì thời gian đi là $1$ giờ $29$ phút.',
          isTrue: true,
        },
        {
          text: 'Đi theo CT01 có tốc độ trung bình lớn hơn khi đi theo CT09.',
          isTrue: false,
        },
      ],
      explanation:
        'Quãng đường tuyến CT09 là $71,3$ km nên câu a đúng. Độ dịch chuyển là khoảng cách theo đường thẳng giữa điểm đầu và điểm cuối, không bằng độ dài đường đi nên câu b sai. Tuyến CT01 có thời gian $1$ giờ $29$ phút nên câu c đúng. Tốc độ trung bình CT09 xấp xỉ $50$ km/h, CT01 xấp xỉ $39$ km/h nên câu d sai.',
    }),
    tf({
      id: 'ly-ck1-bacninh-2025-tf2',
      chapterId: 'ly-c2',
      lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
      difficulty: 'van-dung',
      prompt:
        'Hình bên dưới là đồ thị độ dịch chuyển – thời gian của xe (1) và xe (2) cùng chuyển động trên một đường thẳng.',
      statements: [
        {
          text: 'Khi hai xe có độ dịch chuyển bằng nhau thì thời gian chuyển động của xe (2) là $1,5$ h.',
          isTrue: false,
        },
        {
          text: 'Xe (1) chuyển động nhanh hơn xe (2).',
          isTrue: false,
        },
        {
          text: 'Tốc độ của xe (2) là $60$ km/h.',
          isTrue: true,
        },
        {
          text: 'Hai xe cùng chuyển động thẳng đều theo chiều dương.',
          isTrue: true,
        },
      ],
      diagram: {
        kind: 'dt-graph',
        caption: 'Đồ thị độ dịch chuyển – thời gian của xe (1) và xe (2)',
        tMax: 1.6,
        dMax: 70,
        points: [],
        series: [
          {
            label: '1',
            color: 'emerald',
            points: [
              { t: 0, d: 0 },
              { t: 1.5, d: 60 },
            ],
          },
          {
            label: '2',
            color: 'blue',
            points: [
              { t: 0.5, d: 0 },
              { t: 1.5, d: 60 },
            ],
          },
        ],
      },
      explanation:
        'Hai xe cùng đạt độ dịch chuyển $60$ km tại $t=1,5$ h, nhưng xe (2) xuất phát lúc $t=0,5$ h nên thời gian chuyển động của xe (2) chỉ là $1$ h, câu a sai. Xe (2) đi $60$ km trong $1$ h nên tốc độ $60$ km/h, nhanh hơn xe (1) ($40$ km/h), câu b sai và câu c đúng. Cả hai đồ thị là đường thẳng đi lên nên hai xe chuyển động thẳng đều theo chiều dương, câu d đúng.',
    }),
    sh({
      id: 'ly-ck1-bacninh-2025-s1',
      chapterId: 'ly-c3',
      lesson: 'Bài 17. Trọng lực và lực căng',
      difficulty: 'thong-hieu',
      prompt:
        'Treo một vật nặng vào một lực kế. Biết lực kế chỉ $5$ N, lấy $g=9,8$ m/s$^2$. Khối lượng của vật bằng bao nhiêu kg (làm tròn kết quả đến chữ số hàng phần trăm)?',
      value: 0.51,
      maxDecimals: 2,
      unit: 'kg',
      explanation:
        '$P=mg$, suy ra $m=\\dfrac{P}{g}=\\dfrac{5}{9,8}\\approx 0,51$ kg.',
    }),
    sh({
      id: 'ly-ck1-bacninh-2025-s2',
      chapterId: 'ly-c3',
      lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
      difficulty: 'thong-hieu',
      prompt:
        'Hai lực đồng quy có phương vuông góc với nhau có độ lớn lần lượt là $9$ N và $12$ N. Hợp lực của hai lực này có độ lớn bằng bao nhiêu Newton?',
      value: 15,
      unit: 'N',
      explanation:
        'Hai lực vuông góc nên $F=\\sqrt{9^2+12^2}=\\sqrt{225}=15$ N.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Vật lí 10 — Cuối HK1 — THPT Lê Trọng Tấn (TP.HCM), 2025–2026, mã đề 123
// Nguồn: https://thuvienhoclieu.com/de-kiem-tra-ky-1-vat-li-10-thpt-le-trong-tan-tp-hcm-2025-2026-co-dap-an/
// ---------------------------------------------------------------------------
const LY_CK1_LE_TRONG_TAN_123: Exam = {
  id: 'ly-ck1-letrongtan-2025-123',
  code: 'LY10-CK1-LTT-123',
  title: 'Đề gốc Cuối HK1 Vật lí 10 — THPT Lê Trọng Tấn (TP.HCM), 2025–2026 (Mã 123)',
  subject: 'vat-li',
  term: 'ck1',
  category: 'ly-ck1',
  durationMinutes: 45,
  chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
  origin: 'school',
  scoring: { mcq: 0.4, tf: 1, short: 0.5 },
  sourceUrl:
    'https://thuvienhoclieu.com/de-kiem-tra-ky-1-vat-li-10-thpt-le-trong-tan-tp-hcm-2025-2026-co-dap-an/',
  sourceNote:
    'Đề gốc Cuối HK1 Vật lí 10, THPT Lê Trọng Tấn – TP.HCM, năm học 2025–2026, mã đề 123. Hệ thống chấm tự động 20 câu TN + 2 câu Đ/S (8đ + 2đ); phần tự luận gồm 3 câu không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q1',
      chapterId: 'ly-c2',
      lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
      difficulty: 'nhan-biet',
      prompt: 'Cho đồ thị độ dịch chuyển – thời gian của một vật như hình. Chọn phát biểu đúng?',
      options: [
        'Vật chuyển động thẳng đều theo chiều dương rồi đổi chiều chuyển động ngược lại.',
        'Vật đang chuyển động thẳng đều theo chiều dương.',
        'Vật đang đứng yên.',
        'Vật đang chuyển động thẳng đều theo chiều âm.',
      ],
      correct: 'C',
      diagram: {
        kind: 'dt-graph',
        caption: 'Đồ thị độ dịch chuyển – thời gian',
        tMax: 6,
        dMax: 8,
        points: [
          { t: 0, d: 5 },
          { t: 6, d: 5 },
        ],
      },
      explanation:
        'Trên đồ thị $d-t$, độ dịch chuyển không thay đổi theo thời gian (đường nằm ngang) nên vật đang đứng yên, tốc độ bằng $0$.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q2',
      chapterId: 'ly-c3',
      lesson: 'Bài 17. Trọng lực và lực căng',
      difficulty: 'nhan-biet',
      prompt: 'Điều nào sau đây là **sai** khi nói về trọng lực?',
      options: [
        'Trọng lực được xác định bởi biểu thức $P=mg$.',
        'Điểm đặt của trọng lực là trọng tâm của vật.',
        'Trọng lực tỉ lệ nghịch với khối lượng của vật.',
        'Trọng lực là lực hút của Trái Đất tác dụng lên vật.',
      ],
      correct: 'C',
      explanation:
        'Từ $P=mg$, trọng lực tỉ lệ **thuận** với khối lượng của vật, không phải tỉ lệ nghịch. Các phát biểu còn lại đều đúng.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q3',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'thong-hieu',
      prompt:
        'Hình bên biểu diễn đồ thị vận tốc – thời gian của một xe chuyển động trên đường thẳng. Xe chuyển động thẳng chậm dần đều trong giai đoạn',
      options: ['(1).', '(2).', '(5).', '(4).'],
      correct: 'B',
      diagram: {
        kind: 'vt-graph',
        caption:
          'Đồ thị vận tốc – thời gian: (1) 0–2 s; (2) 2–4 s; (3) 4–6 s; (4) 6–8 s; (5) 8–10 s',
        tMax: 10,
        vMax: 8,
        vMin: -4,
        points: [
          { t: 0, v: 0 },
          { t: 2, v: 6 },
          { t: 4, v: 2 },
          { t: 6, v: 2 },
          { t: 8, v: -2 },
          { t: 10, v: -2 },
        ],
      },
      explanation:
        'Giai đoạn (2) từ $2$ s đến $4$ s: vận tốc dương và giảm đều từ $6$ m/s xuống $2$ m/s nên xe chuyển động thẳng chậm dần đều. Giai đoạn (1) nhanh dần đều, (3) và (5) chuyển động thẳng đều, (4) nhanh dần đều theo chiều âm.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q4',
      chapterId: 'ly-c3',
      lesson: 'Bài 15. Định luật 2 Newton',
      difficulty: 'nhan-biet',
      prompt: 'Theo định luật II Newton, độ lớn gia tốc của một vật',
      options: [
        'tỉ lệ thuận với lực tác dụng và với khối lượng của nó.',
        'không phụ thuộc vào khối lượng vật.',
        'tỉ lệ thuận với khối lượng của vật và tỉ lệ nghịch với lực tác dụng vào vật.',
        'tỉ lệ thuận với lực tác dụng vào vật và tỉ lệ nghịch với khối lượng của vật.',
      ],
      correct: 'D',
      explanation:
        'Định luật II Newton: $a=\\dfrac{F}{m}$, nên độ lớn gia tốc tỉ lệ thuận với độ lớn lực tác dụng và tỉ lệ nghịch với khối lượng của vật.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q5',
      chapterId: 'ly-c2',
      lesson: 'Bài 12. Chuyển động ném',
      difficulty: 'nhan-biet',
      prompt: 'Điều nào sau đây **không đúng** khi nói về chuyển động của vật ném ngang?',
      options: [
        'Lực duy nhất tác dụng vào vật là trọng lực (bỏ qua sức cản của không khí).',
        'Tầm xa của vật phụ thuộc vào vận tốc ban đầu.',
        'Quỹ đạo của chuyển động ném ngang là đường thẳng nằm ngang.',
        'Vectơ vận tốc tại mỗi điểm trùng với tiếp tuyến với quỹ đạo tại điểm đó.',
      ],
      correct: 'C',
      explanation:
        'Vật ném ngang chuyển động theo quỹ đạo là một nhánh parabol, không phải đường thẳng nằm ngang. Các phát biểu còn lại đều đúng.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q6',
      chapterId: 'ly-c2',
      lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
      difficulty: 'van-dung',
      prompt:
        'Một vật chuyển động thẳng chậm dần đều cho đến khi dừng lại, vật đi được quãng đường $25,6$ m. Biết quãng đường đi được trong giây đầu tiên bằng $15$ lần quãng đường đi được trong giây cuối cùng. Độ lớn vận tốc ban đầu của vật gần nhất với giá trị nào sau đây?',
      options: ['$10$ m/s.', '$9$ m/s.', '$7$ m/s.', '$8$ m/s.'],
      correct: 'C',
      explanation:
        'Gọi $a$ là độ lớn gia tốc. Quãng đường trong giây cuối là $\\dfrac{a}{2}$; quãng đường trong giây đầu là $v_0-\\dfrac{a}{2}=15\\cdot\\dfrac{a}{2}$, suy ra $v_0=8a$. Mặt khác $\\dfrac{v_0^2}{2a}=32a=25,6$ nên $a=0,8$ m/s$^2$ và $v_0=6,4$ m/s, gần nhất với $7$ m/s.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q7',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'thong-hieu',
      prompt:
        'Khi vật đang chuyển động thẳng và đổi chiều chuyển động thì đại lượng nào sau đây đổi dấu?',
      options: [
        'Quãng đường và độ dịch chuyển.',
        'Tốc độ trung bình và vận tốc trung bình.',
        'Tốc độ tức thời.',
        'Độ dịch chuyển và vận tốc.',
      ],
      correct: 'D',
      explanation:
        'Quãng đường và tốc độ là các đại lượng vô hướng, luôn không âm. Khi vật đổi chiều chuyển động, độ dịch chuyển và vận tốc (đại lượng vectơ) đổi dấu.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q8',
      chapterId: 'ly-c3',
      lesson: 'Bài 14. Định luật 1 Newton',
      difficulty: 'thong-hieu',
      prompt:
        'Tốc độ giới hạn quy định cho xe tải thường nhỏ hơn tốc độ giới hạn của xe con vì so với xe con thì xe tải có',
      options: [
        'trọng tâm thấp hơn nên dễ lật hơn.',
        'mức quán tính lớn hơn xe con.',
        'động cơ yếu hơn xe con.',
        'mức quán tính nhỏ hơn xe con.',
      ],
      correct: 'B',
      explanation:
        'Xe tải có khối lượng lớn hơn nên mức quán tính lớn hơn, khó thay đổi vận tốc (khó dừng lại hoặc chuyển hướng) hơn xe con, vì vậy tốc độ giới hạn phải nhỏ hơn.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q9',
      chapterId: 'ly-c3',
      lesson: 'Bài 14. Định luật 1 Newton',
      difficulty: 'thong-hieu',
      prompt: 'Chọn phát biểu đúng nhất.',
      options: [
        'Chuyển động biến đổi đều được gọi là chuyển động theo quán tính.',
        'Mọi vật đều có xu hướng bảo toàn vận tốc của mình.',
        'Do quán tính nên mọi vật đang chuyển động đều có xu hướng muốn dừng lại.',
        'Khi hợp lực của các lực tác dụng lên một vật bằng không thì vật không thể chuyển động được.',
      ],
      correct: 'B',
      explanation:
        'Quán tính là xu hướng bảo toàn vận tốc của vật. Khi hợp lực bằng không, vật đứng yên tiếp tục đứng yên hoặc chuyển động thẳng đều, nên các phát biểu còn lại sai.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q10',
      chapterId: 'ly-c3',
      lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
      difficulty: 'nhan-biet',
      prompt: 'Phát biểu nào sau đây là đúng khi nói về đặc điểm của lực?',
      options: [
        'Lực có thể làm thay đổi hình dạng hoặc vận tốc của vật.',
        'Lực chỉ tác dụng lên vật khi vật chuyển động.',
        'Lực là nguyên nhân làm cho vật chuyển động.',
        'Đơn vị đo lực trong hệ SI là kilogram (kg).',
      ],
      correct: 'A',
      explanation:
        'Lực là đại lượng vectơ đặc trưng cho tác dụng của vật này lên vật khác, có thể làm vật biến dạng hoặc thay đổi vận tốc. Đơn vị lực trong hệ SI là newton (N).',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q11',
      chapterId: 'ly-c2',
      lesson: 'Bài 12. Chuyển động ném',
      difficulty: 'van-dung',
      prompt:
        'Một người chơi ván trượt với vận tốc ban đầu $v_0$ theo phương ngang, muốn vượt qua một cầu thang theo hướng như hình vẽ. Mỗi bậc cầu thang có độ cao $15$ cm, tổng cộng có $12$ bậc thang. Bỏ qua mọi ma sát. Cho $g=10$ m/s$^2$. Thời gian người đó vượt qua hết các bậc thang bằng bao nhiêu giây?',
      options: ['$1$ s.', '$0,6$ s.', '$1,2$ s.', '$0,8$ s.'],
      correct: 'B',
      diagram: {
        kind: 'projectile',
        caption: 'Người chơi ván trượt bay ngang qua 12 bậc thang, mỗi bậc cao 15 cm',
        mode: 'horizontal',
        v0Label: 'v₀',
        obstacle: { distLabel: '12 bậc × 15 cm', heightLabel: 'h = 1,8 m' },
      },
      explanation:
        'Độ cao của cầu thang là $h=12\\cdot 0,15=1,8$ m. Chuyển động theo phương thẳng đứng là rơi tự do nên $t=\\sqrt{\\dfrac{2h}{g}}=\\sqrt{\\dfrac{2\\cdot 1,8}{10}}=0,6$ s. Vận tốc ngang $v_0$ không ảnh hưởng đến thời gian rơi.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q12',
      chapterId: 'ly-c1',
      lesson: 'Bài 1. Làm quen với Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Thành tựu vật lí nào sau đây **không** thuộc cuộc cách mạng công nghiệp lần thứ 4?',
      options: ['Điện thoại thông minh.', 'Ô tô không người lái.', 'Rôbốt.', 'Động cơ hơi nước.'],
      correct: 'D',
      explanation:
        'Động cơ hơi nước là thành tựu của cuộc cách mạng công nghiệp lần thứ nhất. Điện thoại thông minh, ô tô không người lái và rôbốt gắn với công nghệ số của cách mạng công nghiệp lần thứ tư.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q13',
      chapterId: 'ly-c3',
      lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
      difficulty: 'van-dung',
      prompt:
        'Một vật $m=1,2$ kg được treo như hình vẽ. Thanh ngang có khối lượng không đáng kể, dây không dãn. Biết $AB=20$ cm; $AC=48$ cm. Lấy $g=10$ m/s$^2$. Lực căng của dây treo $BC$ và phản lực của bức tường tác dụng lên thanh $AB$ lần lượt là',
      options: [
        '$12$ N; $10$ N.',
        '$20$ N; $10$ N.',
        '$13$ N; $5$ N.',
        '$10$ N; $20$ N.',
      ],
      correct: 'C',
      diagram: {
        kind: 'triangle',
        caption:
          'Thanh AB gắn vào tường tại A, dây BC, vật m = 1,2 kg treo tại B (hình minh họa)',
        vertices: ['B', 'A', 'C'],
        sides: ['20 cm', '48 cm', 'BC'],
        rightAt: 1,
      },
      explanation:
        '$BC=\\sqrt{AB^2+AC^2}=\\sqrt{20^2+48^2}=52$ cm. Tại $B$, ba lực cân bằng: $T\\sin\\alpha=P$ với $\\sin\\alpha=\\dfrac{AC}{BC}=\\dfrac{48}{52}$. Suy ra $T=\\dfrac{mg}{\\sin\\alpha}=\\dfrac{12\\cdot 52}{48}=13$ N. Phản lực của tường $N=T\\cos\\alpha=13\\cdot\\dfrac{20}{52}=5$ N.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q14',
      chapterId: 'ly-c2',
      lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
      difficulty: 'nhan-biet',
      prompt: 'Đại lượng cho biết độ thay đổi của vận tốc trong một đơn vị thời gian là?',
      options: ['Độ dịch chuyển.', 'Gia tốc.', 'Quãng đường.', 'Tốc độ.'],
      correct: 'B',
      explanation:
        'Gia tốc $a=\\dfrac{\\Delta v}{\\Delta t}$ đặc trưng cho độ thay đổi của vận tốc trong một đơn vị thời gian.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q15',
      chapterId: 'ly-c2',
      lesson: 'Bài 5. Tốc độ và vận tốc',
      difficulty: 'nhan-biet',
      prompt: 'Tốc độ là đại lượng đặc trưng cho',
      options: [
        'tính chất nhanh hay chậm của chuyển động.',
        'sự thay đổi vị trí của vật trong không gian.',
        'khả năng duy trì chuyển động của vật.',
        'sự thay đổi hướng của chuyển động.',
      ],
      correct: 'A',
      explanation:
        'Tốc độ là đại lượng vô hướng đặc trưng cho tính chất nhanh hay chậm của chuyển động.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q16',
      chapterId: 'ly-c2',
      lesson: 'Bài 10. Sự rơi tự do',
      difficulty: 'nhan-biet',
      prompt: 'Chuyển động nào dưới đây có thể coi là chuyển động rơi tự do?',
      options: [
        'Chuyển động của một mẫu phấn được thả rơi xuống.',
        'Chuyển động của một viên bi được ném theo phương ngang.',
        'Chuyển động của một hòn đá nhỏ được ném xiên góc.',
        'Chuyển động của một hòn sỏi nhỏ được ném lên cao.',
      ],
      correct: 'A',
      explanation:
        'Rơi tự do là chuyển động của vật chỉ chịu tác dụng của trọng lực, vận tốc ban đầu bằng không. Mẫu phấn được thả rơi thỏa mãn điều này.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q17',
      chapterId: 'ly-c3',
      lesson: 'Bài 18. Lực ma sát',
      difficulty: 'nhan-biet',
      prompt: 'Chỉ ra phát biểu **sai**. Độ lớn của lực ma sát trượt',
      options: [
        'phụ thuộc vào vật liệu và tính chất của hai mặt tiếp xúc.',
        'không phụ thuộc vào tốc độ của vật.',
        'phụ thuộc vào diện tích tiếp xúc của vật.',
        'tỉ lệ với độ lớn của áp lực.',
      ],
      correct: 'C',
      explanation:
        'Độ lớn lực ma sát trượt $F_{ms}=\\mu N$ phụ thuộc vật liệu, tính chất hai mặt tiếp xúc và áp lực, không phụ thuộc diện tích tiếp xúc hay tốc độ của vật. Vì vậy phát biểu về diện tích tiếp xúc là sai.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q18',
      chapterId: 'ly-c1',
      lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
      difficulty: 'nhan-biet',
      prompt:
        'Để đảm bảo an toàn trong phòng thực hành thì các bạn học sinh cần thực hiện nguyên tắc nào dưới đây?',
      options: [
        'Làm thí nghiệm theo sự hướng dẫn của bạn bè trong lớp.',
        'Có thể nhận biết hóa chất bằng cách ngửi hóa chất.',
        'Đọc kĩ nội quy và thực hiện theo nội quy phòng thực hành.',
        'Mang đồ ăn vào phòng thực hành.',
      ],
      correct: 'C',
      explanation:
        'Nguyên tắc an toàn cơ bản là đọc kĩ nội quy, hiểu các kí hiệu cảnh báo và tuân thủ đúng hướng dẫn của giáo viên trong phòng thực hành.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q19',
      chapterId: 'ly-c3',
      lesson: 'Bài 16. Định luật 3 Newton',
      difficulty: 'nhan-biet',
      prompt: 'Cặp “lực và phản lực” trong định luật III Newton',
      options: [
        'là hai lực cân bằng.',
        'tác dụng vào hai vật khác nhau.',
        'có cùng độ lớn và cùng chiều.',
        'tác dụng vào cùng một vật.',
      ],
      correct: 'B',
      explanation:
        'Lực và phản lực có cùng độ lớn, cùng phương, ngược chiều nhưng đặt vào hai vật khác nhau nên không phải hai lực cân bằng.',
    }),
    mq({
      id: 'ly-ck1-letrongtan-2025-123-q20',
      chapterId: 'ly-c3',
      lesson: 'Bài 15. Định luật 2 Newton',
      difficulty: 'thong-hieu',
      prompt:
        'Một quả bóng có khối lượng $500$ g đang nằm yên trên mặt đất thì bị một cầu thủ đá bằng một lực $250$ N. Bỏ qua mọi ma sát. Gia tốc mà quả bóng thu được là',
      options: ['$2$ m/s$^2$.', '$0,5$ m/s$^2$.', '$0,002$ m/s$^2$.', '$500$ m/s$^2$.'],
      correct: 'D',
      explanation:
        'Đổi $m=500$ g $=0,5$ kg. Gia tốc $a=\\dfrac{F}{m}=\\dfrac{250}{0,5}=500$ m/s$^2$.',
    }),
    tf({
      id: 'ly-ck1-letrongtan-2025-123-tf1',
      chapterId: 'ly-c2',
      lesson: 'Bài 10. Sự rơi tự do',
      difficulty: 'van-dung',
      prompt:
        'Một viên bi sắt rơi tự do từ độ cao $125$ m xuống đất, tại nơi có gia tốc trọng trường $g=10$ m/s$^2$. Bỏ qua sức cản của không khí. Các phát biểu sau đây đúng hay sai?',
      statements: [
        {
          text: 'Vận tốc của bi tăng dần đều kể từ khi thả cho đến khi vừa chạm đất.',
          isTrue: true,
        },
        { text: 'Thời gian rơi của viên bi là $25$ s.', isTrue: false },
        {
          text: 'Sau khi rơi được $3$ giây đầu tiên, bi cách mặt đất $80$ m.',
          isTrue: true,
        },
        {
          text: 'Nếu ta thay viên bi bằng một vật thể khác có khối lượng lớn hơn, thời gian rơi tự do của vật sẽ tăng.',
          isTrue: false,
        },
      ],
      explanation:
        'Rơi tự do là chuyển động nhanh dần đều với $v=gt$ nên vận tốc tăng dần đều, câu a đúng. $t=\\sqrt{\\dfrac{2h}{g}}=\\sqrt{\\dfrac{2\\cdot 125}{10}}=5$ s nên câu b sai. Sau $3$ s vật rơi $\\dfrac12\\cdot 10\\cdot 3^2=45$ m nên còn cách đất $125-45=80$ m, câu c đúng. Bỏ qua sức cản không khí, mọi vật rơi cùng gia tốc $g$ nên thời gian rơi không đổi, câu d sai.',
    }),
    tf({
      id: 'ly-ck1-letrongtan-2025-123-tf2',
      chapterId: 'ly-c3',
      lesson: 'Bài 18. Lực ma sát',
      difficulty: 'van-dung',
      prompt:
        'Hai bạn Bình và An cùng tác dụng lực song song mặt sàn để dịch chuyển cái tủ nặng $100$ kg. Lực tác dụng của bạn An có độ lớn $F_A=100$ N; lực tác dụng của bạn Bình có độ lớn $F_B=60$ N. Lấy $g=9,8$ m/s$^2$. Giả sử tủ dịch chuyển nhanh dần đều với gia tốc $0,2$ m/s$^2$. Các phát biểu sau đây đúng hay sai?',
      statements: [
        {
          text: 'Lực ma sát giữa tủ và sàn nhà là lực ma sát trượt có cùng chiều với chuyển động của tủ.',
          isTrue: false,
        },
        {
          text: 'Độ lớn lực ma sát trượt phụ thuộc vào diện tích tiếp xúc của tủ và sàn.',
          isTrue: false,
        },
        { text: 'Lực ma sát giữa tủ và sàn là $140$ N.', isTrue: true },
        { text: 'Hệ số ma sát giữa tủ và sàn là $0,2$.', isTrue: false },
      ],
      diagram: {
        kind: 'force-box',
        caption: 'Hai bạn cùng đẩy tủ 100 kg theo phương ngang trên sàn nhà',
        massLabel: '100 kg',
        forceLabel: 'F_A = 100 N; F_B = 60 N',
        angleDirection: 'horizontal',
        showFriction: true,
        showNormal: true,
        showWeight: true,
      },
      explanation:
        'Lực ma sát trượt luôn ngược chiều chuyển động nên câu a sai. $F_{ms}=\\mu N$ không phụ thuộc diện tích tiếp xúc nên câu b sai. Hợp lực kéo là $100+60=160$ N; từ $F-ma=F_{ms}$ suy ra $F_{ms}=160-100\\cdot 0,2=140$ N nên câu c đúng. Hệ số ma sát $\\mu=\\dfrac{F_{ms}}{mg}=\\dfrac{140}{100\\cdot 9,8}\\approx 0,14\\ne 0,2$ nên câu d sai.',
    }),
  ] as Question[],
};

// ---------------------------------------------------------------------------
// Toán 10 — Giữa HK1 — THPT Ngô Gia Tự (Đắk Lắk), 2026–2027, mã đề 0101
// Nguồn: https://toanmath.com/2026/11/de-giua-ky-1-toan-10-nam-2026-2027-truong-thpt-ngo-gia-tu-dak-lak.html
// ---------------------------------------------------------------------------
const TOAN_GK1_NGO_GIA_TU_0101: Exam = {
  id: 'toan-gk1-ngogiatu-2026-0101',
  code: 'TOAN10-GK1-NGT-0101',
  title: 'Đề gốc Giữa HK1 Toán 10 — THPT Ngô Gia Tự (Đắk Lắk), 2026–2027 (Mã 0101)',
  subject: 'toan',
  term: 'gk1',
  category: 'toan-gk1',
  durationMinutes: 90,
  chapters: ['toan-c1', 'toan-c2', 'toan-c3'],
  origin: 'school',
  scoring: { mcq: 0.5, tf: 1, short: 0.5 },
  sourceUrl:
    'https://toanmath.com/2026/11/de-giua-ky-1-toan-10-nam-2026-2027-truong-thpt-ngo-gia-tu-dak-lak.html',
  sourceNote:
    'Đề gốc Giữa HK1 Toán 10, THPT Ngô Gia Tự – Đắk Lắk, năm học 2026–2027, mã đề 0101. Hệ thống chấm tự động 12 câu TN + 3 câu Đ/S + 2 câu trả lời ngắn; phần tự luận không đưa vào hệ thống (xem đề gốc).',
  questions: [
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q1',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'nhan-biet',
      prompt: 'Hệ bất phương trình nào sau đây là hệ bất phương trình bậc nhất hai ẩn?',
      options: [
        '$\\begin{cases}2x^2+3x+1>0\\\\ x+y>2\\end{cases}$',
        '$\\begin{cases}2x+y>5\\\\ x>0\\end{cases}$',
        '$\\begin{cases}2x^2+5y^2>3\\\\ 2x-y<1\\end{cases}$',
        '$\\begin{cases}2x+5y-3z>0\\\\ 2x-y<0\\end{cases}$',
      ],
      correct: 'B',
      explanation:
        'Hệ bất phương trình bậc nhất hai ẩn chỉ gồm các bất phương trình bậc nhất hai ẩn. Phương án A và C có ẩn bậc hai, phương án D có ba ẩn $x,y,z$, chỉ có phương án B thỏa mãn.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'nhan-biet',
      prompt:
        'Cho $\\Delta ABC$ có $a=5$; $b=7$; $C=60^\\circ$. Gọi $S$ là diện tích của $\\Delta ABC$. Mệnh đề nào sau đây đúng?',
      options: [
        '$S=5\\cdot 7\\cdot \\sin 60^\\circ$',
        '$S=\\dfrac{1}{2}\\cdot 5\\cdot 7\\cdot \\sin 60^\\circ$',
        '$S=5\\cdot 7\\cdot \\cos 60^\\circ$',
        '$S=\\dfrac{1}{2}\\cdot 5\\cdot 7\\cdot \\cos 60^\\circ$',
      ],
      correct: 'B',
      explanation:
        'Diện tích tam giác theo hai cạnh và góc xen giữa: $S=\\dfrac{1}{2}ab\\sin C=\\dfrac{1}{2}\\cdot 5\\cdot 7\\cdot \\sin 60^\\circ$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q3',
      chapterId: 'toan-c3',
      lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      difficulty: 'nhan-biet',
      prompt: 'Trong các hệ thức sau, hệ thức nào đúng?',
      options: [
        '$\\tan 91^\\circ>0$',
        '$\\cot 91^\\circ>0$',
        '$\\cos 91^\\circ>0$',
        '$\\sin 91^\\circ>0$',
      ],
      correct: 'D',
      explanation:
        'Góc $91^\\circ$ thuộc góc phần tư thứ hai nên $\\sin 91^\\circ>0$, còn $\\cos 91^\\circ<0$, $\\tan 91^\\circ<0$, $\\cot 91^\\circ<0$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q4',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Lớp 10A1 có $15$ bạn tham gia câu lạc bộ âm nhạc, $5$ bạn tham gia câu lạc bộ bóng chuyền, $17$ bạn tham gia câu lạc bộ ngoại ngữ. Biết mỗi bạn chỉ tham gia một câu lạc bộ. Tính số học sinh của lớp 10A1?',
      options: ['$32$', '$22$', '$20$', '$37$'],
      correct: 'D',
      explanation:
        'Vì mỗi bạn chỉ tham gia đúng một câu lạc bộ nên số học sinh của lớp là $15+5+17=37$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q5',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hai mệnh đề $P$ và $Q$. Cách phát biểu nào sau đây **không thể** dùng để phát biểu mệnh đề $P\\Leftrightarrow Q$?',
      options: [
        '$P$ nếu và chỉ nếu $Q$',
        '$P$ là điều kiện cần và đủ để có $Q$',
        '$P$ là điều kiện cần để có $Q$',
        '$P$ khi và chỉ khi $Q$',
      ],
      correct: 'C',
      explanation:
        '"$P$ là điều kiện cần để có $Q$" tương ứng với mệnh đề $Q\\Rightarrow P$, không phải $P\\Leftrightarrow Q$. Ba cách còn lại đều phát biểu mệnh đề tương đương.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q6',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'nhan-biet',
      prompt:
        'Cho hai tập hợp $A=\\{-2;-1;0;1\\}$, $B=\\{0;1;2;3\\}$. Khi đó giao của hai tập hợp là',
      options: ['$A\\cap B=\\{-1;0;1\\}$', '$A\\cap B=\\{0;1\\}$', '$A\\cap B=\\{0\\}$', '$A\\cap B=\\{0;1;2\\}$'],
      correct: 'B',
      explanation: 'Phần tử chung của $A$ và $B$ là $0$ và $1$, nên $A\\cap B=\\{0;1\\}$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q7',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'nhan-biet',
      prompt:
        'Cho tam giác $ABC$ có $AB=c$, $AC=b$, $BC=a$. Khẳng định nào sau đây đúng?',
      options: [
        '$\\dfrac{a}{\\cos A}=\\dfrac{b}{\\cos B}$',
        '$\\dfrac{a}{\\cos B}=\\dfrac{b}{\\cos A}$',
        '$\\dfrac{a}{\\sin B}=\\dfrac{b}{\\sin A}$',
        '$\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}$',
      ],
      correct: 'D',
      explanation:
        'Theo định lí sin: $\\dfrac{a}{\\sin A}=\\dfrac{b}{\\sin B}=\\dfrac{c}{\\sin C}=2R$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q8',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'thong-hieu',
      prompt:
        'Cho $\\Delta ABC$ có $a=4$, $b=5$, $C=120^\\circ$. Độ dài cạnh $c$ của tam giác đã cho là',
      options: ['$\\sqrt{61}$', '$10\\sqrt{3}$', '$5$', '$10$'],
      correct: 'A',
      explanation:
        'Theo định lí côsin: $c^2=a^2+b^2-2ab\\cos C=16+25-2\\cdot 4\\cdot 5\\cdot\\cos 120^\\circ=41+20=61$, suy ra $c=\\sqrt{61}$.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q9',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'thong-hieu',
      prompt:
        'Cho tam giác $ABC$ với $BC=a$, $AC=b$, $AB=c$. Đẳng thức nào sai?',
      options: [
        'Khi $C=90^\\circ$ thì $c^2=a^2+b^2$',
        '$c^2=b^2+a^2+2ab\\cos C$',
        '$c^2=a^2+b^2-2ab\\cos C$',
        '$c=\\sqrt{a^2+b^2-2ab\\cos C}$',
      ],
      correct: 'B',
      explanation:
        'Định lí côsin là $c^2=a^2+b^2-2ab\\cos C$, nên đẳng thức $c^2=b^2+a^2+2ab\\cos C$ sai (dấu của số hạng cuối bị đổi).',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q10',
      chapterId: 'toan-c1',
      lesson: 'Bài 1. Mệnh đề',
      difficulty: 'nhan-biet',
      prompt: 'Trong các câu dưới đây, câu nào là mệnh đề toán học?',
      options: [
        '$7$ là một số tự nhiên.',
        'Bạn có thích học toán không?',
        'Bài tập này khó quá!',
        'Hôm nay trời nóng quá!',
      ],
      correct: 'A',
      explanation:
        'Mệnh đề toán học là câu khẳng định đúng hoặc sai. Chỉ có "$7$ là một số tự nhiên" là câu khẳng định; các câu còn lại là câu hỏi hoặc câu cảm thán.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q11',
      chapterId: 'toan-c2',
      lesson: 'Bài 3. Bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Cho bất phương trình $x-y\\ge 5$. Cặp số $(x;y)$ nào sau đây là nghiệm của bất phương trình đã cho.',
      options: ['$(1;2)$', '$(3;-1)$', '$(1;-4)$', '$(3;1)$'],
      correct: 'C',
      explanation:
        'Thay $(1;-4)$: $1-(-4)=5\\ge 5$ đúng. Các cặp còn lại cho $1-2=-1$; $3-(-1)=4$; $3-1=2$, đều không thỏa mãn.',
    }),
    mq({
      id: 'toan-gk1-ngogiatu-2026-0101-q12',
      chapterId: 'toan-c3',
      lesson: 'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      difficulty: 'thong-hieu',
      prompt: 'Khẳng định nào sau đây đúng?',
      options: [
        '$\\tan 27^\\circ=\\tan 153^\\circ$',
        '$\\sin 27^\\circ=\\sin 153^\\circ$',
        '$\\cos 27^\\circ=\\cos 153^\\circ$',
        '$\\cot 27^\\circ=\\cot 153^\\circ$',
      ],
      correct: 'B',
      explanation:
        'Hai góc bù nhau có $\\sin$ bằng nhau: $\\sin 153^\\circ=\\sin(180^\\circ-27^\\circ)=\\sin 27^\\circ$. Các giá trị $\\cos$, $\\tan$, $\\cot$ của hai góc bù nhau thì đối nhau.',
    }),
    tf({
      id: 'toan-gk1-ngogiatu-2026-0101-tf1',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hệ bất phương trình $\\begin{cases}x+y\\le 2\\quad (1)\\\\ x\\ge 0\\quad (2)\\end{cases}$. Khi đó, xét tính đúng sai của các mệnh đề sau:',
      statements: [
        { text: 'Hệ trên là một hệ bất phương trình bậc nhất hai ẩn.', isTrue: true },
        {
          text: 'Miền nghiệm của (2) là nửa mặt phẳng nằm bên phải trục hoành (lấy bờ).',
          isTrue: false,
        },
        { text: 'Điểm $(1;2)$ là nghiệm của hệ bất phương trình trên.', isTrue: false },
        {
          text: 'Miền nghiệm của (1) là nửa mặt phẳng bờ $d:x+y=2$ chứa gốc tọa độ (lấy bờ).',
          isTrue: true,
        },
      ],
      explanation:
        'a) Đúng, hệ gồm hai bất phương trình bậc nhất hai ẩn. b) Sai, $x\\ge 0$ là nửa mặt phẳng bên phải trục tung. c) Sai, $1+2=3>2$ nên $(1;2)$ không thỏa mãn (1). d) Đúng, $0+0=0\\le 2$ nên gốc tọa độ thuộc miền nghiệm của (1).',
    }),
    tf({
      id: 'toan-gk1-ngogiatu-2026-0101-tf2',
      chapterId: 'toan-c1',
      lesson: 'Bài 2. Tập hợp và các phép toán trên tập hợp',
      difficulty: 'thong-hieu',
      prompt:
        'Cho hai tập hợp $A=\\{x\\in\\mathbb{N}\\mid x^2-2x=0\\}$ và $B=\\{0;1;2;3\\}$. Xét tính đúng sai của các mệnh đề sau:',
      statements: [
        { text: '$A\\cup B=\\{0;2\\}$', isTrue: false },
        { text: '$A\\cap B=\\{0;1;2;3\\}$', isTrue: false },
        { text: '$A=\\{0;2\\}$', isTrue: true },
        { text: '$A\\subset B$', isTrue: true },
      ],
      explanation:
        'Giải $x^2-2x=0$ được $x=0$ hoặc $x=2$, mà $x\\in\\mathbb{N}$ nên $A=\\{0;2\\}$. Do đó $A\\cup B=\\{0;1;2;3\\}$ và $A\\cap B=\\{0;2\\}$; hai câu a, b sai. $A=\\{0;2\\}$ đúng và $A\\subset B$ đúng.',
    }),
    tf({
      id: 'toan-gk1-ngogiatu-2026-0101-tf3',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Tam giác $ABC$ có các cạnh $AB=14$, $AC=13$, $BC=15$. Khi đó:',
      statements: [
        { text: 'Chu vi tam giác $ABC$ bằng $42$.', isTrue: true },
        { text: 'Diện tích tam giác $ABC$ bằng $84$.', isTrue: true },
        { text: 'Tam giác $ABC$ có góc $A$ nhỏ nhất.', isTrue: false },
        { text: 'Tam giác $ABC$ là tam giác nhọn.', isTrue: true },
      ],
      explanation:
        'Chu vi $14+13+15=42$ nên a đúng. Nửa chu vi $p=21$, diện tích $S=\\sqrt{21\\cdot 7\\cdot 8\\cdot 6}=84$ nên b đúng. Cạnh $BC=15$ lớn nhất nên góc $A$ lớn nhất, c sai. Vì $15^2=225<14^2+13^2=365$ nên tam giác nhọn, d đúng.',
    }),
    sh({
      id: 'toan-gk1-ngogiatu-2026-0101-s1',
      chapterId: 'toan-c2',
      lesson: 'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
      difficulty: 'thong-hieu',
      prompt:
        'Trong hai điểm $M(-2;-3)$, $N(2;-4)$ có đúng một điểm thuộc miền nghiệm của hệ bất phương trình $\\begin{cases}5x-2y\\ge 2\\\\ x-y>0\\end{cases}$. Tính tổng hoành độ và tung độ của điểm đó.',
      value: -2,
      explanation:
        'Với $M(-2;-3)$: $5(-2)-2(-3)=-4<2$ nên $M$ không thuộc miền nghiệm. Với $N(2;-4)$: $5\\cdot 2-2(-4)=18\\ge 2$ và $2-(-4)=6>0$ nên $N$ thuộc miền nghiệm. Tổng hoành độ và tung độ là $2+(-4)=-2$.',
    }),
    sh({
      id: 'toan-gk1-ngogiatu-2026-0101-s2',
      chapterId: 'toan-c3',
      lesson: 'Bài 6. Hệ thức lượng trong tam giác',
      difficulty: 'van-dung',
      prompt:
        'Một người quan sát đứng cách chân tháp $15$ m, nhìn thấy đỉnh tháp dưới góc $45^\\circ$ và nhìn chân tháp dưới góc $15^\\circ$ so với phương nằm ngang. Biết chiều cao của tháp là $h=a+b\\sqrt{3}$. Tính giá trị biểu thức $b-2a$.',
      value: -105,
      explanation:
        'Khoảng cách $15$ m. Phần tháp nằm trên tầm mắt là $15\\tan 45^\\circ=15$; phần tháp nằm dưới tầm mắt là $15\\tan 15^\\circ=15(2-\\sqrt{3})=30-15\\sqrt{3}$. Do đó $h=15+30-15\\sqrt{3}=45-15\\sqrt{3}$, suy ra $a=45$, $b=-15$ và $b-2a=-15-90=-105$.',
    }),
  ] as Question[],
};

export const REAL_EXAMS: Exam[] = [
  TOAN_GK1_NGO_QUYEN_2001,
  TOAN_GK1_NGO_GIA_TU_0101,
  TOAN_CK1_NGUYEN_TRAI_1001,
  TOAN_CK1_NGUYEN_TRAI_1002,
  TOAN_CK1_KIEN_AN_101,
  LY_GK1_TRAN_CAO_VAN_0102,
  LY_CK1_BAC_NINH,
  LY_CK1_LE_TRONG_TAN_123,
];
