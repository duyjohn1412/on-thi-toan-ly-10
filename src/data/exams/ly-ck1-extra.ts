import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, uniqueWrongs } from './helpers';

const EXTRA_TITLES = [
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 11 (THPT Dĩ An – Bình Dương)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 12 (THPT Hùng Vương – Quảng Nam)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 13 (THPT Hướng Hóa – Quảng Trị)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 14 (THPT Lý Tự Trọng – Đà Nẵng)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 15 (Ôn tập Chương I–III Form 2025 – Google Drive)',
];

const CH3_NEW_THEORY = [
  {
    prompt: 'Khi một ô tô đang chạy thẳng đều bỗng phanh gấp, hành khách trên xe có xu hướng ngả người về phía trước. Hiện tượng này giải thích trực tiếp bằng:',
    correct: 'Quán tính của hành khách (Định luật 1 Newton).',
    wrongs: [
      'Lực đẩy Archimedes tác dụng lên người.',
      'Moment ngẫu lực của vô lăng xe.',
      'Sự giảm đột ngột của gia tốc trọng trường $g$.',
    ] as [string, string, string],
    explanation: 'Do quán tính, phần thân trên của hành khách có xu hướng giữ nguyên vận tốc chuyển động về phía trước khi chân đã hãm lại cùng sàn xe.',
  },
  {
    prompt: 'Cánh máy bay có thiết kế mặt trên cong lồi hơn mặt dưới để dòng không khí đi phía trên có tốc độ lớn hơn phía dưới, tạo ra sự chênh lệch áp suất giúp nâng máy bay lên. Lực nâng này hướng:',
    correct: 'Vuông góc với dòng khí tương đối từ dưới lên trên.',
    wrongs: [
      'Thẳng đứng hướng xuống tâm Trái Đất.',
      'Cùng chiều chuyển động đẩy máy bay tiến về phía trước.',
      'Song song với mặt đất theo hướng ngược chiều gió.',
    ] as [string, string, string],
    explanation: 'Lực nâng khí động học hướng lên trên (vuông góc với hướng chuyển động tương đối) giúp cân bằng với trọng lượng của máy bay khi bay bằng.',
  },
  {
    prompt: 'Một hộp gỗ đặt yên trên mặt bàn nằm ngang bị tác dụng một lực kéo ngang nhỏ nhưng vẫn chưa dịch chuyển. Lực giữ cho hộp gỗ đứng yên lúc này là:',
    correct: 'Lực ma sát nghỉ, có độ lớn bằng đúng độ lớn lực kéo.',
    wrongs: [
      'Lực ma sát trượt có độ lớn cực đại.',
      'Lực đẩy Archimedes của không khí.',
      'Phản lực thẳng đứng của mặt bàn.',
    ] as [string, string, string],
    explanation: 'Khi vật chưa trượt, lực ma sát nghỉ xuất hiện để cân bằng với thành phần lực kéo song song mặt tiếp xúc.',
  },
  {
    prompt: 'Cánh tay đòn $d$ của lực $\\vec{F}$ đối với trục quay $O$ là:',
    correct: 'Khoảng cách từ trục quay $O$ đến giá của lực $\\vec{F}$.',
    wrongs: [
      'Khoảng cách từ trục quay $O$ đến điểm đặt của lực.',
      'Chiều dài toàn bộ của thanh rắn đang xét.',
      'Đoạn thẳng nối hai điểm đặt của hai lực bất kì.',
    ] as [string, string, string],
    explanation: 'Theo định nghĩa, cánh tay đòn $d$ là độ dài đường vuông góc hạ từ trục quay $O$ xuống giá của lực $\\vec{F}$.',
  },
  {
    prompt: 'Một cặp ngẫu lực gồm hai lực có độ lớn bằng $F$, khoảng cách giữa hai giá là $d$ tác dụng lên một vật rắn có thể quay. Tác dụng của ngẫu lực làm vật:',
    correct: 'Chỉ có xu hướng quay (không gây ra chuyển động tịnh tiến cho khối tâm nếu chỉ có ngẫu lực).',
    wrongs: [
      'Chỉ chuyển động tịnh tiến thẳng nhanh dần đều.',
      'Luôn đứng yên tuyệt đối không bao giờ quay.',
      'Chịu hợp lực bằng $2F$.',
    ] as [string, string, string],
    explanation: 'Hợp lực của ngẫu lực $\\vec{F}_1 + \\vec{F}_2 = \\vec{0}$ nên không làm thay đổi chuyển động tịnh tiến của vật, chỉ gây ra tác dụng quay với moment $M = F\\cdot d$.',
  },
];

