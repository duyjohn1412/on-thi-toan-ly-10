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
    'Giản đồ Lực Mặt phẳng Nghiêng & Ròng rọc',
    'Kéo – Đẩy Xiên góc 37° & Ma sát',
    'Đòn bẩy Moment & Cân bằng Vật rắn',
    'Hệ hai Vật Nối dây & Thang máy',
    'Lực đẩy Ác-si-mét & Lực cản Chất lưu',
    'Hợp lực Đồng quy & Định luật Newton',
    'Phân tích Lực Chuyển động Biến đổi',
    'Ma sát Nghỉ Cực đại & Cân bằng Tĩnh',
    'Tổng hợp Đồ thị & Giản đồ Động lực học',
    'Đề Tổng duyệt Cuối HK1 (Chuẩn Đồ họa 2025)',
  ];
  return `Đề thi Cuối HK1 Vật lí 10 — Đề số ${n} (${themes[i]})`;
});

const NEWTON_BANK = [
  {
    prompt: 'Khi ô tô đột ngột phanh gấp, hành khách trên xe có xu hướng ngả người về phía trước. Hiện tượng này giải thích theo:',
    correct: 'Quán tính (Định luật 1 Newton) — người có xu hướng bảo toàn vận tốc cũ.',
    wrongs: [
      'Lực đẩy quán tính do ghế xe tác dụng lên lưng hành khách.',
      'Định luật 3 Newton làm lực phanh đẩy người tiến lên.',
      'Sự tăng đột ngột của trọng lực khi xe giảm tốc.',
    ] as [string, string, string],
    explanation: '**Bước 1:** Theo Định luật 1 Newton, mọi vật đều có quán tính bảo toàn vận tốc.\n**Bước 2:** Khi xe dừng đột ngột, phần chân gắn với sàn xe dừng lại còn thân trên vẫn giữ vận tốc hướng về phía trước nên bị ngả về trước.',
  },
  {
    prompt: 'Cặp lực "Trọng lực tác dụng lên quyển sách đặt yên trên bàn" và "Phản lực của mặt bàn tác dụng lên quyển sách" là:',
    correct: 'Hai lực cân bằng nhau (cùng tác dụng vào quyển sách, trực đối).',
    wrongs: [
      'Cặp lực và phản lực theo Định luật 3 Newton.',
      'Hai lực vuông góc với nhau.',
      'Hai lực tác dụng lên hai vật khác nhau.',
    ] as [string, string, string],
    explanation: '**Bước 1:** Cả trọng lực và phản lực đều đặt vào cùng một vật là quyển sách, cùng giá, ngược chiều và bằng độ lớn nên giúp quyển sách cân bằng.\n**Bước 2:** Cặp lực–phản lực theo Định luật 3 Newton phải đặt vào hai vật tương tác khác nhau.',
  },
];

