import type { Exam, Question } from '@/types/exam';
import { makeMcq, makeShort } from './helpers';

const TRAP_TITLES = [
  'Đề tự luyện nâng cao Cuối HK1 Vật lí 10 — Đề số 31 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Vật lí 10 — Đề số 32 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Vật lí 10 — Đề số 33 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Cuối HK1 Vật lí 10 — Đề số 34 (Bẫy & vận dụng cao)',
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
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt: 'Đại lượng nào sau đây thường được xác định bằng phép đo gián tiếp?',
    correct: 'Gia tốc rơi tự do $g$ xác định qua công thức $g = \\dfrac{2h}{t^2}$.',
    wrongs: [
      'Chiều dài đo trực tiếp bằng thước cuộn.',
      'Thời gian đo trực tiếp bằng đồng hồ bấm giây.',
      'Nhiệt độ đo trực tiếp bằng nhiệt kế.',
    ],
    explanation:
      'Gia tốc rơi tự do không đo trực tiếp mà tính từ hai đại lượng đo trực tiếp là quãng đường $h$ và thời gian $t$, nên là phép đo gián tiếp.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'van-dung',
    prompt:
      'Một học sinh đo gia tốc rơi tự do theo công thức $g = \\dfrac{2s}{t^2}$, với sai số tỉ đối của quãng đường $\\delta s = 0,05\\%$ và của thời gian $\\delta t = 0,06\\%$. Sai số tỉ đối của phép đo $g$ là:',
    correct: '$0,17\\%$',
    wrongs: ['$0,11\\%$', '$0,23\\%$', '$0,12\\%$'],
    explanation:
      'Theo quy tắc sai số tỉ đối của thương lũy thừa: $\\delta g = \\delta s + 2\\delta t = 0,05\\% + 2\\cdot 0,06\\% = 0,17\\%$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng biến đổi đều. Hệ thức liên hệ giữa vận tốc $v$, vận tốc ban đầu $v_0$, gia tốc $a$ và độ dịch chuyển $d$ là:',
    correct: '$v^2 - v_0^2 = 2ad$',
    wrongs: ['$v^2 - v_0^2 = ad$', '$v - v_0 = 2ad$', '$v^2 + v_0^2 = 2ad$'],
    explanation:
      'Từ $v = v_0 + at$ và $d = v_0t + \\dfrac{1}{2}at^2$, khử $t$ thu được hệ thức độc lập thời gian: $v^2 - v_0^2 = 2ad$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật được ném ngang từ độ cao $20$ m với vận tốc đầu $10$ m/s. Lấy $g = 10$ m/s², bỏ qua sức cản không khí. Tầm bay xa của vật là:',
    correct: '$20$ m',
    wrongs: ['$10$ m', '$40$ m', '$15$ m'],
    explanation:
      'Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 20}{10}} = 2$ s; tầm bay xa $L = v_0t = 10\\cdot 2 = 20$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt:
      'Một vật chuyển động thẳng có phương trình vận tốc $v = 5 - 2t$ (m/s). Quãng đường vật đi được trong $2$ s đầu tiên là:',
    correct: '$6$ m',
    wrongs: ['$10$ m', '$4$ m', '$8$ m'],
    explanation:
      'So với $v = v_0 + at$: $v_0 = 5$ m/s, $a = -2$ m/s². Trong $0 \\le t \\le 2$ s, $v > 0$ nên quãng đường bằng độ dịch chuyển: $s = v_0t + \\dfrac{1}{2}at^2 = 5\\cdot 2 + \\dfrac{1}{2}(-2)\\cdot 4 = 10 - 4 = 6$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt:
      'Một vật được ném ngang từ độ cao $45$ m với vận tốc đầu $10$ m/s. Lấy $g = 10$ m/s², bỏ qua sức cản không khí. Độ lớn vận tốc của vật ngay khi chạm đất là:',
    correct: '$10\\sqrt{10}$ m/s',
    wrongs: ['$30$ m/s', '$10\\sqrt{5}$ m/s', '$40$ m/s'],
    explanation:
      'Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}} = 3$ s; thành phần vận tốc thẳng đứng $v_y = gt = 30$ m/s. Vận tốc lúc chạm đất $v = \\sqrt{v_0^2 + v_y^2} = \\sqrt{10^2 + 30^2} = \\sqrt{1000} = 10\\sqrt{10}$ m/s.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
    difficulty: 'nhan-biet',
    prompt:
      'Hai lực đồng quy cùng tác dụng vào một vật, có độ lớn lần lượt $3$ N và $4$ N, góc giữa hai lực bằng $90^\\circ$. Độ lớn hợp lực là:',
    correct: '$5$ N',
    wrongs: ['$7$ N', '$1$ N', '$12$ N'],
    explanation:
      'Hai lực vuông góc nên $F = \\sqrt{F_1^2 + F_2^2} = \\sqrt{3^2 + 4^2} = 5$ N.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
    difficulty: 'thong-hieu',
    prompt:
      'Hai lực đồng quy có độ lớn đều bằng $10$ N, hợp với nhau một góc $120^\\circ$. Độ lớn hợp lực của hai lực là:',
    correct: '$10$ N',
    wrongs: ['$20$ N', '$10\\sqrt{3}$ N', '$0$ N'],
    explanation:
      'Với hai lực bằng nhau $F_1 = F_2 = F$, hợp lực có độ lớn $F_{hl} = 2F\\cos\\dfrac{\\alpha}{2} = 2\\cdot 10\\cdot\\cos 60^\\circ = 10$ N. (Nếu nhầm $\\alpha = 60^\\circ$ sẽ ra $10\\sqrt{3}$ N.)',
  },
  // Shell 32
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Một cân điện tử có độ chia nhỏ nhất (ĐCNN) là $0,005$ g. Khi đo khối lượng một vật, cách ghi kết quả nào sau đây phù hợp với quy tắc ghi số liệu theo ĐCNN?',
    correct: '$12,345$ g',
    wrongs: ['$12,35$ g', '$12,3$ g', '$12$ g'],
    explanation:
      'ĐCNN $0,005$ g nằm ở hàng phần nghìn nên kết quả đo phải ghi đến hàng phần nghìn (ba chữ số thập phân): $12,345$ g. Ghi $12,35$ g là làm tròn mất độ chia nhỏ nhất.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
    difficulty: 'nhan-biet',
    prompt: 'Trong phòng thí nghiệm, biển báo hình tam giác nền vàng có hình ngọn lửa cảnh báo:',
    correct: 'Nguy cơ cháy nổ do hóa chất hoặc vật liệu dễ cháy.',
    wrongs: [
      'Nguy cơ điện giật do dòng điện cao áp.',
      'Nguy cơ ăn mòn da do axit, bazơ mạnh.',
      'Khu vực bắt buộc phải đeo kính bảo hộ.',
    ],
    explanation:
      'Biển tam giác vàng có hình ngọn lửa là biển cảnh báo nguy cơ cháy nổ, cần tránh xa nguồn nhiệt, tia lửa và dùng đúng thiết bị chữa cháy.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng theo chiều âm của trục tọa độ và nhanh dần đều. Kết luận nào sau đây đúng về dấu của vận tốc $v$ và gia tốc $a$?',
    correct: '$v < 0$ và $a < 0$',
    wrongs: ['$v > 0$ và $a > 0$', '$v < 0$ và $a > 0$', '$v > 0$ và $a < 0$'],
    explanation:
      'Chuyển động theo chiều âm nên $v < 0$. Nhanh dần đều thì $\\vec a$ cùng chiều $\\vec v$, do đó $a < 0$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt:
      'Một vật đi nửa quãng đường đầu với tốc độ $4$ m/s và nửa quãng đường sau với tốc độ $6$ m/s. Tốc độ trung bình của vật trên cả quãng đường là:',
    correct: '$4,8$ m/s',
    wrongs: ['$5$ m/s', '$4,9$ m/s', '$4,5$ m/s'],
    explanation:
      'Gọi mỗi nửa quãng đường là $s$: $v_{tb} = \\dfrac{2s}{\\frac{s}{4}+\\frac{s}{6}} = \\dfrac{2}{\\frac{1}{4}+\\frac{1}{6}} = \\dfrac{2\\cdot 12}{5} = 4,8$ m/s. Trung bình cộng $5$ m/s là kết quả sai.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung-cao',
    prompt:
      'Một ô tô hãm phanh chuyển động chậm dần đều và dừng hẳn. Trong giây cuối cùng trước khi dừng, ô tô đi được $1$ m. Độ lớn gia tốc hãm của ô tô là:',
    correct: '$2$ m/s²',
    wrongs: ['$1$ m/s²', '$0,5$ m/s²', '$4$ m/s²'],
    explanation:
      'Đảo ngược thời gian, quãng đường trong giây cuối của chuyển động chậm dần đều dừng hẳn bằng quãng đường vật đi từ trạng thái nghỉ trong $1$ s đầu: $\\dfrac{1}{2}a\\cdot 1^2 = 1 \\Rightarrow a = 2$ m/s² (độ lớn).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật rơi tự do từ trạng thái nghỉ. Lấy $g = 10$ m/s². Quãng đường vật rơi được trong **giây thứ 4** là:',
    correct: '$35$ m',
    wrongs: ['$45$ m', '$80$ m', '$25$ m'],
    explanation:
      'Quãng đường trong giây thứ 4: $\\Delta s_4 = \\dfrac{1}{2}g(4^2 - 3^2) = 5\\cdot 7 = 35$ m (không phải tổng quãng đường sau 4 s là $80$ m hay sau 3 s là $45$ m).',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật có trọng lượng $20$ N đặt trên mặt phẳng ngang không ma sát, chịu lực kéo nằm ngang $F = 8$ N. Lấy $g = 10$ m/s². Gia tốc của vật là:',
    correct: '$4$ m/s²',
    wrongs: ['$0,4$ m/s²', '$2,5$ m/s²', '$10$ m/s²'],
    explanation:
      'Khối lượng $m = \\dfrac{P}{g} = \\dfrac{20}{10} = 2$ kg. Hợp lực theo phương ngang là $F = 8$ N nên $a = \\dfrac{F}{m} = \\dfrac{8}{2} = 4$ m/s².',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'nhan-biet',
    prompt:
      'Một vật khối lượng $2$ kg trượt trên mặt phẳng ngang có hệ số ma sát trượt $0,2$. Lấy $g = 10$ m/s². Độ lớn lực ma sát trượt tác dụng lên vật là:',
    correct: '$4$ N',
    wrongs: ['$20$ N', '$0,4$ N', '$40$ N'],
    explanation:
      'Trên mặt phẳng ngang, áp lực $N = mg = 2\\cdot 10 = 20$ N. Lực ma sát trượt $F_{ms} = \\mu N = 0,2\\cdot 20 = 4$ N.',
  },
  // Shell 33
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Cho đại lượng $A$ được xác định bởi công thức $A = \\dfrac{x}{y}$. Sai số tỉ đối của $A$ được tính theo sai số tỉ đối của $x$ và $y$ là:',
    correct: '$\\delta A = \\delta x + \\delta y$',
    wrongs: [
      '$\\delta A = \\delta x - \\delta y$',
      '$\\delta A = \\delta x\\cdot\\delta y$',
      '$\\delta A = \\dfrac{\\delta x}{\\delta y}$',
    ],
    explanation:
      'Với phép đo gián tiếp dạng thương (hoặc tích), sai số tỉ đối của kết quả bằng tổng các sai số tỉ đối của các đại lượng: $\\delta A = \\delta x + \\delta y$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'nhan-biet',
    prompt:
      'Một vật chuyển động thẳng đều với tốc độ $5$ m/s trong $2$ phút. Quãng đường vật đi được là:',
    correct: '$600$ m',
    wrongs: ['$10$ m', '$60$ m', '$1200$ m'],
    explanation:
      'Đổi $2$ phút $= 120$ s. Quãng đường $s = vt = 5\\cdot 120 = 600$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt:
      'Hai vật được ném ngang từ cùng một độ cao với vận tốc đầu lần lượt $20$ m/s và $40$ m/s (bỏ qua sức cản không khí). Tỉ số tầm bay xa $\\dfrac{L_1}{L_2}$ là:',
    correct: '$\\dfrac{1}{2}$',
    wrongs: ['$2$', '$\\dfrac{1}{4}$', '$1$'],
    explanation:
      'Hai vật cùng độ cao nên có cùng thời gian rơi $t$. Tầm bay xa $L = v_0t$ tỉ lệ thuận với $v_0$, do đó $\\dfrac{L_1}{L_2} = \\dfrac{20}{40} = \\dfrac{1}{2}$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng có phương trình vận tốc $v = 3 + 2t$ (m/s). Vận tốc của vật tại thời điểm $t = 4$ s là:',
    correct: '$11$ m/s',
    wrongs: ['$8$ m/s', '$14$ m/s', '$5$ m/s'],
    explanation:
      'Thay $t = 4$ s vào $v = 3 + 2t$: $v = 3 + 2\\cdot 4 = 11$ m/s (tránh nhầm $2\\cdot 4 = 8$ là kết quả cuối).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng biến đổi đều, vận tốc tăng đều từ $4$ m/s lên $14$ m/s trong $5$ s. Quãng đường vật đi được trong thời gian đó là:',
    correct: '$45$ m',
    wrongs: ['$50$ m', '$70$ m', '$90$ m'],
    explanation:
      'Vận tốc trung bình $v_{tb} = \\dfrac{4+14}{2} = 9$ m/s. Quãng đường $s = v_{tb}t = 9\\cdot 5 = 45$ m.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'van-dung',
    prompt:
      'Một vật khối lượng $2$ kg nằm trên mặt phẳng ngang không ma sát, chịu lực kéo $F = 6$ N hướng xiên lên hợp với phương ngang góc $60^\\circ$ (vật vẫn tiếp xúc với mặt phẳng). Gia tốc của vật theo phương ngang là:',
    correct: '$1,5$ m/s²',
    wrongs: ['$3$ m/s²', '$2,6$ m/s²', '$0,75$ m/s²'],
    explanation:
      'Phân tích lực kéo theo phương ngang: $F_x = F\\cos 60^\\circ = 6\\cdot 0,5 = 3$ N. Gia tốc theo phương ngang $a = \\dfrac{F_x}{m} = \\dfrac{3}{2} = 1,5$ m/s² (thành phần thẳng đứng $F\\sin 60^\\circ \\approx 5,2$ N nhỏ hơn trọng lượng $20$ N nên vật không bị nhấc lên).',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 14. Định luật 1 Newton',
    difficulty: 'nhan-biet',
    prompt: 'Nhận định nào sau đây đúng về định luật I Newton?',
    correct: 'Định luật I Newton còn được gọi là định luật quán tính.',
    wrongs: [
      'Định luật I Newton chỉ đúng cho vật chuyển động thẳng đều.',
      'Theo định luật I Newton, mọi vật luôn chuyển động thẳng đều.',
      'Định luật I Newton cho biết độ lớn hợp lực tỉ lệ thuận với gia tốc.',
    ],
    explanation:
      'Định luật I Newton nêu tính quán tính: nếu hợp lực tác dụng bằng $0$ thì vật giữ nguyên trạng thái đứng yên hoặc chuyển động thẳng đều. Định luật này được gọi là định luật quán tính; nội dung $F = ma$ là định luật II Newton.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 14. Định luật 1 Newton',
    difficulty: 'thong-hieu',
    prompt: 'Một ô tô đang chạy thì tăng tốc đột ngột. Hành khách trên xe có xu hướng:',
    correct: 'ngả về phía sau do quán tính.',
    wrongs: [
      'ngả về phía trước do quán tính.',
      'ngả sang bên phải do lực quán tính.',
      'không ngả vì ghế luôn giữ nguyên trạng thái cho hành khách.',
    ],
    explanation:
      'Khi xe tăng tốc, thân hành khách do quán tính chưa kịp thay đổi vận tốc nên chuyển động chậm hơn xe, tương đối so với xe bị ngả ra phía sau.',
  },
  // Shell 34
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
    difficulty: 'thong-hieu',
    prompt:
      'Một phép đo cho giá trị trung bình $\\bar s = 12,34$ m và sai số tuyệt đối $\\Delta s = 0,05$ m. Cách viết kết quả đo nào sau đây đúng quy ước?',
    correct: '$s = (12,34 \\pm 0,05)$ m',
    wrongs: [
      '$s = (12,34 \\pm 0,5)$ m',
      '$s = (12,3 \\pm 0,05)$ m',
      '$s = (12,34 \\pm 0,050)$ m',
    ],
    explanation:
      'Giá trị trung bình và sai số tuyệt đối phải được viết cùng hàng thập phân: $12,34$ và $0,05$ đều đến hàng phần trăm. Các cách viết còn lại lệch hàng hoặc thêm chữ số $0$ không có nghĩa.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt:
      'Một ô tô đi từ $A$ đến $B$ dài $60$ km hết $1$ giờ, sau đó dừng nghỉ $20$ phút. Tốc độ trung bình của ô tô trong toàn bộ thời gian từ lúc xuất phát đến lúc kết thúc nghỉ là:',
    correct: '$45$ km/h',
    wrongs: ['$60$ km/h', '$50$ km/h', '$40$ km/h'],
    explanation:
      'Thời gian nghỉ $20$ phút $= \\dfrac{1}{3}$ giờ nên tổng thời gian $t = 1 + \\dfrac{1}{3} = \\dfrac{4}{3}$ giờ. Tốc độ trung bình $v_{tb} = \\dfrac{60}{4/3} = 45$ km/h (không bỏ quên thời gian nghỉ để ra $60$ km/h).',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 16. Định luật 3 Newton',
    difficulty: 'thong-hieu',
    prompt:
      'Khi vật $A$ tác dụng lên vật $B$ một lực, thì vật $B$ tác dụng lại vật $A$ một lực. Hai lực này có đặc điểm:',
    correct: 'cùng phương, ngược chiều, cùng độ lớn và đặt vào hai vật khác nhau.',
    wrongs: [
      'cùng phương, cùng chiều, cùng độ lớn và đặt vào cùng một điểm.',
      'cùng phương, ngược chiều, khác độ lớn và đặt vào hai vật khác nhau.',
      'vuông góc nhau, cùng độ lớn và cân bằng nhau.',
    ],
    explanation:
      'Theo định luật III Newton, hai lực tương tác là hai lực trực đối: cùng phương, ngược chiều, cùng độ lớn nhưng đặt vào hai vật khác nhau nên không cân bằng nhau.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật được kéo trượt **đều** trên mặt phẳng ngang bằng lực kéo nằm ngang có độ lớn $5$ N. Độ lớn và hướng của lực ma sát trượt tác dụng lên vật lần lượt là:',
    correct: '$5$ N, ngược chiều chuyển động.',
    wrongs: [
      '$5$ N, cùng chiều chuyển động.',
      '$0$ N vì vật chuyển động đều.',
      'lớn hơn $5$ N, ngược chiều chuyển động.',
    ],
    explanation:
      'Vật trượt đều nên hợp lực bằng $0$; lực ma sát trượt cân bằng với lực kéo: cùng độ lớn $5$ N và ngược chiều chuyển động.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 18. Lực ma sát',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật khối lượng $10$ kg đặt trên mặt phẳng ngang, hệ số ma sát trượt giữa vật và mặt phẳng là $0,3$. Lấy $g = 10$ m/s². Muốn kéo vật chuyển động thẳng đều bằng lực kéo nằm ngang thì độ lớn lực kéo phải bằng:',
    correct: '$30$ N',
    wrongs: ['$100$ N', '$3$ N', '$15$ N'],
    explanation:
      'Khi kéo đều theo phương ngang: $F = F_{ms} = \\mu mg = 0,3\\cdot 10\\cdot 10 = 30$ N.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'van-dung',
    prompt:
      'Một vật khối lượng $2$ kg đang nằm yên trên mặt phẳng ngang không ma sát, chịu lực kéo nằm ngang $F = 10$ N. Quãng đường vật đi được sau $3$ s kể từ lúc bắt đầu kéo là:',
    correct: '$22,5$ m',
    wrongs: ['$45$ m', '$15$ m', '$30$ m'],
    explanation:
      '$a = \\dfrac{F}{m} = \\dfrac{10}{2} = 5$ m/s². Vật bắt đầu từ trạng thái nghỉ nên $s = \\dfrac{1}{2}at^2 = \\dfrac{1}{2}\\cdot 5\\cdot 3^2 = 22,5$ m (quên $\\dfrac{1}{2}$ sẽ ra $45$ m).',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 19. Lực cản và lực nâng',
    difficulty: 'thong-hieu',
    prompt:
      'Khi một vật chuyển động trong chất lưu (không khí, nước), lực cản của chất lưu tác dụng lên vật phụ thuộc vào:',
    correct: 'hình dạng, kích thước, vận tốc của vật và tính chất của chất lưu.',
    wrongs: [
      'chỉ khối lượng của vật.',
      'chỉ trọng lượng của vật.',
      'không phụ thuộc vào vận tốc của vật.',
    ],
    explanation:
      'Lực cản của chất lưu phụ thuộc vào hình dạng, kích thước, vận tốc của vật (vật chuyển động càng nhanh lực cản càng lớn) và tính chất của chất lưu (độ nhớt, khối lượng riêng).',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 21. Moment lực. Cân bằng của vật rắn',
    difficulty: 'nhan-biet',
    prompt: 'Trong hệ đơn vị SI, đơn vị của moment lực là:',
    correct: '$\\text{N}\\cdot\\text{m}$',
    wrongs: ['$\\text{N/m}$', '$\\text{N}$', '$\\text{kg}\\cdot\\text{m/s}$'],
    explanation:
      'Moment lực $M = F\\cdot d$ (với $d$ là cánh tay đòn), $F$ đo bằng N, $d$ đo bằng m nên đơn vị moment lực trong hệ SI là $\\text{N}\\cdot\\text{m}$.',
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
    chapterId: 'ly-c3',
    lesson: 'Bài 15. Định luật 2 Newton',
    difficulty: 'thong-hieu',
    prompt:
      'Một hợp lực có độ lớn $20$ N tác dụng lên một vật khối lượng $8$ kg đang nằm yên trên mặt phẳng ngang không ma sát. Tính gia tốc của vật.',
    value: 2.5,
    maxDecimals: 1,
    unit: 'm/s²',
    explanation: 'Theo định luật II Newton: $a = \\dfrac{F}{m} = \\dfrac{20}{8} = 2,5$ m/s².',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật được ném ngang từ độ cao $45$ m với vận tốc đầu $15$ m/s. Lấy $g = 10$ m/s², bỏ qua sức cản không khí. Tính tầm bay xa của vật.',
    value: 45,
    maxDecimals: 1,
    unit: 'm',
    explanation:
      'Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 45}{10}} = 3$ s. Tầm bay xa $L = v_0t = 15\\cdot 3 = 45$ m.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 17. Trọng lực và lực căng',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật có trọng lượng $12,2$ N. Lấy $g = 10$ m/s². Tính khối lượng của vật (đơn vị kg).',
    value: 1.22,
    maxDecimals: 2,
    unit: 'kg',
    explanation: 'Từ $P = mg$ suy ra $m = \\dfrac{P}{g} = \\dfrac{12,2}{10} = 1,22$ kg.',
  },
  {
    chapterId: 'ly-c3',
    lesson: 'Bài 20. Một số ví dụ về cách giải các bài toán thuộc phần động lực học',
    difficulty: 'van-dung',
    prompt:
      'Một vật khối lượng $5$ kg trượt trên mặt phẳng ngang có hệ số ma sát trượt $0,2$, chịu lực kéo nằm ngang $20$ N. Lấy $g = 10$ m/s². Tính gia tốc của vật.',
    value: 2,
    maxDecimals: 1,
    unit: 'm/s²',
    explanation:
      'Áp lực $N = mg = 5\\cdot 10 = 50$ N nên lực ma sát $F_{ms} = \\mu N = 0,2\\cdot 50 = 10$ N. Hợp lực theo phương ngang $F_{hl} = F - F_{ms} = 20 - 10 = 10$ N, suy ra $a = \\dfrac{F_{hl}}{m} = \\dfrac{10}{5} = 2$ m/s².',
  },
];

export const LY_CK1_TRAPS_EXAMS: Exam[] = Array.from({ length: 4 }, (_, idx) => {
  const numStr = String(idx + 31).padStart(2, '0');
  const examId = `ly-ck1-${numStr}`;
  const prefix = `lck1-${numStr}`;

  const mcqs = MCQ_BANK.slice(idx * 8, idx * 8 + 8).map((spec, j) =>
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
    code: `LY10-CK1-${numStr}`,
    title: TRAP_TITLES[idx],
    subject: 'vat-li',
    term: 'ck1',
    category: 'ly-ck1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2', 'ly-c3'],
    sourceNote:
      'Bộ đề tự luyện nâng cao biên soạn mới (câu bẫy & vận dụng cao, SGK Kết nối tri thức Vật lí 10, Ch.I–III).',
    questions,
  };
});