export const LY_CK1_EXTRA_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const numStr = String(idx + 11).padStart(2, '0');
  const examId = `ly-ck1-${numStr}`;
  const prefix = `lck1-${numStr}`;

  // Q1 (Ch.I review): Indirect error
  const dA1 = 1 + idx * 0.5;
  const dB1 = 2;
  const q1Correct = `$${fmtNum(dA1 + dB1, 1)}\\%$`;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: `Một đại lượng được xác định qua công thức $v = \\dfrac{s}{t}$ với $\\delta s = ${fmtNum(dA1, 1)}\\%$ và $\\delta t = ${dB1}\\%$. Sai số tỉ đối $\\delta v$ bằng:`,
    correct: q1Correct,
    wrongs: uniqueWrongs(
      q1Correct,
      [`$${fmtNum(Math.abs(dB1 - dA1), 1)}\\%$`, `$${fmtNum(dA1 * dB1, 1)}\\%$`, `$${fmtNum(dA1 + 2 * dB1, 1)}\\%$`],
      [`$${fmtNum(dA1 + dB1 + 2, 1)}\\%$`, `$${fmtNum(dA1 + dB1 + 3, 1)}\\%$`, `$${fmtNum(dA1 + dB1 + 4, 1)}\\%$`]
    ),
    rotateSeed: idx,
    explanation: `$\\delta v = \\delta s + \\delta t = ${fmtNum(dA1, 1)}\\% + ${dB1}\\% = ${fmtNum(dA1 + dB1, 1)}\\%$.`,
  });

  // Q2 (Ch.II review): Displacement vs distance
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường',
    difficulty: 'nhan-biet',
    prompt: `Một người đi bộ thẳng về hướng Đông $${60 + idx * 10}\\text{ m}$, rồi quay ngược lại đi thẳng về hướng Tây $${20 + idx * 5}\\text{ m}$. Độ lớn độ dịch chuyển của người đó là:`,
    correct: `$${40 + idx * 5}\\text{ m}$`,
    wrongs: [`$${80 + idx * 15}\\text{ m}$`, `$${60 + idx * 10}\\text{ m}$`, `$${20 + idx * 5}\\text{ m}$`],
    rotateSeed: idx + 1,
    explanation: `Hai đoạn đường ngược chiều nhau nên độ lớn độ dịch chuyển $d = (${60 + idx * 10}) - (${20 + idx * 5}) = ${40 + idx * 5}\\text{ m}$.`,
  });

  // Q3 (Ch.II review): Free fall speed
  const t3 = 2 + idx;
  const v3 = 10 * t3;
  const q3Correct = `$${v3}\\text{ m/s}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Một vật rơi tự do không vận tốc đầu tại nơi có $g = 10\\text{ m/s}^2$. Sau $${t3}\\text{ s}$ kể từ lúc thả, vận tốc của vật đạt:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${v3 / 2}\\text{ m/s}$`, `$${5 * t3 * t3}\\text{ m/s}$`, `$${v3 * 2}\\text{ m/s}$`],
      [`$${v3 + 15}\\text{ m/s}$`, `$${v3 + 25}\\text{ m/s}$`, `$${v3 + 35}\\text{ m/s}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Vận tốc rơi tự do $v = gt = 10\\cdot ${t3} = ${v3}\\text{ m/s}$.`,
  });

  // Q4 (Ch.II review): Horizontal throw time
  const h4 = [20, 45, 80, 125, 180][idx];
  const t4 = Math.sqrt((2 * h4) / 10);
  const q4Correct = `$${t4}\\text{ s}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một máy bay bay ngang ở độ cao $${h4}\\text{ m}$ thả một gói hàng cứu trợ theo phương ngang với vận tốc $30\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$ (bỏ qua sức cản không khí). Thời gian gói hàng rơi tới mặt đất là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$${t4 + 2}\\text{ s}$`, `$${t4 * 2}\\text{ s}$`, `$${h4 / 30}\\text{ s}$`],
      [`$${t4 + 3}\\text{ s}$`, `$${t4 + 4}\\text{ s}$`, `$${t4 + 5}\\text{ s}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Thời gian chuyển động ném ngang chỉ phụ thuộc độ cao $h$: $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot ${h4}}{10}} = ${t4}\\text{ s}$.`,
  });

  // Q5, Q6 (Ch.III new theory)
  const thA = CH3_NEW_THEORY[idx];
  const thB = CH3_NEW_THEORY[(idx + 2) % 5];
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 14–19. Định luật Newton và các lực cơ học',
    difficulty: 'nhan-biet',
    prompt: thA.prompt,
    correct: thA.correct,
    wrongs: thA.wrongs,
    rotateSeed: idx,
    explanation: thA.explanation,
  });
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18–21. Ma sát và Moment lực',
    difficulty: 'nhan-biet',
    prompt: thB.prompt,
    correct: thB.correct,
    wrongs: thB.wrongs,
    rotateSeed: idx + 1,
    explanation: thB.explanation,
  });

  // Q7 (Ch.III): Force resolution F_x = F cos 60, F_y = F sin 60
  const fRes7 = 40 + idx * 20; // 40, 60, 80, 100, 120 N
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'nhan-biet',
    prompt: `Phân tích một lực có độ lớn $F = ${fRes7}\\text{ N}$ thành hai thành phần vuông góc $F_x$ và $F_y$, biết lực $\\vec{F}$ hợp với trục $Ox$ một góc $60^\\circ$. Độ lớn thành phần $F_x$ là:`,
    correct: `$${fRes7 / 2}\\text{ N}$`,
    wrongs: [`$${fRes7 / 2}\\sqrt{3}\\text{ N}$`, `$${fRes7}\\text{ N}$`, `$${fRes7 / 2}\\sqrt{2}\\text{ N}$`],
    rotateSeed: idx + 2,
    explanation: `Thành phần $F_x = F\\cos 60^\\circ = ${fRes7}\\cdot \\dfrac{1}{2} = ${fRes7 / 2}\\text{ N}$.`,
  });

  // Q8 (Ch.III): Equilibrium of hanging lamp with symmetric ropes at 60° to horizontal
  // 2 * T * sin 30° = P => T = P! Or 2 * T * sin 60° = P => T = P / sqrt(3)
  // Let angle with horizontal be 30° -> 2 * T * sin 30° = P => T = P! Super neat!
  const pLamp = 20 + idx * 10;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13 & 17. Cân bằng lực và Lực căng',
    difficulty: 'van-dung',
    prompt: `Một chiếc đèn nặng $P = ${pLamp}\\text{ N}$ được treo cân bằng bằng hai sợi dây giống nhau hợp với trần nhà nằm ngang một góc $30^\\circ$. Độ lớn lực căng trên mỗi sợi dây bằng:`,
    correct: `$${pLamp}\\text{ N}$`,
    wrongs: [`$${pLamp / 2}\\text{ N}$`, `$${pLamp * 2}\\text{ N}$`, `$${pLamp / 2}\\sqrt{3}\\text{ N}$`],
    rotateSeed: idx + 3,
    explanation: `Điều kiện cân bằng theo phương thẳng đứng: $2T\\sin 30^\\circ = P \\Leftrightarrow 2T\\cdot \\dfrac{1}{2} = ${pLamp} \\Rightarrow T = ${pLamp}\\text{ N}$.`,
  });

  // Q9 (Ch.III): Elevator accelerating downwards (a = 2 m/s^2) -> T = m(g - a)
  const mElev = 50 + idx * 10;
  const aElev = 2;
  const tElev = mElev * (10 - aElev);
  const q9Correct = `$${tElev}\\text{ N}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17 & 20. Trọng lực, lực căng và Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt: `Một vật có khối lượng $${mElev}\\text{ kg}$ được treo vào trần một thang máy đang đi xuống nhanh dần đều với gia tốc $a = 2\\text{ m/s}^2$, lấy $g = 10\\text{ m/s}^2$. Lực căng dây treo vật lúc này bằng:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${mElev * 10}\\text{ N}$`, `$${mElev * 12}\\text{ N}$`, `$${mElev * 2}\\text{ N}$`],
      [`$${tElev + 50}\\text{ N}$`, `$${tElev - 50}\\text{ N}$`, `$${tElev + 100}\\text{ N}$`]
    ),
    rotateSeed: idx,
    explanation: `Chọn chiều dương hướng xuống theo chiều chuyển động: $P - T = ma \\Rightarrow T = m(g - a) = ${mElev}\\cdot (10 - 2) = ${tElev}\\text{ N}$.`,
  });

  // Q10 (Ch.III): Archimedes buoyant force F_A = rho * g * V
  const volDm3 = 2 + idx; // 2, 3, 4, 5, 6 dm^3 = 0.002 .. 0.006 m^3
  const fArch = 1000 * 10 * (volDm3 / 1000); // 20, 30, 40, 50, 60 N
  const q10Correct = `$${fArch}\\text{ N}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực cản và lực nâng',
    difficulty: 'nhan-biet',
    prompt: `Nhúng chìm hoàn toàn một khối kim loại có thể tích $V = ${volDm3}\\text{ lít}$ ($${volDm3}\\text{ dm}^3$) vào trong nước có khối lượng riêng $\\rho = 1000\\text{ kg/m}^3$, lấy $g = 10\\text{ m/s}^2$. Độ lớn lực đẩy Archimedes của nước tác dụng lên khối kim loại là:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [`$${fArch * 10}\\text{ N}$`, `$${fArch / 10}\\text{ N}$`, `$${fArch * 2}\\text{ N}$`],
      [`$${fArch + 15}\\text{ N}$`, `$${fArch + 25}\\text{ N}$`, `$${fArch + 35}\\text{ N}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Đổi $V = ${volDm3}\\text{ dm}^3 = ${fmtNum(volDm3 / 1000, 3)}\\text{ m}^3$. Lực đẩy Archimedes $F_A = \\rho g V = 1000\\cdot 10\\cdot ${fmtNum(volDm3 / 1000, 3)} = ${fArch}\\text{ N}$.`,
  });

  // Q11 (Ch.III): Normal force when pulling at 30° upwards -> N = mg - F sin 30
  const m11 = 5 + idx;
  const f11 = 20 + idx * 4;
  const n11 = m11 * 10 - f11 * 0.5;
  const q11Correct = `$${n11}\\text{ N}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát và Bài toán động lực học',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $${m11}\\text{ kg}$ đặt trên mặt sàn nằm ngang. Tác dụng lên vật lực kéo $F = ${f11}\\text{ N}$ hướng lên trên, hợp với phương ngang góc $30^\\circ$ (lấy $g = 10\\text{ m/s}^2$). Độ lớn áp lực $N$ của vật lên mặt sàn bằng:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$${m11 * 10}\\text{ N}$`, `$${m11 * 10 + f11 * 0.5}\\text{ N}$`, `$${n11 - 10}\\text{ N}$`],
      [`$${n11 + 15}\\text{ N}$`, `$${n11 + 25}\\text{ N}$`, `$${n11 - 5}\\text{ N}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `Chiếu các lực lên phương thẳng đứng hướng lên: $N + F\\sin 30^\\circ = P \\Rightarrow N = mg - F\\sin 30^\\circ = ${m11 * 10} - ${f11 * 0.5} = ${n11}\\text{ N}$.`,
  });

  // Q12 (Ch.III): Maximum static friction (stationary object pulled with F < F_ms_max)
  const fPull12 = 15 + idx * 4; // 15, 19, 23, 27, 31 < 40 N
  const q12Correct = `$${fPull12}\\text{ N}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'thong-hieu',
    prompt: `Một thùng hàng khối lượng $10\\text{ kg}$ nằm yên trên sàn ngang có hệ số ma sát nghỉ cực đại $\\mu_n = 0{,}4$, lấy $g = 10\\text{ m/s}^2$. Tác dụng vào thùng một lực kéo ngang có độ lớn $F = ${fPull12}\\text{ N}$. Độ lớn lực ma sát nghỉ tác dụng lên thùng lúc này là:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$40\\text{ N}$`, `$0\\text{ N}$`, `$100\\text{ N}$`],
      [`$${fPull12 + 5}\\text{ N}$`, `$${fPull12 + 10}\\text{ N}$`, `$${fPull12 - 5}\\text{ N}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Lực ma sát nghỉ cực đại $F_{\\text{msn, max}} = \\mu_n mg = 0{,}4\\cdot 10\\cdot 10 = 40\\text{ N}$. Vì $F = ${fPull12}\\text{ N} < 40\\text{ N}$ nên thùng chưa trượt và $F_{\\text{msn}} = F = ${fPull12}\\text{ N}$.`,
  });

  // Q13 (Ch.III): Atwood machine acceleration a = (m2 - m1)*g / (m1 + m2)
  const atCases = [
    { m1: 2, m2: 3, a: 2, t: 24 },
    { m1: 3, m2: 7, a: 4, t: 42 },
    { m1: 1, m2: 3, a: 5, t: 15 },
    { m1: 4, m2: 6, a: 2, t: 48 },
    { m1: 2, m2: 8, a: 6, t: 32 },
  ];
  const at = atCases[idx];
  const q13Correct = `$${at.a}\\text{ m/s}^2$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán động lực học hệ vật',
    difficulty: 'van-dung',
    prompt: `Hai vật khối lượng $m_1 = ${at.m1}\\text{ kg}$ và $m_2 = ${at.m2}\\text{ kg}$ được nối với nhau bằng sợi dây nhẹ không dãn vắt qua một ròng rọc cố định (bỏ qua khối lượng ròng rọc và ma sát). Thả cho hệ chuyển động tự do tại nơi có $g = 10\\text{ m/s}^2$. Độ lớn gia tốc của mỗi vật là:`,
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [`$10\\text{ m/s}^2$`, `$${at.a + 1}\\text{ m/s}^2$`, `$${fmtNum(at.a / 2, 1)}\\text{ m/s}^2$`],
      [`$${at.a + 2}\\text{ m/s}^2$`, `$${at.a + 3}\\text{ m/s}^2$`, `$${at.a + 4}\\text{ m/s}^2$`]
    ),
    rotateSeed: idx,
    explanation: `Áp dụng Định luật 2 Newton cho hệ hai vật: $a = \\dfrac{(m_2 - m_1)g}{m_1 + m_2} = \\dfrac{(${at.m2} - ${at.m1})\\cdot 10}{${at.m1 + at.m2}} = ${at.a}\\text{ m/s}^2$.`,
  });

  // Q14 (Ch.III): Atwood tension T = m1*(g + a)
  const q14Correct = `$${at.t}\\text{ N}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán động lực học hệ vật',
    difficulty: 'van-dung',
    prompt: `Trong bài toán hai vật $m_1 = ${at.m1}\\text{ kg}$ và $m_2 = ${at.m2}\\text{ kg}$ vắt qua ròng rọc cố định nhẹ, không ma sát ($g = 10\\text{ m/s}^2$), độ lớn lực căng dây treo bằng:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [`$${at.m1 * 10}\\text{ N}$`, `$${at.m2 * 10}\\text{ N}$`, `$${(at.m1 + at.m2) * 10}\\text{ N}$`],
      [`$${at.t + 6}\\text{ N}$`, `$${at.t - 6}\\text{ N}$`, `$${at.t + 12}\\text{ N}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Với $a = ${at.a}\\text{ m/s}^2$, xét vật nhẹ $m_1$ đi lên: $T - m_1 g = m_1 a \\Rightarrow T = ${at.m1}(10 + ${at.a}) = ${at.t}\\text{ N}$.`,
  });

  // Q15 (Ch.III): Newton 2nd law ratio (same force, m2 = 2*m1)
  const aFirst = 4 + idx * 2;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'nhan-biet',
    prompt: `Một hợp lực không đổi $F$ tác dụng lên vật khối lượng $m_1$ gây ra gia tốc $${aFirst}\\text{ m/s}^2$. Nếu hợp lực $F$ đó tác dụng lên vật khối lượng $m_2 = 2m_1$ thì gia tốc của vật $m_2$ là:`,
    correct: `$${aFirst / 2}\\text{ m/s}^2$`,
    wrongs: [`$${aFirst * 2}\\text{ m/s}^2$`, `$${aFirst}\\text{ m/s}^2$`, `$${aFirst / 4}\\text{ m/s}^2$`],
    rotateSeed: idx + 2,
    explanation: `Với cùng hợp lực $F$, gia tốc tỉ lệ nghịch với khối lượng: $a_2 = \\dfrac{a_1}{2} = ${aFirst / 2}\\text{ m/s}^2$.`,
  });

  // Q16 (Ch.III): Uniform velocity -> net force = 0 -> F_pull = F_mst
  const m16 = 8 + idx * 2;
  const mu16 = 0.25;
  const f16 = mu16 * m16 * 10;
  const q16Correct = `$${fmtNum(f16, 1)}\\text{ N}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c3',
    lesson: 'Bài 14 & 18. Định luật 1 Newton và Lực ma sát',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $${m16}\\text{ kg}$ chuyển động thẳng đều trên mặt sàn ngang nhờ lực kéo ngang $F$. Biết hệ số ma sát trượt giữa vật và sàn là $\\mu = 0{,}25$, lấy $g = 10\\text{ m/s}^2$. Độ lớn lực kéo $F$ là:`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [`$${m16 * 10}\\text{ N}$`, `$${fmtNum(f16 * 2, 1)}\\text{ N}$`, `$0\\text{ N}$`],
      [`$${fmtNum(f16 + 5, 1)}\\text{ N}$`, `$${fmtNum(f16 + 10, 1)}\\text{ N}$`, `$${fmtNum(f16 + 15, 1)}\\text{ N}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Vật chuyển động thẳng đều nên hợp lực bằng $0$, suy ra $F = F_{\\text{mst}} = \\mu mg = 0{,}25\\cdot ${m16}\\cdot 10 = ${fmtNum(f16, 1)}\\text{ N}$.`,
  });

  // Q17 (Ch.III): Steering wheel couple moment M = F * d (d = diameter 2R)
  const fWheel = 10 + idx * 2;
  const mWheel = fWheel * 0.4;
  const q17Correct = `$${fmtNum(mWheel, 1)}\\text{ N}\\cdot\\text{m}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'nhan-biet',
    prompt: `Tài xế đặt hai tay lên hai điểm đối diện trên vành vô lăng ô tô có đường kính $40\\text{ cm}$, tác dụng một ngẫu lực có độ lớn mỗi lực bằng $F = ${fWheel}\\text{ N}$ theo phương tiếp tuyến với vành vô lăng. Moment của ngẫu lực là:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [`$${fmtNum(mWheel * 2, 1)}\\text{ N}\\cdot\\text{m}$`, `$${fWheel * 40}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(mWheel / 2, 1)}\\text{ N}\\cdot\\text{m}$`],
      [`$${fmtNum(mWheel + 3, 1)}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(mWheel + 5, 1)}\\text{ N}\\cdot\\text{m}$`, `$${fmtNum(mWheel + 7, 1)}\\text{ N}\\cdot\\text{m}$`]
    ),
    rotateSeed: idx,
    explanation: `Khoảng cách giữa hai giá lực bằng đường kính $d = 0{,}4\\text{ m}$. Moment ngẫu lực $M = F\\cdot d = ${fWheel}\\cdot 0{,}4 = ${fmtNum(mWheel, 1)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q18 (Ch.III): Fulcrum position on light rod of length 1 m with P1, P2 at ends
  const leverCases = [
    { lCm: 120, p1: 20, p2: 40, xCm: 80 },
    { lCm: 100, p1: 20, p2: 60, xCm: 75 },
    { lCm: 100, p1: 40, p2: 60, xCm: 60 },
    { lCm: 150, p1: 30, p2: 60, xCm: 100 },
    { lCm: 160, p1: 30, p2: 50, xCm: 100 },
  ];
  const lc = leverCases[idx];
  const q18Correct = `$${lc.xCm}\\text{ cm}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh nhẹ $AB$ dài $${lc.lCm}\\text{ cm}$, treo ở đầu $A$ vật nặng $P_1 = ${lc.p1}\\text{ N}$ và ở đầu $B$ vật nặng $P_2 = ${lc.p2}\\text{ N}$. Để thanh nằm cân bằng theo phương ngang, điểm tựa $O$ phải đặt cách đầu $A$ một đoạn bằng:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [`$${lc.lCm - lc.xCm}\\text{ cm}$`, `$${lc.lCm / 2}\\text{ cm}$`, `$${lc.xCm - 20}\\text{ cm}$`],
      [`$${lc.xCm + 15}\\text{ cm}$`, `$${lc.xCm + 25}\\text{ cm}$`, `$${lc.xCm - 10}\\text{ cm}$`]
    ),
    rotateSeed: idx + 1,
    explanation: `Quy tắc moment: $P_1\\cdot OA = P_2\\cdot OB \\Leftrightarrow ${lc.p1}x = ${lc.p2}(${lc.lCm} - x) \\Rightarrow x = ${lc.xCm}\\text{ cm}$.`,
  });

  // TF1 (Ch.III): Pulling block with oblique force at 30° upwards on rough floor
  // m = 5 kg -> mg = 50 N. F = 20 N at 30° -> Fy = 10 N, Fx = 10*sqrt(3) ≈ 17.32 N. N = 50 - 10 = 40 N.
  // mu = 0.2 -> F_mst = 0.2 * 40 = 8 N.
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát khi kéo xiên góc',
    difficulty: 'van-dung',
    prompt: `Một thùng hàng khối lượng $m = 5\\text{ kg}$ đặt trên sàn ngang có hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$. Người ta kéo thùng chuyển động bằng lực $F = 20\\text{ N}$ hướng lên trên, hợp với phương ngang một góc $30^\\circ$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thành phần lực kéo theo phương ngang là $F_x = 10\\sqrt{3}\\text{ N}$.`, isTrue: true },
      { text: `Phản lực (áp lực) của mặt sàn tác dụng lên thùng là $N = 50\\text{ N}$.`, isTrue: false }, // 50 - 20*0.5 = 40 N
      { text: `Độ lớn lực ma sát trượt tác dụng lên thùng là $F_{\\text{mst}} = 8\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc chuyển động của thùng là $a = \\dfrac{10\\sqrt{3} - 8}{5}\\text{ m/s}^2$.`, isTrue: true },
    ],
    explanation: `$F_x = 20\\cos 30^\\circ = 10\\sqrt{3}\\text{ N}$, $F_y = 20\\sin 30^\\circ = 10\\text{ N}$. Do đó $N = mg - F_y = 50 - 10 = 40\\text{ N}$ (ý b sai), $F_{\\text{mst}} = 0{,}2\\cdot 40 = 8\\text{ N}$, $a = \\dfrac{F_x - F_{\\text{mst}}}{m} = \\dfrac{10\\sqrt{3} - 8}{5}\\text{ m/s}^2$.`,
  });

  // TF2 (Ch.III): Atwood machine two masses m1, m2
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật vắt qua ròng rọc cố định',
    difficulty: 'van-dung',
    prompt: `Hai vật khối lượng $m_1 = ${at.m1}\\text{ kg}$ và $m_2 = ${at.m2}\\text{ kg}$ nối với nhau bằng sợi dây nhẹ không dãn vắt qua ròng rọc cố định nhẹ, không ma sát. Thả nhẹ cho hệ chuyển động tại nơi có $g = 10\\text{ m/s}^2$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Vật $m_2$ chuyển động nhanh dần đều đi xuống còn vật $m_1$ đi lên với cùng độ lớn gia tốc.`, isTrue: true },
      { text: `Độ lớn gia tốc của hệ là $a = ${at.a}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Độ lớn lực căng dây là $T = ${at.t}\\text{ N}$.`, isTrue: true },
      { text: `Lực căng $T$ nhỏ hơn trọng lượng của vật $m_1$.`, isTrue: false }, // m1 accelerates UP -> T > m1*g
    ],
    explanation: `Vì $m_2 > m_1$ nên $m_2$ đi xuống và $m_1$ đi lên nhanh dần đều, suy ra $T > P_1 = ${at.m1 * 10}\\text{ N}$ (ý d sai). Ta tính được $a = ${at.a}\\text{ m/s}^2$ và $T = ${at.t}\\text{ N}$.`,
  });

  // TF3 (Ch.III): Inclined plane 30° WITH friction (mu = sqrt(3)/5 or numeric)
  // Angle 30°, sin 30 = 0.5, cos 30 = sqrt(3)/2. Take mu = 0.2 * sqrt(3) -> mu * cos 30 = 0.3 -> a = 10*(0.5 - 0.3) = 2 m/s^2!
  // Let's use clean symbolic/exact values: angle 30°, m = 4 kg, F_mst = 8 N given directly or mu = 0.2/sqrt(3) -> better give slope 30° and F_mst = 8 N!
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Chuyển động trên mặt phẳng nghiêng có ma sát',
    difficulty: 'van-dung',
    prompt: `Một vật khối lượng $m = 4\\text{ kg}$ trượt không vận tốc đầu từ đỉnh một dốc nghiêng góc $30^\\circ$ so với phương ngang, dài $12\\text{ m}$, biết độ lớn lực ma sát trượt dọc mặt dốc không đổi bằng $F_{\\text{mst}} = 8\\text{ N}$ (lấy $g = 10\\text{ m/s}^2$). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thành phần trọng lực kéo vật dọc xuống dốc là $P_x = 20\\text{ N}$.`, isTrue: true },
      { text: `Hợp lực dọc theo mặt phẳng nghiêng làm vật trượt xuống có độ lớn $12\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc trượt của vật xuống dốc bằng $3\\text{ m/s}^2$.`, isTrue: true },
      { text: `Thời gian để vật trượt hết dốc dài $12\\text{ m}$ là $4\\text{ s}$.`, isTrue: false }, // 0.5 * 3 * t^2 = 12 => t^2 = 8 => t = 2*sqrt(2) s
    ],
    explanation: `$P_x = mg\\sin 30^\\circ = 4\\cdot 10\\cdot 0{,}5 = 20\\text{ N}$; $F_{\\text{hl}} = 20 - 8 = 12\\text{ N}$; $a = \\dfrac{12}{4} = 3\\text{ m/s}^2$. Thời gian trượt $t = \\sqrt{\\dfrac{2\\cdot 12}{3}} = 2\\sqrt{2}\\text{ s} \\ne 4\\text{ s}$ (ý d sai).`,
  });

  // TF4 (Ch.III): Uniform beam on fulcrum with extra weight
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh đồng chất tiết diện đều $AB$ dài $2\\text{ m}$, có trọng lượng $P = 40\\text{ N}$ (trọng tâm $G$ ở trung điểm $AB$). Đặt thanh nằm ngang lên điểm tựa $O$ sao cho $OA = 0{,}6\\text{ m}$ và tác dụng một lực thẳng đứng hướng lên tại đầu $B$ để giữ thanh cân bằng. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Khoảng cách từ điểm tựa $O$ đến trọng tâm $G$ của thanh là $OG = 0{,}4\\text{ m}$.`, isTrue: true },
      { text: `Khoảng cách từ điểm tựa $O$ đến đầu $B$ là $OB = 1{,}4\\text{ m}$.`, isTrue: true },
      { text: `Moment của trọng lực thanh đối với điểm tựa $O$ là $M_P = 16\\text{ N}\\cdot\\text{m}$.`, isTrue: true },
      { text: `Để thanh cân bằng thì lực nâng tại $B$ phải có độ lớn $F = 20\\text{ N}$.`, isTrue: false }, // 16 / 1.4 = 11.43 N
    ],
    explanation: `$AG = 1\\text{ m} \\Rightarrow OG = 1 - 0{,}6 = 0{,}4\\text{ m}$, $OB = 2 - 0{,}6 = 1{,}4\\text{ m}$, $M_P = 40\\cdot 0{,}4 = 16\\text{ N}\\cdot\\text{m}$. Lực nâng $F = \\dfrac{16}{1{,}4} \\approx 11{,}43\\text{ N}$ (ý d sai).`,
  });

  // Short 1 (Ch.III): Horizontal component Fx at 60°
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'nhan-biet',
    prompt: `Phân tích lực $F = ${fRes7}\\text{ N}$ thành hai thành phần vuông góc theo hệ trục $Oxy$, biết $\\vec{F}$ hợp với trục $Ox$ góc $60^\\circ$. Tính độ lớn thành phần $F_x$ (đơn vị $\\text{N}$).`,
    value: fRes7 / 2,
    maxDecimals: 1,
    unit: 'N',
    explanation: `$F_x = F\\cos 60^\\circ = ${fRes7}\\cdot 0{,}5 = ${fRes7 / 2}\\text{ N}$.`,
  });

  // Short 2 (Ch.III): Archimedes force
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực cản và lực nâng',
    difficulty: 'nhan-biet',
    prompt: `Tính độ lớn lực đẩy Archimedes (đơn vị $\\text{N}$) tác dụng lên một vật thể tích $${volDm3}\\text{ dm}^3$ khi nhúng chìm hoàn toàn trong nước có khối lượng riêng $1000\\text{ kg/m}^3$, lấy $g = 10\\text{ m/s}^2$.`,
    value: fArch,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Áp dụng công thức lực đẩy Ác-si-mét $F_A = \\rho g V$.\n**Bước 2:** Thay $\\rho = 1000\\text{ kg/m}^3$, $g = 10\\text{ m/s}^2$, $V = ${fmtNum(volDm3 / 1000, 3)}\\text{ m}^3$: $F_A = 1000\\cdot 10\\cdot ${fmtNum(volDm3 / 1000, 3)} = ${fArch}\\text{ N}$.`,
  });

  // Short 3 (Ch.III): Elevator rope tension going down accelerating
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17 & 20. Lực căng dây',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $${mElev}\\text{ kg}$ được treo vào trần thang máy đang đi xuống nhanh dần đều với gia tốc $2\\text{ m/s}^2$, lấy $g = 10\\text{ m/s}^2$. Tính độ lớn lực căng của dây treo theo đơn vị $\\text{N}$.`,
    value: tElev,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Chọn chiều dương hướng xuống cùng chiều chuyển động nhanh dần đều: $P - T = ma$.\n**Bước 2:** Suy ra $T = m(g - a) = ${mElev}\\cdot (10 - 2) = ${tElev}\\text{ N}$.`,
  });

  // Short 4 (Ch.III): Atwood acceleration
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật vắt qua ròng rọc cố định',
    difficulty: 'van-dung',
    prompt: `Hai vật có khối lượng $m_1 = ${at.m1}\\text{ kg}$ và $m_2 = ${at.m2}\\text{ kg}$ nối bằng dây nhẹ không dãn vắt qua ròng rọc cố định (bỏ qua ma sát và khối lượng ròng rọc), lấy $g = 10\\text{ m/s}^2$. Tính độ lớn gia tốc chuyển động của hệ (đơn vị $\\text{m/s}^2$).`,
    value: at.a,
    maxDecimals: 2,
    unit: 'm/s^2',
    explanation: `**Bước 1:** Hợp lực gây chuyển động cho cả hệ là $P_2 - P_1 = (m_2 - m_1)g$.\n**Bước 2:** Gia tốc $a = \\dfrac{(${at.m2} - ${at.m1})\\cdot 10}{${at.m1 + at.m2}} = ${at.a}\\text{ m/s}^2$.`,
  });

  // Short 5 (Ch.III): Atwood tension
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật vắt qua ròng rọc cố định',
    difficulty: 'van-dung',
    prompt: `Với hệ hai vật $m_1 = ${at.m1}\\text{ kg}$ và $m_2 = ${at.m2}\\text{ kg}$ vắt qua ròng rọc cố định nhẹ không ma sát ở câu trên ($g = 10\\text{ m/s}^2$), tính độ lớn lực căng dây (đơn vị $\\text{N}$).`,
    value: at.t,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Gia tốc hệ $a = \\dfrac{(${at.m2} - ${at.m1})\\cdot 10}{${at.m1 + at.m2}} = ${at.a}\\text{ m/s}^2$ (vật $m_1$ đi lên).\n**Bước 2:** Xét riêng vật $m_1$: $T - P_1 = m_1 a \\Rightarrow T = m_1(g + a) = ${at.m1}(10 + ${at.a}) = ${at.t}\\text{ N}$.`,
  });

  // Short 6 (Ch.III): Fulcrum position OA on light rod
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh nhẹ $AB$ dài $${lc.lCm}\\text{ cm}$ treo vật nặng $P_1 = ${lc.p1}\\text{ N}$ ở đầu $A$ và $P_2 = ${lc.p2}\\text{ N}$ ở đầu $B$. Hỏi điểm tựa $O$ phải đặt cách đầu $A$ bao nhiêu $\\text{cm}$ để thanh cân bằng nằm ngang?`,
    value: lc.xCm,
    maxDecimals: 1,
    unit: 'cm',
    explanation: `**Bước 1:** Gọi $OA = x\\text{ (cm)} \\Rightarrow OB = ${lc.lCm} - x\\text{ (cm)}$.\n**Bước 2:** Theo quy tắc moment quanh điểm tựa $O$: $P_1\\cdot OA = P_2\\cdot OB \\Leftrightarrow ${lc.p1}x = ${lc.p2}(${lc.lCm} - x) \\Rightarrow x = ${lc.xCm}\\text{ cm}$.`,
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
    code: `VATLI10-CK1-${numStr}`,
    title: EXTRA_TITLES[idx],
    subject: 'vat-li',
    term: 'ck1',
    category: 'ly-ck1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
    sourceNote: 'Tham khảo đề thi Cuối HK1 Vật lí 10 trên VietJack, ThuVienHocLieu & Google Drive Form 2025, chuẩn KNTT Ch.I–III.',
    questions,
  };
});
