import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, uniqueWrongs } from './helpers';

const EXTRA_TITLES = [
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 11 (THPT Gia Bình số 1 – Bắc Ninh)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 12 (THPT số 1 Lê Hồng Phong – Đắk Lắk)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 13 (THPT Nguyễn Trãi – Đà Nẵng)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 14 (THPT Edison – Thái Nguyên)',
  'Đề thi Giữa HK1 Vật lí 10 — Đề số 15 (Ôn tập Chương I–II Form 2025 – Google Drive)',
];

const CH1_NEW_THEORY = [
  {
    prompt: 'Trong thí nghiệm đo tốc độ trung bình của viên bi bằng thước thẳng và đồng hồ đo thời gian, tốc độ $v = \\dfrac{s}{t}$ được gọi là phép đo gì?',
    correct: 'Phép đo gián tiếp.',
    wrongs: [
      'Phép đo trực tiếp.',
      'Phép đo định tính không cần dụng cụ.',
      'Phép đo tuyệt đối không có sai số.',
    ] as [string, string, string],
    explanation: 'Tốc độ $v$ được tính thông qua công thức từ hai đại lượng đo trực tiếp là quãng đường $s$ và thời gian $t$, nên đây là phép đo gián tiếp.',
  },
  {
    prompt: 'Khi phát hiện dây dẫn điện trong phòng thí nghiệm Vật lí bị hở vỏ cách điện, học sinh cần xử lí như thế nào?',
    correct: 'Ngắt nguồn điện ngay và báo cho giáo viên phụ trách phòng thí nghiệm.',
    wrongs: [
      'Dùng tay không giữ chặt đoạn dây hở để tiếp tục thí nghiệm.',
      'Đổ nước lên dây để làm mát chỗ hở.',
      'Tự ý dùng kéo cắt dây khi nguồn điện vẫn đang bật.',
    ] as [string, string, string],
    explanation: 'Quy tắc an toàn phòng thực hành yêu cầu ngắt nguồn điện ngay và báo giáo viên khi thấy thiết bị hư hỏng hoặc hở điện.',
  },
  {
    prompt: 'Trong công thức xác định gia tốc rơi tự do $g = \\dfrac{2h}{t^2}$, sai số tỉ đối của $g$ được tính theo sai số tỉ đối của $h$ và $t$ là:',
    correct: '$\\delta g = \\delta h + 2\\delta t$',
    wrongs: [
      '$\\delta g = \\delta h + \\delta t$',
      '$\\delta g = 2\\delta h + \\delta t$',
      '$\\delta g = \\dfrac{\\delta h}{2} + \\delta t$',
    ] as [string, string, string],
    explanation: 'Theo quy tắc tính sai số phép đo gián tiếp dạng tích/thương lũy thừa: $\\delta g = \\delta h + 2\\delta t$.',
  },
  {
    prompt: 'Để đo tốc độ tức thời của một xe trượt đi qua một vị trí cố định trên đệm khí bằng cổng quang điện, người ta chọn chế độ nào trên đồng hồ hiện số?',
    correct: 'Chế độ đo thời gian tấm chắn sáng đi qua một cổng quang điện ($A$ hoặc $B$).',
    wrongs: [
      'Chế độ đếm số lần vật nảy trên mặt bàn.',
      'Chế độ đo nhiệt độ môi trường xung quanh.',
      'Chế độ giữ nguyên số $0$ trên màn hình.',
    ] as [string, string, string],
    explanation: 'Khi tấm chắn sáng chiều rộng $\\Delta s$ nhỏ đi qua cổng quang trong thời gian $\\Delta t$, tốc độ tức thời gần đúng bằng $v \\approx \\dfrac{\\Delta s}{\\Delta t}$.',
  },
  {
    prompt: 'Một đại lượng vật lí được viết kết quả là $X = \\bar{X} \\pm \\Delta X$. Trong đó $\\bar{X}$ và $\\Delta X$ lần lượt biểu thị:',
    correct: 'Giá trị trung bình và sai số tuyệt đối của phép đo.',
    wrongs: [
      'Giá trị lớn nhất và giá trị nhỏ nhất của phép đo.',
      'Sai số tỉ đối và sai số dụng cụ.',
      'Giá trị tức thời và sai số ngẫu nhiên.',
    ] as [string, string, string],
    explanation: 'Quy ước viết kết quả phép đo là $X = \\bar{X} \\pm \\Delta X$, với $\\bar{X}$ là giá trị trung bình và $\\Delta X$ là sai số tuyệt đối.',
  },
];

