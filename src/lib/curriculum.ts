import type { CategoryId, Subject, Term } from '@/types/exam';

export interface ChapterInfo {
  id: string;
  subject: Subject;
  termScope: Term[];
  numberLabel: string;
  title: string;
  lessons: string[];
  boundaryNote: string;
}

export interface CategoryMeta {
  id: CategoryId;
  subject: Subject;
  term: Term;
  title: string;
  shortTitle: string;
  durationMinutes: number;
  structureLabel: string;
  allowedChapterIds: string[];
  scopeSummary: string;
  forbiddenSummary: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string;
  category: 'sgk' | 'source' | 'formula';
  url: string;
  isExternal: boolean;
  badge: string;
}

export interface FormulaSection {
  title: string;
  chapterLabel: string;
  items: {
    name: string;
    formula: string;
    note?: string;
  }[];
}

export interface FormulaSheet {
  slug: 'toan-10-hk1' | 'vat-li-10-hk1';
  title: string;
  subtitle: string;
  subject: Subject;
  sections: FormulaSection[];
}

export const CHAPTERS: ChapterInfo[] = [
  // Toán 10 Tập 1 (KNTT)
  {
    id: 'toan-c1',
    subject: 'toan',
    termScope: ['gk1', 'ck1'],
    numberLabel: 'Chương I',
    title: 'Mệnh đề và tập hợp',
    lessons: [
      'Bài 1. Mệnh đề',
      'Bài 2. Tập hợp và các phép toán trên tập hợp',
    ],
    boundaryNote: 'Mệnh đề, phủ định, kéo theo, tương đương, kí hiệu ∀/∃; tập hợp, giao, hợp, hiệu, phần bù, biểu đồ Ven.',
  },
  {
    id: 'toan-c2',
    subject: 'toan',
    termScope: ['gk1', 'ck1'],
    numberLabel: 'Chương II',
    title: 'Bất phương trình và hệ bất phương trình bậc nhất hai ẩn',
    lessons: [
      'Bài 3. Bất phương trình bậc nhất hai ẩn',
      'Bài 4. Hệ bất phương trình bậc nhất hai ẩn',
    ],
    boundaryNote: 'Biểu diễn miền nghiệm trên mặt phẳng tọa độ, miền đa giác nghiệm, bài toán tối ưu hóa bậc nhất hai ẩn.',
  },
  {
    id: 'toan-c3',
    subject: 'toan',
    termScope: ['gk1', 'ck1'],
    numberLabel: 'Chương III',
    title: 'Hệ thức lượng trong tam giác',
    lessons: [
      'Bài 5. Giá trị lượng giác của một góc từ 0° đến 180°',
      'Bài 6. Hệ thức lượng trong tam giác',
    ],
    boundaryNote: 'Giá trị lượng giác 0°–180°, góc bù nhau/phụ nhau, định lí côsin, định lí sin, diện tích tam giác, giải tam giác thực tế.',
  },
  {
    id: 'toan-c4',
    subject: 'toan',
    termScope: ['ck1'],
    numberLabel: 'Chương IV',
    title: 'Vectơ',
    lessons: [
      'Bài 7. Các khái niệm mở đầu',
      'Bài 8. Tổng và hiệu của hai vectơ',
      'Bài 9. Tích của một vectơ với một số',
      'Bài 10. Vectơ trong mặt phẳng tọa độ',
      'Bài 11. Tích vô hướng của hai vectơ',
    ],
    boundaryNote: 'Chỉ dùng cho Cuối HK1 trở đi: quy tắc ba điểm, hình bình hành, trung điểm, trọng tâm, tọa độ vectơ, tích vô hướng và góc.',
  },
  {
    id: 'toan-c5',
    subject: 'toan',
    termScope: ['ck1'],
    numberLabel: 'Chương V',
    title: 'Các số đặc trưng của mẫu số liệu không ghép nhóm',
    lessons: [
      'Bài 12. Số gần đúng và sai số',
      'Bài 13. Các số đặc trưng đo xu thế trung tâm',
      'Bài 14. Các số đặc trưng đo độ phân tán',
    ],
    boundaryNote: 'Chỉ dùng cho Cuối HK1 trở đi: số quy tròn, sai số tuyệt đối/tương đối, số trung bình, trung vị, tứ phân vị, mốt, khoảng biến thiên, phương sai, độ lệch chuẩn.',
  },

  // Vật lí 10 Tập 1 (KNTT)
  {
    id: 'ly-c1',
    subject: 'vat-li',
    termScope: ['gk1', 'ck1'],
    numberLabel: 'Chương I',
    title: 'Mở đầu',
    lessons: [
      'Bài 1. Làm quen với Vật lí',
      'Bài 2. Các quy tắc an toàn trong phòng thực hành Vật lí',
      'Bài 3. Thực hành tính sai số trong phép đo. Ghi kết quả đo',
    ],
    boundaryNote: 'Đối tượng/phương pháp nghiên cứu Vật lí, an toàn phòng thí nghiệm, sai số hệ thống/ngẫu nhiên, sai số tuyệt đối và tỉ đối.',
  },
  {
    id: 'ly-c2',
    subject: 'vat-li',
    termScope: ['gk1', 'ck1'],
    numberLabel: 'Chương II',
    title: 'Động học',
    lessons: [
      'Bài 4. Độ dịch chuyển và quãng đường đi được',
      'Bài 5. Tốc độ và vận tốc',
      'Bài 6. Thực hành: Đo tốc độ của vật chuyển động',
      'Bài 7. Đồ thị độ dịch chuyển – thời gian',
      'Bài 8. Chuyển động biến đổi. Gia tốc',
      'Bài 9. Chuyển động thẳng biến đổi đều',
      'Bài 10. Sự rơi tự do',
      'Bài 11. Thực hành: Đo gia tốc rơi tự do',
      'Bài 12. Chuyển động ném',
    ],
    boundaryNote: 'Độ dịch chuyển, tốc độ/vận tốc, cộng vận tốc, đồ thị d–t và v–t, chuyển động thẳng biến đổi đều, rơi tự do, chuyển động ném.',
  },
  {
    id: 'ly-c3',
    subject: 'vat-li',
    termScope: ['ck1'],
    numberLabel: 'Chương III',
    title: 'Động lực học',
    lessons: [
      'Bài 13. Tổng hợp và phân tích lực. Cân bằng lực',
      'Bài 14. Định luật 1 Newton',
      'Bài 15. Định luật 2 Newton',
      'Bài 16. Định luật 3 Newton',
      'Bài 17. Trọng lực và lực căng',
      'Bài 18. Lực ma sát',
      'Bài 19. Lực cản và lực nâng',
      'Bài 20. Một số ví dụ về cách giải các bài toán thuộc phần động lực học',
      'Bài 21. Moment lực. Cân bằng của vật rắn',
      'Bài 22. Thực hành: Tổng hợp lực',
    ],
    boundaryNote: 'Chỉ dùng cho Cuối HK1 trở đi: hợp lực, 3 định luật Newton, trọng lực, lực căng, ma sát, lực cản/nâng, moment lực và quy tắc moment.',
  },
];

