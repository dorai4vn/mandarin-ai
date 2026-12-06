/**
 * Curriculum alignment (R2-C). Reference: owner-provided textbook 会通汉语 精编版 (Vietnamese edition),
 * summarised in docs/artifacts/r2/textbook-alignment.md. This is a learning map, not an exam syllabus,
 * and not a full transcription of the textbook's vocabulary: no exhaustive lexical coverage is claimed.
 * Each objective lists the lesson ids (from level1.ts) that actually teach it; an empty list means pending.
 */
export interface Objective {
  id: string;
  label: string;
  lessons: readonly string[];
}
export interface CurriculumUnit {
  id: string;
  title: string;
  objectives: readonly Objective[];
}

const o = (id: string, label: string, lessons: string[] = []): Objective => ({
  id,
  label,
  lessons,
});

export const CURRICULUM: readonly CurriculumUnit[] = [
  {
    id: 'u1',
    title: 'Chủ đề 1 · Làm quen',
    objectives: [
      o('u1-greet', 'Chào hỏi, cảm ơn, xin lỗi', ['chao-hoi']),
      o('u1-name', 'Họ tên, nghề, quốc tịch, quan hệ', [
        'ho-ten-quoc-tich',
        'nguoi-gia-dinh',
        'gioi-thieu',
      ]),
      o('u1-shi', '是, 不, 不是…是…', ['gioi-thieu', 'ho-ten-quoc-tich']),
      o('u1-questions', 'Câu hỏi 什么 / 哪 / 吗 / 吧 / 呢', ['cau-hoi-co-ban', 'phu-dinh-hoi']),
      o('u1-ye-dou-he', '也 / 都 / 和', ['ye-dou-he']),
      o('u1-de-men', 'Sở hữu 的 và số nhiều 们', ['chi-thi-so-huu', 'nguoi-gia-dinh']),
      o('u1-pinyin', 'Phiên âm: thanh mẫu, vận mẫu, bốn thanh điệu', ['phien-am']),
    ],
  },
  {
    id: 'u2',
    title: 'Chủ đề 2 · Gia đình và công việc',
    objectives: [
      o('u2-family', 'Thành viên gia đình', ['anh-chi-em', 'gia-dinh-tuoi', 'nguoi-gia-dinh']),
      o('u2-age', 'Hỏi tuổi: 几岁 / 多大 / 多大年纪', ['gia-dinh-tuoi']),
      o('u2-jobs', 'Nghề nghiệp, nơi làm việc, chuyên ngành', ['nghe-nghiep-noi-lam', 'hoc-tap']),
      o('u2-numbers', 'Số 0–99 và 两 / 二', ['so-dem', 'so-lon-tien-bac']),
      o('u2-you-ji', '有, 几 / 多少, 谁, lượng từ 口', ['gia-dinh-tuoi', 'phu-dinh-hoi']),
      o('u2-zai', '在 + nơi chốn + động từ', ['sinh-hoat', 'nghe-nghiep-noi-lam']),
      o('u2-le-age', 'Cuối câu 了 chỉ trạng thái mới', ['giai-tri-suc-khoe']),
      o('u2-strokes', 'Nét cơ bản và thứ tự nét', ['net-chu']),
    ],
  },
  {
    id: 'u3',
    title: 'Chủ đề 3 · Thời gian và sinh hoạt',
    objectives: [
      o('u3-date', 'Ngày tháng năm, thứ, sinh nhật', [
        'ngay-thang-nam',
        'thoi-gian',
        'ngay-gio-hen',
      ]),
      o('u3-clock', 'Giờ: 点 / 半 / 刻 / 分 / 差', ['gio-phut']),
      o('u3-routine', 'Sinh hoạt hằng ngày, 每天 / 一般 / 有时候', [
        'thoi-quen-lua-chon',
        'sinh-hoat',
      ]),
      o('u3-haishi', '还是 và 或者', ['thoi-quen-lua-chon']),
      o('u3-de-shihou', '…的时候', ['thoi-quen-lua-chon']),
      o('u3-neng', 'Khả năng với 能', ['thich-nang-luc']),
      o('u3-time-order', 'Từ chỉ thời gian trước động từ', ['thoi-gian', 'gio-phut']),
      o('u3-tone-sandhi', 'Biến điệu thanh 3, 一 / 不', ['bien-dieu']),
    ],
  },
  {
    id: 'u4',
    title: 'Chủ đề 4 · Mua sắm',
    objectives: [
      o('u4-price', 'Hỏi giá và trả giá', ['mua-sam', 'tien-te-tinh-gia']),
      o('u4-rmb', 'Tiền tệ 元 / 角 / 分 và 块 / 毛', ['tien-te-tinh-gia', 'so-lon-tien-bac']),
      o('u4-classifiers', 'Lượng từ 个 / 张 / 本 / 支 / 件 / 双 / chai', [
        'luong-tu-chi-dinh',
        'hoc-tap',
        'quan-ao-thuc-pham',
      ]),
      o('u4-demonstrative', '这 / 那 / 哪 + lượng từ', ['luong-tu-chi-dinh']),
      o('u4-color-size', 'Màu sắc, kích cỡ, 有点儿 và 很', ['mau-sac-kich-co']),
      o('u4-total', '一共 và giá theo đơn vị', ['tien-te-tinh-gia']),
      o('u4-want', '要 / 想 và câu hỏi A 不 A', ['yeu-cau-chon-mua']),
      o('u4-reduplication', 'Lặp động từ, V 一下, 再 + V', ['lap-dong-tu-zai']),
      o('u4-clothes-food', 'Quần áo và đồ ăn', ['quan-ao-thuc-pham', 'an-uong', 'mau-sac-kich-co']),
    ],
  },
];

export function curriculumAlignment() {
  const units = CURRICULUM.map((u) => {
    const covered = u.objectives.filter((x) => x.lessons.length > 0).length;
    return { id: u.id, title: u.title, covered, total: u.objectives.length };
  });
  return {
    units,
    covered: units.reduce((a, u) => a + u.covered, 0),
    total: units.reduce((a, u) => a + u.total, 0),
    pending: CURRICULUM.flatMap((u) =>
      u.objectives.filter((x) => x.lessons.length === 0).map((x) => x.label),
    ),
  };
}

/** Earlier lessons that extend general vocabulary beyond the mapped textbook objectives (not counted as alignment). */
export const SUPPLEMENTARY_LESSONS: readonly string[] = [
  'hoat-dong',
  'tinh-chat',
  'noi-chon',
  'di-chuyen',
  'phong-o',
  'dong-vat-thoi-tiet',
  'xung-ho-le-phep',
  'noi-chon-di-lai',
  'viec-hang-ngay',
];
