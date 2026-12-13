import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, shuffleWithSeed, uniqueWrongs } from './helpers';

const EXAM_TITLES = [
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 01 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 02 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 03 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 04 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 05 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 06 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 07 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 08 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 09 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Giữa HK1 Vật lí 10 — Đề số 10 (Tổng hợp chuẩn cấu trúc 2025)',
];

const CH1_THEORY = [
  {
    prompt: 'Đối tượng nghiên cứu chính của môn Vật lí là gì?',
    correct: 'Các dạng vận động của vật chất (chất, trường) và năng lượng.',
    wrongs: [
      'Cấu tạo, tính chất và sự biến đổi của các chất hóa học.',
      'Sự hình thành và tiến hóa của các loài sinh vật trên Trái Đất.',
      'Các hiện tượng kinh tế và quy luật phát triển của xã hội.',
    ] as [string, string, string],
    explanation: 'Vật lí nghiên cứu các dạng vận động tổng quát nhất của vật chất (chất, trường) và năng lượng.',
  },
  {
    prompt: 'Trong phòng thực hành Vật lí, hành động nào sau đây vi phạm quy tắc an toàn?',
    correct: 'Tự ý cắm phích điện khi tay đang ướt và không có sự cho phép của giáo viên.',
    wrongs: [
      'Kiểm tra dây nối và công tắc ở vị trí ngắt trước khi cấp nguồn điện.',
      'Đeo kính bảo hộ khi làm thí nghiệm có tia laser hoặc hóa chất.',
      'Tắt nguồn thiết bị và sắp xếp gọn gàng dụng cụ sau khi thí nghiệm xong.',
    ] as [string, string, string],
    explanation: 'Tay ướt dẫn điện rất tốt, dễ gây giật điện nguy hiểm; học sinh không được tự ý vận hành nguồn điện khi chưa được hướng dẫn.',
  },
  {
    prompt: 'Nguyên nhân nào sau đây gây ra sai số hệ thống trong phép đo Vật lí?',
    correct: 'Dụng cụ đo không được hiệu chỉnh đúng vạch số $0$ ban đầu.',
    wrongs: [
      'Thao tác bấm đồng hồ của người đo lúc nhanh, lúc chậm ngẫu nhiên.',
      'Gió thổi nhẹ làm con lắc dao động lệch không đều giữa các lần đo.',
      'Mắt nhìn lệch góc không ổn định qua các lần đọc kết quả.',
    ] as [string, string, string],
    explanation: 'Sai số hệ thống có tính quy luật ổn định, thường do đặc điểm cấu tạo hoặc hiệu chỉnh sai điểm $0$ của dụng cụ đo.',
  },
  {
    prompt: 'Để hạn chế sai số ngẫu nhiên khi đo một đại lượng vật lí bằng dụng cụ đơn giản, biện pháp hiệu quả nhất là:',
    correct: 'Lặp lại phép đo nhiều lần và lấy giá trị trung bình cộng.',
    wrongs: [
      'Chỉ đo duy nhất một lần thật nhanh.',
      'Thay đổi công thức tính toán cho kết quả lớn hơn.',
      'Bỏ qua sai số dụng cụ khi ghi kết quả đo.',
    ] as [string, string, string],
    explanation: 'Đo lặp lại nhiều lần rồi tính giá trị trung bình giúp triệt tiêu bớt các thăng giáng ngẫu nhiên.',
  },
  {
    prompt: 'Trong các phương pháp nghiên cứu Vật lí, phương pháp nào kết hợp giữa giả thuyết lí thuyết và kiểm chứng bằng đo đạc?',
    correct: 'Phương pháp thực nghiệm.',
    wrongs: [
      'Phương pháp suy luận thuần túy không cần kiểm chứng.',
      'Phương pháp phỏng vấn định tính.',
      'Phương pháp thống kê xã hội học.',
    ] as [string, string, string],
    explanation: 'Phương pháp thực nghiệm gồm quan sát, xây dựng giả thuyết, thiết kế thí nghiệm kiểm chứng và rút ra kết luận.',
  },
  {
    prompt: 'Khi sử dụng đồng hồ đo thời gian hiện số kết hợp cổng quang điện ở chế độ $A \\leftrightarrow B$, đồng hồ sẽ đo:',
    correct: 'Khoảng thời gian vật đi từ cổng quang $A$ đến cổng quang $B$.',
    wrongs: [
      'Khoảng thời gian tấm chắn sáng che khuất cổng quang $A$.',
      'Tổng thời gian kể từ lúc bật công tắc nguồn đến khi tắt máy.',
      'Vận tốc tức thời của vật tại vị trí cổng quang $B$.',
    ] as [string, string, string],
    explanation: 'Chế độ $A \\leftrightarrow B$ kích hoạt bộ đếm khi vật đi qua $A$ và dừng đếm khi vật đi qua $B$.',
  },
  {
    prompt: 'Biển báo hình tam giác viền đen nền vàng có biểu tượng tia sét màu đen trong phòng thí nghiệm cảnh báo điều gì?',
    correct: 'Nguy hiểm về điện (điện giật).',
    wrongs: [
      'Chất dễ cháy nổ.',
      'Tia phóng xạ nguy hiểm.',
      'Chất ăn mòn hóa học.',
    ] as [string, string, string],
    explanation: 'Biểu tượng tia sét trên nền tam giác vàng là cảnh báo nguy hiểm về điện.',
  },
  {
    prompt: 'Cách viết kết quả đo đại lượng $A$ nào sau đây tuân thủ đúng quy tắc về chữ số có nghĩa của sai số?',
    correct: '$A = 12{,}4 \\pm 0{,}2\\text{ (cm)}$',
    wrongs: [
      '$A = 12 \\pm 0{,}25\\text{ (cm)}$',
      '$A = 12{,}45 \\pm 0{,}2\\text{ (cm)}$',
      '$A = 12{,}4 \\pm 0{,}234\\text{ (cm)}$',
    ] as [string, string, string],
    explanation: 'Sai số tuyệt đối $\\Delta A$ thường lấy tối đa $1$ hoặc $2$ chữ số có nghĩa, và giá trị $\\bar{A}$ phải làm tròn đến cùng bậc thập phân với $\\Delta A$.',
  },
  {
    prompt: 'Trong hệ đơn vị SI, hai đơn vị cơ bản dùng trong phần Động học là:',
    correct: 'Mét ($\\text{m}$) và giây ($\\text{s}$).',
    wrongs: [
      'Kilômét ($\\text{km}$) và giờ ($\\text{h}$).',
      'Xentimét ($\\text{cm}$) và phút ($\\text{min}$).',
      'Mét ($\\text{m}$) và giờ ($\\text{h}$).',
    ] as [string, string, string],
    explanation: 'Trong hệ SI, đơn vị cơ bản của độ dài là mét ($\\text{m}$) và của thời gian là giây ($\\text{s}$).',
  },
  {
    prompt: 'Phát biểu nào sau đây đúng khi nói về sai số tỉ đối $\\delta A$ của phép đo?',
    correct: '$\\delta A = \\dfrac{\\Delta A}{\\bar{A}}\\cdot 100\\%$, sai số tỉ đối càng nhỏ thì phép đo càng chính xác.',
    wrongs: [
      '$\\delta A = \\dfrac{\\bar{A}}{\\Delta A}\\cdot 100\\%$, sai số tỉ đối càng lớn thì phép đo càng chính xác.',
      '$\\delta A$ luôn có đơn vị trùng với đơn vị của đại lượng đo $A$.',
      '$\\delta A$ bằng hiệu giữa sai số ngẫu nhiên và sai số dụng cụ.',
    ] as [string, string, string],
    explanation: 'Sai số tỉ đối $\\delta A = \\dfrac{\\Delta A}{\\bar{A}}\\cdot 100\\%$ không có thứ nguyên; $\\delta A$ càng nhỏ thì độ chính xác càng cao.',
  },
];