export const CATEGORY_META: Record<CategoryId, CategoryMeta> = {
  'toan-gk1': {
    id: 'toan-gk1',
    subject: 'toan',
    term: 'gk1',
    title: 'Toán 10 — Giữa Học kì 1',
    shortTitle: 'Toán GK1',
    durationMinutes: 90,
    structureLabel: '12 Trắc nghiệm + 4 Đúng/Sai + 6 Trả lời ngắn',
    allowedChapterIds: ['toan-c1', 'toan-c2', 'toan-c3'],
    scopeSummary: 'SGK KNTT Tập 1 — Chương I (Mệnh đề & Tập hợp), Chương II (BPT & Hệ BPT bậc nhất hai ẩn), Chương III (Hệ thức lượng trong tam giác).',
    forbiddenSummary: 'Không gồm Vectơ (Ch.IV), Thống kê (Ch.V) hay kiến thức Tập 2 (Hàm số bậc hai, Đường thẳng/Đường tròn, Tổ hợp - Xác suất).',
  },
  'toan-ck1': {
    id: 'toan-ck1',
    subject: 'toan',
    term: 'ck1',
    title: 'Toán 10 — Cuối Học kì 1',
    shortTitle: 'Toán CK1',
    durationMinutes: 90,
    structureLabel: '12 Trắc nghiệm + 4 Đúng/Sai + 6 Trả lời ngắn',
    allowedChapterIds: ['toan-c1', 'toan-c2', 'toan-c3', 'toan-c4', 'toan-c5'],
    scopeSummary: 'Trọn bộ SGK KNTT Tập 1 — Chương I đến Chương V (trọng tâm Chương IV Vectơ & Tích vô hướng; Chương V Sai số & Các số đặc trưng thống kê).',
    forbiddenSummary: 'Không gồm kiến thức HK2 / Tập 2 (Hàm số bậc hai, Tam thức bậc hai, Phương trình đường thẳng/đường tròn/conic, Tổ hợp - Xác suất).',
  },
  'ly-gk1': {
    id: 'ly-gk1',
    subject: 'vat-li',
    term: 'gk1',
    title: 'Vật lí 10 — Giữa Học kì 1',
    shortTitle: 'Vật lí GK1',
    durationMinutes: 45,
    structureLabel: '18 Trắc nghiệm + 4 Đúng/Sai + 6 Trả lời ngắn',
    allowedChapterIds: ['ly-c1', 'ly-c2'],
    scopeSummary: 'SGK KNTT — Chương I (Mở đầu, An toàn & Sai số) và Chương II (Động học: độ dịch chuyển, vận tốc, đồ thị, CĐT BĐĐ, rơi tự do, ném).',
    forbiddenSummary: 'Không gồm Động lực học (Newton, ma sát, moment lực) và không gồm kiến thức HK2 (Công, Công suất, Cơ năng, Động lượng, Chuyển động tròn).',
  },
  'ly-ck1': {
    id: 'ly-ck1',
    subject: 'vat-li',
    term: 'ck1',
    title: 'Vật lí 10 — Cuối Học kì 1',
    shortTitle: 'Vật lí CK1',
    durationMinutes: 45,
    structureLabel: '18 Trắc nghiệm + 4 Đúng/Sai + 6 Trả lời ngắn',
    allowedChapterIds: ['ly-c1', 'ly-c2', 'ly-c3'],
    scopeSummary: 'SGK KNTT — Chương I, Chương II (Động học) và Chương III (Động lực học: tổng hợp lực, 3 định luật Newton, ma sát, lực căng, moment lực).',
    forbiddenSummary: 'Không gồm kiến thức HK2 (Năng lượng, Công, Công suất, Cơ năng, Động lượng, Chuyển động tròn đều, Biến dạng vật rắn/Hooke).',
  },
};

