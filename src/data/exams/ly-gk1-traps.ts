import type { Exam, Question } from '@/types/exam';
import { makeMcq, makeShort } from './helpers';

const TRAP_TITLES = [
  'Đề tự luyện nâng cao Giữa HK1 Vật lí 10 — Đề số 31 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Vật lí 10 — Đề số 32 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Vật lí 10 — Đề số 33 (Bẫy & vận dụng cao)',
  'Đề tự luyện nâng cao Giữa HK1 Vật lí 10 — Đề số 34 (Bẫy & vận dụng cao)',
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
    lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
    difficulty: 'nhan-biet',
    prompt:
      'Trong phòng thí nghiệm Vật lí, biển báo hình tam giác nền vàng, viền đen, ở giữa có hình tia sét biểu thị:',
    correct: 'Cảnh báo nguy hiểm về điện (nguy cơ điện giật).',
    wrongs: [
      'Cảnh báo nguy cơ cháy nổ do hóa chất.',
      'Yêu cầu bắt buộc đeo găng tay bảo hộ.',
      'Cảnh báo khu vực cấm sử dụng lửa.',
    ],
    explanation:
      'Biển tam giác vàng có tia sét là biển cảnh báo nguy hiểm về điện, nhắc ngắt nguồn trước khi thao tác và không chạm vào phần hở mạch.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'van-dung',
    prompt:
      'Một học sinh đo chiều dài con lắc $5$ lần, thu được các giá trị (đơn vị m): $2,000$; $2,001$; $1,999$; $2,001$; $1,999$. Sai số ngẫu nhiên trung bình của phép đo là:',
    correct: '$0,0008$ m',
    wrongs: ['$0,001$ m', '$0,0004$ m', '$0,002$ m'],
    explanation:
      'Giá trị trung bình $\\bar l = 2,000$ m. Độ lệch tuyệt đối ở các lần lần lượt là $0$; $0,001$; $0,001$; $0,001$; $0,001$ m, tổng $0,004$ m. Sai số ngẫu nhiên trung bình $\\overline{\\Delta l} = \\dfrac{0,004}{5} = 0,0008$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 4. Độ dịch chuyển và quãng đường đi được',
    difficulty: 'thong-hieu',
    prompt:
      'Một vận động viên chạy đúng $3$ vòng quanh một sân hình tròn có đường kính $100$ m. Quãng đường vận động viên đã chạy là:',
    correct: '$300\\pi$ m',
    wrongs: ['$100\\pi$ m', '$150\\pi$ m', '$0$ m'],
    explanation:
      'Chu vi một vòng sân là $\\pi d = 100\\pi$ m. Chạy $3$ vòng nên quãng đường là $3\\cdot 100\\pi = 300\\pi$ m (còn độ dịch chuyển bằng $0$ vì về đúng điểm xuất phát).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt:
      'Một ô tô đi từ $A$ đến $B$ dài $60$ km hết $1$ giờ, rồi quay lại từ $B$ về $A$ hết $1,5$ giờ. Tốc độ trung bình và vận tốc trung bình của ô tô trong cả hành trình lần lượt là:',
    correct: '$48$ km/h và $0$',
    wrongs: ['$40$ km/h và $0$', '$48$ km/h và $48$ km/h', '$50$ km/h và $0$'],
    explanation:
      'Tổng quãng đường $120$ km, tổng thời gian $2,5$ giờ nên tốc độ trung bình $= \\dfrac{120}{2,5} = 48$ km/h. Ô tô trở về đúng điểm đầu nên độ dịch chuyển bằng $0$, vận tốc trung bình bằng $0$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt:
      'Một vật chuyển động thẳng nhanh dần đều từ trạng thái nghỉ với gia tốc $2$ m/s². Quãng đường vật đi được trong **giây thứ 3** là:',
    correct: '$5$ m',
    wrongs: ['$9$ m', '$4$ m', '$3$ m'],
    explanation:
      'Quãng đường tính từ lúc đầu: $s(t) = \\dfrac{1}{2}at^2$. Quãng đường trong giây thứ 3 là $s(3) - s(2) = \\dfrac{1}{2}\\cdot 2\\cdot 9 - \\dfrac{1}{2}\\cdot 2\\cdot 4 = 9 - 4 = 5$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt:
      'Một vật được ném ngang từ độ cao $45$ m với vận tốc đầu $20$ m/s. Lấy $g = 10$ m/s², bỏ qua sức cản không khí. Tầm bay xa của vật là:',
    correct: '$60$ m',
    wrongs: ['$45$ m', '$90$ m', '$30$ m'],
    explanation:
      'Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 45}{10}} = 3$ s. Tầm bay xa $L = v_0 t = 20\\cdot 3 = 60$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt:
      'Một ô tô đi nửa quãng đường đầu với tốc độ $30$ km/h và nửa quãng đường sau với tốc độ $60$ km/h. Tốc độ trung bình của ô tô trên cả quãng đường là:',
    correct: '$40$ km/h',
    wrongs: ['$45$ km/h', '$48$ km/h', '$50$ km/h'],
    explanation:
      'Gọi mỗi nửa quãng đường là $s$: thời gian $t_1 = \\dfrac{s}{30}$, $t_2 = \\dfrac{s}{60}$. Tốc độ trung bình $v_{tb} = \\dfrac{2s}{t_1+t_2} = \\dfrac{2}{\\frac{1}{30}+\\frac{1}{60}} = 40$ km/h (trung bình cộng $45$ km/h là sai).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt:
      'Thả rơi tự do đồng thời từ cùng một độ cao (bỏ qua sức cản không khí) một viên bi sắt và một tờ giấy đã vo tròn. Hiện tượng nào sau đây xảy ra?',
    correct: 'Hai vật chạm đất cùng lúc.',
    wrongs: [
      'Viên bi chạm đất trước.',
      'Tờ giấy chạm đất trước.',
      'Thời gian rơi phụ thuộc khối lượng nên chưa xác định được.',
    ],
    explanation:
      'Khi bỏ qua sức cản, mọi vật rơi tự do với cùng gia tốc $g$, nên thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}}$ không phụ thuộc khối lượng. Hai vật cùng độ cao nên chạm đất cùng lúc.',
  },
  // Shell 32
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
    difficulty: 'thong-hieu',
    prompt: 'Khi nhiệt kế thủy ngân bị vỡ trong phòng thí nghiệm, biện pháp xử lí an toàn và đúng quy tắc là:',
    correct:
      'Dùng bột lưu huỳnh rắc lên các giọt thủy ngân, gom bằng chổi/ống hút vào bình kín có nắp rồi báo giáo viên.',
    wrongs: [
      'Dùng máy hút bụi hút sạch thủy ngân rồi tiếp tục làm việc.',
      'Dùng nước xịt rửa thủy ngân xuống cống thoát nước.',
      'Lau bằng khăn giấy rồi vứt vào thùng rác sinh hoạt.',
    ],
    explanation:
      'Thủy ngân rất độc, dễ bay hơi. Rắc bột lưu huỳnh tạo HgS ít độc hơn, phải thu gom kín và báo giáo viên; không dùng máy hút bụi (làm thủy ngân phân tán) hay đổ xuống cống.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Một phép đo thời gian cho kết quả $t = 1,20$ s với sai số tuyệt đối $\\Delta t = 0,002$ s. Sai số tỉ đối của phép đo (làm tròn đến $2$ chữ số thập phân) là:',
    correct: '$0,17\\%$',
    wrongs: ['$0,02\\%$', '$0,24\\%$', '$1,67\\%$'],
    explanation:
      '$\\delta t = \\dfrac{\\Delta t}{t}\\cdot 100\\% = \\dfrac{0,002}{1,20}\\cdot 100\\% \\approx 0,167\\% \\approx 0,17\\%$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'nhan-biet',
    prompt: 'Giá trị $54$ km/h đổi ra đơn vị m/s bằng:',
    correct: '$15$ m/s',
    wrongs: ['$54$ m/s', '$3,6$ m/s', '$194,4$ m/s'],
    explanation:
      '$1$ m/s $= 3,6$ km/h nên $54$ km/h $= \\dfrac{54}{3,6} = 15$ m/s (nhớ chia cho $3,6$, không nhân).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng chậm dần đều theo chiều dương của trục tọa độ. Nhận xét nào sau đây đúng về dấu của gia tốc $a$?',
    correct: '$a < 0$',
    wrongs: ['$a > 0$', '$a = 0$', '$a$ luôn dương vì vật chuyển động theo chiều dương'],
    explanation:
      'Chuyển động chậm dần đều thì $\\vec a$ ngược chiều $\\vec v$. Vật chuyển động theo chiều dương nên $v > 0$, suy ra $a < 0$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'thong-hieu',
    prompt:
      'Một ô tô đang chạy với tốc độ $10$ m/s thì hãm phanh và dừng hẳn sau $5$ s. Độ lớn gia tốc của ô tô trong thời gian hãm là:',
    correct: '$2$ m/s²',
    wrongs: ['$50$ m/s²', '$0,5$ m/s²', '$10$ m/s²'],
    explanation:
      '$a = \\dfrac{v - v_0}{\\Delta t} = \\dfrac{0 - 10}{5} = -2$ m/s², nên độ lớn gia tốc là $2$ m/s². Không lấy $10\\cdot 5$ hay $5/10$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng biến đổi đều với vận tốc ban đầu $5$ m/s và gia tốc $4$ m/s². Quãng đường vật đi được trong $5$ s đầu là:',
    correct: '$75$ m',
    wrongs: ['$25$ m', '$100$ m', '$125$ m'],
    explanation:
      '$s = v_0 t + \\dfrac{1}{2}at^2 = 5\\cdot 5 + \\dfrac{1}{2}\\cdot 4\\cdot 5^2 = 25 + 50 = 75$ m (nếu quên số hạng $\\dfrac{1}{2}$ sẽ ra $125$ m).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật rơi tự do không vận tốc đầu từ độ cao $20$ m. Lấy $g = 10$ m/s². Thời gian rơi và tốc độ ngay khi chạm đất lần lượt là:',
    correct: '$2$ s và $20$ m/s',
    wrongs: ['$4$ s và $20$ m/s', '$2$ s và $10$ m/s', '$1$ s và $10$ m/s'],
    explanation:
      '$t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 20}{10}} = 2$ s; $v = gt = 10\\cdot 2 = 20$ m/s.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'van-dung-cao',
    prompt:
      'Một vật rơi tự do không vận tốc đầu. Trong $2$ s cuối cùng trước khi chạm đất, vật rơi được quãng đường $60$ m. Lấy $g = 10$ m/s². Độ cao nơi thả vật là:',
    correct: '$80$ m',
    wrongs: ['$45$ m', '$60$ m', '$125$ m'],
    explanation:
      'Gọi tổng thời gian rơi là $t$ (s). Quãng đường trong $2$ s cuối: $\\dfrac{1}{2}g\\left[t^2 - (t-2)^2\\right] = 5(4t-4) = 20(t-1) = 60 \\Rightarrow t = 4$ s. Độ cao $h = \\dfrac{1}{2}gt^2 = 5\\cdot 16 = 80$ m.',
  },
  // Shell 33
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Một học sinh đo chu kì con lắc $5$ lần, giá trị trung bình $\\bar T = 1,000$ s. Sai số tuyệt đối trung bình của các lần đo là $0,001$ s; sai số dụng cụ lấy bằng $0,001$ s. Sai số tuyệt đối của phép đo là:',
    correct: '$0,002$ s',
    wrongs: ['$0,001$ s', '$0,0005$ s', '$0,003$ s'],
    explanation:
      'Sai số tuyệt đối của phép đo bằng tổng sai số ngẫu nhiên trung bình và sai số dụng cụ: $\\Delta T = 0,001 + 0,001 = 0,002$ s.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 1. Làm quen với Vật lí',
    difficulty: 'nhan-biet',
    prompt: 'Đại lượng nào sau đây là đại lượng vô hướng?',
    correct: 'Nhiệt độ.',
    wrongs: ['Lực đẩy Acsimet.', 'Vận tốc chuyển động.', 'Trọng lực.'],
    explanation:
      'Đại lượng vô hướng chỉ có độ lớn, không có phương chiều (như nhiệt độ, khối lượng, thời gian). Lực và vận tốc là các đại lượng vectơ có cả phương, chiều.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'thong-hieu',
    prompt:
      'Trong đồ thị vận tốc – thời gian, đoạn đồ thị là một đường thẳng xiên (không song song với trục thời gian) biểu diễn chuyển động:',
    correct: 'thẳng biến đổi đều (gia tốc không đổi khác $0$).',
    wrongs: ['thẳng đều.', 'đứng yên tại một vị trí.', 'tròn đều.'],
    explanation:
      'Trong đồ thị $v-t$, hệ số góc của đường thẳng là gia tốc. Đường thẳng xiên có hệ số góc không đổi khác $0$ nên $a$ không đổi khác $0$: chuyển động thẳng biến đổi đều.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Phương trình chuyển động của một vật chuyển động thẳng là $d = 4t + t^2$ (trong đó $d$ tính bằng m, $t$ tính bằng s). Vận tốc ban đầu và gia tốc của vật lần lượt là:',
    correct: '$4$ m/s và $2$ m/s²',
    wrongs: ['$4$ m/s và $1$ m/s²', '$1$ m/s và $4$ m/s²', '$2$ m/s và $4$ m/s²'],
    explanation:
      'So sánh với $d = v_0t + \\dfrac{1}{2}at^2$: $v_0 = 4$ m/s và $\\dfrac{1}{2}a = 1 \\Rightarrow a = 2$ m/s² (không nhầm hệ số $1$ của $t^2$ là gia tốc).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Đồ thị vận tốc – thời gian',
    difficulty: 'thong-hieu',
    prompt:
      'Trong đồ thị vận tốc – thời gian, đường biểu diễn là một đoạn thẳng song song với trục thời gian và nằm phía trên trục hoành ($v \\ne 0$). Chuyển động này là:',
    correct: 'thẳng đều.',
    wrongs: ['thẳng biến đổi đều.', 'đứng yên.', 'rơi tự do.'],
    explanation:
      'Đoạn thẳng song song trục thời gian cho biết vận tốc không đổi theo thời gian ($a = 0$), đó là chuyển động thẳng đều. Nếu trùng trục thời gian ($v=0$) mới là đứng yên.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'van-dung',
    prompt:
      'Một ô tô đi nửa **thời gian** đầu với tốc độ $30$ km/h và nửa thời gian sau với tốc độ $50$ km/h. Tốc độ trung bình của ô tô trên cả quãng đường là:',
    correct: '$40$ km/h',
    wrongs: ['$45$ km/h', '$37,5$ km/h', '$42,5$ km/h'],
    explanation:
      'Chia thời gian bằng nhau nên quãng đường tỉ lệ với tốc độ: $v_{tb} = \\dfrac{30+50}{2} = 40$ km/h. (Khác với chia quãng đường bằng nhau phải dùng trung bình điều hòa.)',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt:
      'Hai vật được ném ngang từ cùng một độ cao với vận tốc đầu lần lượt $10$ m/s và $20$ m/s (bỏ qua sức cản không khí). Kết luận nào sau đây đúng?',
    correct: 'Hai vật chạm đất cùng lúc, tầm bay xa của vật thứ hai gấp đôi vật thứ nhất.',
    wrongs: [
      'Vật thứ hai chạm đất sau vật thứ nhất và bay xa gấp đôi.',
      'Vật thứ hai chạm đất trước và bay xa gấp đôi.',
      'Hai vật chạm đất cùng lúc và có tầm bay xa bằng nhau.',
    ],
    explanation:
      'Thời gian rơi $t = \\sqrt{\\dfrac{2h}{g}}$ chỉ phụ thuộc độ cao nên hai vật chạm đất cùng lúc. Tầm bay xa $L = v_0t$ tỉ lệ thuận với $v_0$ nên $L_2 = 2L_1$.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một ô tô đang chạy với tốc độ $10$ m/s thì hãm phanh chuyển động chậm dần đều với độ lớn gia tốc $2$ m/s². Quãng đường ô tô đi được từ lúc hãm phanh đến khi dừng hẳn là:',
    correct: '$25$ m',
    wrongs: ['$50$ m', '$100$ m', '$12,5$ m'],
    explanation:
      'Áp dụng $v^2 - v_0^2 = 2ad$: $0 - 10^2 = 2\\cdot(-2)\\cdot d \\Rightarrow d = \\dfrac{100}{4} = 25$ m.',
  },
  // Shell 34
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Trước khi đo một đại lượng bằng dụng cụ, việc hiệu chỉnh dụng cụ về vạch số $0$ nhằm mục đích chính là:',
    correct: 'Loại bỏ sai số hệ thống do điểm ban đầu của dụng cụ bị lệch.',
    wrongs: [
      'Giảm sai số ngẫu nhiên do người đọc gây ra.',
      'Tăng giá trị đo để kết quả là số chẵn.',
      'Làm cho dụng cụ không còn sai số trong mọi phép đo.',
    ],
    explanation:
      'Hiệu chỉnh về vạch $0$ loại trừ sai lệch ban đầu (zero error) – một dạng sai số hệ thống. Nó không loại được sai số ngẫu nhiên phát sinh trong từng lần đo.',
  },
  {
    chapterId: 'ly-c1',
    lesson: 'Bài 3. Thực hành tính sai số trong phép đo',
    difficulty: 'thong-hieu',
    prompt:
      'Để đo tốc độ tức thời của một xe trượt khi đi qua một cổng quang điện, cần thực hiện cách nào sau đây?',
    correct:
      'Chọn chế độ đo thời gian tấm chắn sáng đi qua một cổng quang (A hoặc B) và nhập chiều rộng tấm chắn vào đồng hồ.',
    wrongs: [
      'Đo thời gian xe đi hết cả đường ray rồi lấy chiều dài đường ray chia cho thời gian.',
      'Dùng thước đo quãng đường cố định rồi bấm đồng hồ bấm giây thủ công.',
      'Đo thời gian xe đi qua hai cổng quang rồi chia cho số cổng.',
    ],
    explanation:
      'Tốc độ tức thời xấp xỉ $v \\approx \\dfrac{\\Delta s}{\\Delta t}$ với $\\Delta s$ là chiều rộng tấm chắn sáng rất nhỏ và $\\Delta t$ là thời gian tấm chắn đi qua một cổng quang.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật được thả rơi tự do và một vật khác được ném ngang từ cùng một độ cao, cùng một thời điểm (bỏ qua sức cản không khí). Kết luận nào sau đây đúng?',
    correct: 'Cả hai vật chạm đất cùng thời điểm.',
    wrongs: [
      'Vật ném ngang chạm đất trước.',
      'Vật thả rơi chạm đất trước.',
      'Thời gian chạm đất phụ thuộc vào vận tốc ném ngang nên không so sánh được.',
    ],
    explanation:
      'Chuyển động ném ngang có thể phân tích thành chuyển động thẳng đều theo phương ngang và rơi tự do theo phương thẳng đứng. Thành phần thẳng đứng của cả hai vật giống nhau ($v_{0y}=0$, cùng $h$) nên chạm đất cùng lúc.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'van-dung',
    prompt:
      'Một vật chuyển động thẳng nhanh dần đều từ trạng thái nghỉ. Trong giây thứ nhất vật đi được $2$ m. Trong giây thứ hai vật đi được:',
    correct: '$6$ m',
    wrongs: ['$4$ m', '$2$ m', '$8$ m'],
    explanation:
      'Trong giây thứ nhất: $s_1 = \\dfrac{1}{2}a\\cdot 1^2 = 2 \\Rightarrow a = 4$ m/s². Sau $2$ s: $s(2) = \\dfrac{1}{2}\\cdot 4\\cdot 4 = 8$ m. Quãng đường trong giây thứ hai: $8 - 2 = 6$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 5. Tốc độ và vận tốc',
    difficulty: 'thong-hieu',
    prompt:
      'Một người bơi qua sông, vận tốc bơi của người so với nước là $3$ m/s theo phương vuông góc với bờ, vận tốc dòng nước so với bờ là $4$ m/s dọc theo bờ. Độ lớn vận tốc của người so với bờ là:',
    correct: '$5$ m/s',
    wrongs: ['$7$ m/s', '$1$ m/s', '$3,5$ m/s'],
    explanation:
      'Hai thành phần vận tốc vuông góc nhau nên $v = \\sqrt{v_{bn}^2 + v_{nb}^2} = \\sqrt{3^2 + 4^2} = 5$ m/s (không cộng $3+4$).',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 8. Chuyển động biến đổi. Gia tốc',
    difficulty: 'thong-hieu',
    prompt:
      'Một ô tô đang chạy với tốc độ $20$ m/s thì hãm phanh và dừng hẳn sau $4$ s. Chuyển động của ô tô trong thời gian hãm là chậm dần đều. Độ lớn gia tốc hãm là:',
    correct: '$5$ m/s²',
    wrongs: ['$80$ m/s²', '$4$ m/s²', '$0,2$ m/s²'],
    explanation:
      '$a = \\dfrac{v - v_0}{\\Delta t} = \\dfrac{0 - 20}{4} = -5$ m/s², độ lớn là $5$ m/s².',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 12. Chuyển động ném',
    difficulty: 'van-dung',
    prompt:
      'Một vật được ném ngang từ độ cao $80$ m với vận tốc đầu $15$ m/s. Lấy $g = 10$ m/s², bỏ qua sức cản không khí. Thời gian rơi và tầm bay xa của vật lần lượt là:',
    correct: '$4$ s và $60$ m',
    wrongs: ['$4$ s và $80$ m', '$8$ s và $120$ m', '$2$ s và $30$ m'],
    explanation:
      '$t = \\sqrt{\\dfrac{2h}{g}} = \\sqrt{\\dfrac{2\\cdot 80}{10}} = 4$ s; tầm bay xa $L = v_0t = 15\\cdot 4 = 60$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng biến đổi đều (không đổi chiều) với vận tốc ban đầu $v_0$ và vận tốc cuối $v$. Vận tốc trung bình của vật trên cả quãng đường được tính bằng công thức nào sau đây?',
    correct: '$v_{tb} = \\dfrac{v_0 + v}{2}$',
    wrongs: ['$v_{tb} = \\dfrac{v_0 + v}{t}$', '$v_{tb} = v_0 + v$', '$v_{tb} = \\dfrac{v - v_0}{2}$'],
    explanation:
      'Với chuyển động thẳng biến đổi đều không đổi chiều, vận tốc biến thiên tuyến tính nên vận tốc trung bình bằng trung bình cộng vận tốc đầu và cuối: $v_{tb} = \\dfrac{v_0+v}{2}$ (đồng thời bằng $\\dfrac{d}{t}$).',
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
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng nhanh dần đều từ trạng thái nghỉ với gia tốc $5$ m/s². Tính quãng đường vật đi được trong $4$ s đầu.',
    value: 40,
    maxDecimals: 1,
    unit: 'm',
    explanation:
      '$s = v_0t + \\dfrac{1}{2}at^2 = 0 + \\dfrac{1}{2}\\cdot 5\\cdot 4^2 = 40$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 10. Sự rơi tự do',
    difficulty: 'nhan-biet',
    prompt:
      'Một vật rơi tự do từ trạng thái nghỉ. Lấy $g = 10$ m/s². Tính quãng đường vật rơi được trong $3$ s đầu tiên.',
    value: 45,
    maxDecimals: 1,
    unit: 'm',
    explanation: '$h = \\dfrac{1}{2}gt^2 = \\dfrac{1}{2}\\cdot 10\\cdot 3^2 = 45$ m.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một ô tô đang chuyển động thẳng đều với vận tốc $5$ m/s thì tăng tốc đều với gia tốc $2$ m/s². Tính vận tốc của ô tô sau $5$ s kể từ lúc tăng tốc.',
    value: 15,
    maxDecimals: 1,
    unit: 'm/s',
    explanation: '$v = v_0 + at = 5 + 2\\cdot 5 = 15$ m/s.',
  },
  {
    chapterId: 'ly-c2',
    lesson: 'Bài 9. Chuyển động thẳng biến đổi đều',
    difficulty: 'thong-hieu',
    prompt:
      'Một vật chuyển động thẳng biến đổi đều với vận tốc ban đầu $4$ m/s và gia tốc $1$ m/s². Tính quãng đường vật đi được trong $8$ s đầu.',
    value: 64,
    maxDecimals: 1,
    unit: 'm',
    explanation: '$s = v_0t + \\dfrac{1}{2}at^2 = 4\\cdot 8 + \\dfrac{1}{2}\\cdot 1\\cdot 8^2 = 32 + 32 = 64$ m.',
  },
];

export const LY_GK1_TRAPS_EXAMS: Exam[] = Array.from({ length: 4 }, (_, idx) => {
  const numStr = String(idx + 31).padStart(2, '0');
  const examId = `ly-gk1-${numStr}`;
  const prefix = `lgk1-${numStr}`;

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
    code: `LY10-GK1-${numStr}`,
    title: TRAP_TITLES[idx],
    subject: 'vat-li',
    term: 'gk1',
    category: 'ly-gk1',
    durationMinutes: 45,
    chapters: ['ly-c1', 'ly-c2'],
    sourceNote:
      'Bộ đề tự luyện nâng cao biên soạn mới (câu bẫy & vận dụng cao, SGK Kết nối tri thức Vật lí 10, Ch.I–II).',
    questions,
  };
});
