import type { Exam, Question } from '@/types/exam';
import { fmtNum, makeMcq, makeShort, makeTf, shuffleWithSeed, uniqueWrongs } from './helpers';

const EXAM_TITLES = [
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 01 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 02 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 03 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 04 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 05 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 06 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 07 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 08 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 09 (Chuẩn cấu trúc 2025)',
  'Đề tự luyện Cuối HK1 Vật lí 10 — Đề số 10 (Tổng hợp chuẩn cấu trúc 2025)',
];

const CH3_THEORY_BANK = [
  {
    prompt: 'Theo Định luật 1 Newton, nếu một vật đang chuyển động thẳng đều và hợp lực tác dụng lên vật đột ngột triệt tiêu thì vật sẽ:',
    correct: 'Tiếp tục chuyển động thẳng đều mãi mãi với vận tốc cũ.',
    wrongs: [
      'Dừng lại ngay lập tức.',
      'Chuyển động chậm dần đều rồi dừng lại.',
      'Chuyển động nhanh dần đều theo hướng cũ.',
    ] as [string, string, string],
    explanation: 'Định luật 1 Newton khẳng định: khi hợp lực bằng $\\vec{0}$, vật đang chuyển động sẽ tiếp tục chuyển động thẳng đều.',
  },
  {
    prompt: 'Quán tính của một vật là tính chất của mọi vật có xu hướng bảo toàn vận tốc về cả hướng và độ lớn. Đại lượng đặc trưng cho mức quán tính của vật là:',
    correct: 'Khối lượng $m$ của vật.',
    wrongs: [
      'Trọng lượng $P$ của vật.',
      'Thể tích $V$ của vật.',
      'Tốc độ tức thời $v$ của vật.',
    ] as [string, string, string],
    explanation: 'Khối lượng là đại lượng đặc trưng cho mức quán tính của vật: khối lượng càng lớn, mức quán tính càng lớn.',
  },
  {
    prompt: 'Cặp "lực và phản lực" trong Định luật 3 Newton có đặc điểm nào sau đây?',
    correct: 'Cùng giá, cùng độ lớn, ngược chiều và đặt vào hai vật khác nhau.',
    wrongs: [
      'Cùng giá, cùng độ lớn, ngược chiều và đặt vào cùng một vật nên cân bằng nhau.',
      'Xuất hiện và mất đi ở hai thời điểm khác nhau.',
      'Luôn có bản chất vật lí khác nhau (một lực là trọng lực, một lực là ma sát).',
    ] as [string, string, string],
    explanation: 'Hai lực trực đối trong định luật 3 Newton đặt vào hai vật tương tác khác nhau nên không thể triệt tiêu nhau.',
  },
  {
    prompt: 'Khi nói về lực ma sát trượt tác dụng lên một vật trượt trên bề mặt phẳng, phát biểu nào sau đây SAI?',
    correct: 'Độ lớn lực ma sát trượt tỉ lệ thuận với diện tích tiếp xúc giữa hai bề mặt.',
    wrongs: [
      'Lực ma sát trượt có hướng ngược với hướng chuyển động tương đối của vật.',
      'Độ lớn lực ma sát trượt tỉ lệ thuận với độ lớn áp lực $N$.',
      'Hệ số ma sát trượt phụ thuộc vào vật liệu và tình trạng hai mặt tiếp xúc.',
    ] as [string, string, string],
    explanation: 'Công thức $F_{\\text{mst}} = \\mu_t N$ cho thấy lực ma sát trượt không phụ thuộc vào diện tích mặt tiếp xúc (với bề mặt đồng nhất).',
  },
  {
    prompt: 'Lực nâng của không khí tác dụng lên cánh máy bay hoặc lực đẩy Archimedes tác dụng lên vật nhúng trong chất lỏng đều phụ thuộc vào sự chênh lệch áp suất chất lưu. Phát biểu nào đúng về lực đẩy Archimedes?',
    correct: 'Có phương thẳng đứng, chiều từ dưới lên và độ lớn bằng trọng lượng phần chất lưu bị vật chiếm chỗ.',
    wrongs: [
      'Có phương nằm ngang, ngược chiều chuyển động của vật.',
      'Luôn có độ lớn bằng trọng lượng của chính vật đó.',
      'Chỉ xuất hiện khi vật chuyển động rất nhanh trong chất lưu.',
    ] as [string, string, string],
    explanation: 'Lực đẩy Archimedes $\\vec{F}_A$ hướng thẳng đứng lên trên và có độ lớn $F_A = \\rho\\cdot g\\cdot V$ bằng trọng lượng khối chất lưu bị chiếm chỗ.',
  },
  {
    prompt: 'Lực cản của chất lưu (không khí, nước) tác dụng lên một vật chuyển động bên trong nó có đặc điểm:',
    correct: 'Ngược hướng chuyển động và độ lớn tăng khi tốc độ vật tăng.',
    wrongs: [
      'Cùng hướng chuyển động để giúp vật đi nhanh hơn.',
      'Không phụ thuộc vào hình dạng và tốc độ của vật.',
      'Luôn bằng không với mọi vật có khối lượng lớn.',
    ] as [string, string, string],
    explanation: 'Lực cản chất lưu luôn cản trở chuyển động (ngược hướng vận tốc) và tăng theo tốc độ cũng như diện tích cản của vật.',
  },
  {
    prompt: 'Moment lực đối với một trục quay là đại lượng đặc trưng cho:',
    correct: 'Tác dụng làm quay của lực quanh trục quay đó.',
    wrongs: [
      'Tác dụng làm vật chuyển động tịnh tiến nhanh dần.',
      'Khối lượng riêng của vật rắn.',
      'Độ lớn áp lực nén vuông góc lên mặt phẳng đỡ.',
    ] as [string, string, string],
    explanation: 'Moment lực $M = F\\cdot d$ đặc trưng cho tác dụng làm quay vật rắn quanh trục quay cố định.',
  },
  {
    prompt: 'Ngẫu lực là hệ hai lực song song:',
    correct: 'Ngược chiều, có độ lớn bằng nhau và cùng tác dụng vào một vật.',
    wrongs: [
      'Cùng chiều, có độ lớn bằng nhau và đặt vào hai vật khác nhau.',
      'Ngược chiều, có cùng giá và tác dụng vào cùng một điểm.',
      'Vuông góc với nhau và có độ lớn bằng nhau.',
    ] as [string, string, string],
    explanation: 'Ngẫu lực gồm hai lực song song, ngược chiều, cùng độ lớn ($F_1 = F_2 = F$), không cùng giá, cùng đặt vào một vật rắn.',
  },
  {
    prompt: 'Phân biệt khối lượng và trọng lượng của một vật: phát biểu nào sau đây đúng?',
    correct: 'Khối lượng là đại lượng vô hướng không đổi khi đưa vật lên Mặt Trăng, còn trọng lượng thay đổi theo gia tốc trọng trường $g$.',
    wrongs: [
      'Cả khối lượng và trọng lượng đều đo bằng đơn vị Niutơn ($\\text{N}$).',
      'Trọng lượng không thay đổi tại mọi nơi trong vũ trụ.',
      'Khối lượng là vectơ hướng thẳng đứng xuống tâm Trái Đất.',
    ] as [string, string, string],
    explanation: 'Khối lượng $m$ (đơn vị $\\text{kg}$) đặc trưng cho lượng chất và quán tính nên không đổi, còn trọng lượng $P = mg$ (đơn vị $\\text{N}$) phụ thuộc vào $g$.',
  },
  {
    prompt: 'Khi một vật rắn chịu tác dụng của ba lực không song song ở trạng thái cân bằng thì:',
    correct: 'Ba lực đó đồng phẳng, đồng quy và hợp lực của hai lực bất kì cân bằng với lực thứ ba.',
    wrongs: [
      'Ba lực đó có độ lớn luôn bằng nhau.',
      'Ba lực đó đôi một vuông góc với nhau.',
      'Giá của ba lực tạo thành một tam giác vuông.',
    ] as [string, string, string],
    explanation: 'Điều kiện cân bằng của vật rắn dưới tác dụng của ba lực không song song là chúng phải đồng phẳng, đồng quy và $\\vec{F}_1 + \\vec{F}_2 + \\vec{F}_3 = \\vec{0}$.',
  },
];

