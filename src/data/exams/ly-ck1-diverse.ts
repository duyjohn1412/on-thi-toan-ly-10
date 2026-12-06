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
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 16 (Dạng Đẩy/Kéo xiên & Hệ hai vật có ma sát)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 17 (Dạng Hai vật chồng nhau & Lực cản chất lưu)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 18 (Dạng Ròng rọc bàn ngang & Đòn bẩy Moment)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 19 (Dạng Mặt nghiêng có ma sát & Thang máy)',
  'Đề thi Cuối HK1 Vật lí 10 — Đề số 20 (Tổng hợp Nâng cao Cuối HK1)',
];

const CH3_NUANCE_BANK = [
  {
    prompt: 'Khi một người đẩy một thùng hàng nằm yên trên mặt sàn nhám với lực ngang $F = 20\\text{ N}$ nhưng thùng hàng vẫn không nhúc nhích, phát biểu nào sau đây ĐÚNG về lực ma sát nghỉ?',
    correct: 'Độ lớn lực ma sát nghỉ đúng bằng $20\\text{ N}$, hướng ngược chiều lực đẩy.',
    wrongs: [
      'Độ lớn lực ma sát nghỉ bằng $0\\text{ N}$ vì thùng chưa chuyển động.',
      'Lực ma sát nghỉ luôn lớn hơn $20\\text{ N}$.',
      'Độ lớn lực ma sát nghỉ luôn bằng $\\mu_{\\text{trượt}} mg$.',
    ] as [string, string, string],
    explanation: 'Khi vật đứng yên cân bằng trên mặt phẳng ngang, lực ma sát nghỉ cân bằng trực tiếp với lực đẩy nên $F_{\\text{msn}} = F = 20\\text{ N}$.',
  },
  {
    prompt: 'Khi một vận động viên nhảy dù rơi trong không khí đã đạt đến tốc độ giới hạn không đổi (rơi thẳng đều), hợp lực tác dụng lên hệ người và dù bằng:',
    correct: '$\\vec{0}$ vì trọng lực cân bằng với lực đẩy Ác-si-mét và lực cản không khí.',
    wrongs: [
      'Trọng lực $\\vec{P}$ hướng thẳng đứng xuống dưới.',
      'Lực cản không khí hướng thẳng đứng lên trên.',
      'Gấp đôi trọng lực của người.',
    ] as [string, string, string],
    explanation: 'Khi chuyển động thẳng đều ($a = 0$), theo định luật 1 và 2 Newton, hợp lực tác dụng lên vật bằng $\\vec{0}$.',
  },
  {
    prompt: 'Khi đứng trên cân đặt trong thang máy đang đi lên nhanh dần đều với gia tốc $a$, số chỉ của cân (tương ứng độ lớn áp lực lên cân) so với trọng lượng thực $P = mg$ sẽ:',
    correct: 'Lớn hơn $P$, bằng $m(g + a)$.',
    wrongs: [
      'Nhỏ hơn $P$, bằng $m(g - a)$.',
      'Luôn bằng đúng trọng lượng $mg$.',
      'Bằng $0$ như trạng thái không trọng lượng.',
    ] as [string, string, string],
    explanation: 'Chọn chiều dương hướng lên: $N - P = ma \\Rightarrow N = m(g + a) > P$.',
  },
  {
    prompt: 'Ngẫu lực là hệ hai lực song song, ngược chiều, cùng độ lớn và tác dụng vào cùng một vật. Moment của ngẫu lực đối với một trục quay vuông góc với mặt phẳng chứa ngẫu lực phụ thuộc vào:',
    correct: 'Độ lớn mỗi lực $F$ và khoảng cách $d$ giữa hai giá của lực ($M = F\\cdot d$).',
    wrongs: [
      'Vị trí của trục quay đặt gần lực nào hơn.',
      'Khối lượng của vật chịu ngẫu lực.',
      'Góc nghiêng ban đầu của trục quay.',
    ] as [string, string, string],
    explanation: 'Moment ngẫu lực $M = F\\cdot d$ chỉ phụ thuộc độ lớn $F$ và cánh tay đòn $d$ giữa hai giá lực, không phụ thuộc vị trí trục quay.',
  },
  {
    prompt: 'Lực cản của chất lưu (không khí hoặc nước) tác dụng lên một vật chuyển động bên trong nó có đặc điểm nào sau đây?',
    correct: 'Ngược chiều chuyển động và có độ lớn tăng lên khi tốc độ của vật tăng.',
    wrongs: [
      'Cùng chiều chuyển động của vật và luôn không đổi mọi tốc độ.',
      'Luôn bằng $0$ đối với các vật có khối lượng lớn.',
      'Chỉ phụ thuộc vào khối lượng của vật mà không phụ thuộc hình dạng.',
    ] as [string, string, string],
    explanation: 'Lực cản chất lưu luôn ngược chiều chuyển động và phụ thuộc vào hình dạng (tiết diện cản) cũng như tốc độ của vật.',
  },
];

