import type { Exam, Question } from '@/types/exam';
import {
  fmtNum,
  makeMcq,
  makeShort,
  makeTf,
  shuffleWithSeed,
  uniqueWrongs,
} from './helpers';

const EXAM_TITLES = Array.from({ length: 10 }, (_, i) => {
  const n = 21 + i;
  const themes = [
    'Đọc Đồ thị v-t & d-t Chuyển động',
    'Chuyển động Ném ngang & Vượt vật cản',
    'Rơi tự do & Ném thẳng đứng Đồ họa',
    'Sai số Thực nghiệm & Tổng hợp Vận tốc',
    'Đồ thị Hình thang v-t & Hãm phanh',
    'Tàu qua Cầu – Đuổi kịp & Chuyển động Biến đổi',
    'Chuyển động Ném xiên & Quỹ đạo Parabol',
    'Độ dịch chuyển Tọa độ & Thời gian Rơi',
    'Bài tập Thực nghiệm Cổng quang điện',
    'Đề Tổng duyệt Giữa HK1 (Chuẩn Đồ họa 2025)',
  ];
  return `Đề thi Giữa HK1 Vật lí 10 — Đề số ${n} (${themes[i]})`;
});

const CH1_BANK = [
  {
    prompt: 'Trong phòng thí nghiệm Vật lí, cách nào giúp xác định chính xác sai số tỉ đối của đại lượng đo gián tiếp $v = s/t$?',
    correct: '$\\delta v = \\delta s + \\delta t$.',
    wrongs: [
      '$\\delta v = \\delta s - \\delta t$.',
      '$\\delta v = \\delta s \\cdot \\delta t$.',
      '$\\delta v = \\dfrac{\\delta s}{\\delta t}$.',
    ] as [string, string, string],
    explanation: '**Bước 1:** Với phép đo gián tiếp dạng tích hoặc thương ($v = s/t$), sai số tỉ đối bằng tổng các sai số tỉ đối thành phần.\n**Bước 2:** Do đó $\\delta v = \\delta s + \\delta t$.',
  },
  {
    prompt: 'Trong một phép đo chiều dài nhiều lần bằng cùng một thước thẳng, nguyên nhân nào gây ra sai số ngẫu nhiên?',
    correct: 'Sự thay đổi góc nhìn mắt hoặc thao tác đặt thước lệch nhẹ qua mỗi lần đo.',
    wrongs: [
      'Đầu thước bị mòn mất $1\\text{ mm}$ cố định ở vạch $0$.',
      'Độ chia nhỏ nhất của thước là $1\\text{ mm}$.',
      'Dụng cụ chưa được hiệu chỉnh đúng điểm $0$ ngay từ đầu.',
    ] as [string, string, string],
    explanation: '**Bước 1:** Sai số hệ thống đến từ đặc điểm hoặc sai lệch cố định của dụng cụ đo.\n**Bước 2:** Sai số do góc nhìn và thao tác không lặp lại ổn định giữa các lần đo là sai số ngẫu nhiên.',
  },
];