export const LY_GK1_EXTRA_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const numStr = String(idx + 11).padStart(2, '0');
  const examId = `ly-gk1-${numStr}`;
  const prefix = `lgk1-${numStr}`;

  // Q1, Q2 (Ch.I)
  const t1 = CH1_NEW_THEORY[idx];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 2–3. An toàn phòng thực hành & Sai số phép đo',
    difficulty: 'nhan-biet',
    prompt: t1.prompt,
    correct: t1.correct,
    wrongs: t1.wrongs,
    rotateSeed: idx,
    explanation: t1.explanation,
  });

  // Q2 (Ch.I): Indirect relative error delta_v = delta_s + delta_t
  const dS = 1.5 + idx * 0.5; // %
  const dT = 2.0 + idx * 0.5; // %
  const dV = dS + dT;
  const q2Correct = `$${fmtNum(dV, 1)}\\%$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Trong thí nghiệm đo tốc độ $v = \\dfrac{s}{t}$, sai số tỉ đối của quãng đường là $\\delta s = ${fmtNum(dS, 1)}\\%$ và của thời gian là $\\delta t = ${fmtNum(dT, 1)}\\%$. Sai số tỉ đối $\\delta v$ của phép đo tốc độ là:`,
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [
        `$${fmtNum(Math.abs(dT - dS), 1)}\\%$`,
        `$${fmtNum(dV / 2, 1)}\\%$`,
        `$${fmtNum(dS + 2 * dT, 1)}\\%$`,
      ],
      [
        `$${fmtNum(dV + 2, 1)}\\%$`,
        `$${fmtNum(dV + 3, 1)}\\%$`,
        `$${fmtNum(dV + 4, 1)}\\%$`,
      ]
    ),
    rotateSeed: idx + 1,
    explanation: `Sai số tỉ đối của thương $v = \\dfrac{s}{t}$ là $\\delta v = \\delta s + \\delta t = ${fmtNum(dS, 1)}\\% + ${fmtNum(dT, 1)}\\% = ${fmtNum(dV, 1)}\\%$.`,
  });

  // Q3 (Ch.I): Indirect error of g = 2h/t^2 -> delta_g = delta_h + 2*delta_t
  const dh3 = 1;
  const dt3 = 1 + idx * 0.5;
  const dg3 = dh3 + 2 * dt3;
  const q3Correct = `$${fmtNum(dg3, 1)}\\%$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Khi đo gia tốc rơi tự do theo công thức $g = \\dfrac{2h}{t^2}$, học sinh thu được $\\delta h = ${dh3}\\%$ và $\\delta t = ${fmtNum(dt3, 1)}\\%$. Sai số tỉ đối của $g$ là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${fmtNum(dh3 + dt3, 1)}\\%$`, `$${fmtNum(2 * dh3 + dt3, 1)}\\%$`, `$${fmtNum(dg3 + 2, 1)}\\%$`],
      [`$${fmtNum(dg3 + 3, 1)}\\%$`, `$${fmtNum(dg3 + 4, 1)}\\%$`, `$${fmtNum(dg3 + 5, 1)}\\%$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Vì $g = 2h\\cdot t^{-2}$ nên $\\delta g = \\delta h + 2\\delta t = ${dh3}\\% + 2\\cdot ${fmtNum(dt3, 1)}\\% = ${fmtNum(dg3, 1)}\\%$.`,
  });

  // Q4 (Ch.II): Round-trip or rectangular path displacement
  const rectA = 30 + idx * 10;
  const rectB = 40 + idx * 10;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
    difficulty: 'nhan-biet',
    prompt: `Một vận động viên chạy hết một vòng khép kín quanh sân hình chữ nhật có chiều dài $${rectB}\\text{ m}$ và chiều rộng $${rectA}\\text{ m}$. Quãng đường đi được $s$ và độ lớn độ dịch chuyển $d$ của người đó khi về lại vạch xuất phát là:`,
    correct: `$s = ${2 * (rectA + rectB)}\\text{ m},\\; d = 0\\text{ m}$`,
    wrongs: [
      `$s = 0\\text{ m},\\; d = ${2 * (rectA + rectB)}\\text{ m}$`,
      `$s = ${rectA + rectB}\\text{ m},\\; d = ${rectA + rectB}\\text{ m}$`,
      `$s = ${2 * (rectA + rectB)}\\text{ m},\\; d = ${2 * (rectA + rectB)}\\text{ m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Chạy hết $1$ vòng chu vi là $s = 2(${rectA} + ${rectB}) = ${2 * (rectA + rectB)}\\text{ m}$. Vì điểm đầu và điểm cuối trùng nhau nên độ dịch chuyển $d = 0$.`,
  });

  // Q5 (Ch.II): Average speed over two equal distances 2*v1*v2/(v1+v2)
  const vPairList = [
    { v1: 30, v2: 60, avg: 40 },
    { v1: 40, v2: 60, avg: 48 },
    { v1: 20, v2: 30, avg: 24 },
    { v1: 30, v2: 45, avg: 36 },
    { v1: 20, v2: 60, avg: 30 },
  ];
  const vp = vPairList[idx];
  const q5Correct = `$${vp.avg}\\text{ km/h}$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một xe máy đi nửa quãng đường đầu với tốc độ không đổi $${vp.v1}\\text{ km/h}$ và nửa quãng đường sau với tốc độ không đổi $${vp.v2}\\text{ km/h}$. Tốc độ trung bình của xe máy trên cả quãng đường là:`,
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [`$${(vp.v1 + vp.v2) / 2}\\text{ km/h}$`, `$${vp.v1 + 5}\\text{ km/h}$`, `$${vp.v2 - 5}\\text{ km/h}$`],
      [`$${vp.avg + 6}\\text{ km/h}$`, `$${vp.avg - 4}\\text{ km/h}$`, `$${vp.avg + 10}\\text{ km/h}$`]
    ),
    rotateSeed: idx,
    explanation: `Với hai nửa quãng đường bằng nhau: $v_{\\text{tb}} = \\dfrac{2v_1 v_2}{v_1 + v_2} = \\dfrac{2\\cdot ${vp.v1}\\cdot ${vp.v2}}{${vp.v1} + ${vp.v2}} = ${vp.avg}\\text{ km/h}$.`,
  });

  // Q6 (Ch.II): Average speed over two equal time intervals (v1 + v2) / 2
  const tAvg = (vp.v1 + vp.v2) / 2;
  const q6Correct = `$${tAvg}\\text{ km/h}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'nhan-biet',
    prompt: `Một ô tô chạy trong nửa thời gian đầu với tốc độ $${vp.v1}\\text{ km/h}$ và nửa thời gian còn lại với tốc độ $${vp.v2}\\text{ km/h}$. Tốc độ trung bình trên cả hành trình là:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${vp.avg}\\text{ km/h}$`, `$${vp.v1}\\text{ km/h}$`, `$${vp.v2}\\text{ km/h}$`],
      [`$${tAvg + 4}\\text{ km/h}$`, `$${tAvg - 4}\\text{ km/h}$`, `$${tAvg + 8}\\text{ km/h}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Với hai nửa thời gian bằng nhau: $v_{\\text{tb}} = \\dfrac{v_1 + v_2}{2} = \\dfrac{${vp.v1} + ${vp.v2}}{2} = ${tAvg}\\text{ km/h}$.`,
  });

  // Q7 (Ch.II): Meeting time of two vehicles moving towards each other
  const tMeet7 = 2 + (idx % 3); // 2h, 3h, 4h
  const vaReal = 40 + idx * 5;
  const vbReal = 20 + idx * 5;
  const distReal = (vaReal + vbReal) * tMeet7;
  const q7Correct = `$${tMeet7}\\text{ giờ}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
    difficulty: 'thong-hieu',
    prompt: `Hai ô tô xuất phát cùng lúc từ hai điểm $A$ và $B$ cách nhau $${distReal}\\text{ km}$, chuyển động thẳng đều ngược chiều để gặp nhau với tốc độ lần lượt là $${vaReal}\\text{ km/h}$ và $${vbReal}\\text{ km/h}$. Thời gian từ lúc xuất phát đến khi hai xe gặp nhau là:`,
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$${tMeet7 + 1}\\text{ giờ}$`, `$${tMeet7 + 2}\\text{ giờ}$`, `$${fmtNum(distReal / vaReal, 1)}\\text{ giờ}$`],
      [`$${tMeet7 + 3}\\text{ giờ}$`, `$${tMeet7 + 4}\\text{ giờ}$`, `$${tMeet7 - 1}\\text{ giờ}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Khi hai xe chuyển động ngược chiều gặp nhau: $s_A + s_B = AB \\Leftrightarrow (${vaReal} + ${vbReal})t = ${distReal} \\Rightarrow t = ${tMeet7}\\text{ giờ}$.`,
  });

  // Q8 (Ch.II): Relative velocity in 1D (same direction overtaking)
  const vTrain = 50 + idx * 5;
  const vCar = 70 + idx * 5;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một xe khách chạy với tốc độ $${vCar}\\text{ km/h}$ vượt qua một đoàn tàu đang chạy cùng chiều trên đường ray song song với tốc độ $${vTrain}\\text{ km/h}$. Tốc độ của xe khách đối với đoàn tàu là:`,
    correct: `$${vCar - vTrain}\\text{ km/h}$`,
    wrongs: [`$${vCar + vTrain}\\text{ km/h}$`, `$${vCar}\\text{ km/h}$`, `$${vTrain}\\text{ km/h}$`],
    rotateSeed: idx + 3,
    explanation: `Hai vật chuyển động thẳng cùng chiều nên tốc độ tương đối bằng $|v_1 - v_2| = ${vCar} - ${vTrain} = ${vCar - vTrain}\\text{ km/h}$.`,
  });

  // Q9 (Ch.II): Acceleration from (t, v) table
  const vStart = 2 + idx;
  const aTab = 2 + (idx % 3); // 2, 3, 4
  const q9Correct = `$${aTab}\\text{ m/s}^2$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'nhan-biet',
    prompt: `Vận tốc của một xe đồ chơi chạy thẳng tăng đều theo thời gian được ghi lại: tại $t = 0\\text{ s}$ có $v = ${vStart}\\text{ m/s}$; tại $t = 2\\text{ s}$ có $v = ${vStart + 2 * aTab}\\text{ m/s}$; tại $t = 4\\text{ s}$ có $v = ${vStart + 4 * aTab}\\text{ m/s}$. Gia tốc của xe là:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${aTab * 2}\\text{ m/s}^2$`, `$${aTab + 1}\\text{ m/s}^2$`, `$${fmtNum(aTab / 2, 1)}\\text{ m/s}^2$`],
      [`$${aTab + 3}\\text{ m/s}^2$`, `$${aTab + 4}\\text{ m/s}^2$`, `$${aTab + 5}\\text{ m/s}^2$`]
    ),
    rotateSeed: idx,
    explanation: `Gia tốc $a = \\dfrac{\\Delta v}{\\Delta t} = \\dfrac{${vStart + 2 * aTab} - ${vStart}}{2 - 0} = ${aTab}\\text{ m/s}^2$.`,
  });

  // Q10 (Ch.II): Distance in nth second of UAM starting from rest (v0 = 0)
  const a10 = 2 + (idx % 2) * 2; // 2 or 4 m/s^2
  const nth = 3 + (idx % 3); // 3rd, 4th, 5th second
  const dNth = 0.5 * a10 * (nth * nth - (nth - 1) * (nth - 1));
  const q10Correct = `$${dNth}\\text{ m}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Một vật bắt đầu chuyển động thẳng nhanh dần đều không vận tốc đầu với gia tốc $a = ${a10}\\text{ m/s}^2$. Quãng đường vật đi được trong giây thứ $${nth}$ là:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [
        `$${0.5 * a10 * nth * nth}\\text{ m}$`,
        `$${a10 * nth}\\text{ m}$`,
        `$${dNth + 2}\\text{ m}$`,
      ],
      [`$${dNth + 4}\\text{ m}$`, `$${dNth + 6}\\text{ m}$`, `$${dNth - 2}\\text{ m}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Quãng đường trong giây thứ $${nth}$ là $\\Delta s = s_{${nth}} - s_{${nth - 1}} = \\dfrac{1}{2}\\cdot ${a10}\\cdot(${nth}^2 - ${nth - 1}^2) = ${dNth}\\text{ m}$.`,
  });

  // Q11 (Ch.II): Distance covered in the LAST second before stopping (always equals 0.5 * |a| * 1^2!)
  const aBrake = 2 + idx; // 2, 3, 4, 5, 6 m/s^2
  const dLastStop = 0.5 * aBrake; // 1, 1.5, 2, 2.5, 3 m
  const q11Correct = `$${fmtNum(dLastStop, 1)}\\text{ m}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt: `Một xe máy hãm phanh chuyển động thẳng chậm dần đều với độ lớn gia tốc $a = ${aBrake}\\text{ m/s}^2$ cho đến khi dừng hẳn. Quãng đường xe đi được trong giây cuối cùng trước khi dừng lại là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${aBrake}\\text{ m}$`, `$${fmtNum(dLastStop * 3, 1)}\\text{ m}$`, `$${fmtNum(dLastStop + 2, 1)}\\text{ m}$`],
      [`$${fmtNum(dLastStop + 4, 1)}\\text{ m}$`, `$${fmtNum(dLastStop + 5, 1)}\\text{ m}$`, `$${fmtNum(dLastStop + 6, 1)}\\text{ m}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Xét chuyển động ngược lại từ lúc dừng ($v = 0$) với gia tốc $${aBrake}\\text{ m/s}^2$ trong $1\\text{ s}$: quãng đường đi trong giây cuối bằng $\\dfrac{1}{2}|a|\\cdot 1^2 = ${fmtNum(dLastStop, 1)}\\text{ m}$.`,
  });

  // Q12 (Ch.II): Velocity after distance d: v^2 - v0^2 = 2ad
  const v0_12 = 6;
  const a12 = 2;
  const vEndList = [10, 12, 14, 16, 18];
  const vEnd12 = vEndList[idx];
  const dExact12 = (vEnd12 * vEnd12 - v0_12 * v0_12) / (2 * a12);
  const q12Correct = `$${vEnd12}\\text{ m/s}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một vật chuyển động thẳng nhanh dần đều với vận tốc đầu $v_0 = ${v0_12}\\text{ m/s}$ và gia tốc $a = ${a12}\\text{ m/s}^2$. Khi vật đi được độ dịch chuyển $d = ${dExact12}\\text{ m}$ thì vận tốc của vật bằng:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$${vEnd12 + 2}\\text{ m/s}$`, `$${vEnd12 - 2}\\text{ m/s}$`, `$${vEnd12 * 2}\\text{ m/s}$`],
      [`$${vEnd12 + 4}\\text{ m/s}$`, `$${vEnd12 + 6}\\text{ m/s}$`, `$${vEnd12 + 8}\\text{ m/s}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `$v = \\sqrt{v_0^2 + 2ad} = \\sqrt{${v0_12}^2 + 2\\cdot ${a12}\\cdot ${dExact12}} = ${vEnd12}\\text{ m/s}$.`,
  });

  // Q13 (Ch.II): Reading v-t graph area (trapezoid: accelerates 0->v_max in t1, constant for t2)
  const vMax13 = 10 + idx * 2;
  const tAccel13 = 4;
  const tConst13 = 6;
  const area13 = 0.5 * vMax13 * tAccel13 + vMax13 * tConst13;
  const q13Correct = `$${area13}\\text{ m}$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'thong-hieu',
    prompt: `Một xe khởi hành từ trạng thái đứng yên, tăng tốc đều đạt vận tốc $${vMax13}\\text{ m/s}$ sau $${tAccel13}\\text{ s}$, sau đó tiếp tục chạy thẳng đều với vận tốc đó trong $${tConst13}\\text{ s}$. Tổng quãng đường xe đi được trong $10\\text{ s}$ đầu tiên là:`,
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [`$${vMax13 * (tAccel13 + tConst13)}\\text{ m}$`, `$${0.5 * vMax13 * tAccel13}\\text{ m}$`, `$${vMax13 * tConst13}\\text{ m}$`],
      [`$${area13 + 10}\\text{ m}$`, `$${area13 - 10}\\text{ m}$`, `$${area13 + 20}\\text{ m}$`]
    ),
    rotateSeed: idx,
    explanation: `Quãng đường bằng diện tích hình thang dưới đồ thị $v-t$: $s = \\dfrac{1}{2}\\cdot ${vMax13}\\cdot ${tAccel13} + ${vMax13}\\cdot ${tConst13} = ${area13}\\text{ m}$.`,
  });

  // Q14 (Ch.II): Free fall — height remaining above ground
  const hTotal14 = [45, 80, 125, 45, 80][idx];
  const tCheck14 = [2, 3, 4, 1, 2][idx];
  const hLeft14 = hTotal14 - 0.5 * 10 * tCheck14 * tCheck14;
  const q14Correct = `$${hLeft14}\\text{ m}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt: `Thả rơi tự do một vật từ độ cao $${hTotal14}\\text{ m}$ so với mặt đất tại nơi có $g = 10\\text{ m/s}^2$. Sau khi rơi được $${tCheck14}\\text{ s}$, vật còn cách mặt đất một khoảng là:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [`$${0.5 * 10 * tCheck14 * tCheck14}\\text{ m}$`, `$${hTotal14 - 10 * tCheck14}\\text{ m}$`, `$${hLeft14 + 10}\\text{ m}$`],
      [`$${hLeft14 + 15}\\text{ m}$`, `$${hLeft14 + 25}\\text{ m}$`, `$${hLeft14 + 35}\\text{ m}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Sau $${tCheck14}\\text{ s}$ vật rơi được quãng đường $s = \\dfrac{1}{2}\\cdot 10\\cdot ${tCheck14}^2 = ${5 * tCheck14 * tCheck14}\\text{ m}$. Độ cao còn lại cách mặt đất là $${hTotal14} - ${5 * tCheck14 * tCheck14} = ${hLeft14}\\text{ m}$.`,
  });

  // Q15 (Ch.II): Oblique projectile max height H = (v0 * sin 30)^2 / (2g)
  const v0OblList = [20, 30, 40, 50, 60];
  const v0O = v0OblList[idx];
  // angle 30° -> sin 30 = 0.5 -> v_y0 = v0O / 2 -> H = v_y0^2 / 20
  const hMaxObl = Math.pow(v0O / 2, 2) / 20;
  const q15Correct = `$${fmtNum(hMaxObl, 2)}\\text{ m}$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một quả bóng được đá lên từ mặt đất với tốc độ ban đầu $v_0 = ${v0O}\\text{ m/s}$ theo phương hợp với mặt ngang một góc $\\alpha = 30^\\circ$ (lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí). Độ cao cực đại mà quả bóng đạt được là:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [`$${fmtNum(hMaxObl * 2, 2)}\\text{ m}$`, `$${fmtNum(hMaxObl * 4, 2)}\\text{ m}$`, `$${fmtNum(hMaxObl + 5, 2)}\\text{ m}$`],
      [`$${fmtNum(hMaxObl + 10, 2)}\\text{ m}$`, `$${fmtNum(hMaxObl + 15, 2)}\\text{ m}$`, `$${fmtNum(hMaxObl + 20, 2)}\\text{ m}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Thành phần vận tốc thẳng đứng ban đầu $v_{0y} = v_0\\sin 30^\\circ = ${v0O / 2}\\text{ m/s}$. Tầm cao cực đại $H = \\dfrac{v_{0y}^2}{2g} = \\dfrac{${v0O / 2}^2}{20} = ${fmtNum(hMaxObl, 2)}\\text{ m}$.`,
  });

  // Q16 (Ch.II): Oblique projectile flight time T = 2*v0*sin(30)/g = v0 / g
  const tFlight16 = v0O / 10;
  const q16Correct = `$${tFlight16}\\text{ s}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một vật được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = ${v0O}\\text{ m/s}$ hợp với phương ngang góc $30^\\circ$, lấy $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Tổng thời gian từ lúc ném đến khi vật rơi trở lại mặt đất là:`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [`$${tFlight16 / 2}\\text{ s}$`, `$${tFlight16 * 2}\\text{ s}$`, `$${tFlight16 + 3}\\text{ s}$`],
      [`$${tFlight16 + 4}\\text{ s}$`, `$${tFlight16 + 5}\\text{ s}$`, `$${tFlight16 + 6}\\text{ s}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Thời gian chuyển động $T = \\dfrac{2v_0\\sin 30^\\circ}{g} = \\dfrac{2\\cdot ${v0O}\\cdot 0{,}5}{10} = ${tFlight16}\\text{ s}$.`,
  });

  // Q17 (Ch.II): Trajectory equation of horizontal projectile y = g/(2*v0^2) * x^2
  const v0Traj = [5, 10, 5, 10, 5][idx];
  const xTraj = [10, 20, 15, 30, 20][idx];
  const yTraj = (10 / (2 * v0Traj * v0Traj)) * xTraj * xTraj;
  const q17Correct = `$${yTraj}\\text{ m}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Một vật được ném ngang với vận tốc ban đầu $v_0 = ${v0Traj}\\text{ m/s}$ tại nơi có $g = 10\\text{ m/s}^2$. Khi vật dịch chuyển theo phương ngang được đoạn $x = ${xTraj}\\text{ m}$ thì vật đã rơi theo phương thẳng đứng xuống một đoạn $y$ bằng:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [`$${yTraj / 2}\\text{ m}$`, `$${yTraj * 2}\\text{ m}$`, `$${xTraj}\\text{ m}$`],
      [`$${yTraj + 5}\\text{ m}$`, `$${yTraj + 10}\\text{ m}$`, `$${yTraj + 15}\\text{ m}$`]
    ),
    rotateSeed: idx,
    explanation: `Thời gian bay ngang đoạn $x$: $t = \\dfrac{x}{v_0} = \\dfrac{${xTraj}}{${v0Traj}} = ${xTraj / v0Traj}\\text{ s}$. Độ rơi thẳng đứng $y = \\dfrac{1}{2}gt^2 = 5\\cdot (${xTraj / v0Traj})^2 = ${yTraj}\\text{ m}$.`,
  });

  // Q18 (Ch.II): Optimal oblique throw angle for max range (45°)
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'nhan-biet',
    prompt: `Từ mặt đất phẳng (bỏ qua sức cản không khí), để ném một vật có cùng tốc độ ban đầu $v_0$ đạt được tầm bay xa $L$ lớn nhất, cần ném hợp với phương ngang một góc bằng:`,
    correct: `$45^\\circ$`,
    wrongs: [`$30^\\circ$`, `$60^\\circ$`, `$90^\\circ$`],
    rotateSeed: idx + 1,
    explanation: `Tầm bay xa $L = \\dfrac{v_0^2\\sin 2\\alpha}{g}$ đạt giá trị cực đại khi $\\sin 2\\alpha = 1 \\Leftrightarrow 2\\alpha = 90^\\circ \\Leftrightarrow \\alpha = 45^\\circ$.`,
  });

  // TF1 (Ch.I): Indirect speed measurement error
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'van-dung',
    prompt: `Trong bài thực hành đo tốc độ trung bình của vật chuyển động thẳng đều qua quãng đường $s = 1{,}00 \\pm 0{,}01\\text{ (m)}$ trong thời gian $t = 0{,}50 \\pm 0{,}01\\text{ (s)}$. Xét tính đúng, sai của các nhận định sau:`,
    statements: [
      { text: `Giá trị trung bình của tốc độ là $\\bar{v} = 2{,}00\\text{ m/s}$.`, isTrue: true },
      { text: `Sai số tỉ đối của quãng đường là $\\delta s = 1\\%$ và của thời gian là $\\delta t = 2\\%$.`, isTrue: true },
      { text: `Sai số tỉ đối của tốc độ là $\\delta v = 3\\%$.`, isTrue: true },
      { text: `Sai số tuyệt đối của tốc độ là $\\Delta v = 0{,}03\\text{ m/s}$.`, isTrue: false }, // 3% * 2.00 = 0.06 m/s
    ],
    explanation: `$\\bar{v} = \\dfrac{1{,}00}{0{,}50} = 2{,}00\\text{ m/s}$; $\\delta s = 1\\%$, $\\delta t = 2\\%$, $\\delta v = 1\\% + 2\\% = 3\\%$. Do đó $\\Delta v = \\delta v\\cdot\\bar{v} = 3\\% \\cdot 2{,}00 = 0{,}06\\text{ m/s}$ (ý d sai).`,
  });

  // TF2 (Ch.II): 3-phase v-t profile (accelerate -> cruise -> brake)
  const vCruise = 12 + idx * 2; // 12, 14, 16, 18, 20 m/s
  const tAcc2 = 4;
  const tCr2 = 5;
  const tBrk2 = 2;
  const s1_tf2 = 0.5 * vCruise * tAcc2;
  const s2_tf2 = vCruise * tCr2;
  const s3_tf2 = 0.5 * vCruise * tBrk2;
  const sTot_tf2 = s1_tf2 + s2_tf2 + s3_tf2;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'van-dung',
    prompt: `Một tàu điện bắt đầu rời ga (vận tốc đầu bằng $0$): trong $4\\text{ s}$ đầu tăng tốc đều đạt tốc độ $${vCruise}\\text{ m/s}$; trong $5\\text{ s}$ tiếp theo chạy thẳng đều ở tốc độ $${vCruise}\\text{ m/s}$; trong $2\\text{ s}$ cuối hãm phanh chậm dần đều về dừng hẳn. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Gia tốc của tàu trong $4\\text{ s}$ đầu tiên bằng $${fmtNum(vCruise / 4, 1)}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Trong $5\\text{ s}$ chạy đều, gia tốc của tàu bằng $0$ và quãng đường đi được là $${s2_tf2}\\text{ m}$.`, isTrue: true },
      { text: `Độ lớn gia tốc hãm phanh trong $2\\text{ s}$ cuối là $${vCruise / 2}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Tổng quãng đường tàu đi được trong suốt $11\\text{ s}$ là $${sTot_tf2 + 10}\\text{ m}$.`, isTrue: false },
    ],
    explanation: `Tổng quãng đường $s = \\dfrac{1}{2}\\cdot ${vCruise}\\cdot 4 + ${vCruise}\\cdot 5 + \\dfrac{1}{2}\\cdot ${vCruise}\\cdot 2 = ${s1_tf2} + ${s2_tf2} + ${s3_tf2} = ${sTot_tf2}\\text{ m}$ (ý d sai).`,
  });

  // TF3 (Ch.II): Two drops released 1 second apart from same height
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung',
    prompt: `Từ cùng một vị trí ở độ cao lớn, giọt nước thứ nhất rơi tự do. Sau đó $1\\text{ s}$, giọt nước thứ hai cũng bắt đầu rơi tự do tại chỗ đó (lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí). Xét tính đúng, sai tại thời điểm $t = 3\\text{ s}$ kể từ lúc giọt thứ nhất bắt đầu rơi:`,
    statements: [
      { text: `Giọt thứ nhất đã rơi được quãng đường $45\\text{ m}$.`, isTrue: true },
      { text: `Giọt thứ hai đã rơi trong khoảng thời gian $2\\text{ s}$ và đi được $20\\text{ m}$.`, isTrue: true },
      { text: `Khoảng cách giữa hai giọt nước lúc này là $25\\text{ m}$.`, isTrue: true },
      { text: `Trong quá trình rơi (trước khi giọt một chạm đất), khoảng cách giữa hai giọt luôn giữ nguyên không đổi.`, isTrue: false },
    ],
    explanation: `Tại $t=3\\text{ s}$: $h_1 = 5\\cdot 3^2 = 45\\text{ m}$, $h_2 = 5\\cdot 2^2 = 20\\text{ m} \\Rightarrow \\Delta h = 25\\text{ m}$. Vì $\\Delta h = 5t^2 - 5(t-1)^2 = 10t - 5$ tăng tuyến tính theo thời gian nên ý (d) sai.`,
  });

  // TF4 (Ch.II): Oblique projectile at 45°
  const v0_45 = [20, 30, 40, 20, 30][idx];
  const r45 = (v0_45 * v0_45) / 10; // since sin 90 = 1
  const h45 = (v0_45 * v0_45) / 40; // sin^2 45 = 0.5 -> v0^2 * 0.5 / 20 = v0^2 / 40
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Từ mặt đất phẳng, một vật được ném xiên với vận tốc ban đầu $v_0 = ${v0_45}\\text{ m/s}$ theo góc nghiêng $\\alpha = 45^\\circ$ so với phương ngang. Lấy $g = 10\\text{ m/s}^2$ và bỏ qua sức cản không khí. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thành phần vận tốc ban đầu theo phương ngang là $v_{0x} = ${v0_45 / 2}\\sqrt{2}\\text{ m/s}$.`, isTrue: true },
      { text: `Tầm bay cao cực đại của vật là $H = ${fmtNum(h45, 2)}\\text{ m}$.`, isTrue: true },
      { text: `Tầm bay xa trên mặt đất là $L = ${r45}\\text{ m}$.`, isTrue: true },
      { text: `Tại điểm cao nhất, gia tốc của vật bằng $0$.`, isTrue: false },
    ],
    explanation: `$v_{0x} = v_0\\cos 45^\\circ = ${v0_45 / 2}\\sqrt{2}\\text{ m/s}$, $H = \\dfrac{v_0^2\\sin^2 45^\\circ}{2g} = ${fmtNum(h45, 2)}\\text{ m}$, $L = \\dfrac{v_0^2\\sin 90^\\circ}{g} = ${r45}\\text{ m}$. Trong suốt quá trình bay, gia tốc luôn bằng $g = 10\\text{ m/s}^2$ hướng xuống (ý d sai).`,
  });

  // Short 1 (Ch.I): Indirect relative error percentage
  const s1_ds = 1.2 + idx * 0.4;
  const s1_dt = 1.8 + idx * 0.2;
  const s1_dv = Math.round((s1_ds + s1_dt) * 10) / 10;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: `Trong phép đo tốc độ gián tiếp $v = \\dfrac{s}{t}$, sai số tỉ đối của phép đo quãng đường là $${fmtNum(s1_ds, 1)}\\%$ và sai số tỉ đối của phép đo thời gian là $${fmtNum(s1_dt, 1)}\\%$. Tính sai số tỉ đối $\\delta v$ (theo đơn vị $\\%$).`,
    value: s1_dv,
    maxDecimals: 1,
    unit: '%',
    explanation: `$\\delta v = \\delta s + \\delta t = ${fmtNum(s1_ds, 1)}\\% + ${fmtNum(s1_dt, 1)}\\% = ${fmtNum(s1_dv, 1)}\\%$.`,
  });

  // Short 2 (Ch.II): Average speed over two equal distances
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một người đi xe đạp nửa quãng đường đầu với tốc độ $${vp.v1}\\text{ km/h}$ và nửa quãng đường còn lại với tốc độ $${vp.v2}\\text{ km/h}$. Tính tốc độ trung bình của người đó trên cả quãng đường (đơn vị $\\text{km/h}$).`,
    value: vp.avg,
    maxDecimals: 1,
    unit: 'km/h',
    explanation: `$v_{\\text{tb}} = \\dfrac{2v_1 v_2}{v_1 + v_2} = \\dfrac{2\\cdot ${vp.v1}\\cdot ${vp.v2}}{${vp.v1} + ${vp.v2}} = ${vp.avg}\\text{ km/h}$.`,
  });

  // Short 3 (Ch.II): Total distance from 3-phase v-t profile
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'van-dung',
    prompt: `Một ô tô bắt đầu khởi hành (từ $v = 0$) tăng tốc đều trong $4\\text{ s}$ đầu đến tốc độ $${vCruise}\\text{ m/s}$, giữ nguyên tốc độ này trong $5\\text{ s}$ tiếp theo, rồi hãm phanh chậm dần đều trong $2\\text{ s}$ cuối đến khi dừng hẳn. Tính tổng quãng đường ô tô đi được trong suốt $11\\text{ s}$ (đơn vị $\\text{m}$).`,
    value: sTot_tf2,
    maxDecimals: 1,
    unit: 'm',
    explanation: `Tổng quãng đường $s = \\dfrac{1}{2}\\cdot ${vCruise}\\cdot 4 + ${vCruise}\\cdot 5 + \\dfrac{1}{2}\\cdot ${vCruise}\\cdot 2 = ${sTot_tf2}\\text{ m}$.`,
  });

  // Short 4 (Ch.II): Two cars meeting from opposite directions
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
    difficulty: 'thong-hieu',
    prompt: `Hai xe máy xuất phát cùng lúc từ hai điểm cách nhau $${distReal}\\text{ km}$, đi ngược chiều nhau với tốc độ lần lượt là $${vaReal}\\text{ km/h}$ và $${vbReal}\\text{ km/h}$. Sau bao nhiêu giờ hai xe gặp nhau?`,
    value: tMeet7,
    maxDecimals: 1,
    unit: 'giờ',
    explanation: `Thời gian gặp nhau $t = \\dfrac{${distReal}}{${vaReal} + ${vbReal}} = ${tMeet7}\\text{ giờ}$.`,
  });

  // Short 5 (Ch.II): Time taken to fall the last gap of height
  // Drop from h = 80 m (t_total = 4 s) or 45 m (3 s) -> time to fall the last (h - 20) meters = t_total - 2!
  // Let's make it crisp: Drop from h = 125 m (t_total = 5 s). First 80 m takes 4 s, so time to fall the LAST 45 m is 5 - 4 = 1 s!
  // Parametric: drop from h_tot = 0.5*10*T^2 (T = 3,4,5,6,7 s -> h = 45, 80, 125, 180, 245 m).
  // Ask time to fall the LAST (h_tot - h_early) meters where h_early = 0.5*10*(T-1)^2 (or T-2)!
  const tAll5 = 3 + idx; // 3, 4, 5, 6, 7 s
  const hAll5 = 5 * tAll5 * tAll5; // 45, 80, 125, 180, 245 m
  const tCut = idx % 2 === 0 ? 1 : 2;
  const hEarly5 = 5 * (tAll5 - tCut) * (tAll5 - tCut);
  const lastMeters = hAll5 - hEarly5;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung-cao',
    prompt: `Một vật được thả rơi tự do từ độ cao $${hAll5}\\text{ m}$ xuống đất tại nơi có $g = 10\\text{ m/s}^2$. Tính thời gian để vật rơi hết $${lastMeters}\\text{ m}$ cuối cùng trước khi chạm đất (đơn vị $\\text{s}$).`,
    value: tCut,
    maxDecimals: 1,
    unit: 's',
    explanation: `Tổng thời gian rơi $t = \\sqrt{\\dfrac{2\\cdot ${hAll5}}{10}} = ${tAll5}\\text{ s}$. Thời gian rơi hết $${hEarly5}\\text{ m}$ đầu là $t_1 = \\sqrt{\\dfrac{2\\cdot ${hEarly5}}{10}} = ${tAll5 - tCut}\\text{ s}$. Vậy thời gian rơi $${lastMeters}\\text{ m}$ cuối là $${tAll5} - ${tAll5 - tCut} = ${tCut}\\text{ s}$.`,
  });

  // Short 6 (Ch.II): Oblique projectile horizontal range L = v0^2 * sin(2*alpha) / g
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt: `Một quả bóng được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = ${v0_45}\\text{ m/s}$ theo góc nghiêng $45^\\circ$ so với phương ngang, lấy $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Tính tầm bay xa $L$ của quả bóng theo đơn vị $\\text{m}$.`,
    value: r45,
    maxDecimals: 1,
    unit: 'm',
    explanation: `Tầm bay xa $L = \\dfrac{v_0^2\\sin(2\\cdot 45^\\circ)}{g} = \\dfrac{${v0_45}^2\\cdot 1}{10} = ${r45}\\text{ m}$.`,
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
    q13,
    q14,
    q15,
    q16,
    q17,
    q18,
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
    code: `VATLI10-GK1-${numStr}`,
    title: EXTRA_TITLES[idx],
    subject: 'vat-li',
    term: 'gk1',
    category: 'ly-gk1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2'],
    sourceNote: 'Tham khảo đề kiểm tra Giữa HK1 Vật lí 10 trên VietJack & Google Drive Form 2025, chuẩn KNTT Ch.I–II.',
    questions,
  };
});