export const LY_CK1_EXAMS: Exam[] = Array.from({ length: 10 }, (_, idx) => {
  const numStr = String(idx + 1).padStart(2, '0');
  const examId = `ly-ck1-${numStr}`;
  const prefix = `lck1-${numStr}`;

  // Q1 (Ch.I review): Relative error
  const mVal = 50 + idx * 10;
  const errVal = 1 + (idx % 2);
  const relPct = (errVal / mVal) * 100;
  const q1Correct = `$${fmtNum(relPct, 2)}\\%$`;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: `Một phép đo khối lượng thu được kết quả $m = ${mVal} \\pm ${errVal}\\text{ (g)}$. Sai số tỉ đối của phép đo này là:`,
    correct: q1Correct,
    wrongs: uniqueWrongs(
      q1Correct,
      [
        `$${fmtNum(relPct * 2, 2)}\\%$`,
        `$${fmtNum(relPct / 2, 2)}\\%$`,
        `$${fmtNum(errVal, 2)}\\%$`,
      ],
      [
        `$${fmtNum(relPct + 1.5, 2)}\\%$`,
        `$${fmtNum(relPct + 3, 2)}\\%$`,
        `$${fmtNum(relPct + 4.5, 2)}\\%$`,
      ]
    ),
    rotateSeed: idx,
    explanation: `Sai số tỉ đối $\\delta m = \\dfrac{\\Delta m}{\\bar{m}}\\cdot 100\\% = \\dfrac{${errVal}}{${mVal}}\\cdot 100\\% = ${fmtNum(relPct, 2)}\\%$.`,
  });

  // Q2 (Ch.II review): UAM speed
  const v0R = 5 + idx;
  const aR = 2;
  const tR = 4;
  const dR = v0R * tR + 0.5 * aR * tR * tR;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'nhan-biet',
    prompt: `Một xe đang chạy với vận tốc $${v0R}\\text{ m/s}$ thì tăng tốc đều với gia tốc $2\\text{ m/s}^2$. Độ dịch chuyển của xe sau $4\\text{ s}$ là:`,
    correct: `$${dR}\\text{ m}$`,
    wrongs: [`$${v0R * tR}\\text{ m}$`, `$${dR + 8}\\text{ m}$`, `$${dR - 6}\\text{ m}$`],
    rotateSeed: idx + 1,
    explanation: `$d = v_0 t + \\dfrac{1}{2}at^2 = ${v0R}\\cdot 4 + \\dfrac{1}{2}\\cdot 2\\cdot 4^2 = ${dR}\\text{ m}$.`,
  });

  // Q3 (Ch.II review): Free fall time
  const hFall = [20, 45, 80, 125, 20, 45, 80, 125, 45, 80][idx];
  const tFall = Math.sqrt((2 * hFall) / 10);
  const q3Correct = `$${tFall}\\text{ s}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt: `Một vật rơi tự do từ độ cao $${hFall}\\text{ m}$ tại nơi có $g = 10\\text{ m/s}^2$. Thời gian rơi của vật tới mặt đất là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [`$${tFall * 2}\\text{ s}$`, `$${tFall + 1}\\text{ s}$`, `$${hFall / 10}\\text{ s}$`],
      [`$${tFall + 3}\\text{ s}$`, `$${tFall + 4}\\text{ s}$`, `$${tFall + 5}\\text{ s}$`]
    ),
    rotateSeed: idx + 2,
    explanation: `$t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot ${hFall}}{10}} = ${tFall}\\text{ s}$.`,
  });

  // Q4 (Ch.II review): Horizontal throw range
  const v0H = 12 + idx * 2;
  const lH = v0H * tFall;
  const q4Correct = `$${lH}\\text{ m}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Một vật được ném ngang từ độ cao $${hFall}\\text{ m}$ với tốc độ ban đầu $${v0H}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Tầm bay xa của vật là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$${lH + 12}\\text{ m}$`, `$${v0H * 2}\\text{ m}$`, `$${Math.round(lH / 2)}\\text{ m}$`],
      [`$${lH + 20}\\text{ m}$`, `$${lH + 30}\\text{ m}$`, `$${lH + 40}\\text{ m}$`]
    ),
    rotateSeed: idx + 3,
    explanation: `Thời gian bay $t = \\sqrt{\\dfrac{2h}{g}} = ${tFall}\\text{ s}$, tầm xa $L = v_0 t = ${v0H}\\cdot ${tFall} = ${lH}\\text{ m}$.`,
  });

  // Q5, Q6, Q7 (Ch.III theory)
  const th1 = CH3_THEORY_BANK[idx];
  const th2 = CH3_THEORY_BANK[(idx + 3) % 10];
  const th3 = CH3_THEORY_BANK[(idx + 6) % 10];
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 14–16. Ba định luật Newton',
    difficulty: 'nhan-biet',
    prompt: th1.prompt,
    correct: th1.correct,
    wrongs: th1.wrongs,
    rotateSeed: idx,
    explanation: th1.explanation,
  });
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17–19. Trọng lực, lực căng, ma sát, lực cản',
    difficulty: 'nhan-biet',
    prompt: th2.prompt,
    correct: th2.correct,
    wrongs: th2.wrongs,
    rotateSeed: idx + 1,
    explanation: th2.explanation,
  });
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'nhan-biet',
    prompt: th3.prompt,
    correct: th3.correct,
    wrongs: th3.wrongs,
    rotateSeed: idx + 2,
    explanation: th3.explanation,
  });

  // Q8 (Ch.III): Resultant of two forces at 90° or 60°
  const fScale = 1 + (idx % 4);
  const f1 = 30 * fScale;
  const f2 = 40 * fScale;
  const fRes = 50 * fScale;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'nhan-biet',
    prompt: `Hai lực đồng quy có độ lớn lần lượt là $F_1 = ${f1}\\text{ N}$ và $F_2 = ${f2}\\text{ N}$, hợp với nhau một góc $90^\\circ$. Độ lớn hợp lực của hai lực này bằng:`,
    correct: `$${fRes}\\text{ N}$`,
    wrongs: [`$${f1 + f2}\\text{ N}$`, `$${f2 - f1}\\text{ N}$`, `$${fRes + 10}\\text{ N}$`],
    rotateSeed: idx + 3,
    explanation: `Vì hai lực vuông góc nhau nên $F = \\sqrt{F_1^2 + F_2^2} = \\sqrt{${f1}^2 + ${f2}^2} = ${fRes}\\text{ N}$.`,
  });

  // Q9 (Ch.III): Range of resultant force |F1 - F2| <= F <= F1 + F2
  const rF1 = 8 + idx;
  const rF2 = 12 + idx;
  const minR = rF2 - rF1; // 4
  const maxR = rF1 + rF2;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'thong-hieu',
    prompt: `Hai lực đồng quy có độ lớn là $${rF1}\\text{ N}$ và $${rF2}\\text{ N}$. Hợp lực của chúng KHÔNG thể có độ lớn nào sau đây?`,
    correct: `$${maxR + 3}\\text{ N}$`,
    wrongs: [`$${minR + 2}\\text{ N}$`, `$${rF2}\\text{ N}$`, `$${maxR - 2}\\text{ N}$`],
    rotateSeed: idx,
    explanation: `Độ lớn hợp lực phải thỏa mãn $|F_1 - F_2| \\le F \\le F_1 + F_2 \\Leftrightarrow ${minR}\\text{ N} \\le F \\le ${maxR}\\text{ N}$. Vậy hợp lực không thể bằng $${maxR + 3}\\text{ N}$.`,
  });

  // Q10 (Ch.III): Resultant at 60° or 120° (equal forces F1 = F2)
  const eqF = 15 + idx * 5;
  const is120 = idx % 2 === 1;
  const eqRes = is120 ? `${eqF}\\text{ N}` : `${eqF}\\sqrt{3}\\text{ N}`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'thong-hieu',
    prompt: `Cho hai lực đồng quy cùng độ lớn $F_1 = F_2 = ${eqF}\\text{ N}$ hợp với nhau một góc $${is120 ? '120' : '60'}^\\circ$. Độ lớn của hợp lực là:`,
    correct: `$${eqRes}$`,
    wrongs: [
      `$${is120 ? `${eqF}\\sqrt{3}\\text{ N}` : `${eqF}\\text{ N}`}$`,
      `$${2 * eqF}\\text{ N}$`,
      `$${eqF}\\sqrt{2}\\text{ N}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `$F = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos ${is120 ? '120' : '60'}^\\circ} = ${eqRes}$.`,
  });

  // Q11 (Ch.III): Newton's 2nd law F = ma
  const mass2 = 2 + (idx % 4); // 2, 3, 4, 5 kg
  const acc2 = 1.5 + (idx % 3) * 0.5; // 1.5, 2.0, 2.5 m/s^2
  const force2 = mass2 * acc2;
  const q11Correct = `$${fmtNum(force2, 1)}\\text{ N}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'nhan-biet',
    prompt: `Một vật có khối lượng $${mass2}\\text{ kg}$ thu được gia tốc $${fmtNum(acc2, 1)}\\text{ m/s}^2$ khi chịu tác dụng của hợp lực có độ lớn không đổi. Độ lớn của hợp lực đó là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [
        `$${fmtNum(force2 * 2, 1)}\\text{ N}$`,
        `$${fmtNum(mass2 / acc2, 2)}\\text{ N}$`,
        `$${fmtNum(force2 + 3, 1)}\\text{ N}$`,
      ],
      [
        `$${fmtNum(force2 + 5, 1)}\\text{ N}$`,
        `$${fmtNum(force2 + 7, 1)}\\text{ N}$`,
        `$${fmtNum(force2 + 9, 1)}\\text{ N}$`,
      ]
    ),
    rotateSeed: idx + 2,
    explanation: `Theo Định luật 2 Newton: $F = ma = ${mass2}\\cdot ${fmtNum(acc2, 1)} = ${fmtNum(force2, 1)}\\text{ N}$.`,
  });

  // Q12 (Ch.III): Newton's 2nd law kinematics combined (force acts for t seconds from rest -> distance or v)
  const m12 = 4;
  const f12 = 8 + idx * 4; // 8, 12, ... -> a = 2, 3, ...
  const a12 = f12 / m12;
  const t12 = 3;
  const s12 = 0.5 * a12 * t12 * t12;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt: `Một vật có khối lượng $m = 4\\text{ kg}$ đang nằm yên trên mặt sàn nằm ngang không ma sát thì chịu tác dụng của lực kéo ngang $F = ${f12}\\text{ N}$. Quãng đường vật đi được sau $3\\text{ s}$ kể từ lúc bắt đầu chuyển động là:`,
    correct: `$${fmtNum(s12, 1)}\\text{ m}$`,
    wrongs: [
      `$${fmtNum(a12 * t12, 1)}\\text{ m}$`,
      `$${fmtNum(s12 * 2, 1)}\\text{ m}$`,
      `$${fmtNum(s12 + 4.5, 1)}\\text{ m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Gia tốc của vật $a = \\dfrac{F}{m} = \\dfrac{${f12}}{4} = ${a12}\\text{ m/s}^2$. Quãng đường $s = \\dfrac{1}{2}at^2 = \\dfrac{1}{2}\\cdot ${a12}\\cdot 3^2 = ${fmtNum(s12, 1)}\\text{ m}$.`,
  });

  // Q13 (Ch.III): Weight & tension in equilibrium or elevator
  const mTens = 5 + idx;
  const gTens = 10;
  const tensP = mTens * gTens;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17. Trọng lực và lực căng',
    difficulty: 'nhan-biet',
    prompt: `Một vật có khối lượng $${mTens}\\text{ kg}$ được treo đứng yên vào một sợi dây mảnh nhẹ không dãn tại nơi có $g = 10\\text{ m/s}^2$. Độ lớn lực căng của sợi dây là:`,
    correct: `$${tensP}\\text{ N}$`,
    wrongs: [`$${mTens}\\text{ N}$`, `$${tensP * 2}\\text{ N}$`, `$${tensP / 2}\\text{ N}$`],
    rotateSeed: idx,
    explanation: `Khi vật đứng yên, lực căng dây cân bằng với trọng lực nên $T = P = mg = ${mTens}\\cdot 10 = ${tensP}\\text{ N}$.`,
  });

  // Q14 (Ch.III): Kinetic friction force F_mst = mu * m * g
  const mFric = 5 + (idx % 4) * 5; // 5, 10, 15, 20 kg
  const muFric = 0.2 + (idx % 3) * 0.1; // 0.2, 0.3, 0.4
  const fFric = Math.round(muFric * mFric * 10 * 100) / 100;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'nhan-biet',
    prompt: `Một thùng hàng khối lượng $${mFric}\\text{ kg}$ trượt trên mặt sàn nằm ngang có hệ số ma sát trượt $\\mu = ${fmtNum(muFric, 1)}$. Lấy $g = 10\\text{ m/s}^2$. Độ lớn lực ma sát trượt tác dụng lên thùng hàng bằng:`,
    correct: `$${fmtNum(fFric, 1)}\\text{ N}$`,
    wrongs: [
      `$${fmtNum(fFric * 2, 1)}\\text{ N}$`,
      `$${fmtNum(mFric * 10, 1)}\\text{ N}$`,
      `$${fmtNum(fFric / 10, 2)}\\text{ N}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Trên mặt phẳng ngang, áp lực $N = P = mg = ${mFric * 10}\\text{ N}$. Lực ma sát trượt $F_{\\text{mst}} = \\mu N = ${fmtNum(muFric, 1)}\\cdot ${mFric * 10} = ${fmtNum(fFric, 1)}\\text{ N}$.`,
  });

  // Q15 (Ch.III): Horizontal pull with friction -> acceleration
  const m15 = 4;
  const mu15 = 0.25;
  const fMst15 = mu15 * m15 * 10; // 10 N
  const fKeo15 = 18 + idx * 2; // 18, 20, 22... -> F_hl = 8, 10, 12...
  const a15 = (fKeo15 - fMst15) / m15;
  const q15Correct = `$${fmtNum(a15, 2)}\\text{ m/s}^2$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán động lực học',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $4\\text{ kg}$ đặt trên mặt bàn ngang có hệ số ma sát trượt $\\mu = 0{,}25$, lấy $g = 10\\text{ m/s}^2$. Tác dụng vào vật lực kéo ngang $F = ${fKeo15}\\text{ N}$. Gia tốc của vật là:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [
        `$${fmtNum(fKeo15 / m15, 2)}\\text{ m/s}^2$`,
        `$${fmtNum(a15 + 2.5, 2)}\\text{ m/s}^2$`,
        `$${fmtNum(a15 / 2, 2)}\\text{ m/s}^2$`,
      ],
      [
        `$${fmtNum(a15 + 1.5, 2)}\\text{ m/s}^2$`,
        `$${fmtNum(a15 + 3.5, 2)}\\text{ m/s}^2$`,
        `$${fmtNum(a15 + 4.5, 2)}\\text{ m/s}^2$`,
      ]
    ),
    rotateSeed: idx + 2,
    explanation: `Lực ma sát trượt $F_{\\text{mst}} = \\mu mg = 0{,}25\\cdot 4\\cdot 10 = 10\\text{ N}$. Gia tốc $a = \\dfrac{F - F_{\\text{mst}}}{m} = \\dfrac{${fKeo15} - 10}{4} = ${fmtNum(a15, 2)}\\text{ m/s}^2$.`,
  });

  // Q16 (Ch.III): Torque / Moment M = F * d
  const fMom = 20 + idx * 5;
  const dMomCm = 25 + (idx % 2) * 15; // 25 cm or 40 cm
  const mValMom = fMom * (dMomCm / 100);
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'nhan-biet',
    prompt: `Một lực có độ lớn $F = ${fMom}\\text{ N}$ tác dụng vào một vật rắn có trục quay cố định. Biết khoảng cách từ giá của lực đến trục quay là $d = ${dMomCm}\\text{ cm}$. Moment của lực này đối với trục quay bằng:`,
    correct: `$${fmtNum(mValMom, 2)}\\text{ N}\\cdot\\text{m}$`,
    wrongs: [
      `$${fMom * dMomCm}\\text{ N}\\cdot\\text{m}$`,
      `$${fmtNum(mValMom * 10, 2)}\\text{ N}\\cdot\\text{m}$`,
      `$${fmtNum(fMom / (dMomCm / 100), 2)}\\text{ N}\\cdot\\text{m}$`,
    ],
    rotateSeed: idx + 3,
    explanation: `Đổi $d = ${dMomCm}\\text{ cm} = ${fmtNum(dMomCm / 100, 2)}\\text{ m}$. Moment lực $M = F\\cdot d = ${fMom}\\cdot ${fmtNum(dMomCm / 100, 2)} = ${fmtNum(mValMom, 2)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q17 (Ch.III): Lever / Moment equilibrium
  const mLeft = 6 + idx;
  const dLeft = 40; // cm
  const dRight = 60; // cm
  const mRight = (mLeft * dLeft) / dRight;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'thong-hieu',
    prompt: `Một thanh nhẹ nằm ngang có trục quay tại điểm tựa $O$. Ở bên trái cách $O$ một đoạn $40\\text{ cm}$ người ta treo vật có trọng lượng $P_1 = ${mLeft * 10}\\text{ N}$. Để thanh cân bằng nằm ngang, cần treo ở bên phải cách $O$ một đoạn $60\\text{ cm}$ vật có trọng lượng $P_2$ bằng:`,
    correct: `$${fmtNum(mRight * 10, 1)}\\text{ N}$`,
    wrongs: [
      `$${mLeft * 10}\\text{ N}$`,
      `$${fmtNum((mLeft * 10 * dRight) / dLeft, 1)}\\text{ N}$`,
      `$${fmtNum(mRight * 5, 1)}\\text{ N}$`,
    ],
    rotateSeed: idx,
    explanation: `Áp dụng quy tắc moment lực: $P_1 d_1 = P_2 d_2 \\Rightarrow ${mLeft * 10}\\cdot 40 = P_2\\cdot 60 \\Rightarrow P_2 = ${fmtNum(mRight * 10, 1)}\\text{ N}$.`,
  });

  // Q18 (Ch.III): Couple moment M = F * d
  const fCoup = 15 + idx * 3;
  const dCoup = 0.2;
  const mCoup = fCoup * dCoup;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'thong-hieu',
    prompt: `Người thợ tác dụng một ngẫu lực lên cờ lê gồm hai lực song song ngược chiều có độ lớn $F = ${fCoup}\\text{ N}$, khoảng cách giữa hai giá của lực là $20\\text{ cm}$. Moment của ngẫu lực đó là:`,
    correct: `$${fmtNum(mCoup, 1)}\\text{ N}\\cdot\\text{m}$`,
    wrongs: [
      `$${fmtNum(mCoup * 2, 1)}\\text{ N}\\cdot\\text{m}$`,
      `$${fCoup * 20}\\text{ N}\\cdot\\text{m}$`,
      `$${fmtNum(mCoup / 2, 2)}\\text{ N}\\cdot\\text{m}$`,
    ],
    rotateSeed: idx + 1,
    explanation: `Moment ngẫu lực $M = F\\cdot d = ${fCoup}\\cdot 0{,}2 = ${fmtNum(mCoup, 1)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // TF1 (Ch.III): Resultant of two forces & equilibrium
  const tfF1 = 6 + (idx % 3) * 2;
  const tfF2 = 8 + (idx % 3) * 2;
  const tfFRes = Math.sqrt(tfF1 * tfF1 + tfF2 * tfF2);
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'thong-hieu',
    prompt: `Một chất điểm đứng yên dưới tác dụng của ba lực đồng phẳng $\\vec{F}_1, \\vec{F}_2, \\vec{F}_3$. Biết $F_1 = ${tfF1}\\text{ N}$, $F_2 = ${tfF2}\\text{ N}$ và hai lực $\\vec{F}_1, \\vec{F}_2$ vuông góc với nhau. Xét tính đúng, sai của các nhận định sau:`,
    statements: [
      { text: `Hợp lực của $\\vec{F}_1$ và $\\vec{F}_2$ có độ lớn bằng $${fmtNum(tfFRes, 2)}\\text{ N}$.`, isTrue: true },
      { text: `Để chất điểm cân bằng thì $\\vec{F}_3 = -(\\vec{F}_1 + \\vec{F}_2)$.`, isTrue: true },
      { text: `Độ lớn của lực $\\vec{F}_3$ bằng $${tfF1 + tfF2}\\text{ N}$.`, isTrue: false },
      { text: `Ba lực $\\vec{F}_1, \\vec{F}_2, \\vec{F}_3$ đồng quy tại chất điểm.`, isTrue: true },
    ],
    explanation: `Vì $\\vec{F}_1 \\perp \\vec{F}_2$ nên $F_{12} = \\sqrt{${tfF1}^2 + ${tfF2}^2} = ${fmtNum(tfFRes, 2)}\\text{ N}$. Chất điểm cân bằng nên $\\vec{F}_3 = -\\vec{F}_{12}$ và $F_3 = F_{12} = ${fmtNum(tfFRes, 2)}\\text{ N}$ (ý c sai).`,
  });

  // TF2 (Ch.III): Block pulled on horizontal surface with friction
  const bMass = 2 + (idx % 3); // 2, 3, 4 kg
  const bMu = 0.2;
  const bFric = bMass * 10 * bMu; // 4, 6, 8 N
  const bPull = bFric + bMass * 2; // guarantees exact acceleration a = 2 m/s^2!
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát và Bài toán động lực học',
    difficulty: 'van-dung',
    prompt: `Một vật khối lượng $m = ${bMass}\\text{ kg}$ đặt trên mặt sàn nằm ngang có hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$. Kéo vật chuyển động từ trạng thái đứng yên bằng lực nằm ngang $F = ${bPull}\\text{ N}$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Áp lực của vật lên mặt sàn có độ lớn $N = ${bMass * 10}\\text{ N}$.`, isTrue: true },
      { text: `Độ lớn lực ma sát trượt tác dụng lên vật là $F_{\\text{mst}} = ${bFric}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc chuyển động của vật bằng $2\\text{ m/s}^2$.`, isTrue: true },
      { text: `Sau $3\\text{ s}$ kể từ lúc bắt đầu kéo, vận tốc của vật đạt $8\\text{ m/s}$.`, isTrue: false }, // v = 2*3 = 6 m/s
    ],
    explanation: `$N = mg = ${bMass * 10}\\text{ N}$, $F_{\\text{mst}} = 0{,}2\\cdot ${bMass * 10} = ${bFric}\\text{ N}$, gia tốc $a = \\dfrac{${bPull} - ${bFric}}{${bMass}} = 2\\text{ m/s}^2$. Sau $3\\text{ s}$, $v = at = 6\\text{ m/s}$ (ý d sai).`,
  });

  // TF3 (Ch.III): Inclined plane without friction (sin 30° = 0.5)
  const incM = 4 + idx;
  const incG = 10;
  const incPx = incM * incG * 0.5; // m*g*sin30
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Một số ví dụ về cách giải bài toán động lực học',
    difficulty: 'van-dung',
    prompt: `Thả cho một vật khối lượng $m = ${incM}\\text{ kg}$ trượt không vận tốc đầu từ đỉnh một mặt phẳng nghiêng nhẵn (bỏ qua ma sát) dài $10\\text{ m}$, nghiêng góc $30^\\circ$ so với phương ngang. Lấy $g = 10\\text{ m/s}^2$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Thành phần trọng lực kéo vật dọc theo mặt phẳng nghiêng có độ lớn $P_x = ${incPx}\\text{ N}$.`, isTrue: true },
      { text: `Phản lực của mặt phẳng nghiêng có độ lớn $N = ${incM * 10}\\text{ N}$.`, isTrue: false }, // mg cos 30 = 5*sqrt(3)*m
      { text: `Gia tốc của vật trên mặt phẳng nghiêng là $5\\text{ m/s}^2$.`, isTrue: true },
      { text: `Thời gian để vật trượt hết mặt phẳng nghiêng dài $10\\text{ m}$ là $2\\text{ s}$.`, isTrue: true }, // 0.5 * 5 * 2^2 = 10m
    ],
    diagram: {
      kind: 'incline-fbd',
      caption: 'Vật trượt trên mặt phẳng nghiêng nhẵn góc 30°',
      angleDeg: 30,
      massLabel: `${incM} kg`,
      showNormal: false,
      showComponents: false,
      showFriction: false,
    },
    explanation: `**Bước 1:** Phân tích trọng lực $\\vec{P}$ thành thành phần dọc dốc $P_x = mg\\sin 30^\\circ = ${incPx}\\text{ N}$ và vuông góc dốc $P_y = N = mg\\cos 30^\\circ = ${incM * 5}\\sqrt{3}\\text{ N}$ (ý b sai).\n**Bước 2:** Gia tốc $a = g\\sin 30^\\circ = 5\\text{ m/s}^2$; thời gian trượt $t = \\sqrt{\\dfrac{2\\cdot 10}{5}} = 2\\text{ s}$.`,
    solutionDiagram: {
      kind: 'incline-fbd',
      caption: 'Phân tích lực chi tiết: Px = mg·sin30° và Py = N = mg·cos30°',
      angleDeg: 30,
      massLabel: `${incM} kg`,
      showNormal: true,
      showComponents: true,
      showFriction: false,
    },
  });

  // TF4 (Ch.II & Ch.III integrated): 10 diverse braking-by-friction cases
  const brakeCases = [
    { surface: 'mặt sàn gỗ nằm ngang', m: 2, v0: 10, mu: 0.25 },
    { surface: 'mặt đường bê tông phẳng', m: 4, v0: 12, mu: 0.3 },
    { surface: 'mặt bàn thí nghiệm nằm ngang', m: 1, v0: 8, mu: 0.2 },
    { surface: 'mặt sân gạch nằm ngang', m: 5, v0: 15, mu: 0.25 },
    { surface: 'mặt băng phẳng', m: 3, v0: 6, mu: 0.1 },
    { surface: 'mặt đường nhựa nằm ngang', m: 10, v0: 16, mu: 0.4 },
    { surface: 'mặt sàn đá hoa nằm ngang', m: 2, v0: 9, mu: 0.15 },
    { surface: 'mặt ván gỗ phẳng', m: 4, v0: 10, mu: 0.2 },
    { surface: 'mặt sàn xi măng nằm ngang', m: 5, v0: 14, mu: 0.35 },
    { surface: 'mặt bàn thép nhẵn mờ', m: 3, v0: 12, mu: 0.2 },
  ];
  const bc = brakeCases[idx];
  const bcF = Math.round(bc.mu * bc.m * 10 * 100) / 100;
  const bcA = Math.round(bc.mu * 10 * 100) / 100;
  const bcT = Math.round((bc.v0 / bcA) * 100) / 100;
  const bcS = Math.round(((bc.v0 * bc.v0) / (2 * bcA)) * 100) / 100;
  const wrongStopDist = idx % 2 === 0 ? bcS * 2 : Math.round((bcS + 5) * 100) / 100;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát và chuyển động chậm dần',
    difficulty: 'van-dung',
    prompt: `Một vật khối lượng $${bc.m}\\text{ kg}$ đang trượt trên ${bc.surface} với tốc độ ban đầu $v_0 = ${bc.v0}\\text{ m/s}$ thì ngừng tác dụng lực đẩy, vật chỉ còn chịu lực ma sát trượt với hệ số $\\mu = ${fmtNum(bc.mu, 2)}$ (lấy $g = 10\\text{ m/s}^2$). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Độ lớn lực ma sát trượt tác dụng lên vật là $${fmtNum(bcF, 2)}\\text{ N}$.`, isTrue: true },
      { text: `Độ lớn gia tốc chậm dần đều của vật là $${fmtNum(bcA, 2)}\\text{ m/s}^2$.`, isTrue: true },
      { text: `Thời gian vật đi tiếp đến khi dừng hẳn là $${fmtNum(bcT, 2)}\\text{ s}$.`, isTrue: true },
      { text: `Quãng đường vật trượt thêm được cho đến khi dừng hẳn là $${fmtNum(wrongStopDist, 2)}\\text{ m}$.`, isTrue: false },
    ],
    explanation: `$F_{\\text{mst}} = \\mu mg = ${fmtNum(bcF, 2)}\\text{ N}$; $a = -\\mu g = -${fmtNum(bcA, 2)}\\text{ m/s}^2$; $t = \\dfrac{v_0}{|a|} = ${fmtNum(bcT, 2)}\\text{ s}$; $s = \\dfrac{v_0^2}{2|a|} = ${fmtNum(bcS, 2)}\\text{ m}$ (ý d sai).`,
    solutionDiagram: {
      kind: 'force-box',
      caption: 'Các lực tác dụng lên vật khi trượt chậm dần trên sàn ngang',
      massLabel: `${bc.m} kg`,
      forceLabel: `v₀=${bc.v0}m/s`,
      angleDirection: 'horizontal',
      showNormal: true,
      showWeight: true,
      showFriction: true,
    },
  });

  // Short 1 (Ch.III): Resultant force of F1, F2 at 60°
  const sf1 = 10;
  const sf2 = 10 + idx * 2;
  const sfRes = Math.sqrt(sf1 * sf1 + sf2 * sf2 + sf1 * sf2);
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'thong-hieu',
    prompt: `Hai lực đồng quy có độ lớn $F_1 = ${sf1}\\text{ N}$ và $F_2 = ${sf2}\\text{ N}$ hợp với nhau một góc $60^\\circ$. Tính độ lớn hợp lực của hai lực này theo đơn vị $\\text{N}$ (làm tròn đến hàng phần mười).`,
    value: Math.round(sfRes * 10) / 10,
    maxDecimals: 1,
    tolerance: 0.15,
    unit: 'N',
    explanation: `$F = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos 60^\\circ} = \\sqrt{${sf1}^2 + ${sf2}^2 + ${sf1}\\cdot ${sf2}} \\approx ${fmtNum(sfRes, 1)}\\text{ N}$.`,
  });

  // Short 2 (Ch.III): Tension in rope pulling mass upwards with acceleration a
  const liftM = 5 + idx;
  const liftA = 2;
  const liftT = liftM * (10 + liftA);
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 17. Trọng lực và lực căng',
    difficulty: 'van-dung',
    prompt: `Một cần cẩu kéo một thùng hàng khối lượng $${liftM}\\text{ kg}$ đi lên theo phương thẳng đứng nhanh dần đều với gia tốc $a = 2\\text{ m/s}^2$, lấy $g = 10\\text{ m/s}^2$. Tính độ lớn lực căng dây cáp theo đơn vị $\\text{N}$.`,
    value: liftT,
    maxDecimals: 1,
    unit: 'N',
    explanation: `Chọn chiều dương hướng lên: $T - P = ma \\Rightarrow T = m(g + a) = ${liftM}\\cdot (10 + 2) = ${liftT}\\text{ N}$.`,
  });

  // Short 3 (Ch.III): Finding mass m when F changes or accelerates from rest
  // A constant force F = 24 + idx*6 acts on object from rest -> travels s = 18 m in t = 3 s => a = 4 m/s^2 => m = F / 4
  const fConst = 24 + idx * 4;
  const aConst = 4; // s = 0.5*4*3^2 = 18 m
  const mFound = fConst / aConst;
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt: `Một vật đang đứng yên trên mặt phẳng ngang không ma sát chịu tác dụng của lực đẩy ngang không đổi $F = ${fConst}\\text{ N}$. Sau $3\\text{ s}$, vật đi được quãng đường $18\\text{ m}$. Tính khối lượng $m$ của vật (đơn vị $\\text{kg}$).`,
    value: mFound,
    maxDecimals: 2,
    unit: 'kg',
    explanation: `Từ $s = \\dfrac{1}{2}at^2 \\Rightarrow a = \\dfrac{2\\cdot 18}{3^2} = 4\\text{ m/s}^2$. Theo định luật 2 Newton, $m = \\dfrac{F}{a} = \\dfrac{${fConst}}{4} = ${fmtNum(mFound, 2)}\\text{ kg}$.`,
  });

  // Short 4 (Ch.III): Two-body system on frictionless horizontal plane (pulled by F)
  // m1 and m2 connected by light string, pulled by F -> a = F / (m1 + m2), tension T = m1 * a
  const mA = 2 + (idx % 3);
  const mB = 3 + (idx % 3);
  const fSys = (mA + mB) * 3; // exact a = 3 m/s^2
  const tensAB = mA * 3;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán hệ vật động lực học',
    difficulty: 'van-dung-cao',
    prompt: `Hai vật có khối lượng $m_1 = ${mA}\\text{ kg}$ và $m_2 = ${mB}\\text{ kg}$ được nối với nhau bằng một sợi dây nhẹ không dãn đặt trên mặt sàn ngang không ma sát. Tác dụng lực kéo ngang $F = ${fSys}\\text{ N}$ vào vật $m_2$ để hệ chuyển động. Tính lực căng $T$ của dây nối giữa hai vật (đơn vị $\\text{N}$).`,
    value: tensAB,
    maxDecimals: 1,
    unit: 'N',
    explanation: `Gia tốc của hệ: $a = \\dfrac{F}{m_1 + m_2} = \\dfrac{${fSys}}{${mA + mB}} = 3\\text{ m/s}^2$. Xét riêng vật $m_1$: lực kéo $m_1$ chỉ có lực căng $T$ nên $T = m_1 a = ${mA}\\cdot 3 = ${tensAB}\\text{ N}$.`,
  });

  // Short 5 (Ch.III): Torque / Moment balance with two weights + bar weight at center
  // Uniform bar length L = 2 m, mass m_bar = 2 kg (P_bar = 20 N at center 1 m from left end).
  // Fulcrum O at distance 0.4 m from left end! Weight P1 at left end (d1 = 0.4 m) balances bar weight (d_bar = 1.0 - 0.4 = 0.6 m) + weight P2 at right?
  // Simpler & super clear: uniform rod AB length 2m, P_rod = (10 + idx*2) N at midpoint G. Pivot at A, vertical force F applied at B to hold horizontal -> F * 2 = P_rod * 1 -> F = P_rod / 2!
  // Better: pivot at O such that OA = 0.5 m, OB = 1.5 m -> G is 1.0 m from A => OG = 0.5 m on B's side. Force F applied upward at B: F * 1.5 = P_rod * 0.5 => F = P_rod / 3!
  const pRod = 30 + idx * 6;
  const fHold = pRod / 3;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh đồng chất tiết diện đều $AB$ dài $2\\text{ m}$ có trọng lượng $P = ${pRod}\\text{ N}$. Thanh được đặt lên điểm tựa $O$ sao cho $OA = 0{,}5\\text{ m}$ (trọng tâm thanh ở trung điểm $G$ của $AB$). Để thanh nằm cân bằng theo phương ngang, cần tác dụng vào đầu $B$ một lực thẳng đứng hướng lên có độ lớn bằng bao nhiêu $\\text{N}$?`,
    value: fHold,
    maxDecimals: 1,
    unit: 'N',
    diagram: {
      kind: 'lever-moment',
      caption: 'Sơ đồ thanh đồng chất AB tựa tại O, giữ cân bằng bởi lực tại B',
      variant: 'fulcrum',
      lengthLabel: 'AB = 2 m',
      pivotRatio: 0.25,
      centerWeight: { label: `P = ${pRod} N` },
      rightForce: { label: 'F = ?' },
    },
    explanation: `**Bước 1:** Trọng tâm $G$ cách $A$ là $1\\text{ m}$, nên cách điểm tựa $O$ đoạn $OG = 1 - 0{,}5 = 0{,}5\\text{ m}$ (về phía $B$). Đầu $B$ cách $O$ đoạn $OB = 1{,}5\\text{ m}$.\n**Bước 2:** Quy tắc moment quanh $O$: $F\\cdot OB = P\\cdot OG \\Rightarrow F\\cdot 1{,}5 = ${pRod}\\cdot 0{,}5 \\Rightarrow F = ${fHold}\\text{ N}$.`,
  });

  // Short 6 (Ch.II & Ch.III): Minimum coefficient of friction or friction coefficient from stopping distance
  // Object slides with v0 = 8 + (idx%3)*2 (8, 10, 12) and stops after s = (8, 12.5, 18) -> a = v0^2 / (2s) = 4 m/s^2 -> mu = a / 10 = 0.4!
  const slideCases = [
    { v0: 8, s: 8, mu: 0.4 },
    { v0: 10, s: 10, mu: 0.5 },
    { v0: 12, s: 18, mu: 0.4 },
    { v0: 6, s: 6, mu: 0.3 },
    { v0: 10, s: 25, mu: 0.2 },
    { v0: 8, s: 16, mu: 0.2 },
    { v0: 12, s: 12, mu: 0.6 },
    { v0: 9, s: 13.5, mu: 0.3 },
    { v0: 10, s: 12.5, mu: 0.4 },
    { v0: 14, s: 24.5, mu: 0.4 },
  ];
  const sc = slideCases[idx];
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát và chuyển động',
    difficulty: 'van-dung',
    prompt: `Một khúc gỗ trượt trên mặt sàn nằm ngang với tốc độ ban đầu $v_0 = ${sc.v0}\\text{ m/s}$, đi được quãng đường $s = ${fmtNum(sc.s, 1)}\\text{ m}$ thì dừng hẳn do lực ma sát trượt. Lấy $g = 10\\text{ m/s}^2$. Tính hệ số ma sát trượt $\\mu$ giữa khúc gỗ và mặt sàn.`,
    value: sc.mu,
    maxDecimals: 2,
    tolerance: 0.02,
    explanation: `Độ lớn gia tốc chậm dần: $a = \\dfrac{v_0^2}{2s} = \\dfrac{${sc.v0}^2}{2\\cdot ${fmtNum(sc.s, 1)}} = ${fmtNum(sc.mu * 10, 1)}\\text{ m/s}^2$. Do chỉ có lực ma sát trượt hãm vật nên $a = \\mu g \\Rightarrow \\mu = \\dfrac{a}{g} = ${fmtNum(sc.mu, 2)}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 501
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 601),
  ];

  return {
    id: examId,
    code: `VATLI10-CK1-${numStr}`,
    title: EXAM_TITLES[idx],
    subject: 'vat-li',
    term: 'ck1',
    category: 'ly-ck1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
    sourceNote: 'Bộ đề tự luyện biên soạn chuẩn cấu trúc 2025 (SGK Kết nối tri thức Vật lí 10, Ch.I–III).',
    questions,
  };
});