export const LY_GK1_VISUAL_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const num = 21 + idx;
  const examId = `ly-gk1-${num}`;
  const prefix = `lgk1-${num}`;

  // Q1 (C1): Concept
  const c1 = CH1_BANK[idx % 2];
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 2–3. An toàn & Sai số phép đo',
    difficulty: 'nhan-biet',
    prompt: c1.prompt,
    correct: c1.correct,
    wrongs: c1.wrongs,
    rotateSeed: idx,
    explanation: c1.explanation,
  });

  // Q2 (C1): Measurement error calculation (4 measurements symmetric)
  const baseL2 = 15 + idx * 2;
  const absErr2 = 0.3; // rand = 0.2, inst = 0.1 -> abs = 0.3, rel = 0.3 / baseL2 * 100
  const pct2 = (absErr2 / baseL2) * 100;
  const q2Correct = `$${fmtNum(pct2, 2)}\\%$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số',
    difficulty: 'thong-hieu',
    prompt: `Đo đường kính một viên trụ thu được giá trị trung bình $\\bar{d} = ${baseL2}\\text{ mm}$ và sai số tuyệt đối $\\Delta d = 0{,}3\\text{ mm}$. Sai số tỉ đối của phép đo bằng:`,
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [`$${fmtNum(pct2 * 2, 2)}\\%$`, `$${fmtNum(pct2 / 2, 2)}\\%$`, `$${fmtNum(absErr2 * 10, 1)}\\%$`],
      ['$0{,}1\\%$', '$4\\%$', '$8\\%$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Áp dụng công thức $\\delta d = \\dfrac{\\Delta d}{\\bar{d}}\\cdot 100\\%$.\n**Bước 2:** $\\delta d = \\dfrac{0{,}3}{${baseL2}}\\cdot 100\\% \\approx ${fmtNum(pct2, 2)}\\%$.`,
  });

  // Q3 (C1): Indirect error delta S = delta a + delta b
  const relA3 = 1.0 + (idx % 3) * 0.5;
  const relB3 = 1.5 + (idx % 2) * 0.5;
  const relS3 = Math.round((relA3 + relB3) * 10) / 10;
  const q3Correct = `$${fmtNum(relS3, 1)}\\%$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số',
    difficulty: 'thong-hieu',
    prompt: `Khi đo chiều dài $a$ và chiều rộng $b$ của một tấm kính chữ nhật thu được sai số tỉ đối lần lượt là $\\delta a = ${fmtNum(relA3, 1)}\\%$ và $\\delta b = ${fmtNum(relB3, 1)}\\%$. Sai số tỉ đối khi tính gián tiếp diện tích $S = ab$ là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${fmtNum(Math.abs(relA3 - relB3), 1)}\\%$`, `$${fmtNum(relA3 * relB3, 2)}\\%$`, `$${fmtNum(relS3 * 2, 1)}\\%$`],
      ['$5\\%$', '$6\\%$', '$7{,}5\\%$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Với $S = ab$, sai số tỉ đối của tích bằng tổng sai số tỉ đối: $\\delta S = \\delta a + \\delta b$.\n**Bước 2:** $\\delta S = ${fmtNum(relA3, 1)}\\% + ${fmtNum(relB3, 1)}\\% = ${fmtNum(relS3, 1)}\\%$.`,
  });

  // Q4 (C2): Read velocity from SVG d-t graph!
  const tEnd4 = 4 + (idx % 3) * 2; // 4, 6, 8 s
  const dEnd4 = tEnd4 * (3 + (idx % 4)); // v = 3, 4, 5, 6 m/s
  const vSlope4 = dEnd4 / tEnd4;
  const q4Correct = `$${vSlope4}\\text{ m/s}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 7. Đồ thị độ dịch chuyển – thời gian',
    difficulty: 'thong-hieu',
    prompt: `Cho đồ thị độ dịch chuyển – thời gian ($d - t$) của một vật chuyển động thẳng đều (như hình vẽ). Vận tốc của vật là:`,
    diagram: {
      kind: 'dt-graph',
      caption: `Đồ thị d - t đi qua gốc O(0;0) và điểm (${tEnd4}; ${dEnd4})`,
      tMax: tEnd4 + 2,
      dMax: dEnd4 + 6,
      points: [
        { t: 0, d: 0 },
        { t: tEnd4, d: dEnd4 },
      ],
    },
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$${dEnd4}\\text{ m/s}$`, `$${vSlope4 * 2}\\text{ m/s}$`, `$${fmtNum(tEnd4 / dEnd4, 2)}\\text{ m/s}$`],
      ['$1\\text{ m/s}$', '$12\\text{ m/s}$', '$15\\text{ m/s}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Vận tốc trên đồ thị $d - t$ là hệ số góc của đoạn thẳng: $v = \\dfrac{\\Delta d}{\\Delta t}$.\n**Bước 2:** $v = \\dfrac{${dEnd4} - 0}{${tEnd4} - 0} = ${vSlope4}\\text{ m/s}$.`,
  });

  // Q5 (C2): Read acceleration from SVG v-t graph!
  const tAcc5 = 4 + (idx % 3); // 4, 5, 6
  const vStart5 = 2 + (idx % 3) * 2;
  const aVal5 = 2 + (idx % 2);
  const vEnd5 = vStart5 + aVal5 * tAcc5;
  const q5Correct = `$${aVal5}\\text{ m/s}^2$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 8–9. Đồ thị vận tốc – thời gian & Gia tốc',
    difficulty: 'thong-hieu',
    prompt: `Quan sát đồ thị vận tốc – thời gian ($v - t$) của một ô tô tăng tốc đều (như hình vẽ). Gia tốc của ô tô là:`,
    diagram: {
      kind: 'vt-graph',
      caption: `Đồ thị v - t từ v₀ = ${vStart5} m/s đến v = ${vEnd5} m/s trong ${tAcc5} s`,
      tMax: tAcc5 + 1,
      vMax: vEnd5 + 4,
      points: [
        { t: 0, v: vStart5 },
        { t: tAcc5, v: vEnd5 },
      ],
    },
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [`$${vEnd5 / tAcc5}\\text{ m/s}^2$`, `$${aVal5 * 2}\\text{ m/s}^2$`, `$${vEnd5 - vStart5}\\text{ m/s}^2$`],
      ['$0{,}5\\text{ m/s}^2$', '$1\\text{ m/s}^2$', '$8\\text{ m/s}^2$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Áp dụng công thức gia tốc $a = \\dfrac{v - v_0}{\\Delta t}$.\n**Bước 2:** Đọc từ đồ thị $v_0 = ${vStart5}\\text{ m/s}$, $v(${tAcc5}) = ${vEnd5}\\text{ m/s}$, suy ra $a = \\dfrac{${vEnd5} - ${vStart5}}{${tAcc5}} = ${aVal5}\\text{ m/s}^2$.`,
  });

  // Q6 (C2): Distance from v-t graph (shaded trapezoid area)
  const sTrap5 = ((vStart5 + vEnd5) / 2) * tAcc5;
  const q6Correct = `$${fmtNum(sTrap5, 1)}\\text{ m}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Dựa vào đồ thị $v - t$ có miền tô đậm bên dưới (tăng đều từ $v_0 = ${vStart5}\\text{ m/s}$ lên $v = ${vEnd5}\\text{ m/s}$ trong $${tAcc5}\\text{ s}$), quãng đường ô tô đi được trong $${tAcc5}\\text{ s}$ là:`,
    diagram: {
      kind: 'vt-graph',
      caption: `Diện tích hình thang dưới đồ thị v - t chính là quãng đường s`,
      tMax: tAcc5 + 1,
      vMax: vEnd5 + 4,
      points: [
        { t: 0, v: vStart5 },
        { t: tAcc5, v: vEnd5 },
      ],
      shadeArea: true,
    },
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [
        `$${vEnd5 * tAcc5}\\text{ m}$`,
        `$${vStart5 * tAcc5}\\text{ m}$`,
        `$${fmtNum(sTrap5 + 15, 1)}\\text{ m}$`,
      ],
      ['$10\\text{ m}$', '$18\\text{ m}$', '$150\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Quãng đường đi được bằng diện tích hình thang giới hạn bởi đồ thị $v - t$ và trục thời gian.\n**Bước 2:** $s = \\dfrac{(v_0 + v)\\cdot t}{2} = \\dfrac{(${vStart5} + ${vEnd5})\\cdot ${tAcc5}}{2} = ${fmtNum(sTrap5, 1)}\\text{ m}$.`,
  });

  // Q7 (C2): Displacement vs distance (East + North Pythagorean)
  const scD7 = 1 + (idx % 4);
  const dE7 = 6 * scD7;
  const dN7 = 8 * scD7;
  const disp7 = 10 * scD7;
  const q7Correct = `$${disp7}\\text{ km}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường',
    difficulty: 'nhan-biet',
    prompt: `Một ca nô chạy thẳng theo hướng Đông $${dE7}\\text{ km}$, sau đó rẽ sang hướng Bắc chạy tiếp $${dN7}\\text{ km}$. Độ lớn độ dịch chuyển của ca nô bằng:`,
    diagram: {
      kind: 'triangle',
      caption: `Vectơ độ dịch chuyển là cạnh huyền tam giác vuông`,
      vertices: ['B', 'O', 'A'],
      sides: [`${dE7} km`, 'd = ?', `${dN7} km`],
      rightAt: 1,
    },
    correct: q7Correct,
    wrongs: uniqueWrongs(
      q7Correct,
      [`$${dE7 + dN7}\\text{ km}$`, `$${dN7 - dE7}\\text{ km}$`, `$${disp7 * 2}\\text{ km}$`],
      ['$5\\text{ km}$', '$15\\text{ km}$', '$50\\text{ km}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Hai đoạn đường theo hướng Đông và hướng Bắc vuông góc nhau.\n**Bước 2:** Độ lớn độ dịch chuyển $d = \\sqrt{${dE7}^2 + ${dN7}^2} = ${disp7}\\text{ km}$.`,
  });

  // Q8 (C2): Boat crossing perpendicular river (diagram triangle!)
  const vB8 = 3 + (idx % 3); // m/s
  const vW8 = 4 + (idx % 2); // m/s -> wait keep clean 3-4-5 / 6-8-10:
  const sc8 = 1 + (idx % 3);
  const vBoat8 = 3 * sc8;
  const vWat8 = 4 * sc8;
  const vTot8 = 5 * sc8;
  void vB8;
  void vW8;
  const q8Correct = `$${vTot8}\\text{ m/s}$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5–6. Tổng hợp vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Một phà chạy vuông góc với bờ sông với vận tốc đối với nước $v_1 = ${vBoat8}\\text{ m/s}$. Nước chảy song song với bờ có vận tốc $v_2 = ${vWat8}\\text{ m/s}$. Tốc độ của phà đối với bờ sông là:`,
    correct: q8Correct,
    wrongs: uniqueWrongs(
      q8Correct,
      [`$${vBoat8 + vWat8}\\text{ m/s}$`, `$${vWat8 - vBoat8}\\text{ m/s}$`, `$${vTot8 * 2}\\text{ m/s}$`],
      ['$2\\text{ m/s}$', '$12\\text{ m/s}$', '$25\\text{ m/s}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Vì $\\vec{v}_{\\text{phà/nước}} \\perp \\vec{v}_{\\text{nước/bờ}}$, áp dụng định lí Pitago: $v = \\sqrt{v_1^2 + v_2^2}$.\n**Bước 2:** $v = \\sqrt{${vBoat8}^2 + ${vWat8}^2} = ${vTot8}\\text{ m/s}$.`,
    solutionDiagram: {
      kind: 'triangle',
      caption: 'Tam giác cộng vận tốc vuông góc',
      vertices: ['P', 'O', 'B'],
      sides: [`v₁ = ${vBoat8}`, `v = ${vTot8}`, `v₂ = ${vWat8}`],
      rightAt: 1,
    },
  });

  // Q9 (C2): Average speed on 2 equal halves of distance: 2 v1 v2 / (v1 + v2)
  const vH1 = [20, 30, 40, 20, 30][idx % 5];
  const vH2 = [30, 60, 60, 60, 45][idx % 5];
  // 2*20*30/50 = 24; 2*30*60/90 = 40; 2*40*60/100 = 48; 2*20*60/80 = 30; 2*30*45/75 = 36
  const vHarm = (2 * vH1 * vH2) / (vH1 + vH2);
  const q9Correct = `$${vHarm}\\text{ km/h}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ trung bình',
    difficulty: 'van-dung',
    prompt: `Một xe đi nửa quãng đường đầu với tốc độ không đổi $${vH1}\\text{ km/h}$ và nửa quãng đường sau với tốc độ $${vH2}\\text{ km/h}$. Tốc độ trung bình trên cả quãng đường là:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${(vH1 + vH2) / 2}\\text{ km/h}$`, `$${vHarm + 6}\\text{ km/h}$`, `$${vHarm - 4}\\text{ km/h}$`],
      ['$15\\text{ km/h}$', '$55\\text{ km/h}$', '$70\\text{ km/h}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Gọi cả quãng đường là $2S$. Thời gian đi hai nửa quãng đường là $t_1 = \\dfrac{S}{${vH1}}$ và $t_2 = \\dfrac{S}{${vH2}}$.\n**Bước 2:** $v_{\\text{tb}} = \\dfrac{2S}{t_1 + t_2} = \\dfrac{2\\cdot ${vH1}\\cdot ${vH2}}{${vH1} + ${vH2}} = ${vHarm}\\text{ km/h}$.`,
  });

  // Q10 (C2): UAM braking stopping time
  const vKm10 = [36, 54, 72, 90, 108][idx % 5]; // 10, 15, 20, 25, 30 m/s
  const vMs10 = vKm10 / 3.6;
  const aDec10 = 2.5;
  const tDec10 = vMs10 / aDec10;
  const q10Correct = `$${tDec10}\\text{ s}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một đoàn tàu đang chạy với tốc độ $${vKm10}\\text{ km/h}$ thì hãm phanh chậm dần đều với độ lớn gia tốc $2{,}5\\text{ m/s}^2$. Sau bao lâu tàu dừng hẳn?`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [`$${vKm10 / aDec10}\\text{ s}$`, `$${tDec10 * 2}\\text{ s}$`, `$${tDec10 + 3}\\text{ s}$`],
      ['$1\\text{ s}$', '$15\\text{ s}$', '$25\\text{ s}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Đổi đơn vị $v_0 = \\dfrac{${vKm10}}{3{,}6} = ${vMs10}\\text{ m/s}$.\n**Bước 2:** Khi dừng hẳn $v = 0 = v_0 - |a|t \\Rightarrow t = \\dfrac{${vMs10}}{2{,}5} = ${tDec10}\\text{ s}$.`,
  });

  // Q11 (C2): Free fall height from impact speed
  const vImp11 = [20, 30, 40, 50, 60][idx % 5];
  const hFall11 = (vImp11 * vImp11) / 20;
  const q11Correct = `$${hFall11}\\text{ m}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Một vật rơi tự do từ độ cao $h$ tại nơi có $g = 10\\text{ m/s}^2$, khi chạm đất đạt tốc độ $${vImp11}\\text{ m/s}$. Độ cao $h$ bằng:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${hFall11 * 2}\\text{ m}$`, `$${vImp11 / 10}\\text{ m}$`, `$${hFall11 + 15}\\text{ m}$`],
      ['$10\\text{ m}$', '$35\\text{ m}$', '$250\\text{ m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Sử dụng hệ thức $v^2 = 2gh$.\n**Bước 2:** Suy ra $h = \\dfrac{v^2}{2g} = \\dfrac{${vImp11}^2}{2\\cdot 10} = ${hFall11}\\text{ m}$.`,
  });

  // Q12 (C2): Free fall distance ratio in first t seconds vs n-th second
  const tDrop12 = 3 + (idx % 3); // 3, 4, 5 s -> s = 45, 80, 125 m
  const sLast12 = 5 * (2 * tDrop12 - 1);
  const q12Correct = `$${sLast12}\\text{ m}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt: `Một vật rơi tự do không vận tốc đầu tại nơi có $g = 10\\text{ m/s}^2$. Quãng đường vật rơi được trong riêng giây thứ $${tDrop12}$ là:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$${5 * tDrop12 * tDrop12}\\text{ m}$`, `$${10 * tDrop12}\\text{ m}$`, `$${sLast12 + 10}\\text{ m}$`],
      ['$5\\text{ m}$', '$15\\text{ m}$', '$95\\text{ m}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Quãng đường rơi trong giây thứ $${tDrop12}$ bằng $\\Delta h = h(${tDrop12}) - h(${tDrop12 - 1})$.\n**Bước 2:** $\\Delta h = 5\\cdot ${tDrop12}^2 - 5\\cdot ${tDrop12 - 1}^2 = ${sLast12}\\text{ m}$.`,
  });

  // Q13 (C2): Horizontal projectile time of flight
  const hHor13 = [20, 45, 80, 125, 180][idx % 5];
  const tHor13 = Math.sqrt((2 * hHor13) / 10);
  const vHor13 = 10 + idx;
  const q13Correct = `$${tHor13}\\text{ s}$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'nhan-biet',
    prompt: `Một vật được ném theo phương ngang từ độ cao $h = ${hHor13}\\text{ m}$ với vận tốc đầu $v_0 = ${vHor13}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Thời gian vật chạm đất là:`,
    diagram: {
      kind: 'projectile',
      caption: `Ném ngang từ độ cao h = ${hHor13} m với v₀ = ${vHor13} m/s`,
      mode: 'horizontal',
      heightH: hHor13,
      v0Label: `v₀ = ${vHor13} m/s`,
      rangeLabel: 'L = ?',
    },
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [`$${tHor13 * 2}\\text{ s}$`, `$${fmtNum(hHor13 / vHor13, 2)}\\text{ s}$`, `$${tHor13 + 1}\\text{ s}$`],
      ['$1\\text{ s}$', '$8\\text{ s}$', '$10\\text{ s}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Thời gian rơi trong chuyển động ném ngang chỉ phụ thuộc độ cao $h$: $t = \\sqrt{\\dfrac{2h}{g}}$.\n**Bước 2:** Thay số: $t = \\sqrt{\\dfrac{2\\cdot ${hHor13}}{10}} = ${tHor13}\\text{ s}$.`,
  });

  // Q14 (C2): Horizontal projectile horizontal range
  const range14 = vHor13 * tHor13;
  const q14Correct = `$${range14}\\text{ m}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một viên bi được ném ngang từ độ cao $h = ${hHor13}\\text{ m}$ với tốc độ ban đầu $v_0 = ${vHor13}\\text{ m/s}$ (lấy $g = 10\\text{ m/s}^2$). Tầm bay xa theo phương ngang của viên bi là:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [`$${range14 * 2}\\text{ m}$`, `$${hHor13}\\text{ m}$`, `$${vHor13}\\text{ m}$`],
      ['$12\\text{ m}$', '$220\\text{ m}$', '$300\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Thời gian rơi là $t = \\sqrt{\\dfrac{2\\cdot ${hHor13}}{10}} = ${tHor13}\\text{ s}$.\n**Bước 2:** Tầm xa theo phương ngang $L = v_0 t = ${vHor13}\\cdot ${tHor13} = ${range14}\\text{ m}$.`,
  });

  // Q15 (C2): Vertical upward throw max height
  const vUp15 = [10, 20, 30, 40, 25][idx % 5];
  const hMax15 = (vUp15 * vUp15) / 20;
  const q15Correct = `$${fmtNum(hMax15, 2)}\\text{ m}$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9–10. Ném thẳng đứng lên trên',
    difficulty: 'thong-hieu',
    prompt: `Ném một hòn đá thẳng đứng hướng lên từ mặt đất với tốc độ ban đầu $v_0 = ${vUp15}\\text{ m/s}$ tại nơi có $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Độ cao cực đại hòn đá đạt được là:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [`$${fmtNum(hMax15 * 2, 1)}\\text{ m}$`, `$${vUp15}\\text{ m}$`, `$${fmtNum(hMax15 + 10, 1)}\\text{ m}$`],
      ['$2\\text{ m}$', '$120\\text{ m}$', '$150\\text{ m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Tại độ cao cực đại $v = 0$. Áp dụng $v^2 - v_0^2 = -2gh_{\\max}$.\n**Bước 2:** $h_{\\max} = \\dfrac{v_0^2}{2g} = \\dfrac{${vUp15}^2}{20} = ${fmtNum(hMax15, 2)}\\text{ m}$.`,
  });

  // Q16 (C2): Train passing a tunnel
  const lT16 = 100 + idx * 10;
  const lH16 = 300 + idx * 20;
  const v16 = 20;
  const tPass16 = (lT16 + lH16) / v16;
  const q16Correct = `$${fmtNum(tPass16, 1)}\\text{ s}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Chuyển động thẳng đều',
    difficulty: 'thong-hieu',
    prompt: `Một đoàn tàu dài $${lT16}\\text{ m}$ chạy thẳng đều tốc độ $20\\text{ m/s}$ chui qua một đường hầm dài $${lH16}\\text{ m}$. Thời gian kể từ lúc đầu tàu vào hầm đến khi đuôi tàu ra khỏi hầm là:`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [
        `$${fmtNum(lH16 / v16, 1)}\\text{ s}$`,
        `$${fmtNum(lT16 / v16, 1)}\\text{ s}$`,
        `$${fmtNum((lH16 - lT16) / v16, 1)}\\text{ s}$`,
      ],
      ['$40\\text{ s}$', '$50\\text{ s}$', '$60\\text{ s}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Quãng đường đầu tàu đi được từ lúc vào đến khi đuôi tàu thoát hẳn hầm là $s = L_{\\text{tàu}} + L_{\\text{hầm}} = ${lT16 + lH16}\\text{ m}$.\n**Bước 2:** Thời gian $t = \\dfrac{${lT16 + lH16}}{20} = ${fmtNum(tPass16, 1)}\\text{ s}$.`,
  });

  // Q17 (C2): Oblique throw horizontal velocity component at peak
  const vOb17 = 20 + idx * 2;
  // cos 60° = 0.5 -> v_top = v0 * cos 60° = v0 / 2
  const vPeak17 = vOb17 / 2;
  const q17Correct = `$${vPeak17}\\text{ m/s}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném xiên',
    difficulty: 'van-dung',
    prompt: `Một quả bóng được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = ${vOb17}\\text{ m/s}$ hợp với phương ngang góc $60^\\circ$ (bỏ qua sức cản không khí). Tại điểm cao nhất của quỹ đạo, tốc độ của quả bóng bằng:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [`$0\\text{ m/s}$`, `$${vOb17}\\text{ m/s}$`, `$${vPeak17}\\sqrt{3}\\text{ m/s}$`],
      ['$5\\text{ m/s}$', '$40\\text{ m/s}$', '$50\\text{ m/s}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Tại đỉnh quỹ đạo ném xiên, thành phần vận tốc thẳng đứng $v_y = 0$, chỉ còn vận tốc theo phương ngang không đổi $v_x = v_0\\cos 60^\\circ$.\n**Bước 2:** Vậy $v_{\\text{đỉnh}} = ${vOb17}\\cdot\\dfrac{1}{2} = ${vPeak17}\\text{ m/s}$.`,
  });

  // Q18 (C2): Reaction + braking distance
  const vRe18 = 16 + (idx % 3) * 4; // 16, 20, 24 m/s
  const tRe18 = 0.5;
  const aRe18 = 4; // braking dist = v^2 / 8 = 32, 50, 72
  const sTot18 = vRe18 * tRe18 + (vRe18 * vRe18) / (2 * aRe18);
  const q18Correct = `$${sTot18}\\text{ m}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Bài toán an toàn giao thông',
    difficulty: 'van-dung',
    prompt: `Một xe đang chạy với tốc độ $${vRe18}\\text{ m/s}$ thì người lái phát hiện vật cản. Thời gian phản xạ trước khi đạp phanh là $0{,}5\\text{ s}$ (xe chạy đều), sau đó xe phanh chậm dần đều với độ lớn gia tốc $4\\text{ m/s}^2$ cho đến khi dừng hẳn. Tổng quãng đường xe đi được từ lúc phát hiện vật cản là:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [
        `$${(vRe18 * vRe18) / 8}\\text{ m}$`,
        `$${vRe18 * tRe18}\\text{ m}$`,
        `$${sTot18 + 12}\\text{ m}$`,
      ],
      ['$15\\text{ m}$', '$25\\text{ m}$', '$110\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Quãng đường trong thời gian phản xạ: $s_1 = ${vRe18}\\cdot 0{,}5 = ${vRe18 * tRe18}\\text{ m}$.\n**Bước 2:** Quãng đường hãm phanh: $s_2 = \\dfrac{${vRe18}^2}{2\\cdot 4} = ${(vRe18 * vRe18) / 8}\\text{ m}$.\n**Kết luận:** Tổng quãng đường $s = ${vRe18 * tRe18} + ${(vRe18 * vRe18) / 8} = ${sTot18}\\text{ m}$.`,
  });

  // TF1 (C1): Measurement lab table
  const mBase1 = [1.00, 2.00, 1.50, 2.50, 0.50][idx % 5];
  const dStep1 = 0.02;
  const inst1 = 0.01;
  const rand1 = 0.01;
  const abs1 = 0.02;
  const pctTf1 = Math.round((abs1 / mBase1) * 1000) / 10;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: `Đo thời gian chuyển động qua hai cổng quang $4$ lần thu được: $${fmtNum(mBase1, 2)}\\text{ s};\\; ${fmtNum(mBase1 + dStep1, 2)}\\text{ s};\\; ${fmtNum(mBase1 - dStep1, 2)}\\text{ s};\\; ${fmtNum(mBase1, 2)}\\text{ s}$. Biết sai số dụng cụ của đồng hồ là $\\Delta t_{\\text{dc}} = 0{,}01\\text{ s}$. Xét tính đúng, sai:`,
    statements: [
      { text: `Giá trị trung bình là $\\bar{t} = ${fmtNum(mBase1, 2)}\\text{ s}$.`, isTrue: true },
      { text: `Sai số ngẫu nhiên trung bình là $\\overline{\\Delta t} = 0{,}01\\text{ s}$.`, isTrue: true },
      { text: `Sai số tuyệt đối của phép đo là $\\Delta t = 0{,}02\\text{ s}$.`, isTrue: true },
      { text: `Sai số tỉ đối của phép đo là $\\delta t = ${fmtNum(pctTf1 * 2, 1)}\\%$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Giá trị trung bình $\\bar{t} = ${fmtNum(mBase1, 2)}\\text{ s}$; $\\overline{\\Delta t} = \\dfrac{0 + 0{,}02 + 0{,}02 + 0}{4} = ${fmtNum(rand1, 2)}\\text{ s}$ (ý a, b đúng).\n**Bước 2:** $\\Delta t = ${fmtNum(rand1, 2)} + ${fmtNum(inst1, 2)} = 0{,}02\\text{ s}$ (ý c đúng). Sai số tỉ đối $\\delta t = \\dfrac{0{,}02}{${fmtNum(mBase1, 2)}}\\cdot 100\\% = ${fmtNum(pctTf1, 1)}\\%$ (ý d sai).`,
  });

  // TF2 (C2): 3-stage v-t graph reading directly from SVG!
  const vPl2 = 8 + (idx % 4) * 4; // 8, 12, 16, 20 m/s
  const t1Tf2 = 4;
  const t2Tf2 = 8;
  const t3Tf2 = 10;
  // 0->4s: acc = vPl2/4, dist1 = 2*vPl2; 4->8s: cruise, dist2 = 4*vPl2; 8->10s: brake, acc = -vPl2/2, dist3 = vPl2 -> tot = 7*vPl2!
  const a1Tf2 = vPl2 / 4;
  const totDist2 = 7 * vPl2;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 8–9. Đọc đồ thị vận tốc – thời gian (v - t)',
    difficulty: 'van-dung',
    prompt: `Một vật chuyển động thẳng có đồ thị vận tốc – thời gian ($v - t$) gồm ba đoạn liên tiếp như hình vẽ (từ $0$ đến $4\\text{ s}$ tăng đều lên $${vPl2}\\text{ m/s}$, từ $4\\text{ s}$ đến $8\\text{ s}$ giữ nguyên $${vPl2}\\text{ m/s}$, từ $8\\text{ s}$ đến $10\\text{ s}$ giảm đều về $0$). Xét tính đúng, sai:`,
    diagram: {
      kind: 'vt-graph',
      caption: `Đồ thị v - t ba giai đoạn từ t = 0 s đến t = 10 s`,
      tMax: 11,
      vMax: vPl2 + 4,
      points: [
        { t: 0, v: 0 },
        { t: t1Tf2, v: vPl2 },
        { t: t2Tf2, v: vPl2 },
        { t: t3Tf2, v: 0 },
      ],
      shadeArea: true,
    },
    statements: [
      { text: `Trong $4\\text{ s}$ đầu tiên, gia tốc của vật bằng $${a1Tf2}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Từ giây thứ $4$ đến giây thứ $8$, vật chuyển động thẳng đều.`, isTrue: true },
      { text: `Tổng quãng đường vật đi được trong $10\\text{ s}$ là $${totDist2}\\text{ m}$.`, isTrue: true },
      { text: `Độ lớn gia tốc hãm phanh ở giai đoạn cuối nhỏ hơn gia tốc giai đoạn đầu.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Giai đoạn $0–4\\text{ s}$: $a_1 = \\dfrac{${vPl2}}{4} = ${a1Tf2}\\text{ m/s}^2$; từ $4–8\\text{ s}$ tốc độ không đổi nên thẳng đều.\n**Bước 2:** Diện tích hình thang: $s = \\dfrac{(4 + 10)\\cdot ${vPl2}}{2} = ${totDist2}\\text{ m}$ (ý c đúng).\n**Bước 3:** Giai đoạn cuối $|a_3| = \\dfrac{${vPl2}}{2} = ${vPl2 / 2}\\text{ m/s}^2 > a_1$ (ý d sai).`,
  });

  // TF3 (C2): Horizontal projectile clearing obstacle diagram
  // Launched from H = 45 m. Obstacle height h_obs = 25 m at distance d = 20 + idx*2 m (drop = 20 m -> t = 2 s -> min v0 = d / 2 = 10 + idx m/s).
  // Use actual v0 = minV0 + 5 m/s so it easily clears wall and lands at t=3s, L = 3*actualV0!
  const dObs3 = 20 + idx * 2;
  const minV03 = dObs3 / 2;
  const v0Actual3 = minV03 + 5;
  const range3 = v0Actual3 * 3;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném ngang',
    difficulty: 'van-dung',
    prompt: `Từ đỉnh tòa nhà cao $H = 45\\text{ m}$, một quả bóng được ném theo phương ngang với tốc độ ban đầu $v_0 = ${v0Actual3}\\text{ m/s}$ hướng về phía bức tường cao $25\\text{ m}$ đặt cách tòa nhà $d = ${dObs3}\\text{ m}$ (minh họa ở hình vẽ, lấy $g = 10\\text{ m/s}^2$). Xét tính đúng, sai:`,
    diagram: {
      kind: 'projectile',
      caption: `Ném ngang từ H = 45 m hướng về tường cao 25 m cách d = ${dObs3} m`,
      mode: 'horizontal',
      heightH: 45,
      v0Label: `v₀ = ${v0Actual3} m/s`,
      obstacle: { distLabel: `d = ${dObs3} m`, heightLabel: '25 m' },
    },
    statements: [
      { text: `Thời gian để quả bóng đạt tới độ cao hạ xuống ngang đỉnh tường ($y = 20\\text{ m}$) là $2\\text{ s}$.`, isTrue: true },
      { text: `Tốc độ ném tối thiểu để bóng không chạm tường là $${minV03}\\text{ m/s}$.`, isTrue: true },
      { text: `Với $v_0 = ${v0Actual3}\\text{ m/s}$, quả bóng vượt qua tường và rơi xuống đất cách chân tòa nhà $${range3}\\text{ m}$.`, isTrue: true },
      { text: `Nếu bỏ bức tường đi, thời gian bóng chạm đất sẽ giảm xuống còn $2\\text{ s}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Độ hạ độ cao tới đỉnh tường là $\\Delta y = 45 - 25 = 20\\text{ m} \\Rightarrow t = \\sqrt{\\dfrac{2\\cdot 20}{10}} = 2\\text{ s}$, suy ra $v_{\\min} = \\dfrac{${dObs3}}{2} = ${minV03}\\text{ m/s}$ (ý a, b đúng).\n**Bước 2:** Thời gian chạm đất $t_{\\text{đất}} = \\sqrt{\\dfrac{2\\cdot 45}{10}} = 3\\text{ s}$ (không phụ thuộc bức tường, ý d sai), nên tầm xa $L = ${v0Actual3}\\cdot 3 = ${range3}\\text{ m}$ (ý c đúng).`,
  });

  // TF4 (C2): Oblique projectile trajectory diagram (60° vs 30°)
  const vOb4 = 40 + (idx % 3) * 20; // 40, 60, 80 m/s -> v0y = 20, 30, 40 m/s (at 30°)
  const v0y4 = vOb4 / 2;
  const tAir4 = (2 * v0y4) / 10;
  const hMax4 = (v0y4 * v0y4) / 20;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném xiên',
    difficulty: 'van-dung',
    prompt: `Một vật được ném xiên từ mặt đất với tốc độ ban đầu $v_0 = ${vOb4}\\text{ m/s}$ hợp với mặt đất ngang góc $30^\\circ$ (như hình vẽ, lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí). Xét tính đúng, sai:`,
    diagram: {
      kind: 'projectile',
      caption: `Quỹ đạo ném xiên góc 30° với v₀ = ${vOb4} m/s`,
      mode: 'oblique',
      angleDeg: 30,
      v0Label: `v₀ = ${vOb4} m/s`,
      maxHeightLabel: 'H_max = ?',
      rangeLabel: 'Tầm xa L',
    },
    statements: [
      { text: `Thành phần vận tốc ban đầu theo phương thẳng đứng là $v_{0y} = ${v0y4}\\text{ m/s}$.`, isTrue: true },
      { text: `Thời gian chuyển động cho tới khi chạm đất trở lại là $${tAir4}\\text{ s}$.`, isTrue: true },
      { text: `Độ cao cực đại vật đạt được là $H_{\\max} = ${hMax4}\\text{ m}$.`, isTrue: true },
      { text: `Tại đỉnh quỹ đạo, gia tốc của vật bằng $0$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** $v_{0y} = v_0\\sin 30^\\circ = ${v0y4}\\text{ m/s}$; thời gian bay $t = \\dfrac{2v_{0y}}{g} = ${tAir4}\\text{ s}$; $H_{\\max} = \\dfrac{v_{0y}^2}{2g} = ${hMax4}\\text{ m}$.\n**Bước 2:** Trong suốt quá trình bay, gia tốc rơi tự do luôn bằng $g = 10\\text{ m/s}^2$ hướng thẳng đứng xuống dưới, kể cả ở đỉnh quỹ đạo (ý d sai).`,
  });

  // Short 1 (C1): Indirect error delta v = delta s + delta t
  const sS1 = 40 + idx * 5;
  const ds1 = sS1 * 0.02; // 2%
  const tS1 = 10;
  const dtS1 = 0.1 + (idx % 3) * 0.05; // 1%, 1.5%, 2%
  const pctS1 = 2 + (dtS1 / tS1) * 100;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Sai số phép đo gián tiếp',
    difficulty: 'thong-hieu',
    prompt: `Đo quãng đường và thời gian của một xe đồ chơi được $s = ${sS1} \\pm ${fmtNum(ds1, 2)}\\text{ (m)}$ và $t = 10 \\pm ${fmtNum(dtS1, 2)}\\text{ (s)}$. Tính sai số tỉ đối $\\delta v$ của tốc độ trung bình $v = s/t$ theo đơn vị phần trăm ($\\%$).`,
    value: Math.round(pctS1 * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.05,
    unit: '%',
    explanation: `**Bước 1:** Tính $\\delta s = \\dfrac{${fmtNum(ds1, 2)}}{${sS1}}\\cdot 100\\% = 2\\%$ và $\\delta t = \\dfrac{${fmtNum(dtS1, 2)}}{10}\\cdot 100\\% = ${fmtNum((dtS1 / 10) * 100, 1)}\\%$.\n**Bước 2:** $\\delta v = \\delta s + \\delta t = ${fmtNum(pctS1, 1)}\\%$.`,
  });

  // Short 2 (C2): Read total distance from SVG v-t graph (triangle -> uniform -> brake)!
  const vTop2 = 10 + (idx % 5) * 2; // 10, 12, 14, 16, 18
  const sArea2 = ((3 + 7) * vTop2) / 2; // trapezoid bases: t=2..5 (len 3) and t=0..7 (len 7) -> avg = 5 * vTop2
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Tính quãng đường từ đồ thị v - t',
    difficulty: 'thong-hieu',
    prompt: `Một vật chuyển động thẳng theo đồ thị $v - t$ như hình vẽ (tăng đều từ $0$ đến $2\\text{ s}$, đều từ $2\\text{ s}$ đến $5\\text{ s}$ ở mức $${vTop2}\\text{ m/s}$, rồi chậm dần về $0$ ở $7\\text{ s}$). Tính tổng quãng đường vật đi được sau $7\\text{ s}$ (đơn vị mét).`,
    diagram: {
      kind: 'vt-graph',
      caption: `Đồ thị v - t hình thang của vật trong 7 giây`,
      tMax: 8,
      vMax: vTop2 + 4,
      points: [
        { t: 0, v: 0 },
        { t: 2, v: vTop2 },
        { t: 5, v: vTop2 },
        { t: 7, v: 0 },
      ],
      shadeArea: true,
    },
    value: sArea2,
    maxDecimals: 0,
    unit: 'm',
    explanation: `**Bước 1:** Quãng đường bằng diện tích hình thang giới hạn bởi đồ thị $v - t$ và trục thời gian, với đáy lớn $7\\text{ s}$, đáy nhỏ $5 - 2 = 3\\text{ s}$, chiều cao $v = ${vTop2}\\text{ m/s}$.\n**Bước 2:** $s = \\dfrac{(3 + 7)\\cdot ${vTop2}}{2} = ${sArea2}\\text{ m}$.`,
  });

  // Short 3 (C2): Free fall time difference between 2 drops 1 s apart -> distance at t = 4 + (idx%4)
  const t3S = 4 + (idx % 4);
  const gap3 = 5 * t3S * t3S - 5 * (t3S - 1) * (t3S - 1);
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung',
    prompt: `Hai viên bi nhỏ được thả rơi tự do từ cùng một vị trí cách nhau đúng $1\\text{ s}$ (lấy $g = 10\\text{ m/s}^2$). Tại thời điểm $t = ${t3S}\\text{ s}$ kể từ lúc thả viên bi thứ nhất, khoảng cách giữa hai viên bi bằng bao nhiêu mét?`,
    value: gap3,
    maxDecimals: 0,
    unit: 'm',
    explanation: `**Bước 1:** Viên 1 đã rơi $t_1 = ${t3S}\\text{ s} \\Rightarrow h_1 = 5\\cdot ${t3S}^2 = ${5 * t3S * t3S}\\text{ m}$.\n**Bước 2:** Viên 2 rơi sau $1\\text{ s}$ nên mới rơi $t_2 = ${t3S - 1}\\text{ s} \\Rightarrow h_2 = 5\\cdot ${t3S - 1}^2 = ${5 * (t3S - 1) * (t3S - 1)}\\text{ m}$.\n**Kết luận:** Khoảng cách $\\Delta h = h_1 - h_2 = ${gap3}\\text{ m}$.`,
  });

  // Short 4 (C2): Two uniform cars moving in same direction (delayed chase)
  const leadKm4 = 30 + idx * 5;
  const vSlow4 = 40;
  const vFast4 = 60 + (idx % 3) * 10; // diff = 20, 30, 40 -> wait ensure clean division!
  // Let diff = 25 -> vFast = 65, leadKm = 25, 50, 75, 100!
  const leadClean4 = 25 * (1 + (idx % 4)); // 25, 50, 75, 100 km
  const tCatch4 = leadClean4 / 25;
  void leadKm4;
  void vSlow4;
  void vFast4;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt: `Hai xe xuất phát cùng chiều trên một đường thẳng: xe $A$ chạy đều $40\\text{ km/h}$ đã đi trước xe $B$ một khoảng $${leadClean4}\\text{ km}$, lúc này xe $B$ mới bắt đầu đuổi theo với tốc độ đều $65\\text{ km/h}$. Hỏi sau bao nhiêu giờ kể từ lúc xe $B$ xuất phát thì đuổi kịp xe $A$?`,
    value: tCatch4,
    maxDecimals: 1,
    unit: 'giờ',
    explanation: `**Bước 1:** Tốc độ tương đối của xe $B$ đối với xe $A$ là $\\Delta v = 65 - 40 = 25\\text{ km/h}$.\n**Bước 2:** Thời gian đuổi kịp $t = \\dfrac{${leadClean4}}{25} = ${tCatch4}\\text{ giờ}$.`,
  });

  // Short 5 (C2): Speed of horizontal projectile just before ground impact
  const h5S = 45; // v_y = sqrt(2*10*45) = 30 m/s
  const v05S = 16 + (idx % 3) * 4; // 16, 20, 24 -> speed = sqrt(v0^2 + 900)
  const vImp5S = Math.sqrt(v05S * v05S + 900);
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném ngang',
    difficulty: 'van-dung',
    prompt: `Từ độ cao $h = 45\\text{ m}$, một vật được ném ngang với tốc độ ban đầu $v_0 = ${v05S}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Tính tốc độ của vật ngay khi chạm đất (làm tròn đến hàng phần mười, đơn vị $\\text{m/s}$).`,
    diagram: {
      kind: 'projectile',
      caption: `Ném ngang từ h = 45 m với v₀ = ${v05S} m/s`,
      mode: 'horizontal',
      heightH: h5S,
      v0Label: `v₀ = ${v05S} m/s`,
    },
    value: Math.round(vImp5S * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'm/s',
    explanation: `**Bước 1:** Thành phần vận tốc ngang giữ nguyên $v_x = ${v05S}\\text{ m/s}$; thành phần thẳng đứng khi chạm đất $v_y = \\sqrt{2gh} = \\sqrt{2\\cdot 10\\cdot 45} = 30\\text{ m/s}$.\n**Bước 2:** Tốc độ chạm đất $v = \\sqrt{v_x^2 + v_y^2} = \\sqrt{${v05S}^2 + 30^2} \\approx ${fmtNum(vImp5S, 1)}\\text{ m/s}$.`,
  });

  // Short 6 (C2): Total path of reversing ball (v0 = 10 + 2*(idx%3), a = -2, total time T = t_stop + 2)
  const v06S = 10 + (idx % 3) * 2;
  const tStop6 = v06S / 2;
  const sFwd6 = (v06S * v06S) / 4;
  const sTot6 = sFwd6 + 4; // 2s back -> 0.5*2*4 = 4 m
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động đổi chiều',
    difficulty: 'van-dung-cao',
    prompt: `Một viên bi lăn lên dốc thẳng với vận tốc đầu $v_0 = ${v06S}\\text{ m/s}$ và gia tốc không đổi $a = -2\\text{ m/s}^2$ (chọn chiều dương hướng lên dốc). Tính tổng quãng đường viên bi đi được sau thời gian $t = ${tStop6 + 2}\\text{ s}$ (đơn vị mét).`,
    value: sTot6,
    maxDecimals: 0,
    unit: 'm',
    explanation: `**Bước 1:** Thời gian bi đi lên đến lúc dừng lại ở đỉnh dốc: $t_1 = \\dfrac{${v06S}}{2} = ${tStop6}\\text{ s}$, quãng đường lên dốc $s_1 = \\dfrac{${v06S}^2}{2\\cdot 2} = ${sFwd6}\\text{ m}$.\n**Bước 2:** Trong $2\\text{ s}$ còn lại, bi trượt ngược xuống được $s_2 = \\dfrac{1}{2}\\cdot 2\\cdot 2^2 = 4\\text{ m}$.\n**Kết luận:** Tổng quãng đường $s = ${sFwd6} + 4 = ${sTot6}\\text{ m}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 2301
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 2351),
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
    sourceNote: 'Bộ đề trực quan có đồ thị v-t, d-t & quỹ đạo ném SVG (SGK KNTT Vật lí 10, Ch.I–II).',
    questions,
  };
});