export const DOWNLOAD_RESOURCES: ResourceItem[] = [
  {
    id: 'sgk-toan-10-tap-1',
    title: 'SGK Toán 10 Tập 1 — Kết nối tri thức (PDF)',
    description: 'Bản PDF đầy đủ Chương I đến Chương V dùng làm chuẩn phạm vi ôn tập Giữa HK1 và Cuối HK1.',
    category: 'sgk',
    url: 'https://sqhx-hanoi.mediacdn.vn/91579363132710912/2025/11/9/sgk-ket-noi-tri-thuc-toan-10-tap-1-17627059006801362979075.pdf',
    isExternal: true,
    badge: 'PDF Chính thức · 22.9 MB',
  },
  {
    id: 'sgk-vat-li-10',
    title: 'SGK Vật lí 10 — Kết nối tri thức (PDF)',
    description: 'Bản PDF sách giáo khoa Vật lí 10 KNTT (Chương I Mở đầu, Chương II Động học, Chương III Động lực học).',
    category: 'sgk',
    url: 'https://sqhx-hanoi.mediacdn.vn/91579363132710912/2025/11/9/sgk-vat-ly-lop-10-1762705900568218724925.pdf',
    isExternal: true,
    badge: 'PDF Chính thức · 24.0 MB',
  },
  {
    id: 'drive-bo-de-nguon',
    title: 'Thư mục Google Drive — K1 Dạy thêm Vật lí 10 (Form mới 2025)',
    description: 'Kho bài giảng & phiếu học tập 4 phần form mới (Chủ đề 1–13+) dùng để tải file gốc.',
    category: 'source',
    url: 'https://drive.google.com/drive/folders/1osf4i6XNWygNW9iJrjoJ8w8_j20Kghjy',
    isExternal: true,
    badge: 'Google Drive',
  },
  {
    id: 'drive-de-kiem-tra',
    title: 'Thư mục Đề kiểm tra Chương 1–3 Lý 10 Form 2025 (Drive)',
    description: 'Thư mục con chứa 8 file Đề ôn tập theo chương (PDF & Word) bám sát định dạng 2025.',
    category: 'source',
    url: 'https://drive.google.com/drive/folders/106P-utaD6dRH2UFvtqArm1m0kz8D6CLT',
    isExternal: true,
    badge: 'Drive · Đề kiểm tra',
  },
  {
    id: 'drive-chuong-1-pdf',
    title: 'Đề Ôn tập Chương 1 Lý 10 Form 2025 (PDF trên Drive)',
    description: 'Đề ôn tập Chương Mở đầu (Làm quen Vật lí, An toàn, Sai số) bản PDF tải về trực tiếp.',
    category: 'source',
    url: 'https://drive.google.com/file/d/1DbhFCFmZprYiqj96fZHYY7jbT_80CX50/view',
    isExternal: true,
    badge: 'PDF · Chương 1',
  },
  {
    id: 'drive-chuong-2-docx',
    title: 'Đề Ôn tập Chương 2 Lý 10 Form 2025 (Word trên Drive)',
    description: 'Đề ôn tập Chương Động học (Độ dịch chuyển, Vận tốc, Rơi tự do, Ném) bản Word.',
    category: 'source',
    url: 'https://drive.google.com/file/d/1sxTCaqGR6uzh1tPnXM0UMAX0dsMo92Fj/view',
    isExternal: true,
    badge: 'DOCX · Chương 2',
  },
  {
    id: 'drive-chuong-3-docx',
    title: 'Đề Ôn tập Chương 3 Lý 10 Form 2025 (Word trên Drive)',
    description: 'Đề ôn tập Chương Động lực học (3 định luật Newton, Ma sát, Moment lực) bản Word.',
    category: 'source',
    url: 'https://drive.google.com/file/d/1X9zdK7qZfbWaMI7IuL0skvxeXwCdJdWX/view',
    isExternal: true,
    badge: 'DOCX · Chương 3',
  },
  {
    id: 'toanmath-gk1',
    title: 'ToanMath — Bộ đề thi Giữa HK1 Toán 10',
    description: 'Tuyển tập đề kiểm tra giữa kì 1 Toán 10 của các trường THPT trên cả nước có file PDF/Word.',
    category: 'source',
    url: 'https://toanmath.com/de-thi-giua-hk1-toan-10',
    isExternal: true,
    badge: 'ToanMath',
  },
  {
    id: 'toanmath-ck1',
    title: 'ToanMath — Bộ đề thi Cuối HK1 Toán 10',
    description: 'Tuyển tập đề kiểm tra học kì 1 Toán 10 chuẩn cấu trúc mới (12 + 4 + 6) kèm đáp án.',
    category: 'source',
    url: 'https://toanmath.com/de-thi-hk1-toan-10',
    isExternal: true,
    badge: 'ToanMath',
  },
  {
    id: 'tvh-ly-gk1',
    title: 'Thư Viện Học Liệu — Đề Giữa HK1 Vật lí 10',
    description: 'Tổng hợp bộ đề kiểm tra giữa học kì 1 môn Vật lí 10 có ma trận và đáp án chi tiết.',
    category: 'source',
    url: 'https://thuvienhoclieu.com/series/bo-de-kiem-tra-giua-hoc-ky-1-mon-vat-li-10-co-dap-an/',
    isExternal: true,
    badge: 'ThuVienHocLieu',
  },
  {
    id: 'tvh-ly-ck1',
    title: 'Thư Viện Học Liệu — Đề Cuối HK1 Vật lí 10',
    description: 'Các đề thi cuối học kì 1 môn Vật lí 10 theo chương trình GDPT 2018 có lời giải.',
    category: 'source',
    url: 'https://thuvienhoclieu.com/series/cac-de-thi-cuoi-hoc-ky-1-mon-vat-li-lop-10-co-dap-an/',
    isExternal: true,
    badge: 'ThuVienHocLieu',
  },
  {
    id: 'vietjack-ly-10',
    title: 'VietJack — Đề kiểm tra Vật lí 10 HK1',
    description: 'Hệ thống đề kiểm tra 1 tiết, giữa kì và cuối kì môn Vật lí 10 bám sát SGK Kết nối tri thức.',
    category: 'source',
    url: 'https://vietjack.com/de-kiem-tra-lop-10/de-kiem-tra-1-tiet-vat-li-10-hoc-ki-1.jsp',
    isExternal: true,
    badge: 'VietJack',
  },
  {
    id: 'tvvl-ly-10',
    title: 'Thư Viện Vật Lý — Chuyên đề kiểm tra Giữa kì 10',
    description: 'Kho tài liệu câu hỏi trắc nghiệm và đề kiểm tra Vật lí 10 từ cộng đồng giáo viên Vật lí.',
    category: 'source',
    url: 'https://thuvienvatly.com/chuyen-de/DE-KIEM-TRA-GIUA-KI_LOP-10',
    isExternal: true,
    badge: 'ThuVienVatLy',
  },
];

