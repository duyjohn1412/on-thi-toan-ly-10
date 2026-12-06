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
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 16 (Dạng Sai số gián tiếp & Tàu qua cầu)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 17 (Dạng Đuổi kịp trễ pha & Đảo chiều)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 18 (Dạng Đồ thị v-t & Ném ngang vượt tường)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 19 (Dạng Phản xạ phanh & Ném xiên)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 20 (Tổng hợp Nâng cao Giữa HK1)',
];

const CH1_DIVERSE_BANK = [
  {
    prompt: 'Trong hệ đơn vị đo lường quốc tế SI, cặp đơn vị nào sau đây gồm toàn đơn vị cơ bản?',
    correct: 'Mét ($\\text{m}$), kilôgam ($\\text{kg}$), giây ($\\text{s}$).',
    wrongs: [
      'Mét ($\\text{m}$), gam ($\\text{g}$), giờ ($\\text{h}$).',
      'Kilômét ($\\text{km}$), kilôgam ($\\text{kg}$), giây ($\\text{s}$).',
      'Mét trên giây ($\\text{m/s}$), kilôgam ($\\text{kg}$), giây ($\\text{s}$).',
    ] as [string, string, string],
    explanation: 'Ba đơn vị cơ bản quen thuộc trong Cơ học theo hệ SI là mét ($\\text{m}$), kilôgam ($\\text{kg}$) và giây ($\\text{s}$).',
  },
  {
    prompt: 'Phương pháp thực nghiệm trong nghiên cứu Vật lí gồm các bước theo trình tự nào?',
    correct: 'Xác định vấn đề $\\rightarrow$ Quan sát, thu thập thông tin $\\rightarrow$ Đưa ra giả thuyết $\\rightarrow$ Thí nghiệm kiểm chứng $\\rightarrow$ Rút ra kết luận.',
    wrongs: [
      'Thí nghiệm $\\rightarrow$ Rút ra kết luận $\\rightarrow$ Đưa ra giả thuyết $\\rightarrow$ Xác định vấn đề.',
      'Đưa ra kết luận $\\rightarrow$ Lập công thức toán học $\\rightarrow$ Kiểm tra bằng suy luận mà không cần đo đạc.',
      'Quan sát $\\rightarrow$ Bỏ qua giả thuyết $\\rightarrow$ Công bố định luật ngay lập tức.',
    ] as [string, string, string],
    explanation: 'Phương pháp thực nghiệm luôn xuất phát từ vấn đề thực tiễn, quan sát, đặt giả thuyết rồi thiết kế thí nghiệm kiểm chứng giả thuyết đó.',
  },
  {
    prompt: 'Khi sử dụng ampe kế hoặc vôn kế kim trong phòng thí nghiệm, cách đọc số đo nào giúp giảm sai số thị sai?',
    correct: 'Đặt mắt nhìn theo phương vuông góc với mặt chia độ, thẳng hàng với đầu kim chỉ thị.',
    wrongs: [
      'Đặt mắt nhìn chếch từ bên trái sang để tránh bóng của kim.',
      'Đứng từ xa đọc ước lượng giá trị để tiết kiệm thời gian.',
      'Chạm tay giữ cố định kim trước khi đọc kết quả.',
    ] as [string, string, string],
    explanation: 'Nhìn vuông góc với mặt số giúp hình chiếu của kim trùng đúng vạch chia, tránh sai số thị sai.',
  },
  {
    prompt: 'Biển cảnh báo hình tam giác viền đen nền vàng có biểu tượng tia sét mang ý nghĩa gì trong phòng thực hành?',
    correct: 'Cảnh báo nguy hiểm về điện (điện áp cao / nguy cơ điện giật).',
    wrongs: [
      'Cảnh báo chất dễ cháy nổ hoặc khí nén.',
      'Cảnh báo tia laser cường độ mạnh.',
      'Nơi đặt bình chữa cháy khẩn cấp.',
    ] as [string, string, string],
    explanation: 'Biểu tượng tia sét trên nền vàng tam giác là biển cảnh báo nguy hiểm về điện.',
  },
  {
    prompt: 'Đại lượng nào sau đây KHÔNG phải là đại lượng đo trực tiếp trong bài thực hành đo tốc độ bằng đồng hồ đo thời gian hiện số và cổng quang?',
    correct: 'Tốc độ trung bình $v$ tính từ công thức $v = s / t$.',
    wrongs: [
      'Quãng đường $s$ giữa hai cổng quang đo bằng thước thẳng.',
      'Thời gian $t$ vật chuyển động qua hai cổng quang đọc trên đồng hồ hiện số.',
      'Chiều rộng $d$ của tấm chắn sáng đo bằng thước kẹp.',
    ] as [string, string, string],
    explanation: 'Quãng đường và thời gian được đo trực tiếp; tốc độ được tính thông qua công thức từ các phép đo trực tiếp nên là phép đo gián tiếp.',
  },
];

const GRAPH_CONCEPT_BANK = [
  {
    prompt: 'Trên đồ thị độ dịch chuyển – thời gian ($d - t$) của chuyển động thẳng đều, hệ số góc (độ dốc) của đường thẳng biểu diễn đại lượng nào?',
    correct: 'Vận tốc $v$ của vật.',
    wrongs: [
      'Gia tốc $a$ của vật.',
      'Quãng đường đi được $s$ sau $1\\text{ giờ}$.',
      'Thời gian chuyển động toàn phần.',
    ] as [string, string, string],
    explanation: 'Vì $v = \\dfrac{\\Delta d}{\\Delta t}$ nên hệ số góc của đồ thị $d - t$ chính là vận tốc của vật.',
  },
  {
    prompt: 'Trong đồ thị vận tốc – thời gian ($v - t$) của chuyển động thẳng biến đổi đều, phần diện tích hình thang giới hạn bởi đường biểu diễn và trục thời gian cho biết:',
    correct: 'Độ lớn độ dịch chuyển (hoặc quãng đường khi không đổi chiều) trong khoảng thời gian đó.',
    wrongs: [
      'Gia tốc trung bình của vật.',
      'Vận tốc tức thời tại thời điểm cuối.',
      'Thời gian vật đổi chiều chuyển động.',
    ] as [string, string, string],
    explanation: 'Diện tích phần hình phẳng dưới đường đồ thị $v - t$ có giá trị bằng độ dịch chuyển của vật.',
  },
  {
    prompt: 'Khi một vật đang chuyển động thẳng chậm dần đều theo chiều dương của trục tọa độ thì dấu của vận tốc $v$ và gia tốc $a$ là:',
    correct: '$v > 0$ và $a < 0$.',
    wrongs: [
      '$v > 0$ và $a > 0$.',
      '$v < 0$ và $a < 0$.',
      '$v = 0$ và $a > 0$.',
    ] as [string, string, string],
    explanation: 'Chuyển động chậm dần đều có tích $a\\cdot v < 0$; vì vật đi theo chiều dương ($v > 0$) nên $a < 0$.',
  },
  {
    prompt: 'Nếu giữ nguyên tốc độ ném ngang $v_0$ và tăng độ cao ném $h$ lên gấp $4$ lần (bỏ qua sức cản không khí) thì tầm bay xa $L$ của vật sẽ:',
    correct: 'Tăng lên gấp $2$ lần.',
    wrongs: [
      'Tăng lên gấp $4$ lần.',
      'Giảm đi một nửa.',
      'Không thay đổi.',
    ] as [string, string, string],
    explanation: 'Tầm bay xa $L = v_0\\sqrt{\\dfrac{2h}{g}}$ tỉ lệ thuận với $\\sqrt{h}$, nên $h$ tăng $4$ lần thì $L$ tăng $\\sqrt{4} = 2$ lần.',
  },
  {
    prompt: 'Trong cùng một địa điểm và bỏ qua sức cản không khí, hai viên đá khối lượng $1\\text{ kg}$ và $5\\text{ kg}$ được thả rơi tự do cùng lúc từ cùng một độ cao sẽ:',
    correct: 'Chạm đất cùng một lúc với cùng vận tốc.',
    wrongs: [
      'Viên đá $5\\text{ kg}$ chạm đất nhanh gấp $5$ lần viên $1\\text{ kg}$.',
      'Viên đá $5\\text{ kg}$ có gia tốc lớn hơn viên $1\\text{ kg}$.',
      'Viên đá $1\\text{ kg}$ rơi chậm hơn vì nhẹ hơn.',
    ] as [string, string, string],
    explanation: 'Sự rơi tự do có cùng gia tốc $g$ đối với mọi vật tại cùng nơi trên Trái Đất, không phụ thuộc khối lượng.',
  },
];