const CH2_CONCEPT_BANK = [
  {
    prompt: 'Phát biểu nào sau đây đúng khi phân biệt quãng đường đi được $s$ và độ lớn độ dịch chuyển $d$?',
    correct: 'Khi vật chuyển động thẳng và không đổi chiều thì $s = d$.',
    wrongs: [
      'Quãng đường đi được luôn bằng độ lớn độ dịch chuyển trong mọi chuyển động.',
      'Độ dịch chuyển là đại lượng vô hướng luôn không âm.',
      'Khi vật đi một vòng tròn khép kín quay về chỗ cũ thì $s = 0$.',
    ] as [string, string, string],
    explanation: 'Chỉ khi vật chuyển động thẳng theo một chiều không đổi thì quãng đường $s$ mới bằng độ lớn độ dịch chuyển $d$.',
  },
  {
    prompt: 'Đồ thị độ dịch chuyển – thời gian ($d-t$) của một vật chuyển động thẳng đều có dạng là:',
    correct: 'Một đường thẳng xiên góc (không song song với các trục tọa độ) nếu $v \\ne 0$.',
    wrongs: [
      'Một đường parabol có bề lõm hướng lên.',
      'Một đường tròn tâm tại gốc tọa độ.',
      'Một đường thẳng song song với trục $Od$.',
    ] as [string, string, string],
    explanation: 'Với $d = v t$ (chọn $d_0=0$), hàm bậc nhất theo $t$ biểu diễn bằng đường thẳng xiên góc với hệ số góc bằng vận tốc $v$.',
  },
  {
    prompt: 'Trong chuyển động thẳng chậm dần đều, mối quan hệ giữa vectơ vận tốc $\\vec{v}$ và vectơ gia tốc $\\vec{a}$ là:',
    correct: '$\\vec{a}$ ngược chiều với $\\vec{v}$ (tức $a\\cdot v < 0$).',
    wrongs: [
      '$\\vec{a}$ cùng chiều với $\\vec{v}$ (tức $a\\cdot v > 0$).',
      '$\\vec{a}$ luôn hướng theo chiều dương trục tọa độ.',
      '$\\vec{a} = \\vec{0}$.',
    ] as [string, string, string],
    explanation: 'Chuyển động chậm dần đều có tốc độ giảm dần theo thời gian nên vectơ gia tốc $\\vec{a}$ ngược hướng vectơ vận tốc $\\vec{v}$.',
  },
  {
    prompt: 'Độ dốc (hệ số góc) của đồ thị vận tốc – thời gian ($v-t$) trong chuyển động thẳng biến đổi đều biểu thị đại lượng nào?',
    correct: 'Gia tốc $a$ của chuyển động.',
    wrongs: [
      'Quãng đường $s$ vật đi được.',
      'Tốc độ trung bình của vật.',
      'Thời gian chuyển động của vật.',
    ] as [string, string, string],
    explanation: 'Trên đồ thị $v-t$, hệ số góc $\\tan\\alpha = \\dfrac{\\Delta v}{\\Delta t} = a$ chính là gia tốc của vật.',
  },
  {
    prompt: 'Diện tích hình phẳng giới hạn bởi đồ thị vận tốc – thời gian ($v-t$) và trục thời gian $Ot$ trong khoảng $\\Delta t$ (khi $v \\ge 0$) bằng:',
    correct: 'Quãng đường (và độ dịch chuyển) vật đi được trong khoảng thời gian $\\Delta t$.',
    wrongs: [
      'Gia tốc trung bình của vật trong khoảng thời gian $\\Delta t$.',
      'Vận tốc tức thời tại thời điểm cuối.',
      'Sai số tỉ đối của phép đo vận tốc.',
    ] as [string, string, string],
    explanation: 'Diện tích phần dưới đường $v(t)$ so với trục $Ot$ cho biết độ dịch chuyển (và quãng đường nếu $v \\ge 0$).',
  },
  {
    prompt: 'Chuyển động rơi tự do là chuyển động thẳng:',
    correct: 'Nhanh dần đều theo phương thẳng đứng, chiều từ trên xuống với vận tốc đầu bằng $0$.',
    wrongs: [
      'Đều theo phương thẳng đứng từ trên xuống.',
      'Chậm dần đều theo phương thẳng đứng.',
      'Có gia tốc tỉ lệ thuận với khối lượng của vật.',
    ] as [string, string, string],
    explanation: 'Vật rơi tự do có $v_0 = 0$, chuyển động thẳng nhanh dần đều theo phương thẳng đứng hướng xuống với cùng gia tốc $g$ tại một nơi.',
  },
  {
    prompt: 'Trong chuyển động ném ngang (bỏ qua sức cản không khí), chuyển động thành phần theo phương ngang $Ox$ là:',
    correct: 'Chuyển động thẳng đều với vận tốc không đổi $v_x = v_0$.',
    wrongs: [
      'Chuyển động thẳng nhanh dần đều với gia tốc $g$.',
      'Chuyển động thẳng chậm dần đều với gia tốc $-g$.',
      'Chuyển động rơi tự do.',
    ] as [string, string, string],
    explanation: 'Theo phương ngang không có gia tốc ($a_x = 0$), nên vật chuyển động thẳng đều với vận tốc $v_0$.',
  },
  {
    prompt: 'Ở cùng một nơi và bỏ qua sức cản không khí, hai vật có khối lượng $m_1 = 2\\text{ kg}$ và $m_2 = 0{,}5\\text{ kg}$ được thả rơi tự do từ cùng độ cao $h$. Kết luận nào sau đây đúng?',
    correct: 'Hai vật chạm đất cùng một lúc với cùng vận tốc.',
    wrongs: [
      'Vật nặng $m_1$ chạm đất nhanh gấp $4$ lần vật $m_2$.',
      'Vật nặng $m_1$ có gia tốc rơi lớn gấp $2$ lần vật $m_2$.',
      'Vật nhẹ $m_2$ chạm đất trước vật $m_1$.',
    ] as [string, string, string],
    explanation: 'Mọi vật rơi tự do tại cùng một nơi đều có cùng gia tốc $g$, nên thời gian rơi $t = \\sqrt{2h/g}$ và vận tốc chạm đất $v = \\sqrt{2gh}$ như nhau, không phụ thuộc khối lượng.',
  },
  {
    prompt: 'Công thức liên hệ giữa vận tốc $v$, vận tốc đầu $v_0$, gia tốc $a$ và độ dịch chuyển $d$ trong chuyển động thẳng biến đổi đều là:',
    correct: '$v^2 - v_0^2 = 2ad$',
    wrongs: [
      '$v^2 + v_0^2 = 2ad$',
      '$v - v_0 = 2ad$',
      '$v^2 - v_0^2 = ad$',
    ] as [string, string, string],
    explanation: 'Hệ thức độc lập với thời gian của chuyển động thẳng biến đổi đều là $v^2 - v_0^2 = 2ad$.',
  },
  {
    prompt: 'Một vật được ném xiên từ mặt đất với tốc độ ban đầu $v_0$ hợp với phương ngang góc $\\alpha$ (bỏ qua sức cản không khí). Tại điểm cao nhất của quỹ đạo:',
    correct: 'Thành phần vận tốc theo phương thẳng đứng bằng $0$, còn vận tốc toàn phần có độ lớn bằng $v_0\\cos\\alpha$.',
    wrongs: [
      'Vận tốc của vật bằng $0$.',
      'Gia tốc của vật bằng $0$.',
      'Thành phần vận tốc theo phương ngang bằng $0$.',
    ] as [string, string, string],
    explanation: 'Tại đỉnh quỹ đạo, $v_y = 0$, nhưng $v_x = v_0\\cos\\alpha \\ne 0$ (với $\\alpha < 90^\\circ$) và gia tốc luôn bằng $g$ hướng xuống.',
  },
];