export const LY_CK1_VISUAL_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const num = 21 + idx;
  const examId = `ly-ck1-${num}`;
  const prefix = `lck1-${num}`;

  // Q1 (C1 review): Indirect error
  const d1 = 1 + (idx % 3) * 0.5;
  const d2 = 1.5 + (idx % 2) * 0.5;
  const sumD = Math.round((d1 + d2) * 10) / 10;
  const q1Correct = `$${fmtNum(sumD, 1)}\\%$`;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Sai số phép đo',
    difficulty: 'nhan-biet',
    prompt: `Một học sinh đo gián tiếp gia tốc bằng quãng đường và thời gian qua công thức $a = \\dfrac{2s}{t^2}$ với sai số tỉ đối $\\delta s = ${fmtNum(d1, 1)}\\%$ và $\\delta t = ${fmtNum(d2, 1)}\\%$. Sai số tỉ đối $\\delta a$ (theo quy tắc $\\delta a = \\delta s + 2\\delta t$) bằng:`,
    correct: `$${fmtNum(d1 + 2 * d2, 1)}\\%$`,
    wrongs: uniqueWrongs(
      `$${fmtNum(d1 + 2 * d2, 1)}\\%$`,
      [q1Correct, `$${fmtNum(d1 * d2, 2)}\\%$`, `$${fmtNum(Math.abs(2 * d2 - d1), 1)}\\%$`],
      ['$0{,}5\\%$', '$8\\%$', '$10\\%$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Áp dụng quy tắc sai số phép đo gián tiếp của $a = \\dfrac{2s}{t^2}$: $\\delta a = \\delta s + 2\\delta t$.\n**Bước 2:** $\\delta a = ${fmtNum(d1, 1)}\\% + 2\\cdot ${fmtNum(d2, 1)}\\% = ${fmtNum(d1 + 2 * d2, 1)}\\%$.`,
  });

  // Q2 (C2 review): v-t graph distance
  const vPl2 = 10 + (idx % 4) * 2;
  const tAcc2 = 4;
  const sAcc2 = 0.5 * vPl2 * tAcc2;
  const q2Correct = `$${sAcc2}\\text{ m}$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'nhan-biet',
    prompt: `Một vật bắt đầu chuyển động nhanh dần đều có đồ thị $v - t$ tăng thẳng từ $0$ lên $${vPl2}\\text{ m/s}$ sau $4\\text{ s}$ (như hình vẽ). Quãng đường vật đi được trong $4\\text{ s}$ đó là:`,
    diagram: {
      kind: 'vt-graph',
      caption: `Đồ thị v - t tăng từ 0 lên ${vPl2} m/s trong 4 s`,
      tMax: 5,
      vMax: vPl2 + 4,
      points: [
        { t: 0, v: 0 },
        { t: 4, v: vPl2 },
      ],
      shadeArea: true,
    },
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [`$${vPl2 * 4}\\text{ m}$`, `$${vPl2 / 4}\\text{ m}$`, `$${sAcc2 + 10}\\text{ m}$`],
      ['$5\\text{ m}$', '$12\\text{ m}$', '$90\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Quãng đường bằng diện tích tam giác dưới đồ thị $v - t$.\n**Bước 2:** $s = \\dfrac{1}{2}\\cdot 4\\cdot ${vPl2} = ${sAcc2}\\text{ m}$.`,
  });

  // Q3 (C2 review): Free fall from H
  const tFall3 = 3 + (idx % 3); // 3, 4, 5 s -> H = 45, 80, 125 m
  const hFall3 = 5 * tFall3 * tFall3;
  const vEnd3 = 10 * tFall3;
  const q3Correct = `$${vEnd3}\\text{ m/s}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Một vật rơi tự do từ độ cao $h = ${hFall3}\\text{ m}$ tại nơi có $g = 10\\text{ m/s}^2$. Tốc độ của vật ngay trước khi chạm đất là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${tFall3}\\text{ m/s}$`, `$${vEnd3 * 2}\\text{ m/s}$`, `$${hFall3}\\text{ m/s}$`],
      ['$10\\text{ m/s}$', '$15\\text{ m/s}$', '$75\\text{ m/s}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Áp dụng công thức $v = \\sqrt{2gh}$.\n**Bước 2:** $v = \\sqrt{2\\cdot 10\\cdot ${hFall3}} = ${vEnd3}\\text{ m/s}$.`,
  });

  // Q4 (C2 review): Horizontal projectile range
  const vHor4 = 15 + idx;
  const range4 = 2 * vHor4;
  const q4Correct = `$${range4}\\text{ m}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một quả bóng bàn được ném ngang từ mặt bàn cao $h = 20\\text{ m}$ với vận tốc đầu $v_0 = ${vHor4}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Tầm xa của quả bóng bàn là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$${vHor4}\\text{ m}$`, `$${range4 * 2}\\text{ m}$`, `$${range4 + 10}\\text{ m}$`],
      ['$10\\text{ m}$', '$25\\text{ m}$', '$90\\text{ m}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 20}{10}} = 2\\text{ s}$.\n**Bước 2:** Tầm xa $L = v_0 t = ${vHor4}\\cdot 2 = ${range4}\\text{ m}$.`,
  });

  // Q5 (C3): Newton conceptual MCQ
  const nb = NEWTON_BANK[idx % 2];
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 14–16. Ba định luật Newton',
    difficulty: 'nhan-biet',
    prompt: nb.prompt,
    correct: nb.correct,
    wrongs: nb.wrongs,
    rotateSeed: idx,
    explanation: nb.explanation,
  });

  // Q6 (C3): Resultant of 2 perpendicular forces
  const sc6 = 1 + (idx % 4);
  const f16 = 6 * sc6;
  const f26 = 8 * sc6;
  const fRes6 = 10 * sc6;
  const q6Correct = `$${fRes6}\\text{ N}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp lực',
    difficulty: 'nhan-biet',
    prompt: `Hai lực đồng quy vuông góc với nhau có độ lớn $F_1 = ${f16}\\text{ N}$ và $F_2 = ${f26}\\text{ N}$. Độ lớn hợp lực của hai lực này là:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [`$${f16 + f26}\\text{ N}$`, `$${f26 - f16}\\text{ N}$`, `$${fRes6 * 2}\\text{ N}$`],
      ['$5\\text{ N}$', '$15\\text{ N}$', '$60\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Hai lực vuông góc nên hợp lực $F = \\sqrt{F_1^2 + F_2^2}$.\n**Bước 2:** $F = \\sqrt{${f16}^2 + ${f26}^2} = ${fRes6}\\text{ N}$.`,
  });

  // Q7 (C3): Equal forces F1 = F2 at 60° or 120°
  const fEq7 = 10 + idx * 2;
  const isSixty = idx % 2 === 0;
  const q7Correct = isSixty ? `$${fEq7}\\sqrt{3}\\text{ N}$` : `$${fEq7}\\text{ N}$`;
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp lực',
    difficulty: 'thong-hieu',
    prompt: `Hai lực đồng quy có độ lớn bằng nhau $F_1 = F_2 = ${fEq7}\\text{ N}$ hợp với nhau một góc $${isSixty ? '60' : '120'}^\\circ$. Độ lớn hợp lực là:`,
    correct: q7Correct,
    wrongs: [
      isSixty ? `$${fEq7}\\text{ N}$` : `$${fEq7}\\sqrt{3}\\text{ N}$`,
      `$${2 * fEq7}\\text{ N}$`,
      `$${fEq7}\\sqrt{2}\\text{ N}$`,
    ],
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Áp dụng công thức $F = \\sqrt{F_1^2 + F_2^2 + 2F_1 F_2\\cos\\alpha}$.\n**Bước 2:** Với $\\alpha = ${isSixty ? '60' : '120'}^\\circ$, thu được $F = ${isSixty ? `${fEq7}\\sqrt{3}` : `${fEq7}`}\\text{ N}$.`,
  });

  // Q8 (C3): Acceleration on horizontal floor with friction
  const m8 = 5;
  const fMst8 = 10; // mu = 0.2 -> 0.2 * 5 * 10 = 10 N
  const fKeo8 = 20 + idx * 5;
  const a8 = (fKeo8 - fMst8) / m8;
  const q8Correct = `$${fmtNum(a8, 1)}\\text{ m/s}^2$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán động lực học',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $5\\text{ kg}$ đặt trên sàn ngang (hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$) chịu lực kéo ngang $F = ${fKeo8}\\text{ N}$ (như hình vẽ). Gia tốc của vật là:`,
    diagram: {
      kind: 'force-box',
      caption: `Vật m = 5 kg kéo ngang với F = ${fKeo8} N trên sàn có μ = 0,2`,
      massLabel: '5 kg',
      forceLabel: `F = ${fKeo8} N`,
      angleDirection: 'horizontal',
      showFriction: true,
      showNormal: true,
      showWeight: true,
    },
    correct: q8Correct,
    wrongs: uniqueWrongs(
      q8Correct,
      [`$${fmtNum(fKeo8 / m8, 1)}\\text{ m/s}^2$`, `$${fmtNum(a8 + 2, 1)}\\text{ m/s}^2$`, `$${fmtNum(a8 / 2, 1)}\\text{ m/s}^2$`],
      ['$0{,}5\\text{ m/s}^2$', '$15\\text{ m/s}^2$', '$20\\text{ m/s}^2$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Lực ma sát trượt $F_{\\text{mst}} = \\mu mg = 0{,}2\\cdot 5\\cdot 10 = 10\\text{ N}$.\n**Bước 2:** Gia tốc $a = \\dfrac{F - F_{\\text{mst}}}{m} = \\dfrac{${fKeo8} - 10}{5} = ${fmtNum(a8, 1)}\\text{ m/s}^2$.`,
  });

  // Q9 (C3): Pulling upward at 37° -> Normal force N = mg - F sin 37°
  const m9 = 10; // P = 100 N
  const f9 = 50 + (idx % 3) * 25; // Fy = 30, 45, 60 N
  const n9 = m9 * 10 - 0.6 * f9;
  const q9Correct = `$${n9}\\text{ N}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Kéo vật theo phương xiên góc',
    difficulty: 'van-dung',
    prompt: `Kéo một thùng hàng $10\\text{ kg}$ trên sàn ngang bằng lực $F = ${f9}\\text{ N}$ hướng lên trên, hợp với phương ngang góc $37^\\circ$ (như hình vẽ, $\\sin 37^\\circ = 0{,}6$, $g = 10\\text{ m/s}^2$). Phản lực $N$ của sàn tác dụng lên thùng hàng bằng:`,
    diagram: {
      kind: 'force-box',
      caption: `Lực kéo chếch lên góc 37° làm giảm áp lực lên sàn`,
      massLabel: '10 kg',
      forceLabel: `F = ${f9} N`,
      angleDeg: 37,
      angleDirection: 'up',
      showNormal: true,
      showWeight: true,
      showFriction: true,
    },
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$100\\text{ N}$`, `$${100 + 0.6 * f9}\\text{ N}$`, `$${0.8 * f9}\\text{ N}$`],
      ['$15\\text{ N}$', '$25\\text{ N}$', '$180\\text{ N}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Chiếu các lực lên phương thẳng đứng hướng lên: $N + F\\sin 37^\\circ = P$.\n**Bước 2:** $N = 100 - ${f9}\\cdot 0{,}6 = ${n9}\\text{ N}$.`,
  });

  // Q10 (C3): Gravity parallel component on 30° incline
  const m10 = 6 + (idx % 4) * 2;
  const px10 = m10 * 10 * 0.5;
  const q10Correct = `$${px10}\\text{ N}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Mặt phẳng nghiêng',
    difficulty: 'nhan-biet',
    prompt: `Một vật khối lượng $${m10}\\text{ kg}$ nằm trên mặt phẳng nghiêng góc $30^\\circ$ so với phương ngang ($g = 10\\text{ m/s}^2$). Thành phần trọng lực dọc theo dốc $P_x$ có độ lớn:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [`$${m10 * 10}\\text{ N}$`, `$${px10}\\sqrt{3}\\text{ N}$`, `$${m10}\\text{ N}$`],
      ['$10\\text{ N}$', '$15\\text{ N}$', '$200\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Phân tích trọng lực $\\vec{P}$ theo hai phương song song và vuông góc mặt nghiêng.\n**Bước 2:** $P_x = mg\\sin 30^\\circ = ${m10}\\cdot 10\\cdot 0{,}5 = ${px10}\\text{ N}$.`,
    solutionDiagram: {
      kind: 'incline-fbd',
      caption: 'Phân tích trọng lực thành Px = mg·sin30° và Py = mg·cos30°',
      angleDeg: 30,
      massLabel: `${m10} kg`,
      showNormal: true,
      showComponents: true,
      showFriction: false,
    },
  });

  // Q11 (C3): Elevator rope tension going UP accelerating
  const mEl11 = 4 + (idx % 4) * 2;
  const aEl11 = 2;
  const tEl11 = mEl11 * (10 + aEl11);
  const q11Correct = `$${tEl11}\\text{ N}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17 & 20. Trọng lực và lực căng dây',
    difficulty: 'thong-hieu',
    prompt: `Treo một vật nặng $${mEl11}\\text{ kg}$ vào trần thang máy đang đi lên nhanh dần đều với gia tốc $2\\text{ m/s}^2$ (lấy $g = 10\\text{ m/s}^2$). Lực căng của dây treo bằng:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${mEl11 * 10}\\text{ N}$`, `$${mEl11 * 8}\\text{ N}$`, `$${tEl11 * 2}\\text{ N}$`],
      ['$10\\text{ N}$', '$25\\text{ N}$', '$200\\text{ N}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Chọn chiều dương hướng lên cùng hướng gia tốc: $T - P = ma$.\n**Bước 2:** $T = m(g + a) = ${mEl11}\\cdot (10 + 2) = ${tEl11}\\text{ N}$.`,
  });

  // Q12 (C3): Frictionless table-pulley acceleration
  const m212 = 2 + (idx % 4);
  const m112 = 10 - m212;
  const a12 = m212;
  const q12Correct = `$${a12}\\text{ m/s}^2$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật qua ròng rọc',
    difficulty: 'van-dung',
    prompt: `Cho hệ như hình vẽ gồm $m_1 = ${m112}\\text{ kg}$ trên bàn ngang không ma sát, nối qua ròng rọc nhẹ với $m_2 = ${m212}\\text{ kg}$ treo thẳng đứng ($g = 10\\text{ m/s}^2$). Gia tốc của hệ là:`,
    diagram: {
      kind: 'pulley-system',
      caption: `Hệ m₁ = ${m112} kg (không ma sát) và m₂ = ${m212} kg`,
      m1Label: `${m112} kg`,
      m2Label: `${m212} kg`,
      muLabel: 'μ = 0',
      showForces: false,
    },
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$10\\text{ m/s}^2$`, `$${fmtNum((m212 * 10) / m112, 2)}\\text{ m/s}^2$`, `$${a12 + 3}\\text{ m/s}^2$`],
      ['$0{,}5\\text{ m/s}^2$', '$1\\text{ m/s}^2$', '$9\\text{ m/s}^2$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Trọng lực của vật $m_2$ kéo cả hệ hai vật cùng gia tốc: $a = \\dfrac{m_2 g}{m_1 + m_2}$.\n**Bước 2:** $a = \\dfrac{${m212}\\cdot 10}{${m112} + ${m212}} = ${a12}\\text{ m/s}^2$.`,
    solutionDiagram: {
      kind: 'pulley-system',
      caption: 'Phân tích lực căng T và trọng lực P₂ trên hệ ròng rọc',
      m1Label: `${m112} kg`,
      m2Label: `${m212} kg`,
      showForces: true,
    },
  });

  // Q13 (C3): Archimedes buoyancy
  const vDm3 = 3 + (idx % 4);
  const fA13 = vDm3 * 10;
  const q13Correct = `$${fA13}\\text{ N}$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực đẩy Ác-si-mét',
    difficulty: 'nhan-biet',
    prompt: `Nhúng chìm hoàn toàn một vật có thể tích $${vDm3}\\text{ dm}^3$ vào trong nước ($\\rho = 1000\\text{ kg/m}^3$, $g = 10\\text{ m/s}^2$). Độ lớn lực đẩy Ác-si-mét bằng:`,
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [`$${fA13 * 10}\\text{ N}$`, `$${fA13 / 10}\\text{ N}$`, `$${fA13 * 2}\\text{ N}$`],
      ['$15\\text{ N}$', '$120\\text{ N}$', '$250\\text{ N}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Đổi $V = ${vDm3}\\text{ dm}^3 = ${vDm3}\\cdot 10^{-3}\\text{ m}^3$.\n**Bước 2:** $F_A = \\rho g V = 1000\\cdot 10\\cdot ${vDm3}\\cdot 10^{-3} = ${fA13}\\text{ N}$.`,
  });

  // Q14 (C3): Terminal velocity drag force P = F_A + F_drag
  const pObj14 = 18 + idx * 2;
  const fArch14 = 6 + (idx % 3);
  const fDrag14 = pObj14 - fArch14;
  const q14Correct = `$${fDrag14}\\text{ N}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực cản của chất lưu',
    difficulty: 'thong-hieu',
    prompt: `Một quả cầu kim loại nặng $P = ${pObj14}\\text{ N}$ rơi thẳng đều trong chất lỏng khi chịu lực đẩy Ác-si-mét $F_A = ${fArch14}\\text{ N}$. Độ lớn lực cản chất lỏng tác dụng lên quả cầu lúc đó là:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [`$${pObj14}\\text{ N}$`, `$${pObj14 + fArch14}\\text{ N}$`, `$${fArch14}\\text{ N}$`],
      ['$2\\text{ N}$', '$5\\text{ N}$', '$60\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Khi rơi thẳng đều ($a = 0$), hợp lực bằng $0$ nên $P = F_A + F_{\\text{cản}}$.\n**Bước 2:** $F_{\\text{cản}} = ${pObj14} - ${fArch14} = ${fDrag14}\\text{ N}$.`,
  });

  // Q15 (C3): Static friction misconception
  const fPush15 = 12 + idx * 2; // < 40 N
  const q15Correct = `$${fPush15}\\text{ N}$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát nghỉ',
    difficulty: 'thong-hieu',
    prompt: `Một thùng hàng đứng yên trên mặt sàn có lực ma sát nghỉ cực đại $40\\text{ N}$. Tác dụng lực đẩy ngang $F = ${fPush15}\\text{ N}$ nhưng thùng vẫn chưa trượt. Độ lớn lực ma sát nghỉ tác dụng lên thùng bằng:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [`$40\\text{ N}$`, `$0\\text{ N}$`, `$${40 - fPush15}\\text{ N}$`],
      ['$5\\text{ N}$', '$55\\text{ N}$', '$80\\text{ N}$']
    ),
    rotateSeed: idx + 2,
    explanation: `**Bước 1:** Vì lực đẩy $F = ${fPush15}\\text{ N} < F_{\\text{msn, max}} = 40\\text{ N}$ nên vật vẫn nằm yên.\n**Bước 2:** Khi đứng yên cân bằng, $F_{\\text{msn}} = F = ${fPush15}\\text{ N}$.`,
  });

  // Q16 (C3): Moment M = F * d
  const f16M = 20 + idx * 5;
  const mom16 = f16M * 0.3;
  const q16Correct = `$${fmtNum(mom16, 1)}\\text{ N}\\cdot\\text{m}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực',
    difficulty: 'nhan-biet',
    prompt: `Tác dụng một lực $F = ${f16M}\\text{ N}$ vuông góc với cánh tay đòn dài $d = 30\\text{ cm}$ của một cờ lê. Độ lớn moment lực là:`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [`$${f16M * 30}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(mom16 * 2, 1)}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(mom16 / 2, 1)}\\text{ N}\\cdot\\text{m}$`],
      ['$1\\text{ N}\\cdot\\text{m}$', '$45\\text{ N}\\cdot\\text{m}$', '$100\\text{ N}\\cdot\\text{m}$']
    ),
    rotateSeed: idx + 3,
    explanation: `**Bước 1:** Đổi $d = 30\\text{ cm} = 0{,}3\\text{ m}$.\n**Bước 2:** $M = F\\cdot d = ${f16M}\\cdot 0{,}3 = ${fmtNum(mom16, 1)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q17 (C3): Couple torque M = F * d
  const fC17 = 10 + idx * 2;
  const dC17 = 0.5;
  const momC17 = fC17 * dC17;
  const q17Correct = `$${fmtNum(momC17, 1)}\\text{ N}\\cdot\\text{m}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Ngẫu lực',
    difficulty: 'nhan-biet',
    prompt: `Một ngẫu lực gồm hai lực song song ngược chiều có độ lớn $F = ${fC17}\\text{ N}$ và khoảng cách giữa hai giá lực là $d = 0{,}5\\text{ m}$. Moment ngẫu lực bằng:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [`$${fC17}\\text{ N}\\cdot\\text{m}$`, `$${fC17 * 2}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(momC17 / 2, 1)}\\text{ N}\\cdot\\text{m}$`],
      ['$1\\text{ N}\\cdot\\text{m}$', '$35\\text{ N}\\cdot\\text{m}$', '$50\\text{ N}\\cdot\\text{m}$']
    ),
    rotateSeed: idx,
    explanation: `**Bước 1:** Áp dụng công thức moment ngẫu lực $M = F\\cdot d$.\n**Bước 2:** $M = ${fC17}\\cdot 0{,}5 = ${fmtNum(momC17, 1)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q18 (C3): Two-body pushed on smooth horizontal floor -> Tension / contact force
  const m118 = 2 + (idx % 3);
  const m218 = 3 + (idx % 2);
  const fSys18 = (m118 + m218) * 4; // exact a = 4 m/s^2
  const t18 = m118 * 4;
  const q18Correct = `$${t18}\\text{ N}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật trên mặt ngang',
    difficulty: 'van-dung',
    prompt: `Hai khối $m_1 = ${m118}\\text{ kg}$ và $m_2 = ${m218}\\text{ kg}$ nối với nhau bằng sợi dây nhẹ trên sàn ngang không ma sát. Kéo vật $m_2$ với lực ngang $F = ${fSys18}\\text{ N}$ làm cả hai vật chuyển động nhanh dần. Lực căng dây nối giữa hai vật là:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [`$${fSys18}\\text{ N}$`, `$${m218 * 4}\\text{ N}$`, `$${t18 / 2}\\text{ N}$`],
      ['$3\\text{ N}$', '$45\\text{ N}$', '$60\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `**Bước 1:** Gia tốc cả hệ là $a = \\dfrac{F}{m_1 + m_2} = \\dfrac{${fSys18}}{${m118 + m218}} = 4\\text{ m/s}^2$.\n**Bước 2:** Xét riêng vật $m_1$, chỉ có lực căng kéo nó nên $T = m_1 a = ${m118}\\cdot 4 = ${t18}\\text{ N}$.`,
  });

  // TF1 (C1-C2 review): v-t graph deceleration braking distance
  const v0Tf1 = 12 + (idx % 4) * 4; // 12, 16, 20, 24 m/s
  const tTf1 = 4;
  const aTf1 = v0Tf1 / tTf1;
  const sTf1 = 0.5 * v0Tf1 * tTf1;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c2',
    lesson: 'Ôn tập Đồ thị & Chuyển động chậm dần',
    difficulty: 'thong-hieu',
    prompt: `Một xe đang chạy với vận tốc $v_0 = ${v0Tf1}\\text{ m/s}$ thì hãm phanh, đồ thị $v - t$ là đoạn thẳng giảm đều từ $${v0Tf1}\\text{ m/s}$ về $0$ trong $4\\text{ s}$ (như hình vẽ). Xét tính đúng, sai:`,
    diagram: {
      kind: 'vt-graph',
      caption: `Đồ thị v - t của xe khi hãm phanh dừng lại sau 4 s`,
      tMax: 5,
      vMax: v0Tf1 + 4,
      points: [
        { t: 0, v: v0Tf1 },
        { t: 4, v: 0 },
      ],
      shadeArea: true,
    },
    statements: [
      { text: `Gia tốc của xe khi hãm phanh có độ lớn $${aTf1}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Quãng đường xe đi thêm cho đến khi dừng hẳn là $${sTf1}\\text{ m}$.`, isTrue: true },
      { text: `Vận tốc của xe ở thời điểm $t = 2\\text{ s}$ là $${v0Tf1 / 2}\\text{ m/s}$.`, isTrue: true },
      { text: `Tốc độ trung bình trong $4\\text{ s}$ hãm phanh bằng $${v0Tf1}\\text{ m/s}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Độ lớn gia tốc $|a| = \\dfrac{${v0Tf1}}{4} = ${aTf1}\\text{ m/s}^2$; tại $t = 2\\text{ s}$, $v = ${v0Tf1} - ${aTf1}\\cdot 2 = ${v0Tf1 / 2}\\text{ m/s}$ (ý a, c đúng).\n**Bước 2:** Quãng đường $s = \\dfrac{1}{2}\\cdot 4\\cdot ${v0Tf1} = ${sTf1}\\text{ m}$ (ý b đúng). Tốc độ trung bình $v_{\\text{tb}} = \\dfrac{${sTf1}}{4} = ${v0Tf1 / 2}\\text{ m/s}$ (ý d sai).`,
  });

  // TF2 (C3): Inclined plane 37° WITH kinetic friction!
  // Let m = 5 kg (P = 50 N). sin 37 = 0.6, cos 37 = 0.8 => Px = 30 N, Py = N = 40 N!
  // Let mu = [0.25, 0.3, 0.35, 0.4, 0.25][idx % 5] -> F_mst = 40 * mu = [10, 12, 14, 16, 10] N
  // F_net = 30 - F_mst = [20, 18, 16, 14, 20] N -> a = F_net / 5 = [4.0, 3.6, 3.2, 2.8, 4.0] m/s^2!
  const muTf2 = [0.25, 0.3, 0.35, 0.4, 0.2][idx % 5];
  const fMstTf2 = 40 * muTf2;
  const aTf2 = (30 - fMstTf2) / 5;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Mặt phẳng nghiêng có ma sát',
    difficulty: 'van-dung',
    prompt: `Thả một vật khối lượng $5\\text{ kg}$ trượt không vận tốc đầu xuống mặt phẳng nghiêng góc $37^\\circ$ so với phương ngang (cho $\\sin 37^\\circ = 0{,}6$; $\\cos 37^\\circ = 0{,}8$; $g = 10\\text{ m/s}^2$; hệ số ma sát trượt $\\mu = ${fmtNum(muTf2, 2)}$). Xét tính đúng, sai:`,
    diagram: {
      kind: 'incline-fbd',
      caption: `Vật trượt xuống mặt phẳng nghiêng 37° có ma sát`,
      angleDeg: 37,
      massLabel: '5 kg',
      showNormal: false,
      showComponents: false,
      showFriction: true,
    },
    statements: [
      { text: `Phản lực của mặt phẳng nghiêng tác dụng lên vật có độ lớn $N = 40\\text{ N}$.`, isTrue: true },
      { text: `Lực ma sát trượt tác dụng lên vật có độ lớn $F_{\\text{mst}} = ${fmtNum(fMstTf2, 1)}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc trượt xuống dốc của vật là $a = ${fmtNum(aTf2, 2)}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Thành phần trọng lực dọc theo mặt nghiêng có độ lớn $P_x = 40\\text{ N}$.`, isTrue: false }, // Px = 30 N
    ],
    explanation: `**Bước 1:** Phân tích trọng lực $P = 50\\text{ N}$: $P_x = 50\\sin 37^\\circ = 30\\text{ N}$ (ý d sai), $N = P_y = 50\\cos 37^\\circ = 40\\text{ N}$ (ý a đúng).\n**Bước 2:** Lực ma sát $F_{\\text{mst}} = \\mu N = ${fmtNum(muTf2, 2)}\\cdot 40 = ${fmtNum(fMstTf2, 1)}\\text{ N}$ (ý b đúng).\n**Bước 3:** Gia tốc $a = \\dfrac{30 - ${fmtNum(fMstTf2, 1)}}{5} = ${fmtNum(aTf2, 2)}\\text{ m/s}^2$ (ý c đúng).`,
    solutionDiagram: {
      kind: 'incline-fbd',
      caption: 'Giản đồ đầy đủ các lực N, P, Px, Py, F_mst trên mặt phẳng nghiêng',
      angleDeg: 37,
      massLabel: '5 kg',
      showNormal: true,
      showComponents: true,
      showFriction: true,
    },
  });

  // TF3 (C3): Pushing downward at 37° with friction (diagram force-box)
  // m = 5 kg (P = 50 N), F = 50 N downward at 37° -> Fx = 40 N, Fy = 30 N => N = 50 + 30 = 80 N.
  // mu = [0.25, 0.2, 0.3, 0.15, 0.35][idx % 5] -> F_mst = 80*mu = [20, 16, 24, 12, 28] N
  // F_net = 40 - F_mst = [20, 24, 16, 28, 12] N -> a = F_net / 5 = [4.0, 4.8, 3.2, 5.6, 2.4] m/s^2!
  const muTf3 = [0.25, 0.2, 0.3, 0.15, 0.35][idx % 5];
  const fMstTf3 = 80 * muTf3;
  const aTf3 = (40 - fMstTf3) / 5;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Đẩy vật chếch xuống có ma sát',
    difficulty: 'van-dung',
    prompt: `Một người đẩy hộp khối lượng $5\\text{ kg}$ trên sàn ngang bằng lực $F = 50\\text{ N}$ hướng chếch xuống dưới hợp với phương ngang góc $37^\\circ$ (như hình vẽ, hệ số ma sát trượt $\\mu = ${fmtNum(muTf3, 2)}$, $\\cos 37^\\circ = 0{,}8$, $\\sin 37^\\circ = 0{,}6$, $g = 10\\text{ m/s}^2$). Xét tính đúng, sai:`,
    diagram: {
      kind: 'force-box',
      caption: `Lực đẩy chếch xuống góc 37° làm tăng áp lực N lên sàn`,
      massLabel: '5 kg',
      forceLabel: 'F = 50 N',
      angleDeg: 37,
      angleDirection: 'down',
      showNormal: true,
      showWeight: true,
      showFriction: true,
    },
    statements: [
      { text: `Phản lực của mặt sàn tác dụng lên hộp là $N = 80\\text{ N}$.`, isTrue: true },
      { text: `Lực ma sát trượt tác dụng lên hộp có độ lớn $F_{\\text{mst}} = ${fmtNum(fMstTf3, 1)}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc chuyển động của hộp là $a = ${fmtNum(aTf3, 2)}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Lực ma sát trượt lúc này bằng với lúc đẩy ngang có $N = 50\\text{ N}$.`, isTrue: false },
    ],
    explanation: `**Bước 1:** Do lực đẩy hướng chếch xuống, áp lực $N = P + F\\sin 37^\\circ = 50 + 50\\cdot 0{,}6 = 80\\text{ N} > 50\\text{ N}$ (ý a đúng, ý d sai).\n**Bước 2:** $F_{\\text{mst}} = \\mu N = ${fmtNum(muTf3, 2)}\\cdot 80 = ${fmtNum(fMstTf3, 1)}\\text{ N}$ (ý b đúng).\n**Bước 3:** $a = \\dfrac{F\\cos 37^\\circ - F_{\\text{mst}}}{m} = \\dfrac{40 - ${fmtNum(fMstTf3, 1)}}{5} = ${fmtNum(aTf3, 2)}\\text{ m/s}^2$ (ý c đúng).`,
  });

  // TF4 (C3): Pulley system with friction (m1 on table, m2 hanging)
  const k4 = 1 + (idx % 3); // 1, 2, 3
  const m1Tf4 = 5 * k4; // P1 = 50*k4 -> mu = 0.2 => F_mst = 10*k4
  const m2Tf4 = 5 * k4; // P2 = 50*k4 -> F_net = 40*k4, totM = 10*k4 => a = 4 m/s^2!
  const tTf4 = 30 * k4; // T = m2*(g - a) = 5*k4 * 6 = 30*k4 N!
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật qua ròng rọc có ma sát',
    difficulty: 'van-dung',
    prompt: `Cho hệ hai vật $m_1 = ${m1Tf4}\\text{ kg}$ đặt trên bàn ngang có hệ số ma sát trượt $\\mu = 0{,}2$, nối qua ròng rọc nhẹ không ma sát với vật $m_2 = ${m2Tf4}\\text{ kg}$ treo thẳng đứng (như hình vẽ, lấy $g = 10\\text{ m/s}^2$). Xét tính đúng, sai:`,
    diagram: {
      kind: 'pulley-system',
      caption: `Hệ m₁ = ${m1Tf4} kg (μ = 0,2) và m₂ = ${m2Tf4} kg`,
      m1Label: `${m1Tf4} kg`,
      m2Label: `${m2Tf4} kg`,
      muLabel: 'μ = 0,2',
      showForces: true,
    },
    statements: [
      { text: `Lực ma sát trượt tác dụng lên $m_1$ có độ lớn $${10 * k4}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc chuyển động của mỗi vật là $a = 4\\text{ m/s}^2$.`, isTrue: true },
      { text: `Lực căng của sợi dây nối bằng $T = ${tTf4}\\text{ N}$.`, isTrue: true },
      { text: `Sau $2\\text{ s}$ kể từ lúc thả nhẹ, mỗi vật đi được quãng đường $4\\text{ m}$.`, isTrue: false }, // 0.5*4*4 = 8 m
    ],
    explanation: `**Bước 1:** $F_{\\text{mst}} = 0{,}2\\cdot ${m1Tf4 * 10} = ${10 * k4}\\text{ N}$; $a = \\dfrac{P_2 - F_{\\text{mst}}}{m_1 + m_2} = \\dfrac{${50 * k4} - ${10 * k4}}{${m1Tf4 + m2Tf4}} = 4\\text{ m/s}^2$ (ý a, b đúng).\n**Bước 2:** $T = m_2(g - a) = ${m2Tf4}(10 - 4) = ${tTf4}\\text{ N}$ (ý c đúng).\n**Bước 3:** Sau $2\\text{ s}$, quãng đường $s = \\dfrac{1}{2}at^2 = \\dfrac{1}{2}\\cdot 4\\cdot 2^2 = 8\\text{ m}$ (ý d sai).`,
  });

  // Short 1 (C3): Lever / seesaw balance finding force F at B
  // Uniform bar AB = 2 m, P_bar = 40 N at center 1.0 m. Pivot O at 0.4 m from A (so OG = 0.6 m on B's side, OB = 1.6 m).
  // Weight at A: P_A = 60 + idx*16 N? No, keep clean exact: P_A = 0 (just bar + upward force at B? We did that).
  // Let's hang P_A = 60 + (idx%4)*20 N at A (d_A = 0.4 m), plus P_bar = 40 N at G (OG = 0.6 m on B's side), balance with downward force/weight P_B at B (OB = 1.6 m):
  // P_A * 0.4 = P_bar * 0.6 + P_B * 1.6 => 1.6 P_B = 0.4 P_A - 24! Let P_A = 100 + (idx%4)*20 -> 0.4*100 - 24 = 16 -> P_B = 10 + 5*(idx%4) N!
  const pAS1 = 100 + (idx % 4) * 20;
  const pBS1 = (0.4 * pAS1 - 24) / 1.6;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Quy tắc Moment lực',
    difficulty: 'van-dung',
    prompt: `Một thanh đồng chất $AB$ dài $2\\text{ m}$, trọng lượng $P_{\\text{thanh}} = 40\\text{ N}$ đặt lên điểm tựa $O$ cách đầu $A$ đoạn $OA = 0{,}4\\text{ m}$. Treo tại $A$ vật có trọng lượng $P_A = ${pAS1}\\text{ N}$. Để thanh cân bằng nằm ngang, cần treo vào đầu $B$ một vật nặng $P_B$ có trọng lượng bao nhiêu $\\text{N}$?`,
    diagram: {
      kind: 'lever-moment',
      caption: `Thanh đồng chất AB tựa tại O với OA = 0,4 m và OB = 1,6 m`,
      variant: 'fulcrum',
      lengthLabel: 'AB = 2 m',
      pivotRatio: 0.2,
      leftForce: { label: `P_A = ${pAS1} N` },
      centerWeight: { label: 'P_thanh = 40 N' },
    },
    value: Math.round(pBS1 * 10) / 10,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Trọng tâm $G$ của thanh cách $A$ đoạn $1\\text{ m}$, nên cách $O$ đoạn $OG = 1 - 0{,}4 = 0{,}6\\text{ m}$ về phía $B$. Đầu $B$ cách $O$ đoạn $OB = 1{,}6\\text{ m}$.\n**Bước 2:** Quy tắc moment quanh $O$: $P_A\\cdot 0{,}4 = P_{\\text{thanh}}\\cdot 0{,}6 + P_B\\cdot 1{,}6 \\Rightarrow ${0.4 * pAS1} = 24 + 1{,}6 P_B \\Rightarrow P_B = ${fmtNum(pBS1, 1)}\\text{ N}$.`,
  });

  // Short 2 (C3): Inclined plane upward pull? Or sliding down smooth/rough 37°?
  // Let's do TWO-SUPPORTS beam reaction N_A!
  // Rod AB length 4 m, P_rod = 60 N (30 N each), plus load P_load = 40 + idx*20 N at 1 m from A (3/4 to A) -> N_A = 30 + 0.75 * P_load!
  const pLoadS2 = 40 + idx * 20;
  const nAS2 = 30 + 0.75 * pLoadS2;
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Cân bằng của vật rắn đặt trên hai trụ đỡ',
    difficulty: 'van-dung',
    prompt: `Một tấm ván đồng chất $AB$ dài $4\\text{ m}$, trọng lượng $60\\text{ N}$ đặt nằm ngang trên hai trụ đỡ ở hai đầu $A$ và $B$. Đặt một kiện hàng trọng lượng $${pLoadS2}\\text{ N}$ tại vị trí cách đầu $A$ một khoảng $1\\text{ m}$. Tính độ lớn áp lực nén lên trụ đỡ $A$ (đơn vị $\\text{N}$).`,
    diagram: {
      kind: 'lever-moment',
      caption: 'Thanh AB đặt trên hai trụ đỡ ở A và B',
      variant: 'two-supports',
      lengthLabel: 'AB = 4 m',
      pivotRatio: 0.25,
      centerWeight: { label: 'P_ván = 60 N' },
    },
    value: nAS2,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Lấy trục quay tại trụ $B$: khoảng cách từ trọng tâm ván đến $B$ là $2\\text{ m}$, từ kiện hàng đến $B$ là $4 - 1 = 3\\text{ m}$.\n**Bước 2:** $N_A\\cdot 4 = 60\\cdot 2 + ${pLoadS2}\\cdot 3 \\Rightarrow N_A = \\dfrac{${120 + 3 * pLoadS2}}{4} = ${nAS2}\\text{ N}$.`,
  });

  // Short 3 (C3): Stopping distance with kinetic friction mu
  const v0S3 = [10, 12, 14, 16, 18][idx % 5];
  const muS3 = [0.25, 0.3, 0.35, 0.4, 0.45][idx % 5];
  // s = v0^2 / (2 * mu * 10)
  const stopS3 = (v0S3 * v0S3) / (20 * muS3);
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Ma sát trượt',
    difficulty: 'thong-hieu',
    prompt: `Một khúc gỗ trượt trên mặt sàn ngang có hệ số ma sát trượt $\\mu = ${fmtNum(muS3, 2)}$ với tốc độ ban đầu $v_0 = ${v0S3}\\text{ m/s}$ (lấy $g = 10\\text{ m/s}^2$). Quãng đường khúc gỗ đi thêm được đến khi dừng hẳn là bao nhiêu mét?`,
    value: Math.round(stopS3 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.05,
    unit: 'm',
    explanation: `**Bước 1:** Lực ma sát trượt gây gia tốc chậm dần $a = -\\mu g = -${fmtNum(muS3 * 10, 2)}\\text{ m/s}^2$.\n**Bước 2:** $s = \\dfrac{v_0^2}{2|a|} = \\dfrac{${v0S3}^2}{2\\cdot ${fmtNum(muS3 * 10, 2)}} \\approx ${fmtNum(stopS3, 2)}\\text{ m}$.`,
  });

  // Short 4 (C3): Pulling upward at 37° with friction -> find acceleration!
  // m = 5 kg (P = 50 N), F = 25 + (idx%3)*25 -> F=25 (Fy=15, Fx=20, N=35, mu=0.2 -> F_mst=7 -> a=13/5=2.6)
  // Better: F = 50 N (Fy = 30 N, Fx = 40 N => N = 20 N), mu = [0.2, 0.25, 0.3, 0.35, 0.4][idx % 5] -> F_mst = [4, 5, 6, 7, 8] N => F_net = [36, 35, 34, 33, 32] N => a = [7.2, 7.0, 6.8, 6.6, 6.4] m/s^2!
  const muS4 = [0.2, 0.25, 0.3, 0.35, 0.4][idx % 5];
  const nS4 = 20;
  const fMstS4 = nS4 * muS4;
  const aS4 = (40 - fMstS4) / 5;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Kéo vật theo phương xiên góc',
    difficulty: 'van-dung',
    prompt: `Một vật khối lượng $5\\text{ kg}$ được kéo trên sàn ngang (hệ số ma sát trượt $\\mu = ${fmtNum(muS4, 2)}$, $g = 10\\text{ m/s}^2$) bởi lực kéo $F = 50\\text{ N}$ chếch lên trên góc $37^\\circ$ so với phương ngang (như hình vẽ, $\\cos 37^\\circ = 0{,}8$, $\\sin 37^\\circ = 0{,}6$). Tính gia tốc của vật (đơn vị $\\text{m/s}^2$).`,
    diagram: {
      kind: 'force-box',
      caption: 'Kéo vật chếch lên góc 37° trên sàn có ma sát',
      massLabel: '5 kg',
      forceLabel: 'F = 50 N',
      angleDeg: 37,
      angleDirection: 'up',
      showFriction: true,
      showNormal: true,
      showWeight: true,
    },
    value: Math.round(aS4 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'm/s^2',
    explanation: `**Bước 1:** Phản lực $N = P - F\\sin 37^\\circ = 50 - 50\\cdot 0{,}6 = 20\\text{ N}$, lực ma sát $F_{\\text{mst}} = ${fmtNum(muS4, 2)}\\cdot 20 = ${fmtNum(fMstS4, 1)}\\text{ N}$.\n**Bước 2:** Gia tốc $a = \\dfrac{F\\cos 37^\\circ - F_{\\text{mst}}}{m} = \\dfrac{40 - ${fmtNum(fMstS4, 1)}}{5} = ${fmtNum(aS4, 2)}\\text{ m/s}^2$.`,
  });

  // Short 5 (C3): Two-body system on table with friction -> find Tension T
  // Use kSys = 1 + (idx % 4): m1 = 6*kSys, m2 = 4*kSys, mu = 0.2 -> F_mst = 12*kSys, P2 = 40*kSys => a = 2.8 m/s^2 => T = m2*(10 - 2.8) = 28.8*kSys!
  const kSys5 = 1 + (idx % 4);
  const m1S5 = 6 * kSys5;
  const m2S5 = 4 * kSys5;
  const tensS5 = Math.round(28.8 * kSys5 * 10) / 10;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật qua ròng rọc có ma sát',
    difficulty: 'van-dung-cao',
    prompt: `Cho hệ như hình vẽ: vật $m_1 = ${m1S5}\\text{ kg}$ đặt trên mặt bàn ngang có hệ số ma sát trượt $\\mu = 0{,}2$, nối qua ròng rọc nhẹ không ma sát với vật $m_2 = ${m2S5}\\text{ kg}$ treo thẳng đứng ($g = 10\\text{ m/s}^2$). Tính lực căng $T$ của sợi dây khi thả nhẹ cho hệ chuyển động (đơn vị $\\text{N}$).`,
    diagram: {
      kind: 'pulley-system',
      caption: `Hệ vật m₁ = ${m1S5} kg (μ = 0,2) và m₂ = ${m2S5} kg`,
      m1Label: `${m1S5} kg`,
      m2Label: `${m2S5} kg`,
      muLabel: 'μ = 0,2',
      showForces: true,
    },
    value: tensS5,
    maxDecimals: 1,
    tolerance: 0.1,
    unit: 'N',
    explanation: `**Bước 1:** Lực ma sát $F_{\\text{mst}} = 0{,}2\\cdot ${m1S5 * 10} = ${12 * kSys5}\\text{ N}$. Gia tốc của hệ là $a = \\dfrac{${m2S5 * 10} - ${12 * kSys5}}{${m1S5 + m2S5}} = 2{,}8\\text{ m/s}^2$.\n**Bước 2:** Xét vật $m_2$ đi xuống: $T = m_2(g - a) = ${m2S5}\\cdot (10 - 2{,}8) = ${fmtNum(tensS5, 1)}\\text{ N}$.`,
  });

  // Short 6 (C3): Resultant force of F1, F2 at 60° (F1 = 10, F2 = 10 + 2*idx -> wait: vary more cleanly)
  const fA6 = 12;
  const fB6 = 10 + idx * 2;
  const fR6 = Math.sqrt(fA6 * fA6 + fB6 * fB6 + fA6 * fB6);
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp hai lực đồng quy',
    difficulty: 'thong-hieu',
    prompt: `Hai lực đồng quy có độ lớn $F_1 = 12\\text{ N}$ và $F_2 = ${fB6}\\text{ N}$ hợp với nhau góc $60^\\circ$. Tính độ lớn hợp lực (làm tròn đến hàng phần mười, đơn vị $\\text{N}$).`,
    value: Math.round(fR6 * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'N',
    explanation: `**Bước 1:** Áp dụng công thức $F = \\sqrt{F_1^2 + F_2^2 + 2F_1 F_2\\cos 60^\\circ}$.\n**Bước 2:** $F = \\sqrt{12^2 + ${fB6}^2 + 12\\cdot ${fB6}} \\approx ${fmtNum(fR6, 1)}\\text{ N}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 2401
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 2451),
  ];

  return {
    id: examId,
    code: `VATLI10-CK1-${num}`,
    title: EXAM_TITLES[idx],
    subject: 'vat-li',
    term: 'ck1',
    category: 'ly-ck1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
    sourceNote: 'Bộ đề trực quan có giản đồ lực, đồ thị & ròng rọc SVG (SGK KNTT Vật lí 10, Ch.I–III).',
    questions,
  };
});