export const LY_CK1_DIVERSE_EXAMS: Exam[] = Array.from({ length: 5 }, (_, idx) => {
  const num = 16 + idx;
  const examId = `ly-ck1-${num}`;
  const prefix = `lck1-${num}`;

  // Q1 (C1 review): Indirect error of speed v = s/t
  const rS1 = 1 + idx * 0.2;
  const rT1 = 1.5 + idx * 0.3;
  const rV1 = Math.round((rS1 + rT1) * 10) / 10;
  const q1Correct = `$${fmtNum(rV1, 1)}\\%$`;
  const q1 = makeMcq({
    id: `${prefix}-q1`,
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'nhan-biet',
    prompt: `Khi đo tốc độ chuyển động bằng công thức $v = \\dfrac{s}{t}$, sai số tỉ đối của quãng đường và thời gian lần lượt là $\\delta s = ${fmtNum(rS1, 1)}\\%$ và $\\delta t = ${fmtNum(rT1, 1)}\\%$. Sai số tỉ đối của tốc độ $\\delta v$ là:`,
    correct: q1Correct,
    wrongs: uniqueWrongs(
      q1Correct,
      [
        `$${fmtNum(Math.abs(rT1 - rS1), 1)}\\%$`,
        `$${fmtNum(rS1 * rT1, 2)}\\%$`,
        `$${fmtNum(rV1 * 2, 1)}\\%$`,
      ],
      ['$0{,}5\\%$', '$6\\%$', '$9\\%$']
    ),
    rotateSeed: idx,
    explanation: `Sai số tỉ đối của thương bằng tổng sai số tỉ đối thành phần: $\\delta v = \\delta s + \\delta t = ${fmtNum(rV1, 1)}\\%$.`,
  });

  // Q2 (C2 review): Displacement vs distance around 2 perpendicular segments
  const dA2 = 5 * (idx + 1);
  const dB2 = 12 * (idx + 1);
  const disp2 = 13 * (idx + 1);
  const q2Correct = `$${disp2}\\text{ m}$`;
  const q2 = makeMcq({
    id: `${prefix}-q2`,
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
    difficulty: 'nhan-biet',
    prompt: `Một người đi bộ thẳng theo hướng Tây $${dA2}\\text{ m}$, rồi rẽ vuông góc đi theo hướng Nam $${dB2}\\text{ m}$. Độ lớn độ dịch chuyển của người đó bằng:`,
    correct: q2Correct,
    wrongs: uniqueWrongs(
      q2Correct,
      [`$${dA2 + dB2}\\text{ m}$`, `$${dB2 - dA2}\\text{ m}$`, `$${disp2 * 2}\\text{ m}$`],
      ['$10\\text{ m}$', '$30\\text{ m}$', '$70\\text{ m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Do hai đoạn vuông góc theo bộ ba Pitago $5-12-13$, độ lớn độ dịch chuyển $d = \\sqrt{${dA2}^2 + ${dB2}^2} = ${disp2}\\text{ m}$.`,
  });

  // Q3 (C2 review): Stopping distance with deceleration a
  const v3 = 10 + idx * 2; // m/s
  const a3 = 2 + (idx % 2) * 0.5; // 2 or 2.5
  const s3Val = (v3 * v3) / (2 * a3);
  const q3Correct = `$${fmtNum(s3Val, 1)}\\text{ m}$`;
  const q3 = makeMcq({
    id: `${prefix}-q3`,
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt: `Một ô tô đang chạy với tốc độ $${v3}\\text{ m/s}$ thì hãm phanh, chuyển động chậm dần đều với độ lớn gia tốc $${fmtNum(a3, 1)}\\text{ m/s}^2$. Quãng đường xe đi được từ lúc hãm phanh đến khi dừng hẳn là:`,
    correct: q3Correct,
    wrongs: uniqueWrongs(
      q3Correct,
      [
        `$${fmtNum(v3 / a3, 1)}\\text{ m}$`,
        `$${fmtNum(s3Val * 2, 1)}\\text{ m}$`,
        `$${fmtNum(s3Val / 2, 1)}\\text{ m}$`,
      ],
      ['$12\\text{ m}$', '$65\\text{ m}$', '$95\\text{ m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Áp dụng $v^2 - v_0^2 = 2as \\Rightarrow s = \\dfrac{0 - ${v3}^2}{2(-${fmtNum(a3, 1)})} = ${fmtNum(s3Val, 1)}\\text{ m}$.`,
  });

  // Q4 (C2 review): Horizontal projectile range
  const v04 = 10 + idx * 5;
  const l4 = v04 * 4;
  const q4Correct = `$${l4}\\text{ m}$`;
  const q4 = makeMcq({
    id: `${prefix}-q4`,
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt: `Từ độ cao $80\\text{ m}$ so với mặt đất, một vật được ném ngang với tốc độ ban đầu $${v04}\\text{ m/s}$, lấy $g = 10\\text{ m/s}^2$. Tầm bay xa của vật là:`,
    correct: q4Correct,
    wrongs: uniqueWrongs(
      q4Correct,
      [`$${v04 * 2}\\text{ m}$`, `$${v04 * 8}\\text{ m}$`, `$${l4 + 30}\\text{ m}$`],
      ['$15\\text{ m}$', '$50\\text{ m}$', '$200\\text{ m}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Thời gian rơi $t = \\sqrt{\\dfrac{2\\cdot 80}{10}} = 4\\text{ s}$. Tầm xa $L = v_0 t = ${v04}\\cdot 4 = ${l4}\\text{ m}$.`,
  });

  // Q5 (C3): Pushing downward at 30° -> Normal force N = mg + F sin 30°
  const m5 = 4 + idx;
  const fPush5 = 20 + idx * 10;
  const nPush5 = m5 * 10 + fPush5 * 0.5;
  const q5Correct = `$${nPush5}\\text{ N}$`;
  const q5 = makeMcq({
    id: `${prefix}-q5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Phản lực và lực ma sát',
    difficulty: 'thong-hieu',
    prompt: `Một người đẩy một chiếc hộp khối lượng $${m5}\\text{ kg}$ trên sàn nằm ngang bằng một lực $F = ${fPush5}\\text{ N}$ hướng chếch xuống dưới hợp với phương ngang góc $30^\\circ$ (lấy $g = 10\\text{ m/s}^2$). Độ lớn phản lực $N$ của mặt sàn tác dụng lên hộp bằng:`,
    correct: q5Correct,
    wrongs: uniqueWrongs(
      q5Correct,
      [
        `$${m5 * 10}\\text{ N}$`,
        `$${m5 * 10 - fPush5 * 0.5}\\text{ N}$`,
        `$${m5 * 10 + fPush5}\\text{ N}$`,
      ],
      ['$25\\text{ N}$', '$120\\text{ N}$', '$150\\text{ N}$']
    ),
    rotateSeed: idx,
    explanation: `Chiếu lên phương thẳng đứng hướng lên: $N = P + F\\sin 30^\\circ = ${m5}\\cdot 10 + ${fPush5}\\cdot 0{,}5 = ${nPush5}\\text{ N}$.`,
  });

  // Q6 (C3): Pulling upward at 30° -> reduced Normal force & friction!
  const m6 = 10;
  const fPull6 = 40 + idx * 20; // sin 30 = 0.5 -> F_y = 20, 30, 40, 50, 60 < P = 100!
  const nPull6 = m6 * 10 - fPull6 * 0.5;
  const mu6 = 0.2;
  const fMst6 = mu6 * nPull6;
  const q6Correct = `$${fmtNum(fMst6, 1)}\\text{ N}$`;
  const q6 = makeMcq({
    id: `${prefix}-q6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát và chuyển động',
    difficulty: 'van-dung',
    prompt: `Một xe trượt khối lượng $10\\text{ kg}$ được kéo trên sàn ngang (hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$) bằng sợi dây hợp với phương ngang một góc $30^\\circ$ hướng lên trên với lực kéo $F = ${fPull6}\\text{ N}$. Độ lớn lực ma sát trượt tác dụng lên xe là:`,
    correct: q6Correct,
    wrongs: uniqueWrongs(
      q6Correct,
      [
        `$20\\text{ N}$`,
        `$${fmtNum(mu6 * (100 + fPull6 * 0.5), 1)}\\text{ N}$`,
        `$${fmtNum(nPull6, 1)}\\text{ N}$`,
      ],
      ['$5\\text{ N}$', '$35\\text{ N}$', '$45\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Áp lực lên mặt sàn giảm xuống do lực kéo hướng lên: $N = mg - F\\sin 30^\\circ = 100 - ${fPull6 * 0.5} = ${nPull6}\\text{ N}$. Suy ra $F_{\\text{mst}} = \\mu N = 0{,}2\\cdot ${nPull6} = ${fmtNum(fMst6, 1)}\\text{ N}$.`,
  });

  // Q7 (C3): Nuanced Ch.III concepts bank
  const cb = CH3_NUANCE_BANK[idx];
  const q7 = makeMcq({
    id: `${prefix}-q7`,
    chapterId: 'ly-c3',
    lesson: 'Bài 14–21. Tổng hợp kiến thức Động lực học',
    difficulty: 'thong-hieu',
    prompt: cb.prompt,
    correct: cb.correct,
    wrongs: cb.wrongs,
    rotateSeed: idx + 2,
    explanation: cb.explanation,
  });

  // Q8 (C3): Equilibrium of 3 forces -> 2 perpendicular forces F1, F2
  const fScale8 = idx + 3; // 3..7
  const f18 = 6 * fScale8;
  const f28 = 8 * fScale8;
  const f38 = 10 * fScale8;
  const q8Correct = `$${f38}\\text{ N}$`;
  const q8 = makeMcq({
    id: `${prefix}-q8`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực',
    difficulty: 'nhan-biet',
    prompt: `Một vật đứng yên cân bằng dưới tác dụng của ba lực đồng quy có độ lớn $F_1 = ${f18}\\text{ N}$, $F_2 = ${f28}\\text{ N}$ (biết $\\vec{F}_1 \\perp \\vec{F}_2$) và $F_3$. Độ lớn của lực $F_3$ bằng:`,
    correct: q8Correct,
    wrongs: uniqueWrongs(
      q8Correct,
      [`$${f18 + f28}\\text{ N}$`, `$${f28 - f18}\\text{ N}$`, `$${f38 + 10}\\text{ N}$`],
      ['$12\\text{ N}$', '$25\\text{ N}$', '$100\\text{ N}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Hợp lực của hai lực vuông góc có độ lớn $F_{12} = \\sqrt{${f18}^2 + ${f28}^2} = ${f38}\\text{ N}$. Để vật cân bằng thì $F_3 = F_{12} = ${f38}\\text{ N}$.`,
  });

  // Q9 (C3): Gravity component parallel to incline (sin 30 = 0.5)
  const mInc9 = 4 + idx * 2;
  const px9 = mInc9 * 10 * 0.5;
  const q9Correct = `$${px9}\\text{ N}$`;
  const q9 = makeMcq({
    id: `${prefix}-q9`,
    chapterId: 'ly-c3',
    lesson: 'Bài 13 & 20. Phân tích lực trên mặt nghiêng',
    difficulty: 'nhan-biet',
    prompt: `Một vật khối lượng $${mInc9}\\text{ kg}$ đặt trên mặt phẳng nghiêng hợp với phương ngang góc $30^\\circ$, lấy $g = 10\\text{ m/s}^2$. Thành phần trọng lực song song với mặt phẳng nghiêng có độ lớn là:`,
    correct: q9Correct,
    wrongs: uniqueWrongs(
      q9Correct,
      [`$${mInc9 * 10}\\text{ N}$`, `$${px9}\\sqrt{3}\\text{ N}$`, `$${px9 * 2}\\sqrt{3}\\text{ N}$`],
      ['$10\\text{ N}$', '$15\\text{ N}$', '$200\\text{ N}$']
    ),
    rotateSeed: idx,
    explanation: `$P_x = P\\sin 30^\\circ = mg\\sin 30^\\circ = ${mInc9}\\cdot 10\\cdot 0{,}5 = ${px9}\\text{ N}$.`,
  });

  // Q10 (C3): Elevator accelerating upward or downward -> scale reading N = m(g +/- a)
  const mEl = 50 + idx * 5;
  const upEl = idx % 2 === 0;
  const aEl = 2;
  const nEl = upEl ? mEl * (10 + aEl) : mEl * (10 - aEl);
  const q10Correct = `$${nEl}\\text{ N}$`;
  const q10 = makeMcq({
    id: `${prefix}-q10`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15 & 17. Trọng lực và áp lực trong thang máy',
    difficulty: 'thong-hieu',
    prompt: `Một người khối lượng $${mEl}\\text{ kg}$ đứng trên cân bàn đặt trên sàn thang máy đang ${upEl ? 'đi lên nhanh dần đều' : 'đi xuống nhanh dần đều'} với gia tốc có độ lớn $2\\text{ m/s}^2$, lấy $g = 10\\text{ m/s}^2$. Độ lớn áp lực mà người này nén lên cân là:`,
    correct: q10Correct,
    wrongs: uniqueWrongs(
      q10Correct,
      [
        `$${mEl * 10}\\text{ N}$`,
        `$${upEl ? mEl * 8 : mEl * 12}\\text{ N}$`,
        `$${nEl + 50}\\text{ N}$`,
      ],
      ['$100\\text{ N}$', '$250\\text{ N}$', '$900\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Khi thang máy ${upEl ? 'đi lên nhanh dần đều' : 'đi xuống nhanh dần đều'} với $a = 2\\text{ m/s}^2$: $N = m(g ${upEl ? '+' : '-'} a) = ${mEl}\\cdot (10 ${upEl ? '+' : '-'} 2) = ${nEl}\\text{ N}$.`,
  });

  // Q11 (C3): Static friction misconception check (F < mu_s * N -> stays still, f_s = F)
  const fApply11 = 20 + idx * 5; // 20, 25, 30, 35, 40 N (< 50 N)
  const q11Correct = `$${fApply11}\\text{ N}$`;
  const q11 = makeMcq({
    id: `${prefix}-q11`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'thong-hieu',
    prompt: `Một hòm gỗ khối lượng $10\\text{ kg}$ nằm yên trên sàn ngang có lực ma sát nghỉ cực đại là $50\\text{ N}$. Một học sinh tác dụng lực đẩy ngang độ lớn $F = ${fApply11}\\text{ N}$ vào hòm gỗ (biết $\\mu_{\\text{trượt}} = 0{,}4$, $g = 10\\text{ m/s}^2$). Độ lớn lực ma sát tác dụng lên hòm lúc này là:`,
    correct: q11Correct,
    wrongs: uniqueWrongs(
      q11Correct,
      [`$50\\text{ N}$`, `$40\\text{ N}$`, `$0\\text{ N}$`],
      ['$10\\text{ N}$', '$15\\text{ N}$', '$100\\text{ N}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Vì lực đẩy $F = ${fApply11}\\text{ N} < F_{\\text{msn, max}} = 50\\text{ N}$ nên hòm vẫn đứng yên, chịu lực ma sát nghỉ cân bằng với lực đẩy: $F_{\\text{msn}} = ${fApply11}\\text{ N}$.`,
  });

  // Q12 (C3): Terminal velocity drag force P = F_A + F_drag
  const pObj12 = 12 + idx * 3;
  const fArch12 = 4 + idx;
  const fDrag12 = pObj12 - fArch12;
  const q12Correct = `$${fDrag12}\\text{ N}$`;
  const q12 = makeMcq({
    id: `${prefix}-q12`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực cản và lực nâng',
    difficulty: 'thong-hieu',
    prompt: `Một viên bi nặng $P = ${pObj12}\\text{ N}$ rơi thẳng đứng trong dầu nhớt và chịu lực đẩy Ác-si-mét $F_A = ${fArch12}\\text{ N}$. Khi viên bi đạt trạng thái rơi thẳng đều (tốc độ giới hạn), độ lớn lực cản của dầu tác dụng lên viên bi là:`,
    correct: q12Correct,
    wrongs: uniqueWrongs(
      q12Correct,
      [`$${pObj12}\\text{ N}$`, `$${pObj12 + fArch12}\\text{ N}$`, `$${fArch12}\\text{ N}$`],
      ['$2\\text{ N}$', '$25\\text{ N}$', '$30\\text{ N}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Khi rơi thẳng đều ($a = 0$), trọng lực hướng xuống cân bằng với lực đẩy Ác-si-mét và lực cản hướng lên: $P = F_A + F_{\\text{cản}} \\Rightarrow F_{\\text{cản}} = ${pObj12} - ${fArch12} = ${fDrag12}\\text{ N}$.`,
  });

  // Q13 (C3): Frictionless table-pulley acceleration a = m2*g / (m1 + m2)
  const mTbl13 = 3 + idx;
  const mHang13 = 2; // sum = 5..9? Make nice integer a! Let m1 + m2 = 10, m2 = 2, 3, 4, 5, 6 -> a = 2, 3, 4, 5, 6 m/s^2!
  const mHangNice = 2 + idx; // 2, 3, 4, 5, 6
  const mTblNice = 10 - mHangNice; // 8, 7, 6, 5, 4
  const aSys13 = mHangNice; // since (m2 * 10) / 10 = m2!
  void mTbl13;
  void mHang13;
  const q13Correct = `$${aSys13}\\text{ m/s}^2$`;
  const q13 = makeMcq({
    id: `${prefix}-q13`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán hệ vật động lực học',
    difficulty: 'van-dung',
    prompt: `Vật $m_1 = ${mTblNice}\\text{ kg}$ đặt trên mặt bàn ngang không ma sát, nối qua ròng rọc nhẹ không ma sát ở mép bàn với vật $m_2 = ${mHangNice}\\text{ kg}$ treo thẳng đứng (lấy $g = 10\\text{ m/s}^2$). Khi thả nhẹ cho hệ chuyển động, độ lớn gia tốc của mỗi vật là:`,
    correct: q13Correct,
    wrongs: uniqueWrongs(
      q13Correct,
      [
        `$10\\text{ m/s}^2$`,
        `$${fmtNum((mHangNice * 10) / mTblNice, 2)}\\text{ m/s}^2$`,
        `$${aSys13 + 2}\\text{ m/s}^2$`,
      ],
      ['$0{,}5\\text{ m/s}^2$', '$1\\text{ m/s}^2$', '$9\\text{ m/s}^2$']
    ),
    rotateSeed: idx,
    explanation: `Lực gây chuyển động cho cả hệ là trọng lực $P_2 = m_2 g = ${mHangNice * 10}\\text{ N}$. Gia tốc của hệ là $a = \\dfrac{m_2 g}{m_1 + m_2} = \\dfrac{${mHangNice * 10}}{10} = ${aSys13}\\text{ m/s}^2$.`,
  });

  // Q14 (C3): Torque M = F * d * sin(theta) or perpendicular wrench
  const fWr14 = 30 + idx * 10;
  const dWrCm = 20 + idx * 5; // cm -> 0.2, 0.25, ... m
  const dWrM = dWrCm / 100;
  const mom14 = Math.round(fWr14 * dWrM * 100) / 100;
  const q14Correct = `$${fmtNum(mom14, 2)}\\text{ N}\\cdot\\text{m}$`;
  const q14 = makeMcq({
    id: `${prefix}-q14`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'nhan-biet',
    prompt: `Dùng một cờ lê tác dụng lực $F = ${fWr14}\\text{ N}$ theo phương vuông góc với cán cờ lê tại điểm cách tâm bu-lông $d = ${dWrCm}\\text{ cm}$. Độ lớn moment lực tác dụng lên bu-lông là:`,
    correct: q14Correct,
    wrongs: uniqueWrongs(
      q14Correct,
      [
        `$${fmtNum(fWr14 * dWrCm, 1)}\\text{ N}\\cdot\\text{m}$`,
        `$${fmtNum(mom14 * 2, 2)}\\text{ N}\\cdot\\text{m}$`,
        `$${fmtNum(fWr14 / dWrM, 1)}\\text{ N}\\cdot\\text{m}$`,
      ],
      ['$2\\text{ N}\\cdot\\text{m}$', '$45\\text{ N}\\cdot\\text{m}$', '$100\\text{ N}\\cdot\\text{m}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Đổi $d = ${dWrCm}\\text{ cm} = ${fmtNum(dWrM, 2)}\\text{ m}$. Do lực vuông góc với cánh tay đòn nên $M = F\\cdot d = ${fWr14}\\cdot ${fmtNum(dWrM, 2)} = ${fmtNum(mom14, 2)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q15 (C3): Couple torque (Ngẫu lực) turning a steering wheel / tap
  const fCoup = 15 + idx * 5;
  const diaWheel = 0.4; // diameter = 40 cm
  const momCoup = fCoup * diaWheel;
  const q15Correct = `$${fmtNum(momCoup, 1)}\\text{ N}\\cdot\\text{m}$`;
  const q15 = makeMcq({
    id: `${prefix}-q15`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Ngẫu lực và cân bằng vật rắn',
    difficulty: 'nhan-biet',
    prompt: `Một tài xế dùng hai tay tác dụng một ngẫu lực vào vô lăng ô tô có đường kính $40\\text{ cm}$. Biết mỗi tay tác dụng một lực tiếp tuyến có độ lớn $F = ${fCoup}\\text{ N}$. Moment của ngẫu lực tác dụng lên vô lăng bằng:`,
    correct: q15Correct,
    wrongs: uniqueWrongs(
      q15Correct,
      [
        `$${fmtNum(momCoup / 2, 1)}\\text{ N}\\cdot\\text{m}$`,
        `$${fmtNum(fCoup * 40, 1)}\\text{ N}\\cdot\\text{m}$`,
        `$${fmtNum(momCoup * 2, 1)}\\text{ N}\\cdot\\text{m}$`,
      ],
      ['$3\\text{ N}\\cdot\\text{m}$', '$35\\text{ N}\\cdot\\text{m}$', '$50\\text{ N}\\cdot\\text{m}$']
    ),
    rotateSeed: idx + 2,
    explanation: `Khoảng cách giữa hai giá của hai lực tiếp tuyến ở hai đầu đường kính vô lăng chính bằng $d = 0{,}4\\text{ m}$. Moment ngẫu lực $M = F\\cdot d = ${fCoup}\\cdot 0{,}4 = ${fmtNum(momCoup, 1)}\\text{ N}\\cdot\\text{m}$.`,
  });

  // Q16 (C3): Uniform beam supported at both ends A, B carrying asymmetric load P_load at x = L/4 from A
  // Rod P_rod = 40 N (20 N at A, 20 N at B). Load P_load = 80 + idx*20 N at L/4 from A => contributes 3/4 to A and 1/4 to B!
  const pRod16 = 40;
  const pLoad16 = 80 + idx * 20;
  const nA16 = pRod16 / 2 + 0.75 * pLoad16;
  const q16Correct = `$${nA16}\\text{ N}$`;
  const q16 = makeMcq({
    id: `${prefix}-q16`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh đồng chất tiết diện đều $AB$ dài $4\\text{ m}$, trọng lượng $40\\text{ N}$, đặt nằm ngang trên hai trụ đỡ ở hai đầu $A$ và $B$. Người ta treo thêm một vật nặng có trọng lượng $${pLoad16}\\text{ N}$ tại điểm $C$ cách đầu $A$ một khoảng $1\\text{ m}$. Độ lớn áp lực mà thanh nén lên trụ đỡ $A$ là:`,
    correct: q16Correct,
    wrongs: uniqueWrongs(
      q16Correct,
      [
        `$${pRod16 / 2 + 0.25 * pLoad16}\\text{ N}$`,
        `$${(pRod16 + pLoad16) / 2}\\text{ N}$`,
        `$${pRod16 + pLoad16}\\text{ N}$`,
      ],
      ['$20\\text{ N}$', '$30\\text{ N}$', '$200\\text{ N}$']
    ),
    rotateSeed: idx + 3,
    explanation: `Lấy trục quay tại $B$: $N_A\\cdot AB = P_{\\text{thanh}}\\cdot 2 + P_{\\text{vật}}\\cdot 3 \\Rightarrow 4 N_A = 40\\cdot 2 + ${pLoad16}\\cdot 3 \\Rightarrow N_A = ${nA16}\\text{ N}$.`,
  });

  // Q17 (C3): Archimedes buoyancy F_A = rho * V * g (V in dm^3 or liters!)
  const volLiters = 2 + idx; // 2..6 dm^3 = 0.002..0.006 m^3 -> F_A = 20..60 N!
  const fBuoy = volLiters * 10;
  const q17Correct = `$${fBuoy}\\text{ N}$`;
  const q17 = makeMcq({
    id: `${prefix}-q17`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực đẩy Ác-si-mét trong chất lưu',
    difficulty: 'nhan-biet',
    prompt: `Một khối kim loại có thể tích $${volLiters}\\text{ lít}$ ($${volLiters}\\text{ dm}^3$) được nhúng chìm hoàn toàn trong nước có khối lượng riêng $\\rho = 1000\\text{ kg/m}^3$, lấy $g = 10\\text{ m/s}^2$. Độ lớn lực đẩy Ác-si-mét tác dụng lên khối kim loại bằng:`,
    correct: q17Correct,
    wrongs: uniqueWrongs(
      q17Correct,
      [`$${fBuoy * 10}\\text{ N}$`, `$${fBuoy / 10}\\text{ N}$`, `$${volLiters * 1000}\\text{ N}$`],
      ['$100\\text{ N}$', '$150\\text{ N}$', '$500\\text{ N}$']
    ),
    rotateSeed: idx,
    explanation: `Đổi $V = ${volLiters}\\text{ dm}^3 = ${volLiters}\\cdot 10^{-3}\\text{ m}^3$. Lực đẩy Ác-si-mét $F_A = \\rho g V = 1000\\cdot 10\\cdot ${volLiters}\\cdot 10^{-3} = ${fBuoy}\\text{ N}$.`,
  });

  // Q18 (C3): Momentum? NO! Momentum is forbidden! Newton 2 vector force F = m(v - v0)/t!
  const m18 = 2;
  const v018 = 4;
  const vEnd18 = 10 + idx * 4;
  const dt18 = 2;
  const f18Avg = (m18 * (vEnd18 - v018)) / dt18;
  const q18Correct = `$${f18Avg}\\text{ N}$`;
  const q18 = makeMcq({
    id: `${prefix}-q18`,
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $2\\text{ kg}$ đang chuyển động thẳng với vận tốc $4\\text{ m/s}$ thì tăng tốc đều lên đến $${vEnd18}\\text{ m/s}$ sau thời gian $2\\text{ s}$. Độ lớn hợp lực không đổi tác dụng lên vật trong khoảng thời gian đó là:`,
    correct: q18Correct,
    wrongs: uniqueWrongs(
      q18Correct,
      [`$${vEnd18 - v018}\\text{ N}$`, `$${m18 * vEnd18}\\text{ N}$`, `$${f18Avg * 2}\\text{ N}$`],
      ['$3\\text{ N}$', '$50\\text{ N}$', '$60\\text{ N}$']
    ),
    rotateSeed: idx + 1,
    explanation: `Gia tốc $a = \\dfrac{${vEnd18} - 4}{2} = ${(vEnd18 - 4) / 2}\\text{ m/s}^2$. Hợp lực $F = ma = 2\\cdot ${(vEnd18 - 4) / 2} = ${f18Avg}\\text{ N}$.`,
  });

  // TF1 (C1-C2 review): Lab error + UAM kinematics
  const tf1V0 = 4 + idx * 2;
  const tf1A = 2;
  const tf1T = 4;
  const tf1V = tf1V0 + tf1A * tf1T;
  const tf1S = tf1V0 * tf1T + 0.5 * tf1A * tf1T * tf1T;
  const tf1 = makeTf({
    id: `${prefix}-tf1`,
    chapterId: 'ly-c2',
    lesson: 'Tổng ôn Động học & Sai số',
    difficulty: 'thong-hieu',
    prompt: `Một xe đạp điện đang chạy với vận tốc $v_0 = ${tf1V0}\\text{ m/s}$ thì tăng tốc thẳng nhanh dần đều với gia tốc $a = 2\\text{ m/s}^2$ trong $4\\text{ s}$, sau đó giữ tốc độ không đổi. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Sau $4\\text{ s}$ tăng tốc, vận tốc của xe là $${tf1V}\\text{ m/s}$.`, isTrue: true },
      { text: `Quãng đường đi được trong $4\\text{ s}$ tăng tốc là $${tf1S}\\text{ m}$.`, isTrue: true },
      { text: `Tốc độ trung bình trong $4\\text{ s}$ đó là $${fmtNum((tf1V0 + tf1V) / 2, 1)}\\text{ m/s}$.`, isTrue: true },
      { text: `Nếu đo chiều dài quãng đường được $s = 100 \\pm 0{,}5\\text{ (m)}$ thì sai số tỉ đối là $5\\%$.`, isTrue: false }, // 0.5%
    ],
    explanation: `$v = ${tf1V0} + 2\\cdot 4 = ${tf1V}\\text{ m/s}$; $s = ${tf1V0}\\cdot 4 + 16 = ${tf1S}\\text{ m}$; $v_{\\text{tb}} = \\dfrac{${tf1V0}+${tf1V}}{2} = ${fmtNum((tf1V0 + tf1V) / 2, 1)}\\text{ m/s}$. Ý (d) sai vì $\\delta s = \\dfrac{0{,}5}{100}\\cdot 100\\% = 0{,}5\\%$.`,
  });

  // TF2 (C3): Pulling crate at 37° above horizontal (cos 37 = 0.8, sin 37 = 0.6) with friction!
  // Let m = 10 kg (P = 100 N), F = 50 N at 37° (Fx = 40 N, Fy = 30 N => N = 70 N!), mu = 0.2 => F_mst = 14 N? Or mu = 0.3 => F_mst = 21 N? Or make m = 8 + idx*2, let's keep exact numbers:
  // Case: m = 5 kg (P = 50 N), F = 25 N at 37° -> Fx = 20 N, Fy = 15 N => N = 35 N, mu = 0.2 -> F_mst = 7 N -> F_net = 13 N -> a = 2.6!
  // Scale by s = idx + 1: m = 5*s kg, F = 25*s N!
  // Then P = 50*s N, Fx = 20*s N, Fy = 15*s N, N = 35*s N, mu = 0.2 => F_mst = 7*s N => F_net = (20 - 7)*s = 13*s N => a = 13*s / (5*s) = 2.6 m/s^2 ALWAYS!
  const kScale2 = idx + 1;
  const mPull2 = 5 * kScale2;
  const fPull2 = 25 * kScale2;
  const nPull2 = 35 * kScale2;
  const fMst2 = 7 * kScale2;
  const tf2 = makeTf({
    id: `${prefix}-tf2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Kéo vật theo phương xiên có ma sát',
    difficulty: 'van-dung',
    prompt: `Một vật khối lượng $m = ${mPull2}\\text{ kg}$ đặt trên sàn ngang (hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$) chịu lực kéo $F = ${fPull2}\\text{ N}$ hợp với phương ngang một góc $37^\\circ$ hướng lên trên (cho $\\cos 37^\\circ = 0{,}8$ và $\\sin 37^\\circ = 0{,}6$). Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Phản lực của mặt sàn tác dụng lên vật có độ lớn $N = ${nPull2}\\text{ N}$.`, isTrue: true },
      { text: `Lực ma sát trượt tác dụng lên vật có độ lớn $F_{\\text{mst}} = ${fMst2}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc chuyển động của vật bằng $2{,}6\\text{ m/s}^2$.`, isTrue: true },
      { text: `Nếu tăng góc kéo lên $37^\\circ$ thì phản lực $N$ lớn hơn trọng lượng $P$.`, isTrue: false },
    ],
    explanation: `$N = P - F\\sin 37^\\circ = ${50 * kScale2} - ${15 * kScale2} = ${nPull2}\\text{ N} < P$ (ý d sai). $F_{\\text{mst}} = 0{,}2\\cdot ${nPull2} = ${fMst2}\\text{ N}$. Gia tốc $a = \\dfrac{F\\cos 37^\\circ - F_{\\text{mst}}}{m} = \\dfrac{${20 * kScale2} - ${fMst2}}{${mPull2}} = 2{,}6\\text{ m/s}^2$.`,
  });

  // TF3 (C3): Table-pulley system WITH friction on horizontal table!
  // m1 on rough table (mu = 0.25), m2 hanging.
  // Pick m1 = 4*k, m2 = 2*k -> F_mst1 = 0.25 * 4*k * 10 = 10*k N; P2 = 20*k N; total mass = 6*k?Wait: (20-10)/6 not integer.
  // Pick m1 = 6*k, mu = 0.2 -> F_mst1 = 12*k N; m2 = 4*k -> P2 = 40*k N; net = 28*k, totM = 10*k => a = 2.8 m/s^2 exact!
  // Check Tension T: P2 - T = m2 * a => T = m2*(10 - 2.8) = 4*k * 7.2 = 28.8*k N!
  const kSys3 = idx + 1;
  const m1Sys = 6 * kSys3;
  const m2Sys = 4 * kSys3;
  const fMstSys = 12 * kSys3;
  const tensSys = Math.round(28.8 * kSys3 * 10) / 10;
  const tf3 = makeTf({
    id: `${prefix}-tf3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Hệ vật qua ròng rọc có ma sát',
    difficulty: 'van-dung',
    prompt: `Cho hệ hai vật nối với nhau qua ròng rọc nhẹ không ma sát ở mép bàn: vật $m_1 = ${m1Sys}\\text{ kg}$ đặt trên mặt bàn ngang có hệ số ma sát trượt $\\mu = 0{,}2$, còn vật $m_2 = ${m2Sys}\\text{ kg}$ treo thẳng đứng ở đầu dây bên kia. Thả nhẹ cho hệ chuyển động, lấy $g = 10\\text{ m/s}^2$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Lực ma sát trượt tác dụng lên $m_1$ có độ lớn $${fMstSys}\\text{ N}$.`, isTrue: true },
      { text: `Gia tốc của hệ hai vật có độ lớn $2{,}8\\text{ m/s}^2$.`, isTrue: true },
      { text: `Lực căng dây nối giữa hai vật có độ lớn $T = ${fmtNum(tensSys, 1)}\\text{ N}$.`, isTrue: true },
      { text: `Lực căng dây $T$ lớn hơn trọng lượng $P_2 = ${m2Sys * 10}\\text{ N}$.`, isTrue: false },
    ],
    explanation: `$F_{\\text{mst}} = 0{,}2\\cdot ${m1Sys * 10} = ${fMstSys}\\text{ N}$. Gia tốc $a = \\dfrac{P_2 - F_{\\text{mst}}}{m_1 + m_2} = \\dfrac{${m2Sys * 10} - ${fMstSys}}{${m1Sys + m2Sys}} = 2{,}8\\text{ m/s}^2$. Với $m_2$ đi xuống: $T = m_2(g - a) = ${m2Sys}\\cdot 7{,}2 = ${fmtNum(tensSys, 1)}\\text{ N} < P_2$ (ý d sai).`,
  });

  // TF4 (C3): Moment equilibrium on uniform lever / seesaw with two weights
  // Uniform bar AB length 3 m, weight P_bar = 20 N at center 1.5 m. Fulcrum O at 1.0 m from A (so OG = 0.5 m on B's side).
  // Weight P_A = 40 + idx*20 N hung at A (d_A = 1.0 m)!
  // Let's hold/hang P_B at B (d_B = 2.0 m): torque balance P_A * 1.0 = P_bar * 0.5 + P_B * 2.0 => 2 P_B = P_A - 10!
  // Let P_A = 50 + idx*20 => P_B = (40 + idx*20)/2 = 20 + idx*10 N! Exact integer!
  const pBar4 = 20;
  const pA4 = 50 + idx * 20;
  const pB4 = (pA4 - 10) / 2;
  const nO4 = pA4 + pBar4 + pB4;
  const tf4 = makeTf({
    id: `${prefix}-tf4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'van-dung',
    prompt: `Một thanh đồng chất $AB$ dài $3\\text{ m}$, trọng lượng $P_{\\text{thanh}} = 20\\text{ N}$ đặt lên điểm tựa $O$ cách đầu $A$ một đoạn $OA = 1\\text{ m}$. Tại đầu $A$ người ta treo vật có trọng lượng $P_A = ${pA4}\\text{ N}$. Để thanh nằm cân bằng theo phương ngang, người ta treo tại đầu $B$ một vật nặng $P_B$. Xét tính đúng, sai của các khẳng định sau:`,
    statements: [
      { text: `Trọng tâm $G$ của thanh nằm trên phần $OB$ và cách điểm tựa $O$ một khoảng $0{,}5\\text{ m}$.`, isTrue: true },
      { text: `Moment của trọng lực tác dụng lên thanh đối với trục $O$ là $10\\text{ N}\\cdot\\text{m}$.`, isTrue: true },
      { text: `Để thanh cân bằng ngang thì trọng lượng vật ở đầu $B$ phải là $P_B = ${pB4}\\text{ N}$.`, isTrue: true },
      { text: `Phản lực tại điểm tựa $O$ bằng $N_O = ${pA4 + pB4}\\text{ N}$.`, isTrue: false }, // includes pBar4!
    ],
    explanation: `$G$ cách $A$ là $1{,}5\\text{ m}$ nên $OG = 0{,}5\\text{ m}$ về phía $B$, $M_{\\text{thanh}} = 20\\cdot 0{,}5 = 10\\text{ N}\\cdot\\text{m}$. Quy tắc moment quanh $O$: $P_A\\cdot 1 = 10 + P_B\\cdot 2 \\Rightarrow P_B = ${pB4}\\text{ N}$. Áp lực lên giá đỡ $O$ phải gồm cả trọng lượng thanh: $N_O = ${pA4} + 20 + ${pB4} = ${nO4}\\text{ N}$ (ý d sai).`,
  });

  // Short 1 (C3): Pushing downward at 30° with kinetic friction -> find acceleration!
  // m = 4 kg (P = 40 N), push F = 40 + idx*20 N downward at 30° -> wait cos 30 = sqrt(3)/2 messy! Use 37° (cos 37 = 0.8, sin 37 = 0.6)!
  // m = 5 kg (P = 50 N), F = 50 N downward at 37°: Fx = 40 N, Fy = 30 N => N = 50 + 30 = 80 N! mu = 0.25 => F_mst = 20 N => F_net = 20 N => a = 4 m/s^2!
  // Parameterize F = 50 + idx*25 N with m = 5 kg, mu = 0.2:
  // Fx = 0.8*F, Fy = 0.6*F, N = 50 + 0.6*F, F_mst = 0.2*(50 + 0.6*F) = 10 + 0.12*F => F_net = 0.68*F - 10 => a = (0.68*F - 10)/5!
  // Verify exactness for F = 50, 75, 100, 125, 150:
  // F=50: (34 - 10)/5 = 4.8 m/s^2; F=75: (51 - 10)/5 = 8.2; F=100: (68 - 10)/5 = 11.6; ... all exact 1 decimal!
  const fS1 = 50 + idx * 25;
  const nS1 = 50 + 0.6 * fS1;
  const fMstS1 = 0.2 * nS1;
  const aS1 = (0.8 * fS1 - fMstS1) / 5;
  const s1 = makeShort({
    id: `${prefix}-s1`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Đẩy vật chếch xuống có ma sát',
    difficulty: 'van-dung',
    prompt: `Một người đẩy một thùng hàng khối lượng $5\\text{ kg}$ trên sàn ngang (hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$) bằng lực đẩy $F = ${fS1}\\text{ N}$ hướng chếch xuống dưới hợp với phương ngang góc $37^\\circ$ (cho $\\cos 37^\\circ = 0{,}8$; $\\sin 37^\\circ = 0{,}6$). Tính độ lớn gia tốc của thùng hàng (đơn vị $\\text{m/s}^2$).`,
    value: Math.round(aS1 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'm/s^2',
    explanation: `Phản lực $N = mg + F\\sin 37^\\circ = 50 + ${0.6 * fS1} = ${nS1}\\text{ N}$, lực ma sát $F_{\\text{mst}} = 0{,}2\\cdot ${nS1} = ${fmtNum(fMstS1, 1)}\\text{ N}$. Gia tốc $a = \\dfrac{F\\cos 37^\\circ - F_{\\text{mst}}}{m} = \\dfrac{${0.8 * fS1} - ${fmtNum(fMstS1, 1)}}{5} = ${fmtNum(aS1, 2)}\\text{ m/s}^2$.`,
  });

  // Short 2 (C3): Two stacked blocks on frictionless floor -> max horizontal force on lower block before upper block slips
  // Upper m1 = 2 + idx kg, lower m2 = 4 + idx*2 kg, friction coefficient mu = 0.3 between them, g = 10
  // Max acceleration of m1 via static friction is a_max = mu * g = 3 m/s^2 => F_max = (m1 + m2) * a_max!
  const m1St = 2 + idx;
  const m2St = 4 + idx * 2;
  const muSt = 0.3;
  const fMaxSt = Math.round((m1St + m2St) * muSt * 10);
  const s2 = makeShort({
    id: `${prefix}-s2`,
    chapterId: 'ly-c3',
    lesson: 'Bài 18 & 20. Lực ma sát nghỉ cực đại trong hệ chồng vật',
    difficulty: 'van-dung-cao',
    prompt: `Một khối gỗ nhỏ $m_1 = ${m1St}\\text{ kg}$ đặt trên mặt trên của một tấm ván $m_2 = ${m2St}\\text{ kg}$. Tấm ván đặt trên mặt sàn nằm ngang hoàn toàn nhẵn (không ma sát), còn hệ số ma sát nghỉ cực đại giữa $m_1$ và tấm ván là $\\mu_n = 0{,}3$ (lấy $g = 10\\text{ m/s}^2$). Lực kéo ngang $F$ lớn nhất có thể tác dụng vào tấm ván $m_2$ để $m_1$ không bị trượt trên tấm ván là bao nhiêu $\\text{N}$?`,
    value: fMaxSt,
    maxDecimals: 1,
    unit: 'N',
    explanation: `**Bước 1:** Vật $m_1$ tăng tốc được là nhờ lực ma sát nghỉ từ tấm ván, nên gia tốc cực đại của $m_1$ là $a_{\\max} = \\mu_n g = 0{,}3\\cdot 10 = 3\\text{ m/s}^2$.\n**Bước 2:** Để không trượt tương đối, cả hệ cùng gia tốc $a_{\\max}$, do đó $F_{\\max} = (m_1 + m_2)a_{\\max} = ${m1St + m2St}\\cdot 3 = ${fmtNum(fMaxSt, 0)}\\text{ N}$.`,
  });

  // Short 3 (C3): Two-body system on smooth horizontal plane -> ask Tension T when m2 hangs? Wait we did that in TF3! Let's ask inclined plane with kinetic friction a = g(sin 37 - mu cos 37)!
  // sin 37 = 0.6, cos 37 = 0.8. Let mu = [0.25, 0.3, 0.35, 0.4, 0.5] -> a = 10*(0.6 - 0.8*mu) = [4, 3.6, 3.2, 2.8, 2.0] m/s^2! Super clean!
  const muInc3 = [0.25, 0.3, 0.35, 0.4, 0.5][idx];
  const aInc3 = 10 * (0.6 - 0.8 * muInc3);
  const s3 = makeShort({
    id: `${prefix}-s3`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Mặt phẳng nghiêng có ma sát',
    difficulty: 'van-dung',
    prompt: `Một vật trượt không vận tốc đầu từ đỉnh một mặt phẳng nghiêng góc $37^\\circ$ so với phương ngang (cho $\\sin 37^\\circ = 0{,}6$; $\\cos 37^\\circ = 0{,}8$; $g = 10\\text{ m/s}^2$). Biết hệ số ma sát trượt giữa vật và mặt phẳng nghiêng là $\\mu = ${fmtNum(muInc3, 2)}$. Tính gia tốc của vật khi trượt xuống theo đơn vị $\\text{m/s}^2$.`,
    value: Math.round(aInc3 * 100) / 100,
    maxDecimals: 2,
    tolerance: 0.02,
    unit: 'm/s^2',
    explanation: `Chiếu phương trình định luật 2 Newton lên hướng trượt xuống: $mg\\sin 37^\\circ - \\mu mg\\cos 37^\\circ = ma \\Rightarrow a = g(\\sin 37^\\circ - \\mu\\cos 37^\\circ) = 10\\cdot(0{,}6 - ${fmtNum(muInc3, 2)}\\cdot 0{,}8) = ${fmtNum(aInc3, 2)}\\text{ m/s}^2$.`,
  });

  // Short 4 (C3): Object submerged completely hanging on spring scale -> scale reads P - F_A! (Don't say lò xo! Say "lực kế"!).
  // Volume V = 2 + idx dm^3 (F_A = 20 + idx*10 N), mass m = 5 + idx kg (P = 50 + idx*10 N) -> scale reads 30 N! Vary m vs V:
  // m = 6 + 2*idx kg -> P = 60 + 20*idx N; V = 2 + idx dm^3 -> F_A = 20 + 10*idx N => Reading = P - F_A = 40 + 10*idx N!
  const mSub4 = 6 + 2 * idx;
  const vSub4 = 2 + idx;
  const fRead4 = mSub4 * 10 - vSub4 * 10;
  const s4 = makeShort({
    id: `${prefix}-s4`,
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực đẩy Ác-si-mét',
    difficulty: 'thong-hieu',
    prompt: `Một khối đồng đặc khối lượng $${mSub4}\\text{ kg}$ và thể tích $${vSub4}\\text{ dm}^3$ được treo vào lực kế rồi nhúng chìm hoàn toàn trong nước có khối lượng riêng $1000\\text{ kg/m}^3$ (lấy $g = 10\\text{ m/s}^2$). Số chỉ của lực kế khi khối đồng nằm cân bằng hoàn toàn trong nước bằng bao nhiêu $\\text{N}$?`,
    value: fRead4,
    maxDecimals: 0,
    unit: 'N',
    explanation: `Trọng lượng $P = ${mSub4 * 10}\\text{ N}$, lực đẩy Ác-si-mét $F_A = 1000\\cdot 10\\cdot ${vSub4}\\cdot 10^{-3} = ${vSub4 * 10}\\text{ N}$. Khi cân bằng: $T = P - F_A = ${fRead4}\\text{ N}$.`,
  });

  // Short 5 (C3): Minimum horizontal force to start moving vs keep moving, OR 3 coplanar forces at 120°?
  // Let's do Wheelbarrow (Xe rùa) Moment balance!
  // Pivot at wheel axle O. Total load + bar weight P = 300 + idx*60 N acts at distance d_load = 0.4 m from axle. Handles at d_hand = 1.2 m from axle.
  // Upward force at handles: F * 1.2 = P * 0.4 => F = P / 3!
  const pWheel5 = 300 + idx * 60;
  const fLift5 = pWheel5 / 3;
  const s5 = makeShort({
    id: `${prefix}-s5`,
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực trong thực tế (Đòn bẩy)',
    difficulty: 'thong-hieu',
    prompt: `Một người nâng tay cầm của một chiếc xe rùa chở cát có tổng trọng lượng $P = ${pWheel5}\\text{ N}$ để xe ở trạng thái cân bằng ngang. Biết trọng tâm khối hàng và xe cách trục bánh xe $0{,}4\\text{ m}$, còn tay cầm cách trục bánh xe $1{,}2\\text{ m}$. Tính độ lớn lực nâng thẳng đứng hướng lên đặt vào tay cầm (đơn vị $\\text{N}$).`,
    value: fLift5,
    maxDecimals: 1,
    unit: 'N',
    explanation: `Áp dụng quy tắc moment đối với trục quay là trục bánh xe: $F\\cdot d_{\\text{tay}} = P\\cdot d_{\\text{tải}} \\Rightarrow F\\cdot 1{,}2 = ${pWheel5}\\cdot 0{,}4 \\Rightarrow F = ${fLift5}\\text{ N}$.`,
  });

  // Short 6 (C3): Time for accelerating elevator or pulling block from rest with F > F_mst to reach speed v!
  // m = 5 kg, mu = 0.2 (F_mst = 10 N), pull F = 20 + idx*5 N -> F_net = 10 + idx*5 N -> a = 2 + idx m/s^2!
  // Distance s = 0.5 * a * t^2 after t = 4s -> 8 * (2 + idx) m!
  const fPull6S = 20 + idx * 5;
  const aS6 = (fPull6S - 10) / 5;
  const distS6 = 0.5 * aS6 * 16;
  const s6 = makeShort({
    id: `${prefix}-s6`,
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Bài toán động lực học',
    difficulty: 'thong-hieu',
    prompt: `Một vật khối lượng $5\\text{ kg}$ đang nằm yên trên mặt sàn ngang (hệ số ma sát trượt $\\mu = 0{,}2$, lấy $g = 10\\text{ m/s}^2$) thì chịu tác dụng của lực kéo ngang không đổi $F = ${fPull6S}\\text{ N}$. Quãng đường vật đi được trong $4\\text{ s}$ đầu tiên bằng bao nhiêu mét?`,
    value: distS6,
    maxDecimals: 1,
    unit: 'm',
    explanation: `$F_{\\text{mst}} = 0{,}2\\cdot 5\\cdot 10 = 10\\text{ N}$. Gia tốc $a = \\dfrac{${fPull6S} - 10}{5} = ${aS6}\\text{ m/s}^2$. Quãng đường sau $4\\text{ s}$: $s = \\dfrac{1}{2}\\cdot ${aS6}\\cdot 4^2 = ${distS6}\\text{ m}$.`,
  });

  const questions: Question[] = [
    ...shuffleWithSeed(
      [q1, q2, q3, q4, q5, q6, q7, q8, q9, q10, q11, q12, q13, q14, q15, q16, q17, q18],
      idx + 1201
    ),
    tf1,
    tf2,
    tf3,
    tf4,
    ...shuffleWithSeed([s1, s2, s3, s4, s5, s6], idx + 1251),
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
    sourceNote: 'Bộ đề mở rộng đa dạng hóa (ThuVienHocLieu, VietJack & SGK KNTT Vật lí 10, Ch.I–III).',
    questions,
  };
});