export const LY_GK1_DIVERSE_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const num = 16 + idx;
  const examId = `ly-gk1-${num}`;
  const prefix = `lgk1-${num}`;

  // Q1 (C1): Theory
  const ch1T = CH1_DIVERSE_BANK[idx];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 1–2. Làm quen với Vật lí & An toàn phòng thực hành',
    difficulty: 'nhan-biet',
    prompt: ch1T.prompt,
    correct: ch1T.correct,
    wrongs: ch1T.wrongs,
    rotateSeed: idx,
    explanation: ch1T.explanation,
  });

  // Q2 (C1): Indirect relative error of rectangle area S = a * b
  const relA = 1.2 + idx * 0.3;
  const relB = 0.8 + idx * 0.2;
  const relS = Math.round((relA + relB) * 10) / 10;
  const q2Correct = `$${fmtNum(relS, 1)}\\%$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Một học sinh đo chiều dài $a$ và chiều rộng $b$ của một tấm bảng với sai số tỉ đối lần lượt là $\\delta a = ${fmtNum(relA, 1)}\\%$ và $\\delta b = ${fmtNum(relB, 1)}\\%$. Sai số tỉ đối $\\delta S$ khi tính gián tiếp diện tích $S = a\\cdot b$ là:`,
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [
        `$${fmtNum(Math.abs(relA - relB), 1)}\\%$`,
        `$${fmtNum(relA * relB, 2)}\\%$`,
        `$${fmtNum((relA + relB) / 2, 2)}\\%$`,
      ],
      ['$5\\%$', '$6{,}5\\%$', '$10\\%$']
    ),
    rotateSeed: idx + 1,
    explanation: `Theo quy tắc sai số phép đo gián tiếp của tích $S = a\\cdot b$, sai số tỉ đối bằng tổng các sai số tỉ đối thành phần: $\\delta S = \\delta a + \\delta b = ${fmtNum(relA, 1)}\\% + ${fmtNum(relB, 1)}\\% = ${fmtNum(relS, 1)}\\%$.`,
  });

  // Q3 (C1): Indirect error of cube volume V = a^3
  const sideCube = 10 + idx * 2;
  const dSide = 0.1 + (idx % 2) * 0.1;
  const relSidePct = (dSide / sideCube) * 100;
  const relVolPct = Math.round(3 * relSidePct * 100) / 100;
  const q3Correct = `$${fmtNum(relVolPct, 2)}\\%$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'van-dung',
    prompt: `Đo cạnh của một khối lập phương được kết quả $a = ${sideCube} \\pm ${fmtNum(dSide, 1)}\\text{ (cm)}$. Sai số tỉ đối của phép đo gián tiếp thể tích $V = a^3$ là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [
        `$${fmtNum(relSidePct, 2)}\\%$`,
        `$${fmtNum(relVolPct * 2, 2)}\\%$`,
        `$${fmtNum(dSide * 3, 2)}\\%$`,
      ],
      ['$0{,}5\\%$', '$8\\%$', '$12\\%$']
    ),
    rotateSeed: idx + 2,
    explanation: `Sai số tỉ đối cạnh $\\delta a = \\dfrac{${fmtNum(dSide, 1)}}{${sideCube}}\\cdot 100\\% \\approx ${fmtNum(relSidePct, 2)}\\%$. Do $V = a^3$ nên $\\delta V = 3\\delta a \\approx ${fmtNum(relVolPct, 2)}\\%$.`,
  });

  // Q4 (C2): Rectangular track path vs displacement (walk 3 sides of rectangle!)
  const rectW = 60 + idx * 10;
  const rectL = 80 + idx * 10;
  // Walk East rectL, North rectW, West rectL -> total path = 2*rectL + rectW, net displacement = rectW!
  const q4Path = 2 * rectL + rectW;
  const q4Disp = rectW;
  const q4Correct = `$s = ${q4Path}\\text{ m},\\; d = ${q4Disp}\\text{ m}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
    difficulty: 'thong-hieu',
    prompt: `Một học sinh đi bộ theo ba cạnh của sân trường hình chữ nhật: đi thẳng về hướng Đông $${rectL}\\text{ m}$, rẽ sang hướng Bắc đi $${rectW}\\text{ m}$, rồi rẽ sang hướng Tây đi tiếp $${rectL}\\text{ m}$. Quãng đường đi được $s$ và độ lớn độ dịch chuyển $d$ của học sinh này là:`,
    correct: q4Correct,
    wrongs: [
      `$s = ${q4Disp}\\text{ m},\\; d = ${q4Path}\\text{ m}$`,
      `$s = ${q4Path}\\text{ m},\\; d = ${q4Path}\\text{ m}$`,
      `$s = ${rectL + rectW}\\text{ m},\\; d = ${rectW}\\text{ m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Tổng quãng đường $s = ${rectL} + ${rectW} + ${rectL} = ${q4Path}\\text{ m}$. Do đi sang Đông $${rectL}\\text{ m}$ rồi quay lại sang Tây $${rectL}\\text{ m}$ triệt tiêu nhau theo phương ngang, vị trí cuối chỉ lệch về phía Bắc $${rectW}\\text{ m}$ nên $d = ${q4Disp}\\text{ m}$.`,
  });

  // Q5 (C2): Average speed on 2 legs with rest stop
  const sLeg1 = 30 + idx * 10;
  const vLeg1 = 30;
  const tRest = 0.5;
  const sLeg2 = 30 + idx * 10;
  const vLeg2 = 20;
  const tTot5 = sLeg1 / vLeg1 + tRest + sLeg2 / vLeg2;
  const vAvg5 = (sLeg1 + sLeg2) / tTot5;
  const q5Correct = `$${fmtNum(vAvg5, 2)}\\text{ km/h}$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một xe máy đi quãng đường đầu dài $${sLeg1}\\text{ km}$ với tốc độ $30\\text{ km/h}$, nghỉ giữa đường $30\\text{ phút}$, rồi đi tiếp $${sLeg2}\\text{ km}$ với tốc độ $20\\text{ km/h}$. Tốc độ trung bình trên cả hành trình là:`,
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [
        `$25\\text{ km/h}$`,
        `$${fmtNum((sLeg1 + sLeg2) / (sLeg1 / vLeg1 + sLeg2 / vLeg2), 2)}\\text{ km/h}$`,
        `$${fmtNum(vAvg5 + 4, 2)}\\text{ km/h}$`,
      ],
      ['$18\\text{ km/h}$', '$28\\text{ km/h}$', '$35\\text{ km/h}$']
    ),
    rotateSeed: idx,
    explanation: `Thời gian đi đoạn 1 là $${fmtNum(sLeg1 / vLeg1, 2)}\\text{ h}$, nghỉ $0{,}5\\text{ h}$, đi đoạn 2 hết $${fmtNum(sLeg2 / vLeg2, 2)}\\text{ h}$. Tổng thời gian $t = ${fmtNum(tTot5, 2)}\\text{ h}$. Tốc độ trung bình $v_{\\text{tb}} = \\dfrac{${sLeg1 + sLeg2}}{${fmtNum(tTot5, 2)}} \\approx ${fmtNum(vAvg5, 2)}\\text{ km/h}$.`,
  });

  // Q6 (C2): Relative velocity inside moving train
  const vTrain = 15 + idx * 2; // m/s
  const vWalk = 1 + (idx % 2); // m/s
  const walkBack = idx % 2 === 1;
  const vGround = walkBack ? vTrain - vWalk : vTrain + vWalk;
  const q6Correct = `$${vGround}\\text{ m/s}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'nhan-biet',
    prompt: `Một đoàn tàu chạy thẳng đều với tốc độ $${vTrain}\\text{ m/s}$ so với mặt đất. Một hành khách đi bộ dọc theo toa tàu với tốc độ $${vWalk}\\text{ m/s}$ ${walkBack ? 'ngược chiều' : 'cùng chiều'} chuyển động của tàu. Độ lớn vận tốc của hành khách đối với mặt đất là:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [
        `$${walkBack ? vTrain + vWalk : vTrain - vWalk}\\text{ m/s}$`,
        `$${vTrain}\\text{ m/s}$`,
        `$${vWalk}\\text{ m/s}$`,
      ],
      ['$5\\text{ m/s}$', '$30\\text{ m/s}$', '$40\\text{ m/s}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Áp dụng công thức cộng vận tốc: $\\vec{v}_{\\text{người/đất}} = \\vec{v}_{\\text{người/tàu}} + \\vec{v}_{\\text{tàu/đất}}$. Vì ${walkBack ? 'ngược chiều' : 'cùng chiều'} nên $v = ${vTrain} ${walkBack ? '-' : '+'} ${vWalk} = ${vGround}\\text{ m/s}$.`,
  });

  // Q7 (C2): Train passing a bridge
  const lTrain = 120 + idx * 20;
  const lBridge = 280 + idx * 30;
  const vTrainMs = 20; // m/s
  const tBridge = (lTrain + lBridge) / vTrainMs;
  const q7Correct = `$${fmtNum(tBridge, 1)}\\text{ s}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một đoàn tàu dài $${lTrain}\\text{ m}$ chạy thẳng đều với tốc độ $20\\text{ m/s}$ đi qua một cây cầu dài $${lBridge}\\text{ m}$. Thời gian kể từ lúc đầu tàu bắt đầu lên cầu đến khi toa cuối cùng rời khỏi cầu là:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [
        `$${fmtNum(lBridge / vTrainMs, 1)}\\text{ s}$`,
        `$${fmtNum(lTrain / vTrainMs, 1)}\\text{ s}$`,
        `$${fmtNum((lBridge - lTrain) / vTrainMs, 1)}\\text{ s}$`,
      ],
      ['$5\\text{ s}$', '$50\\text{ s}$', '$60\\text{ s}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Để toa cuối cùng rời cầu, đầu tàu phải đi hết quãng đường bằng chiều dài cầu cộng chiều dài tàu: $s = ${lTrain} + ${lBridge} = ${lTrain + lBridge}\\text{ m}$. Thời gian $t = \\dfrac{${lTrain + lBridge}}{20} = ${fmtNum(tBridge, 1)}\\text{ s}$.`,
  });

  // Q8 (C2): Graph / theory bank
  const gc = GRAPH_CONCEPT_BANK[idx];
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7–12. Đồ thị & Chuyển động biến đổi',
    difficulty: 'nhan-biet',
    prompt: gc.prompt,
    correct: gc.correct,
    wrongs: gc.wrongs,
    rotateSeed: idx + 3,
    explanation: gc.explanation,
  });

  // Q9 (C2): Trapezoidal v-t motion (accelerate 0->vMax in t1, uniform t2, stop)
  const vMax9 = 12 + idx * 2;
  const tAcc9 = 4;
  const tUni9 = 6 + idx;
  const s9 = 0.5 * vMax9 * tAcc9 + vMax9 * tUni9;
  const q9Correct = `$${s9}\\text{ m}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một xe điện xuất phát từ trạng thái đứng yên, tăng tốc đều đạt tốc độ $${vMax9}\\text{ m/s}$ sau $4\\text{ s}$, sau đó tiếp tục chạy thẳng đều thêm $${tUni9}\\text{ s}$. Tổng quãng đường xe đi được trong $${4 + tUni9}\\text{ s}$ là:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [
        `$${vMax9 * (4 + tUni9)}\\text{ m}$`,
        `$${vMax9 * tUni9}\\text{ m}$`,
        `$${0.5 * vMax9 * tAcc9}\\text{ m}$`,
      ],
      ['$300\\text{ m}$', '$350\\text{ m}$', '$400\\text{ m}$']
    ),
    rotateSeed: idx,
    explanation: `Quãng đường giai đoạn tăng tốc: $s_1 = \\dfrac{0 + ${vMax9}}{2}\\cdot 4 = ${2 * vMax9}\\text{ m}$. Quãng đường chạy đều: $s_2 = ${vMax9}\\cdot ${tUni9} = ${vMax9 * tUni9}\\text{ m}$. Tổng $s = ${s9}\\text{ m}$.`,
  });

  // Q10 (C2): Reversing direction (v0 > 0, a < 0, total time > t_stop -> total path vs displacement)
  // v0 = 8 m/s, a = -2 m/s^2 => stops at t = 4s (goes 16m forward), total time T = 6s => returns for 2s (goes 4m backward)
  // Let's parameterize v0 = 4 + idx*2, a = -2, T = (v0/2) + 2:
  // t_stop = v0/2, d_max = v0^2/4. Reverse time = 2s -> d_back = 0.5*2*4 = 4m. Total path = d_max + 4!
  const v010 = 4 + idx * 2; // 4, 6, 8, 10, 12
  const tStop10 = v010 / 2;
  const totalT10 = tStop10 + 2;
  const sFwd10 = (v010 * v010) / 4;
  const sTot10 = sFwd10 + 4;
  const q10Correct = `$${sTot10}\\text{ m}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Một viên bi lăn lên mặt phẳng nghiêng với vận tốc ban đầu $v_0 = ${v010}\\text{ m/s}$ (chọn chiều dương hướng lên dốc), chuyển động với gia tốc không đổi $a = -2\\text{ m/s}^2$. Tổng quãng đường viên bi đi được sau $t = ${totalT10}\\text{ s}$ là:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [
        `$${sFwd10 - 4}\\text{ m}$`,
        `$${sFwd10}\\text{ m}$`,
        `$${sTot10 + 8}\\text{ m}$`,
      ],
      ['$50\\text{ m}$', '$60\\text{ m}$', '$70\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Viên bi dừng lại khi $v = 0 \\Rightarrow t_1 = \\dfrac{${v010}}{2} = ${tStop10}\\text{ s}$, đi lên được $s_1 = \\dfrac{v_0^2}{2|a|} = ${sFwd10}\\text{ m}$. Trong $2\\text{ s}$ còn lại, bi trượt ngược xuống được $s_2 = \\dfrac{1}{2}\\cdot 2\\cdot 2^2 = 4\\text{ m}$. Tổng quãng đường $s = ${sFwd10} + 4 = ${sTot10}\\text{ m}$.`,
  });

  // Q11 (C2): Distance in n-th second from rest (a = 2 or 4 m/s^2)
  const a11 = 2 + (idx % 2) * 2; // 2 or 4
  const nSec = 4 + idx; // 4, 5, 6, 7, 8
  const dNth = 0.5 * a11 * (2 * nSec - 1);
  const q11Correct = `$${dNth}\\text{ m}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một vật bắt đầu chuyển động thẳng nhanh dần đều không vận tốc đầu với gia tốc $a = ${a11}\\text{ m/s}^2$. Quãng đường vật đi được trong riêng giây thứ $${nSec}$ là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [
        `$${0.5 * a11 * nSec * nSec}\\text{ m}$`,
        `$${a11 * nSec}\\text{ m}$`,
        `$${dNth + a11}\\text{ m}$`,
      ],
      ['$40\\text{ m}$', '$55\\text{ m}$', '$80\\text{ m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `$\\Delta s_{${nSec}} = s(${nSec}) - s(${nSec - 1}) = \\dfrac{1}{2}a(${nSec}^2 - ${nSec - 1}^2) = \\dfrac{1}{2}\\cdot ${a11}\\cdot ${2 * nSec - 1} = ${dNth}\\text{ m}$.`,
  });

  // Q12 (C2): Delayed-start uniform chase problem
  // Clean times: vA = 40, dt = 1.5 h -> lead = 60 km! vB = [60, 70, 80, 100, 55] -> diff = [20, 30, 40, 60, 15] -> t = [3, 2, 1.5, 1, 4] hours!
  const chaseCases = [
    { vA: 40, dt: 1.5, vB: 60, tCatch: 3 },
    { vA: 40, dt: 1.5, vB: 70, tCatch: 2 },
    { vA: 40, dt: 1.5, vB: 80, tCatch: 1.5 },
    { vA: 40, dt: 1.5, vB: 100, tCatch: 1 },
    { vA: 40, dt: 1.5, vB: 55, tCatch: 4 },
  ];
  const chC = chaseCases[idx];
  const q12Correct = `$${fmtNum(chC.tCatch, 1)}\\text{ giờ}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt: `Lúc $7\\text{ giờ}$, xe $A$ xuất phát từ bến chuyển động thẳng đều với tốc độ $${chC.vA}\\text{ km/h}$. Lúc $8\\text{ giờ }30\\text{ phút}$ (sau $1{,}5\\text{ giờ}$), xe $B$ cũng xuất phát từ bến đó đuổi theo xe $A$ với tốc độ $${chC.vB}\\text{ km/h}$. Kể từ lúc xe $B$ xuất phát, sau bao lâu thì xe $B$ đuổi kịp xe $A$?`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [
        `$${fmtNum(chC.tCatch + 1.5, 1)}\\text{ giờ}$`,
        `$${fmtNum(chC.tCatch + 0.5, 1)}\\text{ giờ}$`,
        `$${fmtNum(chC.tCatch * 2, 1)}\\text{ giờ}$`,
      ],
      ['$5\\text{ giờ}$', '$6\\text{ giờ}$', '$7\\text{ giờ}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Khi xe $B$ xuất phát, xe $A$ đã đi trước quãng đường $\\Delta s = ${chC.vA}\\cdot 1{,}5 = ${chC.vA * chC.dt}\\text{ km}$. Thời gian xe $B$ đuổi kịp là $t = \\dfrac{\\Delta s}{v_B - v_A} = \\dfrac{${chC.vA * chC.dt}}{${chC.vB} - ${chC.vA}} = ${fmtNum(chC.tCatch, 1)}\\text{ giờ}$.`,
  });

  // Q13 (C2): Reaction time + braking stopping distance
  const vBr = 20; // m/s
  const tReact = 0.5 + idx * 0.1; // s
  const sReact = vBr * tReact;
  const sTotBr = sReact + 40;
  const q13Correct = `$${fmtNum(sTotBr, 1)}\\text{ m}$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Một tài xế lái xe với tốc độ $20\\text{ m/s}$ nhìn thấy chướng ngại vật. Từ lúc thấy đến khi bắt đầu đạp phanh mất thời gian phản xạ $${fmtNum(tReact, 1)}\\text{ s}$ (xe vẫn chạy đều); sau đó xe phanh chậm dần đều với độ lớn gia tốc $5\\text{ m/s}^2$ cho đến khi dừng hẳn. Tổng quãng đường xe đi được kể từ lúc tài xế nhìn thấy chướng ngại vật là:`,
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [`$40\\text{ m}$`, `$${fmtNum(sReact, 1)}\\text{ m}$`, `$${fmtNum(sTotBr + 20, 1)}\\text{ m}$`],
      ['$30\\text{ m}$', '$60\\text{ m}$', '$80\\text{ m}$']
    ),
    rotateSeed: idx,
    explanation: `Trong thời gian phản xạ, xe đi thêm $s_1 = 20\\cdot ${fmtNum(tReact, 1)} = ${fmtNum(sReact, 1)}\\text{ m}$. Quãng đường hãm phanh $s_2 = \\dfrac{20^2}{2\\cdot 5} = 40\\text{ m}$. Tổng quãng đường là $${fmtNum(sTotBr, 1)}\\text{ m}$.`,
  });

  // Q14 (C2): Free fall time ratio from heights h1, h2
  const rTimes = [2, 3, 4, 5, 3];
  const hRatio = rTimes[idx] * rTimes[idx];
  const hBase14 = 10 + idx * 5;
  const q14Correct = `$${rTimes[idx]}$ lần`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Thả rơi tự do hai vật tại cùng một nơi lần lượt từ độ cao $h_1 = ${hRatio * hBase14}\\text{ m}$ và $h_2 = ${hBase14}\\text{ m}$. Thời gian rơi của vật thứ nhất dài gấp bao nhiêu lần thời gian rơi của vật thứ hai?`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [`$${hRatio}$ lần`, `$${rTimes[idx] * 2}$ lần`, `$${rTimes[idx] + 1}$ lần`],
      ['$6$ lần', '$8$ lần', '$10$ lần']
    ),
    rotateSeed: idx + 1,
    explanation: `Vì $t = \\sqrt{\\dfrac{2h}{g}}$ nên $\\dfrac{t_1}{t_2} = \\sqrt{\\dfrac{h_1}{h_2}} = \\sqrt{${hRatio}} = ${rTimes[idx]}$ lần.`,
  });

  // Q15 (C2): Free fall distance in last 1 second -> find total height
  // d_last = 0.5*g*(2t - 1). Let g = 10, t = 3, 4, 5, 6, 7 -> d_last = 25, 35, 45, 55, 65 -> h = 45, 80, 125, 180, 245 m
  const t15 = 3 + idx;
  const dLast15 = 5 * (2 * t15 - 1);
  const h15 = 5 * t15 * t15;
  const q15Correct = `$${h15}\\text{ m}$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung',
    prompt: `Một vật rơi tự do tại nơi có $g = 10\\text{ m/s}^2$. Biết quãng đường vật rơi được trong giây cuối cùng trước khi chạm đất là $${dLast15}\\text{ m}$. Độ cao nơi thả vật bằng:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [
        `$${5 * (t15 - 1) * (t15 - 1)}\\text{ m}$`,
        `$${5 * (t15 + 1) * (t15 + 1)}\\text{ m}$`,
        `$${dLast15 * 2}\\text{ m}$`,
      ],
      ['$20\\text{ m}$', '$90\\text{ m}$', '$300\\text{ m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Quãng đường rơi trong giây cuối thứ $t$: $\\Delta h = 5t^2 - 5(t-1)^2 = 5(2t - 1) = ${dLast15} \\Rightarrow 2t - 1 = ${2 * t15 - 1} \\Rightarrow t = ${t15}\\text{ s}$. Độ cao thả vật $h = 5\\cdot ${t15}^2 = ${h15}\\text{ m}$.`,
  });

  // Q16 (C2): Vertical throw DOWNWARD with initial velocity v0 > 0
  // v0 = 10 m/s, t = 2 + idx*0.5? Use t = 2s, h = v0*t + 0.5*g*t^2:
  // v0 = 5 + idx*3, g = 10, t = 2s -> h = 2*v0 + 20, v_final = v0 + 20!
  const vDown0 = 5 + idx * 3;
  const tDown = 2;
  const hDown = vDown0 * tDown + 0.5 * 10 * tDown * tDown;
  const q16Correct = `$${hDown}\\text{ m}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do & Chuyển động biến đổi',
    difficulty: 'thong-hieu',
    prompt: `Từ đỉnh một tòa tháp, người ta ném thẳng đứng xuống dưới một hòn sỏi với tốc độ ban đầu $v_0 = ${vDown0}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Sau $2\\text{ s}$, hòn sỏi đi được quãng đường bao nhiêu (bỏ qua sức cản không khí)?`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [`$20\\text{ m}$`, `$${vDown0 * 2}\\text{ m}$`, `$${hDown + 10}\\text{ m}$`],
      ['$15\\text{ m}$', '$25\\text{ m}$', '$60\\text{ m}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Áp dụng công thức chuyển động thẳng nhanh dần đều hướng xuống: $h = v_0 t + \\dfrac{1}{2}gt^2 = ${vDown0}\\cdot 2 + \\dfrac{1}{2}\\cdot 10\\cdot 2^2 = ${hDown}\\text{ m}$.`,
  });

  // Q17 (C2): Horizontal projectile clearing a wall!
  // Launched from H = 45 m. At horizontal distance d = 24 + idx*4 m, wall height is h_wall = 25 m (must drop <= 20 m -> t_wall <= 2s -> v0 >= d / 2)!
  const dWall = 24 + idx * 4;
  const minVWall = dWall / 2;
  const q17Correct = `$${minVWall}\\text{ m/s}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Từ sân thượng cao $H = 45\\text{ m}$, một quả bóng được ném theo phương ngang hướng về một bức tường cao $h = 25\\text{ m}$ đặt cách chân tòa nhà $d = ${dWall}\\text{ m}$ (lấy $g = 10\\text{ m/s}^2$). Tốc độ ném tối thiểu để quả bóng vượt qua được đỉnh bức tường là:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [
        `$${Math.round(dWall / 3)}\\text{ m/s}$`,
        `$${dWall}\\text{ m/s}$`,
        `$${minVWall / 2}\\text{ m/s}$`,
      ],
      ['$5\\text{ m/s}$', '$30\\text{ m/s}$', '$35\\text{ m/s}$']
    ),
    rotateSeed: idx,
    explanation: `Để bóng vượt qua tường ở độ cao $25\\text{ m}$, độ hạ độ cao tối đa khi bay đến tường là $\\Delta y = 45 - 25 = 20\\text{ m}$, ứng với thời gian tối đa $t = \\sqrt{\\dfrac{2\\cdot 20}{10}} = 2\\text{ s}$. Do đó $v_0 \\ge \\dfrac{d}{t} = \\dfrac{${dWall}}{2} = ${minVWall}\\text{ m/s}$.`,
  });

  // Q18 (C2): Oblique projectile max height H_max = v0^2 sin^2(alpha) / (2g)
  // alpha = 30° -> sin 30 = 0.5 -> H_max = v0^2 / 80. Choose v0 = 20, 40? Let's pick angle 60° or 30° with clean numbers:
  // v0 = 20 -> 400/80 = 5m; v0 = 40 -> 20m. Better: v0 = [20, 40, 20, 40, 60] alternating 30° and 45° (sin^2 45 = 0.5 -> H_max = v0^2 / 40)
  const obCases = [
    { v0: 20, deg: 30, hMax: 5 },
    { v0: 20, deg: 45, hMax: 10 },
    { v0: 40, deg: 30, hMax: 20 },
    { v0: 40, deg: 45, hMax: 40 },
    { v0: 60, deg: 30, hMax: 45 },
  ];
  const oc = obCases[idx];
  const q18Correct = `$${oc.hMax}\\text{ m}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Một quả bóng được đá từ mặt đất lên với tốc độ ban đầu $v_0 = ${oc.v0}\\text{ m/s}$ theo phương hợp với mặt đất góc $${oc.deg}^\\circ$ (lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí). Độ cao cực đại mà quả bóng đạt được là:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [`$${oc.hMax * 2}\\text{ m}$`, `$${oc.hMax * 4}\\text{ m}$`, `$${oc.hMax + 15}\\text{ m}$`],
      ['$25\\text{ m}$', '$30\\text{ m}$', '$60\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Độ cao cực đại của chuyển động ném xiên là $H = \\dfrac{v_0^2\\sin^2\\alpha}{2g} = \\dfrac{${oc.v0}^2\\sin^2 ${oc.deg}^\\circ}{20} = ${oc.hMax}\\text{ m}$.`,
  });

  // TF1 (C1): Indirect error of rectangle area S = a * b
  const aMean = 20 + idx * 5;
  const dA = 0.2 + idx * 0.05; // wait: keep clean 1 decimal! Use table:
  const rectErrCases = [
    { a: 20, da: 0.4, b: 10, db: 0.2 }, // relA = 2%, relB = 2%, relS = 4%, S = 200, dS = 8
    { a: 25, da: 0.5, b: 20, db: 0.2 }, // relA = 2%, relB = 1%, relS = 3%, S = 500, dS = 15
    { a: 40, da: 0.4, b: 25, db: 0.5 }, // relA = 1%, relB = 2%, relS = 3%, S = 1000, dS = 30
    { a: 50, da: 0.5, b: 20, db: 0.4 }, // relA = 1%, relB = 2%, relS = 3%, S = 1000, dS = 30
    { a: 20, da: 0.2, b: 10, db: 0.3 }, // relA = 1%, relB = 3%, relS = 4%, S = 200, dS = 8
  ];
  void aMean;
  void dA;
  const rc = rectErrCases[idx];
  const rPctA = Math.round((rc.da / rc.a) * 1000) / 10;
  const rPctB = Math.round((rc.db / rc.b) * 1000) / 10;
  const rPctS = Math.round((rPctA + rPctB) * 10) / 10;
  const sMeanRect = rc.a * rc.b;
  const dSRect = Math.round((sMeanRect * rPctS) / 100);
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'van-dung',
    prompt: `Một học sinh đo chiều dài và chiều rộng của một tấm bìa hình chữ nhật thu được $a = ${rc.a} \\pm ${fmtNum(rc.da, 1)}\\text{ (cm)}$ và $b = ${rc.b} \\pm ${fmtNum(rc.db, 1)}\\text{ (cm)}$. Xét tính đúng, sai của các khẳng định về phép đo gián tiếp diện tích $S = a\\cdot b$:`,
    statements: [
      { text: `Giá trị trung bình của diện tích là $\\bar{S} = ${sMeanRect}\\text{ cm}^2$.`, isTrue: true },
      { text: `Sai số tỉ đối của chiều dài và chiều rộng lần lượt là $\\delta a = ${fmtNum(rPctA, 1)}\\%$ và $\\delta b = ${fmtNum(rPctB, 1)}\\%$.`, isTrue: true },
      { text: `Sai số tỉ đối của diện tích là $\\delta S = ${fmtNum(rPctS, 1)}\\%$.`, isTrue: true },
      { text: `Sai số tuyệt đối của diện tích $\\Delta S$ được tính bằng tích $\\Delta a \\cdot \\Delta b = ${fmtNum(rc.da * rc.db, 2)}\\text{ cm}^2$.`, isTrue: false },
    ],
    explanation: `$\\bar{S} = ${rc.a}\\cdot ${rc.b} = ${sMeanRect}\\text{ cm}^2$; $\\delta S = \\delta a + \\delta b = ${fmtNum(rPctS, 1)}\\%$. Sai số tuyệt đối phải tính qua $\\Delta S = \\bar{S}\\cdot \\delta S = ${dSRect}\\text{ cm}^2$, không lấy $\\Delta a\\cdot \\Delta b$ (ý d sai).`,
  });

  // TF2 (C2): Piecewise 3-stage v-t motion (accelerate, cruise, brake)
  const vCruise = 12 + idx * 3; // 12, 15, 18, 21, 24 m/s
  const tStage1 = 3;
  const tStage2 = 5;
  const tStage3 = 3;
  const aStage1 = vCruise / tStage1;
  const sStage1 = 0.5 * vCruise * tStage1;
  const sStage2 = vCruise * tStage2;
  const sStage3 = 0.5 * vCruise * tStage3;
  const sTotalTf2 = sStage1 + sStage2 + sStage3;
  const vAvgTf2 = Math.round((sTotalTf2 / (tStage1 + tStage2 + tStage3)) * 100) / 100;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7–9. Đồ thị v-t và chuyển động biến đổi',
    difficulty: 'van-dung',
    prompt: `Một tàu điện chạy giữa hai ga liên tiếp theo ba giai đoạn nối tiếp nhau trên đường thẳng: giai đoạn $1$ tăng tốc đều từ $0$ lên $${vCruise}\\text{ m/s}$ trong $3\\text{ s}$; giai đoạn $2$ chạy đều với tốc độ $${vCruise}\\text{ m/s}$ trong $5\\text{ s}$; giai đoạn $3$ hãm phanh chậm dần đều về $0$ trong $3\\text{ s}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Gia tốc của tàu trong giai đoạn $1$ có độ lớn $${aStage1}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Gia tốc của tàu trong giai đoạn $2$ bằng $0$.`, isTrue: true },
      { text: `Tổng quãng đường giữa hai ga là $${sTotalTf2}\\text{ m}$.`, isTrue: true },
      { text: `Tốc độ trung bình của tàu trong cả $11\\text{ s}$ đúng bằng $${vCruise}\\text{ m/s}$.`, isTrue: false },
    ],
    explanation: `Giai đoạn 1: $a_1 = \\dfrac{${vCruise}}{3} = ${aStage1}\\text{ m/s}^2$, $s_1 = ${fmtNum(sStage1, 1)}\\text{ m}$. Giai đoạn 2: $s_2 = ${sStage2}\\text{ m}$. Giai đoạn 3: $s_3 = ${fmtNum(sStage3, 1)}\\text{ m}$. Tổng $s = ${sTotalTf2}\\text{ m}$, suy ra $v_{\\text{tb}} = \\dfrac{${sTotalTf2}}{11} \\approx ${fmtNum(vAvgTf2, 2)}\\text{ m/s} < ${vCruise}\\text{ m/s}$ (ý d sai).`,
  });

  // TF3 (C2): Straight-line reversing motion (v0 > 0, a < 0)
  // v0 = 8 + idx*2, a = -2 -> stops at t0 = 4 + idx, max coordinate dMax = v0^2 / 4, returns to start at 2*t0
  const v0Rev = 8 + idx * 2;
  const tStopRev = v0Rev / 2;
  const dMaxRev = (v0Rev * v0Rev) / 4;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4 & 9. Độ dịch chuyển và chuyển động biến đổi',
    difficulty: 'van-dung',
    prompt: `Một quả bóng lăn lên một máng nghiêng thẳng từ điểm $O$ (chọn $O$ làm gốc, chiều dương hướng lên) với vận tốc ban đầu $v_0 = ${v0Rev}\\text{ m/s}$ và gia tốc không đổi $a = -2\\text{ m/s}^2$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thời gian để quả bóng đi lên đến điểm cao nhất (dừng tức thời) là $${tStopRev}\\text{ s}$.`, isTrue: true },
      { text: `Độ dịch chuyển cực đại của quả bóng so với điểm $O$ là $${dMaxRev}\\text{ m}$.`, isTrue: true },
      { text: `Tại thời điểm $t = ${2 * tStopRev}\\text{ s}$, quả bóng quay trở lại đúng điểm $O$.`, isTrue: true },
      { text: `Sau $t = ${2 * tStopRev}\\text{ s}$, quãng đường bóng đi được bằng $0\\text{ m}$.`, isTrue: false }, // 2 * dMaxRev!
    ],
    explanation: `Bóng dừng ở đỉnh dốc lúc $t = ${tStopRev}\\text{ s}$ sau khi đi lên $${dMaxRev}\\text{ m}$. Lúc $t = ${2 * tStopRev}\\text{ s}$, độ dịch chuyển $d = ${v0Rev}\\cdot ${2 * tStopRev} - \\dfrac{1}{2}\\cdot 2\\cdot (${2 * tStopRev})^2 = 0\\text{ m}$ (về lại $O$), nhưng tổng quãng đường đã lăn lên và xuống là $2\\cdot ${dMaxRev} = ${2 * dMaxRev}\\text{ m}$ (ý d sai).`,
  });

  // TF4 (C2): Oblique projectile from ground at 30° (sin 30 = 0.5, cos 30 = sqrt(3)/2)
  const obV0 = 20 + idx * 20; // 20, 40, 60, 80, 100 -> v0y = 10, 20, 30, 40, 50 m/s!
  const obVy = obV0 / 2;
  const obTFlight = (2 * obVy) / 10; // 2, 4, 6, 8, 10 s!
  const obHMax = (obVy * obVy) / 20; // 5, 20, 45, 80, 125 m!
  const obRangeCoef = (obV0 * obTFlight) / 2; // Range = obRangeCoef * sqrt(3)
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Một vật được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = ${obV0}\\text{ m/s}$ theo phương hợp với mặt đất ngang một góc $\\alpha = 30^\\circ$. Lấy $g = 10\\text{ m/s}^2$ và bỏ qua sức cản không khí. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thành phần vận tốc ban đầu theo phương thẳng đứng là $v_{0y} = ${obVy}\\text{ m/s}$.`, isTrue: true },
      { text: `Thời gian chuyển động của vật trong không khí là $${obTFlight}\\text{ s}$.`, isTrue: true },
      { text: `Độ cao cực đại của vật đạt được là $${obHMax}\\text{ m}$.`, isTrue: true },
      { text: `Tầm xa của vật theo phương ngang bằng $${obV0 * obTFlight}\\text{ m}$.`, isTrue: false }, // obRangeCoef * sqrt(3)
    ],
    explanation: `$v_{0y} = ${obV0}\\sin 30^\\circ = ${obVy}\\text{ m/s}$; thời gian bay $t = \\dfrac{2v_{0y}}{g} = ${obTFlight}\\text{ s}$; độ cao cực đại $H = \\dfrac{v_{0y}^2}{2g} = ${obHMax}\\text{ m}$. Tầm xa $L = (v_0\\cos 30^\\circ)\\cdot t = ${obRangeCoef}\\sqrt{3}\\text{ m}$ (ý d sai).`,
  });

  // Short 1 (C1): Speed indirect relative error delta v = delta s + delta t (%)
  // s = 50 ± 0.5 m (1%), t = 10 ± 0.2 s (2%) -> delta v = 3%
  const sShort1 = 50 + idx * 10;
  const dShort1 = sShort1 * 0.01; // 1%
  const tShort1 = 10 + idx * 5;
  const dtShort1 = tShort1 * (0.02 + idx * 0.005); // 2%, 2.5%, ...
  const pctS1 = 1 + (2 + idx * 0.5);
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Một học sinh đo quãng đường và thời gian chuyển động thẳng đều được $s = ${sShort1} \\pm ${fmtNum(dShort1, 2)}\\text{ (m)}$ và $t = ${tShort1} \\pm ${fmtNum(dtShort1, 2)}\\text{ (s)}$. Tính sai số tỉ đối $\\delta v$ của tốc độ trung bình $v = s/t$ theo đơn vị phần trăm ($\\%$).`,
    value: Math.round(pctS1 * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.05,
    unit: '%',
    explanation: `$\\delta s = \\dfrac{${fmtNum(dShort1, 2)}}{${sShort1}}\\cdot 100\\% = 1\\%$; $\\delta t = \\dfrac{${fmtNum(dtShort1, 2)}}{${tShort1}}\\cdot 100\\% = ${fmtNum(2 + idx * 0.5, 1)}\\%$. Sai số tỉ đối $\\delta v = \\delta s + \\delta t = ${fmtNum(pctS1, 1)}\\%$.`,
  });

  // Short 2 (C2): Speed of a train crossing two bridges / tunnels of different lengths
  // Better: Train length L = 150 + idx*25 m passes tunnel 450 + idx*25 m in 30 s -> v = (L + Tunnel)/30!
  const lTrainS2 = 150 + idx * 25;
  const lTunnelS2 = 450 + idx * 35;
  const tPassS2 = 30;
  const vTrainS2 = (lTrainS2 + lTunnelS2) / tPassS2;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một đoàn tàu dài $${lTrainS2}\\text{ m}$ chuyển động thẳng đều đi xuyên qua một đường hầm dài $${lTunnelS2}\\text{ m}$ hết tổng thời gian $30\\text{ s}$ (tính từ lúc đầu tàu vào hầm đến lúc toa cuối cùng ra khỏi hầm). Tính tốc độ của đoàn tàu theo đơn vị $\\text{m/s}$.`,
    value: Math.round(vTrainS2 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'm/s',
    explanation: `Tổng quãng đường đầu tàu đi được là $s = ${lTrainS2} + ${lTunnelS2} = ${lTrainS2 + lTunnelS2}\\text{ m}$, nên tốc độ $v = \\dfrac{${lTrainS2 + lTunnelS2}}{30} = ${fmtNum(vTrainS2, 2)}\\text{ m/s}$.`,
  });

  // Short 3 (C2): Vertical separation between two water drops falling 1 s apart
  // First drop released at t=0, second drop at t=1s. Find distance between them at t = (3 + idx) s after first drop!
  const tDrop = 3 + idx; // 3, 4, 5, 6, 7 s
  const hDrop1 = 5 * tDrop * tDrop;
  const hDrop2 = 5 * (tDrop - 1) * (tDrop - 1);
  const gapDrops = hDrop1 - hDrop2;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung',
    prompt: `Từ mái nhà cao tầng, hai giọt nước rơi tự do liên tiếp cách nhau $1\\text{ s}$ tại nơi có $g = 10\\text{ m/s}^2$ (coi tốc độ đầu bằng $0$ và bỏ qua sức cản không khí). Tại thời điểm $t = ${tDrop}\\text{ s}$ kể từ lúc giọt thứ nhất bắt đầu rơi, khoảng cách giữa hai giọt nước là bao nhiêu mét?`,
    value: gapDrops,
    maxDecimals: 0,
    unit: 'm',
    explanation: `Giọt 1 đã rơi $t_1 = ${tDrop}\\text{ s}$ được $h_1 = 5\\cdot ${tDrop}^2 = ${hDrop1}\\text{ m}$. Giọt 2 đã rơi $t_2 = ${tDrop - 1}\\text{ s}$ được $h_2 = 5\\cdot ${tDrop - 1}^2 = ${hDrop2}\\text{ m}$. Khoảng cách là $\\Delta h = ${hDrop1} - ${hDrop2} = ${gapDrops}\\text{ m}$.`,
  });

  // Short 4 (C2): Time for two uniformly moving trains to meet moving towards each other
  const dTrains = 180 + idx * 30; // km
  const vTrainA = 50 + idx * 5;
  const vTrainB = 40 + idx * 5;
  const tMeet4 = dTrains / (vTrainA + vTrainB);
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'nhan-biet',
    prompt: `Hai ga đường sắt $A$ và $B$ cách nhau $${dTrains}\\text{ km}$. Cùng lúc, hai đoàn tàu xuất phát từ $A$ và $B$ chạy thẳng đều ngược chiều nhau hướng về phía nhau với tốc độ lần lượt là $${vTrainA}\\text{ km/h}$ và $${vTrainB}\\text{ km/h}$. Sau bao nhiêu giờ thì hai tàu gặp nhau?`,
    value: Math.round(tMeet4 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'giờ',
    explanation: `Hai xe đi ngược chiều lại gần nhau nên tốc độ lại gần bằng $v_A + v_B = ${vTrainA + vTrainB}\\text{ km/h}$. Thời gian gặp nhau $t = \\dfrac{${dTrains}}{${vTrainA + vTrainB}} = ${fmtNum(tMeet4, 2)}\\text{ giờ}$.`,
  });

  // Short 5 (C2): Vertical upward throw: time to return or max height? Wait: let's ask time spent ABOVE height h_cut!
  // Or ask height after t = 2s when thrown up with v0 = 25 + idx*5 m/s! (h = v0*t - 0.5*g*t^2) -> simple & crystal clear!
  const vUp0 = 25 + idx * 5; // 25, 30, 35, 40, 45
  const hAt2s = vUp0 * 2 - 0.5 * 10 * 4;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9 & 10. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một vật được ném thẳng đứng từ mặt đất hướng lên trên với tốc độ ban đầu $v_0 = ${vUp0}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Ở thời điểm $t = 2\\text{ s}$ sau khi ném, độ cao của vật so với mặt đất bằng bao nhiêu mét?`,
    value: hAt2s,
    maxDecimals: 0,
    unit: 'm',
    explanation: `Trong quá trình chuyển động lên trên, vật chậm dần đều với $a = -g = -10\\text{ m/s}^2$. Độ cao tại $t = 2\\text{ s}$ là $h = ${vUp0}\\cdot 2 - \\dfrac{1}{2}\\cdot 10\\cdot 2^2 = ${hAt2s}\\text{ m}$.`,
  });

  // Short 6 (C2): Horizontal throw from height H hitting target at horizontal distance L -> find speed just before impact!
  // Or find H given v0 and L! Let v0 = 10 + idx*5, L = 30 + idx*15 (so t = 3s! -> H = 0.5*10*3^2 = 45m? Always 45 if ratio=3! Vary ratio t = 2, 3, 4, 2.5, 3.5 -> H = 20, 45, 80, 31.25, 61.25!).
  const tFlight6 = [2, 3, 4, 2.5, 3.5][idx];
  const v06 = 12 + idx * 4;
  const l6 = v06 * tFlight6;
  const h6 = 0.5 * 10 * tFlight6 * tFlight6;
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Một máy bay cứu trợ bay ngang ở độ cao $H$ không đổi với tốc độ $v_0 = ${v06}\\text{ m/s}$ thả một gói hàng (tốc độ đầu của gói hàng bằng tốc độ máy bay). Gói hàng chạm đất tại vị trí cách điểm thả theo phương ngang một khoảng $L = ${fmtNum(l6, 1)}\\text{ m}$. Lấy $g = 10\\text{ m/s}^2$ và bỏ qua sức cản không khí, tính độ cao $H$ của máy bay (đơn vị mét).`,
    value: Math.round(h6 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.05,
    unit: 'm',
    explanation: `Thời gian rơi $t = \\dfrac{L}{v_0} = \\dfrac{${fmtNum(l6, 1)}}{${v06}} = ${fmtNum(tFlight6, 1)}\\text{ s}$. Độ cao máy bay là $H = \\dfrac{1}{2}gt^2 = 5\\cdot (${fmtNum(tFlight6, 1)})^2 = ${fmtNum(h6, 2)}\\text{ m}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 1101
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 1151),
  ];

  return {
    id: examId,
    code: `VATLI10-GK1-${num}`,
    title: EXAM_TITLES[idx],
    subject: 'vat-li',
    term: 'gk1',
    category: 'ly-gk1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2'],
    sourceNote: 'Bộ đề mở rộng đa dạng hóa (ThuVienHocLieu, VietJack & SGK KNTT Vật lí 10, Ch.I–II).',
    questions,
  };
});