export const LY_GK1_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const numStr = String(idx + 1).padStart(2, '0');
  const examId = `ly-gk1-${numStr}`;
  const prefix = `lgk1-${numStr}`;

  // Q1, Q2, Q3: Ch. I (Mở đầu & Sai số)
  const t1 = CH1_THEORY[idx];
  const t2 = CH1_THEORY[(idx + 3) % 10];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 1–2. Làm quen với Vật lí & An toàn phòng thực hành',
    difficulty: 'nhan-biet',
    prompt: t1.prompt,
    correct: t1.correct,
    wrongs: t1.wrongs,
    rotateSeed: idx,
    explanation: t1.explanation,
  });
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: t2.prompt,
    correct: t2.correct,
    wrongs: t2.wrongs,
    rotateSeed: idx + 1,
    explanation: t2.explanation,
  });

  // Q3: Measurement error calculation
  const baseL = 20 + idx * 2; // cm
  const vals = [baseL, baseL + 0.2, baseL - 0.2, baseL + 0.4, baseL - 0.4];
  const meanL = baseL;
  const randErr = (0 + 0.2 + 0.2 + 0.4 + 0.4) / 5; // 0.24
  const instErr = 0.1;
  const absErr = Math.round((randErr + instErr) * 100) / 100; // 0.34
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Một học sinh dùng thước có độ chia nhỏ nhất $0{,}2\\text{ cm}$ (sai số dụng cụ lấy bằng nửa ĐCNN là $0{,}1\\text{ cm}$) đo chiều dài cuốn sách $5$ lần cho kết quả: $${vals.map((v) => fmtNum(v, 1)).join(';\\; ')}\\text{ (cm)}$. Sai số tuyệt đối $\\Delta l$ của phép đo là:`,
    correct: `$${fmtNum(absErr, 2)}\\text{ cm}$`,
    wrongs: [
      `$${fmtNum(randErr, 2)}\\text{ cm}$`,
      `$${fmtNum(instErr, 2)}\\text{ cm}$`,
      `$${fmtNum(absErr + 0.2, 2)}\\text{ cm}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Giá trị trung bình $\\bar{l} = ${meanL}\\text{ cm}$. Sai số ngẫu nhiên trung bình $\\overline{\\Delta l} = \\dfrac{0+0{,}2+0{,}2+0{,}4+0{,}4}{5} = 0{,}24\\text{ cm}$. Sai số tuyệt đối $\\Delta l = \\overline{\\Delta l} + \\Delta l_{\\text{dc}} = 0{,}24 + 0{,}1 = 0{,}34\\text{ cm}$.`,
  });

  // Q4 & Q5: Ch. II concepts
  const c1 = CH2_CONCEPT_BANK[idx];
  const c2 = CH2_CONCEPT_BANK[(idx + 5) % 10];
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4–7. Độ dịch chuyển, vận tốc và đồ thị',
    difficulty: 'nhan-biet',
    prompt: c1.prompt,
    correct: c1.correct,
    wrongs: c1.wrongs,
    rotateSeed: idx + 3,
    explanation: c1.explanation,
  });
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 8–12. Gia tốc, rơi tự do và chuyển động ném',
    difficulty: 'nhan-biet',
    prompt: c2.prompt,
    correct: c2.correct,
    wrongs: c2.wrongs,
    rotateSeed: idx,
    explanation: c2.explanation,
  });

  // Q6: Displacement vs Distance (East + North Pythagorean 3-4-5 / 6-8-10 / ...)
  const multD = idx + 1;
  const east = 3 * multD;
  const north = 4 * multD;
  const disp = 5 * multD;
  const dist = east + north;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
    difficulty: 'thong-hieu',
    prompt: `Một người đi xe đạp theo hướng Đông được $${east}\\text{ km}$, sau đó rẽ theo hướng Bắc đi thêm $${north}\\text{ km}$. Quãng đường đi được $s$ và độ lớn độ dịch chuyển $d$ của người đó lần lượt là:`,
    correct: `$s = ${dist}\\text{ km},\\; d = ${disp}\\text{ km}$`,
    wrongs: [
      `$s = ${disp}\\text{ km},\\; d = ${dist}\\text{ km}$`,
      `$s = ${dist}\\text{ km},\\; d = ${north - east}\\text{ km}$`,
      `$s = ${disp}\\text{ km},\\; d = ${disp}\\text{ km}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Quãng đường $s = ${east} + ${north} = ${dist}\\text{ km}$. Do hướng Đông và Bắc vuông góc nhau nên độ lớn độ dịch chuyển $d = \\sqrt{${east}^2 + ${north}^2} = ${disp}\\text{ km}$.`,
  });

  // Q7: Average speed & average velocity (going out and returning)
  const dOut = 60 + idx * 10; // m
  const tOut = 10 + idx; // s
  const dBack = 20 + idx * 5; // m
  const tBack = 10; // s
  const totS = dOut + dBack;
  const netD = dOut - dBack;
  const totT = tOut + tBack;
  const vAvgSpeed = Math.round((totS / totT) * 100) / 100;
  const vAvgVel = Math.round((netD / totT) * 100) / 100;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một vận động viên chạy thẳng về phía trước $${dOut}\\text{ m}$ trong $${tOut}\\text{ s}$, rồi lập tức quay ngược lại chạy $${dBack}\\text{ m}$ trong $${tBack}\\text{ s}$. Tốc độ trung bình và độ lớn vận tốc trung bình trong cả quá trình lần lượt là:`,
    correct: `$${fmtNum(vAvgSpeed, 2)}\\text{ m/s}$ và $${fmtNum(vAvgVel, 2)}\\text{ m/s}$`,
    wrongs: [
      `$${fmtNum(vAvgVel, 2)}\\text{ m/s}$ và $${fmtNum(vAvgSpeed, 2)}\\text{ m/s}$`,
      `$${fmtNum(vAvgSpeed, 2)}\\text{ m/s}$ và $${fmtNum(vAvgSpeed, 2)}\\text{ m/s}$`,
      `$${fmtNum(vAvgSpeed + 1, 2)}\\text{ m/s}$ và $${fmtNum(vAvgVel + 0.5, 2)}\\text{ m/s}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Tổng quãng đường $s = ${dOut} + ${dBack} = ${totS}\\text{ m}$, độ dịch chuyển $d = ${dOut} - ${dBack} = ${netD}\\text{ m}$, tổng thời gian $t = ${totT}\\text{ s}$. Suy ra $v_{\\text{tb, tốc độ}} = \\dfrac{${totS}}{${totT}} \\approx ${fmtNum(vAvgSpeed, 2)}\\text{ m/s}$ và $v_{\\text{tb, vận tốc}} = \\dfrac{${netD}}{${totT}} \\approx ${fmtNum(vAvgVel, 2)}\\text{ m/s}$.`,
  });

  // Q8: Relative velocity (boat downstream vs upstream)
  const vBoat = 12 + idx; // km/h relative to water
  const vWater = 3 + (idx % 3); // km/h
  const upstream = idx % 2 === 1;
  const vRes = upstream ? vBoat - vWater : vBoat + vWater;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một ca nô chạy ${upstream ? 'ngược dòng' : 'xuôi dòng'} trên sông. Tốc độ của ca nô đối với nước yên lặng là $${vBoat}\\text{ km/h}$, tốc độ dòng nước chảy so với bờ là $${vWater}\\text{ km/h}$. Tốc độ của ca nô đối với bờ sông là:`,
    correct: `$${vRes}\\text{ km/h}$`,
    wrongs: [
      `$${upstream ? vBoat + vWater : vBoat - vWater}\\text{ km/h}$`,
      `$${vBoat}\\text{ km/h}$`,
      `$${vBoat * 2 - vWater}\\text{ km/h}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Áp dụng công thức cộng vận tốc $\\vec{v}_{13} = \\vec{v}_{12} + \\vec{v}_{23}$: khi ${upstream ? 'ngược dòng thì $v = v_{12} - v_{23}' : 'xuôi dòng thì $v = v_{12} + v_{23}'} = ${vRes}\\text{ km/h}$.`,
  });

  // Q9: Acceleration a = (v - v0) / t (convert km/h to m/s cleanly)
  const v0Kmh = 18 + (idx % 3) * 18; // 18, 36, 54 km/h -> 5, 10, 15 m/s
  const v1Kmh = v0Kmh + 36; // +10 m/s
  const v0Ms = v0Kmh / 3.6;
  const v1Ms = v1Kmh / 3.6;
  const dtAccel = 5 + (idx % 2) * 5; // 5s or 10s
  const accelVal = (v1Ms - v0Ms) / dtAccel; // 2 or 1 m/s^2
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'nhan-biet',
    prompt: `Một ô tô chuyển động thẳng tăng tốc từ $${v0Kmh}\\text{ km/h}$ lên $${v1Kmh}\\text{ km/h}$ trong khoảng thời gian $${dtAccel}\\text{ s}$. Gia tốc của ô tô trong thời gian này là:`,
    correct: `$${fmtNum(accelVal, 1)}\\text{ m/s}^2$`,
    wrongs: [
      `$${fmtNum(accelVal * 3.6, 1)}\\text{ m/s}^2$`,
      `$${fmtNum(accelVal * 2, 1)}\\text{ m/s}^2$`,
      `$${fmtNum(accelVal / 2, 1)}\\text{ m/s}^2$`,
    ],
    rotateSeed: idx,
    explanation: `Đổi đơn vị: $v_0 = ${v0Kmh}\\text{ km/h} = ${v0Ms}\\text{ m/s}$, $v = ${v1Kmh}\\text{ km/h} = ${v1Ms}\\text{ m/s}$. Gia tốc $a = \\dfrac{v - v_0}{\\Delta t} = \\dfrac{${v1Ms} - ${v0Ms}}{${dtAccel}} = ${fmtNum(accelVal, 1)}\\text{ m/s}^2$.`,
  });

  // Q10: Displacement in UAM d = v0*t + 0.5*a*t^2
  const uV0 = 4 + idx;
  const uA = 2;
  const uT = 4 + (idx % 3);
  const uD = uV0 * uT + 0.5 * uA * uT * uT;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một xe máy đang chạy thẳng với tốc độ $${uV0}\\text{ m/s}$ thì tăng tốc đều với gia tốc $${uA}\\text{ m/s}^2$. Quãng đường xe đi được sau $${uT}\\text{ s}$ kể từ lúc tăng tốc là:`,
    correct: `$${uD}\\text{ m}$`,
    wrongs: [
      `$${uV0 * uT}\\text{ m}$`,
      `$${uV0 * uT + uA * uT * uT}\\text{ m}$`,
      `$${uD + 10}\\text{ m}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Quãng đường $s = v_0 t + \\dfrac{1}{2}at^2 = ${uV0}\\cdot ${uT} + \\dfrac{1}{2}\\cdot ${uA}\\cdot ${uT}^2 = ${uD}\\text{ m}$.`,
  });

  // Q11: Braking distance v^2 - v0^2 = 2ad
  const brakeV0 = 10 + (idx % 5) * 2; // 10, 12, 14, 16, 18
  const brakeA = -2;
  const brakeD = (brakeV0 * brakeV0) / (2 * Math.abs(brakeA));
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một đoàn tàu đang chạy với tốc độ $${brakeV0}\\text{ m/s}$ thì hãm phanh, chuyển động thẳng chậm dần đều với gia tốc có độ lớn $2\\text{ m/s}^2$ cho đến khi dừng hẳn. Quãng đường tàu đi được từ lúc hãm phanh đến khi dừng lại là:`,
    correct: `$${brakeD}\\text{ m}$`,
    wrongs: [
      `$${brakeD * 2}\\text{ m}$`,
      `$${brakeV0 * 2}\\text{ m}$`,
      `$${brakeD + 8}\\text{ m}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `Khi dừng hẳn thì $v = 0$. Áp dụng $v^2 - v_0^2 = 2ad \\Rightarrow 0 - ${brakeV0}^2 = 2(-2)d \\Rightarrow d = ${brakeD}\\text{ m}$.`,
  });

  // Q12: Reading d-t graph equation
  const d0Graph = 10 + idx * 5;
  const vGraph = 5 + idx;
  const tTarget = 4;
  const dAtTarget = d0Graph + vGraph * tTarget;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
    difficulty: 'nhan-biet',
    prompt: `Một vật chuyển động thẳng đều có phương trình độ dịch chuyển $d = ${d0Graph} + ${vGraph}t$ (trong đó $d$ tính bằng mét, $t$ tính bằng giây). Tại thời điểm $t = ${tTarget}\\text{ s}$, độ dịch chuyển của vật là:`,
    correct: `$${dAtTarget}\\text{ m}$`,
    wrongs: [
      `$${vGraph * tTarget}\\text{ m}$`,
      `$${d0Graph + vGraph}\\text{ m}$`,
      `$${dAtTarget + d0Graph}\\text{ m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Thay $t = ${tTarget}\\text{ s}$ vào phương trình: $d = ${d0Graph} + ${vGraph}\\cdot ${tTarget} = ${dAtTarget}\\text{ m}$.`,
  });

  // Q13: Reading UAM velocity equation
  const eqV0 = 4 + idx;
  const eqA = 3;
  const eqT = 5;
  const eqV = eqV0 + eqA * eqT;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'nhan-biet',
    prompt: `Một vật chuyển động thẳng biến đổi đều dọc theo trục $Ox$ có độ dịch chuyển $d = ${eqV0}t + 1{,}5t^2$ ($d$ tính bằng $\\text{m}$, $t$ tính bằng $\\text{s}$). Vận tốc của vật ở thời điểm $t = ${eqT}\\text{ s}$ là:`,
    correct: `$${eqV}\\text{ m/s}$`,
    wrongs: [
      `$${eqV0 + 1.5 * eqT}\\text{ m/s}$`,
      `$${eqV0 * eqT + 1.5 * eqT * eqT}\\text{ m/s}$`,
      `$${eqV + 5}\\text{ m/s}$`,
    ],
    rotateSeed: idx,
    explanation: `So sánh với $d = v_0 t + \\dfrac{1}{2}at^2$, ta có $v_0 = ${eqV0}\\text{ m/s}$ và $\\dfrac{1}{2}a = 1{,}5 \\Rightarrow a = 3\\text{ m/s}^2$. Vậy $v(${eqT}) = ${eqV0} + 3\\cdot ${eqT} = ${eqV}\\text{ m/s}$.`,
  });

  // Q14: Free fall height h = 0.5*g*t^2
  const fallT = 2 + (idx % 4); // 2, 3, 4, 5 s
  const gVal = 10;
  const fallH = 0.5 * gVal * fallT * fallT;
  const q14Correct = `$${fallH}\\text{ m}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Thả một hòn đá rơi tự do không vận tốc đầu từ độ cao $h$ so với mặt đất tại nơi có $g = 10\\text{ m/s}^2$. Sau $${fallT}\\text{ s}$ hòn đá chạm đất. Độ cao $h$ là:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [
        `$${gVal * fallT}\\text{ m}$`,
        `$${gVal * fallT * fallT}\\text{ m}$`,
        `$${fallH / 2}\\text{ m}$`,
      ],
      [
        `$${fallH + 15}\\text{ m}$`,
        `$${fallH + 25}\\text{ m}$`,
        `$${fallH + 35}\\text{ m}$`,
      ]
    ),
    rotateSeed: idx + 1,
    explanation: `Áp dụng công thức rơi tự do: $h = \\dfrac{1}{2}gt^2 = \\dfrac{1}{2}\\cdot 10\\cdot ${fallT}^2 = ${fallH}\\text{ m}$.`,
  });

  // Q15: Free fall impact velocity v = sqrt(2gh)
  const hDropList = [20, 45, 80, 125, 180, 20, 45, 80, 125, 180];
  const hDrop = hDropList[idx];
  const vDrop = Math.sqrt(2 * 10 * hDrop);
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt: `Một vật rơi tự do từ độ cao $${hDrop}\\text{ m}$ xuống đất, lấy $g = 10\\text{ m/s}^2$. Vận tốc của vật ngay trước khi chạm đất là:`,
    correct: `$${vDrop}\\text{ m/s}$`,
    wrongs: [
      `$${vDrop / 2}\\text{ m/s}$`,
      `$${vDrop * 2}\\text{ m/s}$`,
      `$${Math.round(vDrop + 5)}\\text{ m/s}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `$v = \\sqrt{2gh} = \\sqrt{2\\cdot 10\\cdot ${hDrop}} = ${vDrop}\\text{ m/s}$.`,
  });

  // Q16: Distance fallen in the last second or nth second
  const lastSecTotalT = 3 + (idx % 4); // 3, 4, 5, 6 s
  const distLastSec = 0.5 * 10 * (lastSecTotalT * lastSecTotalT - (lastSecTotalT - 1) * (lastSecTotalT - 1));
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung',
    prompt: `Một vật rơi tự do trong thời gian $${lastSecTotalT}\\text{ s}$ (lấy $g = 10\\text{ m/s}^2$). Quãng đường vật đi được trong giây cuối cùng là:`,
    correct: `$${distLastSec}\\text{ m}$`,
    wrongs: [
      `$${0.5 * 10 * lastSecTotalT * lastSecTotalT}\\text{ m}$`,
      `$${distLastSec - 10}\\text{ m}$`,
      `$${distLastSec + 10}\\text{ m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Quãng đường trong giây thứ $${lastSecTotalT}$ là $\\Delta s = h_{${lastSecTotalT}} - h_{${lastSecTotalT - 1}} = 5\\cdot ${lastSecTotalT}^2 - 5\\cdot ${lastSecTotalT - 1}^2 = ${distLastSec}\\text{ m}$.`,
  });

  // Q17: Horizontal projectile range L = v0 * sqrt(2h/g)
  const hProj = [20, 45, 80, 20, 45, 80, 20, 45, 80, 45][idx];
  const tProj = Math.sqrt((2 * hProj) / 10);
  const v0Proj = 10 + idx * 2;
  const rangeProj = v0Proj * tProj;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một vật được ném theo phương ngang từ độ cao $${hProj}\\text{ m}$ với tốc độ ban đầu $v_0 = ${v0Proj}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$ và bỏ qua sức cản không khí. Tầm bay xa $L$ của vật là:`,
    correct: `$${rangeProj}\\text{ m}$`,
    wrongs: [
      `$${v0Proj * tProj * 2}\\text{ m}$`,
      `$${v0Proj + hProj}\\text{ m}$`,
      `$${Math.round(rangeProj / 2)}\\text{ m}$`,
    ],
    rotateSeed: idx,
    explanation: `Thời gian chuyển động $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot ${hProj}}{10}} = ${tProj}\\text{ s}$. Tầm bay xa $L = v_0\\cdot t = ${v0Proj}\\cdot ${tProj} = ${rangeProj}\\text{ m}$.`,
  });

  // Q18: Vertical throw upwards max height h_max = v0^2 / (2g)
  const vThrowUp = 10 + (idx % 4) * 10; // 10, 20, 30, 40 m/s
  const hMaxThrow = (vThrowUp * vThrowUp) / 20;
  const q18Correct = `$${hMaxThrow}\\text{ m}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Từ mặt đất, một quả bóng được ném thẳng đứng lên cao với vận tốc ban đầu $v_0 = ${vThrowUp}\\text{ m/s}$ (lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí). Độ cao cực đại mà quả bóng đạt tới là:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [
        `$${hMaxThrow * 2}\\text{ m}$`,
        `$${vThrowUp}\\text{ m}$`,
        `$${hMaxThrow + 5}\\text{ m}$`,
      ],
      [
        `$${hMaxThrow + 15}\\text{ m}$`,
        `$${hMaxThrow + 25}\\text{ m}$`,
        `$${hMaxThrow * 3}\\text{ m}$`,
      ]
    ),
    rotateSeed: idx + 1,
    explanation: `Ở độ cao cực đại $v = 0$, áp dụng $v^2 - v_0^2 = -2gh_{\\max} \\Rightarrow h_{\\max} = \\dfrac{v_0^2}{2g} = \\dfrac{${vThrowUp}^2}{20} = ${hMaxThrow}\\text{ m}$.`,
  });

  // TF1 (Ch.I): Diverse measurement tables & error analysis
  const labCases = [
    { item: 'thời gian rơi tự do của một viên bi qua quãng đường cố định', sym: 't', unit: 's', inst: 0.01, vals: [0.40, 0.42, 0.38, 0.40], mean: 0.40, rand: 0.01, abs: 0.02, pct: 5.0, dec: 2 },
    { item: 'chu kì dao động của con lắc đơn', sym: 'T', unit: 's', inst: 0.01, vals: [1.20, 1.24, 1.16, 1.20], mean: 1.20, rand: 0.02, abs: 0.03, pct: 2.5, dec: 2 },
    { item: 'chiều dài cuốn sách Vật lí 10', sym: 'l', unit: 'cm', inst: 0.1, vals: [25.0, 25.2, 24.8, 25.0], mean: 25.0, rand: 0.1, abs: 0.2, pct: 0.8, dec: 1 },
    { item: 'đường kính viên bi thép bằng thước kẹp', sym: 'd', unit: 'mm', inst: 0.2, vals: [20.0, 20.4, 19.6, 20.0], mean: 20.0, rand: 0.2, abs: 0.4, pct: 2.0, dec: 1 },
    { item: 'thời gian xe đồ chơi đi hết đoạn dốc', sym: 't', unit: 's', inst: 0.02, vals: [2.00, 2.04, 1.96, 2.00], mean: 2.00, rand: 0.02, abs: 0.04, pct: 2.0, dec: 2 },
    { item: 'chiều rộng bàn thực hành Vật lí', sym: 'b', unit: 'cm', inst: 0.3, vals: [60.0, 60.6, 59.4, 60.0], mean: 60.0, rand: 0.3, abs: 0.6, pct: 1.0, dec: 1 },
    { item: 'độ dày một chồng giấy thí nghiệm', sym: 'h', unit: 'mm', inst: 0.02, vals: [5.00, 5.06, 4.94, 5.00], mean: 5.00, rand: 0.03, abs: 0.05, pct: 1.0, dec: 2 },
    { item: 'thời gian vật chuyển động qua cổng quang điện', sym: 't', unit: 's', inst: 0.01, vals: [1.50, 1.54, 1.46, 1.50], mean: 1.50, rand: 0.02, abs: 0.03, pct: 2.0, dec: 2 },
    { item: 'quãng đường chuyển động trên máng nghiêng', sym: 's', unit: 'cm', inst: 0.4, vals: [80.0, 80.8, 79.2, 80.0], mean: 80.0, rand: 0.4, abs: 0.8, pct: 1.0, dec: 1 },
    { item: 'thời gian rơi của quả cầu nhỏ từ đỉnh tháp thử nghiệm', sym: 't', unit: 's', inst: 0.01, vals: [0.80, 0.82, 0.78, 0.80], mean: 0.80, rand: 0.01, abs: 0.02, pct: 2.5, dec: 2 },
  ];
  const lc = labCases[idx];
  const hideAbsError = idx % 2 === 0;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Trong bài thực hành đo ${lc.item}, học sinh thực hiện $4$ lần đo thu được các giá trị: $${lc.vals.map((v) => fmtNum(v, lc.dec)).join(`\\text{ ${lc.unit}};\\; `)}\\text{ ${lc.unit}}$. Biết sai số dụng cụ là $\\Delta ${lc.sym}_{\\text{dc}} = ${fmtNum(lc.inst, lc.dec)}\\text{ ${lc.unit}}$. Xét tính đúng, sai của các nhận định sau:`,
    statements: [
      { text: `Giá trị trung bình của phép đo là $\\overline{${lc.sym}} = ${fmtNum(lc.mean, lc.dec)}\\text{ ${lc.unit}}$.`, isTrue: true },
      { text: `Sai số ngẫu nhiên trung bình của phép đo là $\\overline{\\Delta ${lc.sym}} = ${fmtNum(lc.rand, lc.dec)}\\text{ ${lc.unit}}$.`, isTrue: true },
      {
        text: `Sai số tuyệt đối của phép đo là $\\Delta ${lc.sym} = ${fmtNum(hideAbsError ? lc.rand : lc.abs, lc.dec)}\\text{ ${lc.unit}}$.`,
        isTrue: !hideAbsError,
      },
      {
        text: `Sai số tỉ đối của phép đo là $\\delta ${lc.sym} = ${fmtNum(hideAbsError ? lc.pct : lc.pct * 2, 1)}\\%$.`,
        isTrue: hideAbsError,
      },
    ],
    explanation: `$\\overline{${lc.sym}} = ${fmtNum(lc.mean, lc.dec)}\\text{ ${lc.unit}}$; $\\overline{\\Delta ${lc.sym}} = ${fmtNum(lc.rand, lc.dec)}\\text{ ${lc.unit}}$. Sai số tuyệt đối $\\Delta ${lc.sym} = \\overline{\\Delta ${lc.sym}} + \\Delta ${lc.sym}_{\\text{dc}} = ${fmtNum(lc.abs, lc.dec)}\\text{ ${lc.unit}}$. Sai số tỉ đối $\\delta ${lc.sym} = \\dfrac{${fmtNum(lc.abs, lc.dec)}}{${fmtNum(lc.mean, lc.dec)}}\\cdot 100\\% = ${fmtNum(lc.pct, 1)}\\%$.`,
  });

  // TF2 (Ch.II): Linear UAM kinematics
  const tfV0 = 2 + idx;
  const tfA = 2;
  const tfT = 5;
  const tfVEnd = tfV0 + tfA * tfT;
  const tfDist = tfV0 * tfT + 0.5 * tfA * tfT * tfT;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Một ô tô bắt đầu tăng tốc theo đường thẳng với vận tốc ban đầu $v_0 = ${tfV0}\\text{ m/s}$ và gia tốc không đổi $a = ${tfA}\\text{ m/s}^2$ trong thời gian $${tfT}\\text{ s}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Chuyển động của ô tô là chuyển động thẳng nhanh dần đều.`, isTrue: true },
      { text: `Vận tốc của ô tô ở cuối giây thứ $${tfT}$ là $${tfVEnd}\\text{ m/s}$.`, isTrue: true },
      { text: `Quãng đường ô tô đi được trong $${tfT}\\text{ s}$ đầu tiên là $${tfDist}\\text{ m}$.`, isTrue: true },
      { text: `Tốc độ trung bình của ô tô trong $${tfT}\\text{ s}$ đó bằng $${tfVEnd}\\text{ m/s}$.`, isTrue: false }, // (v0 + v)/2
    ],
    explanation: `(a) $a\\cdot v_0 > 0$ nên nhanh dần đều; (b) $v = ${tfV0} + 2\\cdot ${tfT} = ${tfVEnd}\\text{ m/s}$; (c) $s = ${tfV0}\\cdot ${tfT} + \\frac{1}{2}\\cdot 2\\cdot ${tfT}^2 = ${tfDist}\\text{ m}$; (d) Sai vì $v_{\\text{tb}} = \\dfrac{${tfV0} + ${tfVEnd}}{2} = ${fmtNum((tfV0 + tfVEnd) / 2, 1)}\\text{ m/s}$.`,
    solutionDiagram: {
      kind: 'vt-graph',
      caption: 'Đồ thị vận tốc - thời gian v(t) và diện tích quãng đường đi được',
      tMax: tfT + 1,
      vMax: tfVEnd + 4,
      points: [
        { t: 0, v: tfV0 },
        { t: tfT, v: tfVEnd },
      ],
      shadeArea: true,
    },
  });

  // TF3 (Ch.II): Diverse free fall scenarios
  const ffCases = [
    { h: 20, g: 10, t: 2, tMid: 1 },
    { h: 45, g: 10, t: 3, tMid: 1 },
    { h: 80, g: 10, t: 4, tMid: 2 },
    { h: 125, g: 10, t: 5, tMid: 3 },
    { h: 180, g: 10, t: 6, tMid: 4 },
    { h: 19.6, g: 9.8, t: 2, tMid: 1 },
    { h: 44.1, g: 9.8, t: 3, tMid: 2 },
    { h: 78.4, g: 9.8, t: 4, tMid: 2 },
    { h: 122.5, g: 9.8, t: 5, tMid: 3 },
    { h: 176.4, g: 9.8, t: 6, tMid: 4 },
  ];
  const ff = ffCases[idx];
  const ffVEnd = Math.round(ff.g * ff.t * 10) / 10;
  const ffFellMid = Math.round(0.5 * ff.g * ff.tMid * ff.tMid * 10) / 10;
  const ffRemainMid = Math.round((ff.h - ffFellMid) * 10) / 10;
  const ffLast1s = Math.round((ff.h - 0.5 * ff.g * (ff.t - 1) * (ff.t - 1)) * 10) / 10;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt: `Một vật được thả rơi tự do không vận tốc đầu từ độ cao $h = ${fmtNum(ff.h, 1)}\\text{ m}$ tại nơi có gia tốc rơi tự do $g = ${fmtNum(ff.g, 1)}\\text{ m/s}^2$ (bỏ qua sức cản không khí). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thời gian từ lúc thả đến khi vật chạm đất là $${ff.t}\\text{ s}$.`, isTrue: true },
      { text: `Vận tốc của vật ngay trước khi chạm đất là $${fmtNum(ffVEnd, 1)}\\text{ m/s}$.`, isTrue: true },
      { text: `Sau $${ff.tMid}\\text{ s}$ đầu tiên, vật còn cách mặt đất $${fmtNum(ffRemainMid, 1)}\\text{ m}$.`, isTrue: true },
      { text: `Quãng đường vật rơi được trong giây cuối cùng là $${fmtNum(ffLast1s - ff.g, 1)}\\text{ m}$.`, isTrue: false },
    ],
    explanation: `$t = \\sqrt{\\dfrac{2h}{g}} = ${ff.t}\\text{ s}$; $v = gt = ${fmtNum(ffVEnd, 1)}\\text{ m/s}$. Sau $${ff.tMid}\\text{ s}$, vật rơi $${fmtNum(ffFellMid, 1)}\\text{ m}$ nên còn cách đất $${fmtNum(ffRemainMid, 1)}\\text{ m}$. Quãng đường rơi trong giây thứ $${ff.t}$ (giây cuối) là $h(${ff.t}) - h(${ff.t - 1}) = ${fmtNum(ffLast1s, 1)}\\text{ m}$ (ý d sai).`,
  });

  // TF4 (Ch.II): Horizontal projectile
  const hpH = 45;
  const hpT = 3;
  const hpV0 = 15 + idx;
  const hpL = hpV0 * hpT;
  const hpVy = 30;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Từ một vách đá cao $h = ${hpH}\\text{ m}$ so với mặt biển phẳng lặng, một viên đá được ném theo phương ngang với tốc độ ban đầu $v_0 = ${hpV0}\\text{ m/s}$. Lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản của không khí. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thời gian viên đá bay trong không khí là $${hpT}\\text{ s}$.`, isTrue: true },
      { text: `Tầm bay xa theo phương ngang của viên đá là $${hpL}\\text{ m}$.`, isTrue: true },
      { text: `Thành phần vận tốc theo phương thẳng đứng ngay khi chạm mặt nước có độ lớn $${hpVy}\\text{ m/s}$.`, isTrue: true },
      { text: `Nếu tăng vận tốc ném ngang lên gấp đôi thì thời gian bay tăng gấp đôi.`, isTrue: false },
    ],
    diagram: {
      kind: 'projectile',
      caption: 'Quỹ đạo ném ngang từ vách đá cao h xuống mặt biển',
      mode: 'horizontal',
      heightH: hpH,
      v0Label: `v₀ = ${hpV0} m/s`,
      rangeLabel: 'Tầm xa L = v₀·t',
    },
    explanation: `**Bước 1:** Thời gian rơi chỉ phụ thuộc vào độ cao $h$: $t = \\sqrt{\\dfrac{2h}{g}} = 3\\text{ s}$ (không phụ thuộc $v_0$, nên ý d sai).\n**Bước 2:** Tầm xa $L = v_0 t = ${hpV0}\\cdot 3 = ${hpL}\\text{ m}$ và $v_y = gt = 30\\text{ m/s}$.`,
  });

  // Short 1 (Ch.I): Relative error percentage of a simple measurement
  const s1Mean = 20 + idx * 5;
  const s1Delta = 0.4 + (idx % 3) * 0.2;
  const s1Pct = (s1Delta / s1Mean) * 100;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: `Kết quả đo chiều dài một bàn học được viết là $l = ${s1Mean} \\pm ${fmtNum(s1Delta, 1)}\\text{ (cm)}$. Tính sai số tỉ đối $\\delta l$ của phép đo theo đơn vị phần trăm ($\\%$, làm tròn đến hàng phần trăm).`,
    value: Math.round(s1Pct * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: '%',
    explanation: `Sai số tỉ đối $\\delta l = \\dfrac{\\Delta l}{\\bar{l}}\\cdot 100\\% = \\dfrac{${fmtNum(s1Delta, 1)}}{${s1Mean}}\\cdot 100\\% \\approx ${fmtNum(s1Pct, 2)}\\%$.`,
  });

  // Short 2 (Ch.II): River crossing resultant speed (perpendicular velocities)
  const vBoatPerp = 4;
  const vRiverPerp = 3;
  const vBoatScale = 1 + (idx % 3);
  const vResRiver = 5 * vBoatScale;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một chiếc thuyền chạy ngang qua sông với vận tốc đối với nước có độ lớn $${vBoatPerp * vBoatScale}\\text{ m/s}$ theo phương vuông góc với bờ sông. Nước chảy xuôi dòng với vận tốc $${vRiverPerp * vBoatScale}\\text{ m/s}$ so với bờ. Tính độ lớn vận tốc của thuyền so với bờ sông (đơn vị $\\text{m/s}$).`,
    value: vResRiver,
    maxDecimals: 1,
    unit: 'm/s',
    explanation: `Do $\\vec{v}_{\\text{thuyền/nước}} \\perp \\vec{v}_{\\text{nước/bờ}}$, độ lớn vận tốc của thuyền so với bờ là $v = \\sqrt{(${vBoatPerp * vBoatScale})^2 + (${vRiverPerp * vBoatScale})^2} = ${vResRiver}\\text{ m/s}$.`,
    solutionDiagram: {
      kind: 'triangle',
      caption: 'Tam giác cộng vận tốc vuông góc của thuyền và dòng nước',
      vertices: ['B', 'O', 'A'],
      sides: ['v_thuyền/nước', 'v_thuyền/bờ', 'v_nước/bờ'],
      rightAt: 1,
    },
  });

  // Short 3 (Ch.II): Stopping time of braking vehicle
  const s3V0 = 54 + (idx % 4) * 18; // 54, 72, 90, 108 km/h -> 15, 20, 25, 30 m/s
  const s3V0Ms = s3V0 / 3.6;
  const s3A = 2.5;
  const s3Time = s3V0Ms / s3A;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một ô tô đang chạy với tốc độ $${s3V0}\\text{ km/h}$ thì hãm phanh, chuyển động thẳng chậm dần đều với độ lớn gia tốc $2{,}5\\text{ m/s}^2$. Sau bao nhiêu giây kể từ lúc hãm phanh thì ô tô dừng hẳn?`,
    value: s3Time,
    maxDecimals: 1,
    unit: 's',
    explanation: `Đổi $v_0 = ${s3V0}\\text{ km/h} = ${s3V0Ms}\\text{ m/s}$. Thời gian hãm phanh đến khi $v = 0$ là $t = \\dfrac{0 - ${s3V0Ms}}{-2{,}5} = ${s3Time}\\text{ s}$.`,
  });

  // Short 4 (Ch.II): Catching up / meeting distance in UAM
  // Car A starts from rest a = 2 m/s^2. Car B moves uniformly with v = (10 + idx) m/s from same point at t = 0 -> meet when 0.5*2*t^2 = v*t -> t = v s
  const vMeet = 10 + idx;
  const tMeet = vMeet; // since 0.5*2*t^2 = v*t => t = v (s)
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Cùng một lúc tại cùng một vị trí trên đường thẳng, xe $A$ bắt đầu khởi hành nhanh dần đều không vận tốc đầu với gia tốc $2\\text{ m/s}^2$, còn xe $B$ chạy thẳng đều cùng chiều với tốc độ không đổi $${vMeet}\\text{ m/s}$. Sau bao lâu kể từ lúc xuất phát thì xe $A$ đuổi kịp xe $B$?`,
    value: tMeet,
    maxDecimals: 1,
    unit: 's',
    explanation: `Độ dịch chuyển hai xe bằng nhau khi $d_A = d_B \\Leftrightarrow \\dfrac{1}{2}\\cdot 2\\cdot t^2 = ${vMeet}t \\Leftrightarrow t^2 = ${vMeet}t \\Rightarrow t = ${tMeet}\\text{ s}$ (vì $t > 0$).`,
  });

  // Short 5 (Ch.II): Free fall distance given v_impact or drop from tower
  const s5H = 125 + idx * 5;
  const s5V = Math.sqrt(2 * 10 * s5H);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt: `Một vật rơi tự do từ độ cao $${s5H}\\text{ m}$ xuống đất tại nơi có $g = 10\\text{ m/s}^2$. Tính tốc độ của vật ngay trước khi chạm đất theo đơn vị $\\text{m/s}$ (làm tròn đến hàng phần mười).`,
    value: Math.round(s5V * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm/s',
    explanation: `$v = \\sqrt{2gh} = \\sqrt{2\\cdot 10\\cdot ${s5H}} = \\sqrt{${20 * s5H}} \\approx ${fmtNum(s5V, 1)}\\text{ m/s}$.`,
  });

  // Short 6 (Ch.II): Horizontal projectile impact speed v = sqrt(v0^2 + 2gh)
  const s6H = 20;
  const s6V0 = 15 + idx;
  const s6Speed = Math.sqrt(s6V0 * s6V0 + 2 * 10 * s6H);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung-cao',
    prompt: `Một vật được ném ngang từ độ cao $h = 20\\text{ m}$ với vận tốc ban đầu $v_0 = ${s6V0}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Tính tốc độ của vật ngay khi chạm đất theo đơn vị $\\text{m/s}$ (làm tròn đến hàng phần mười).`,
    value: Math.round(s6Speed * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm/s',
    explanation: `Vận tốc chạm đất gồm $v_x = ${s6V0}\\text{ m/s}$ và $v_y = \\sqrt{2gh} = 20\\text{ m/s}$. Do đó $v = \\sqrt{v_x^2 + v_y^2} = \\sqrt{${s6V0}^2 + 20^2} \\approx ${fmtNum(s6Speed, 1)}\\text{ m/s}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 101
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 201),
  ];

  return {
    id: examId,
    code: `VATLI10-GK1-${numStr}`,
    title: EXAM_TITLES[idx],
    subject: 'vat-li',
    term: 'gk1',
    category: 'ly-gk1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2'],
    sourceNote: 'Bộ đề tự luyện biên soạn chuẩn cấu trúc 2025 (SGK Kết nối tri thức Vật lí 10, Ch.I–II).',
    questions,
  };
});