export const FORMULA_SHEETS: Record<FormulaSheet['slug'], FormulaSheet> = {
  'toan-10-hk1': {
    slug: 'toan-10-hk1',
    title: 'Tóm tắt Công thức & Kiến thức trọng tâm Toán 10 — Học kì 1',
    subtitle: 'Theo SGK Kết nối tri thức với cuộc sống (Tập 1: Chương I → Chương V)',
    subject: 'toan',
    sections: [
      {
        title: '1. Mệnh đề và Tập hợp',
        chapterLabel: 'Chương I · Thi Giữa HK1 & Cuối HK1',
        items: [
          {
            name: 'Phủ định mệnh đề chứa lượng từ',
            formula: '$\\overline{\\forall x \\in X, P(x)} \\equiv \\exists x \\in X, \\overline{P(x)}$ ; $\\overline{\\exists x \\in X, P(x)} \\equiv \\forall x \\in X, \\overline{P(x)}$',
          },
          {
            name: 'Công thức số phần tử hợp hai tập hợp',
            formula: '$n(A \\cup B) = n(A) + n(B) - n(A \\cap B)$',
            note: 'Dùng thường xuyên trong các bài toán thực tế biểu đồ Ven.',
          },
          {
            name: 'Các phép toán tập hợp',
            formula: '$A \\cap B = \\{x \\mid x \\in A \\text{ và } x \\in B\\}$, $A \\setminus B = \\{x \\mid x \\in A \\text{ và } x \\notin B\\}$, $C_E A = E \\setminus A$',
          },
        ],
      },
      {
        title: '2. Bất phương trình và Hệ BPT bậc nhất hai ẩn',
        chapterLabel: 'Chương II · Thi Giữa HK1 & Cuối HK1',
        items: [
          {
            name: 'Dạng tổng quát BPT bậc nhất hai ẩn',
            formula: '$ax + by + c < 0$ (hoặc $\\le, >, \\ge$) với $a, b$ không đồng thời bằng $0$',
          },
          {
            name: 'Tìm giá trị lớn nhất / nhỏ nhất của biểu thức $F(x; y) = mx + ny$',
            formula: 'Giá trị cực trị đạt được tại một trong các đỉnh của miền đa giác nghiệm lồi',
            note: 'Kiểm tra điểm thử (thường là $O(0;0)$ nếu $d$ không qua $O$) để xác định đúng nửa mặt phẳng nghiệm.',
          },
        ],
      },
      {
        title: '3. Giá trị lượng giác & Hệ thức lượng trong tam giác',
        chapterLabel: 'Chương III · Thi Giữa HK1 & Cuối HK1',
        items: [
          {
            name: 'Hệ thức lượng giác cơ bản ($0^\\circ \\le \\alpha \\le 180^\\circ$)',
            formula: '$\\sin^2\\alpha + \\cos^2\\alpha = 1$, $\\tan\\alpha = \\dfrac{\\sin\\alpha}{\\cos\\alpha}$ ($\\alpha \\ne 90^\\circ$), $1 + \\tan^2\\alpha = \\dfrac{1}{\\cos^2\\alpha}$',
          },
          {
            name: 'Hai góc bù nhau',
            formula: '$\\sin(180^\\circ - \\alpha) = \\sin\\alpha$, $\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$',
          },
          {
            name: 'Định lí Côsin',
            formula: '$a^2 = b^2 + c^2 - 2bc\\cos A \\Rightarrow \\cos A = \\dfrac{b^2 + c^2 - a^2}{2bc}$',
          },
          {
            name: 'Định lí Sin',
            formula: '$\\dfrac{a}{\\sin A} = \\dfrac{b}{\\sin B} = \\dfrac{c}{\\sin C} = 2R$',
          },
          {
            name: 'Các công thức diện tích tam giác',
            formula: '$S = \\dfrac{1}{2}a h_a = \\dfrac{1}{2}ab\\sin C = \\dfrac{abc}{4R} = pr = \\sqrt{p(p-a)(p-b)(p-c)}$ với $p = \\dfrac{a+b+c}{2}$',
          },
        ],
      },
      {
        title: '4. Vectơ và Tọa độ trong mặt phẳng',
        chapterLabel: 'Chương IV · Chỉ thi từ Cuối HK1',
        items: [
          {
            name: 'Quy tắc ba điểm & Hình bình hành',
            formula: '$\\overrightarrow{AB} + \\overrightarrow{BC} = \\overrightarrow{AC}$, $\\overrightarrow{AB} - \\overrightarrow{AC} = \\overrightarrow{CB}$; $ABCD$ là HBH $\\Leftrightarrow \\overrightarrow{AB} + \\overrightarrow{AD} = \\overrightarrow{AC}$',
          },
          {
            name: 'Trung điểm & Trọng tâm',
            formula: '$I$ là trung điểm $AB$: $\\overrightarrow{IA} + \\overrightarrow{IB} = \\vec{0}$; $G$ là trọng tâm $\\triangle ABC$: $\\overrightarrow{GA} + \\overrightarrow{GB} + \\overrightarrow{GC} = \\vec{0}$',
          },
          {
            name: 'Tọa độ vectơ & Độ dài',
            formula: '$\\overrightarrow{AB} = (x_B - x_A; y_B - y_A)$, $|\\vec{u}| = \\sqrt{x^2 + y^2}$ với $\\vec{u} = (x; y)$',
          },
          {
            name: 'Tích vô hướng và Góc giữa hai vectơ',
            formula: '$\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos(\\vec{a}, \\vec{b}) = x_1x_2 + y_1y_2$; $\\vec{a} \\perp \\vec{b} \\Leftrightarrow x_1x_2 + y_1y_2 = 0$',
          },
        ],
      },
      {
        title: '5. Sai số & Thống kê mẫu số liệu không ghép nhóm',
        chapterLabel: 'Chương V · Chỉ thi từ Cuối HK1',
        items: [
          {
            name: 'Sai số tuyệt đối và sai số tương đối',
            formula: '$\\Delta_a = |\\bar{a} - a| \\le d$, $\\delta_a = \\dfrac{\\Delta_a}{|a|} \\le \\dfrac{d}{|a|}$',
          },
          {
            name: 'Số trung bình & Phương sai & Độ lệch chuẩn',
            formula: '$\\bar{x} = \\dfrac{1}{n}\\sum_{i=1}^n x_i$, $s^2 = \\dfrac{1}{n}\\sum_{i=1}^n (x_i - \\bar{x})^2$, $s = \\sqrt{s^2}$',
          },
          {
            name: 'Khoảng biến thiên, Khoảng tứ phân vị & Ngoại lệ',
            formula: '$R = x_{\\max} - x_{\\min}$, $\\Delta_Q = Q_3 - Q_1$; giá trị ngoại lệ nếu $x < Q_1 - 1{,}5\\Delta_Q$ hoặc $x > Q_3 + 1{,}5\\Delta_Q$',
          },
        ],
      },
    ],
  },
  'vat-li-10-hk1': {
    slug: 'vat-li-10-hk1',
    title: 'Tóm tắt Công thức & Kiến thức trọng tâm Vật lí 10 — Học kì 1',
    subtitle: 'Theo SGK Kết nối tri thức với cuộc sống (Chương I Mở đầu → Chương III Động lực học)',
    subject: 'vat-li',
    sections: [
      {
        title: '1. Sai số trong phép đo',
        chapterLabel: 'Chương I · Thi Giữa HK1 & Cuối HK1',
        items: [
          {
            name: 'Giá trị trung bình & Sai số ngẫu nhiên tuyệt đối trung bình',
            formula: '$\\bar{A} = \\dfrac{A_1 + A_2 + \\dots + A_n}{n}$, $\\overline{\\Delta A} = \\dfrac{|\\bar{A}-A_1| + \\dots + |\\bar{A}-A_n|}{n}$',
          },
          {
            name: 'Sai số tuyệt đối & Sai số tỉ đối',
            formula: '$\\Delta A = \\overline{\\Delta A} + \\Delta A_{\\text{dc}}$, $\\delta A = \\dfrac{\\Delta A}{\\bar{A}} \\cdot 100\\%$',
          },
          {
            name: 'Sai số của phép đo gián tiếp',
            formula: 'Nếu $F = X \\pm Y \\Rightarrow \\Delta F = \\Delta X + \\Delta Y$; nếu $F = \\dfrac{X^m}{Y^n} \\Rightarrow \\delta F = m\\delta X + n\\delta Y$',
          },
        ],
      },
      {
        title: '2. Động học (Độ dịch chuyển, Vận tốc, Chuyển động biến đổi)',
        chapterLabel: 'Chương II · Thi Giữa HK1 & Cuối HK1',
        items: [
          {
            name: 'Tốc độ trung bình & Vận tốc trung bình',
            formula: '$v_{\\text{tb}} = \\dfrac{s}{t}$ (vô hướng), $\\vec{v}_{\\text{tb}} = \\dfrac{\\vec{d}}{t}$ (vectơ)',
          },
          {
            name: 'Công thức cộng vận tốc',
            formula: '$\\vec{v}_{13} = \\vec{v}_{12} + \\vec{v}_{23}$',
          },
          {
            name: 'Chuyển động thẳng biến đổi đều',
            formula: '$a = \\dfrac{v - v_0}{t}$, $v = v_0 + at$, $d = v_0 t + \\dfrac{1}{2}at^2$, $v^2 - v_0^2 = 2ad$',
            note: 'Nhanh dần đều: $a\\cdot v_0 \\ge 0$ ($a$ và $v$ cùng dấu); Chậm dần đều: $a\\cdot v < 0$ ($a$ và $v$ trái dấu).',
          },
          {
            name: 'Sự rơi tự do (bỏ qua lực cản, $v_0 = 0$)',
            formula: '$v = gt$, $h = \\dfrac{1}{2}gt^2$, $v = \\sqrt{2gh}$, $t_{\\text{chạm đất}} = \\sqrt{\\dfrac{2h}{g}}$',
          },
          {
            name: 'Chuyển động ném ngang từ độ cao $h$ với vận tốc đầu $v_0$',
            formula: '$x = v_0 t$, $y = \\dfrac{1}{2}gt^2$, tầm xa $L = v_0\\sqrt{\\dfrac{2h}{g}}$, tốc độ chạm đất $v = \\sqrt{v_0^2 + 2gh}$',
          },
        ],
      },
      {
        title: '3. Động lực học (Ba định luật Newton, Các lực cơ học, Moment lực)',
        chapterLabel: 'Chương III · Chỉ thi từ Cuối HK1',
        items: [
          {
            name: 'Tổng hợp hai lực đồng quy hợp nhau góc $\\alpha$',
            formula: '$F = \\sqrt{F_1^2 + F_2^2 + 2F_1F_2\\cos\\alpha}$, $|F_1 - F_2| \\le F \\le F_1 + F_2$',
          },
          {
            name: 'Định luật 2 Newton & Trọng lực',
            formula: '$\\vec{a} = \\dfrac{\\vec{F}}{m} \\Leftrightarrow \\vec{F}_{\\text{hl}} = m\\vec{a}$, $P = mg$',
          },
          {
            name: 'Định luật 3 Newton',
            formula: '$\\vec{F}_{AB} = -\\vec{F}_{BA}$ (hai lực trực đối đặt vào hai vật khác nhau)',
          },
          {
            name: 'Lực ma sát trượt',
            formula: '$F_{\\text{mst}} = \\mu_t N$',
            note: 'Trên mặt phẳng nằm ngang chỉ có lực kéo ngang: $N = P = mg$; có lực kéo xiên góc $\\alpha$ hướng lên: $N = mg - F\\sin\\alpha$.',
          },
          {
            name: 'Moment lực & Ngẫu lực',
            formula: '$M = F\\cdot d$ (đơn vị $\\text{N}\\cdot\\text{m}$), $M_{\\text{ngẫu lực}} = F\\cdot d$ ($d$ là cánh tay đòn giữa hai giá của lực)',
          },
          {
            name: 'Điều kiện cân bằng tổng quát của vật rắn',
            formula: '$\\sum \\vec{F} = \\vec{0}$ và $\\sum M_{\\text{cùng chiều}} = \\sum M_{\\text{ngược chiều}}$',
          },
        ],
      },
    ],
  },
};

export function getChapterById(chapterId: string): ChapterInfo | undefined {
  return CHAPTERS.find((c) => c.id === chapterId);
}
