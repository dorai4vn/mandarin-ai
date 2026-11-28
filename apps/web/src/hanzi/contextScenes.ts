/**
 * Per-character scene specs for the 42 "contextual" learning entries (M3.5 completion).
 * Each scene is a deterministic SVG: speech bubble with the real example sentence (target glyph
 * highlighted), a labelled editorial pictogram, and a sentence-structure strip. Abstract grammar
 * words (吧 得 的 …) deliberately rely on the structure strip, not on a literal picture.
 * Chips must concatenate (ignoring punctuation) to the example sentence — enforced by unit tests.
 */
export type PictName =
  | 'person'
  | 'pair'
  | 'runner'
  | 'bubble'
  | 'cup'
  | 'cups'
  | 'doc'
  | 'card'
  | 'cat'
  | 'apples'
  | 'house'
  | 'road'
  | 'phone'
  | 'tv'
  | 'calendar'
  | 'coin'
  | 'coin-empty'
  | 'price-down'
  | 'gauge'
  | 'shirt'
  | 'question'
  | 'check'
  | 'moon'
  | 'bulb'
  | 'repeat'
  | 'ordinal'
  | 'book';

export interface ContextScene {
  pict: PictName;
  /** Short Vietnamese label under the pictogram (<= 14 chars). */
  label: string;
  /** Sentence structure chips: [zh, Vietnamese role (<= 11 chars)]. */
  chips: [string, string][];
}

export const CONTEXT_SCENES: Record<string, ContextScene> = {
  吧: {
    pict: 'pair',
    label: 'rủ cùng đi',
    chips: [
      ['我们', 'chúng ta'],
      ['走', 'đi'],
      ['吧', 'gợi ý'],
    ],
  },
  便: {
    pict: 'house',
    label: 'tiện lợi',
    chips: [
      ['住在这里', 'ở đây'],
      ['很', 'rất'],
      ['方便', 'tiện (biàn)'],
    ],
  },
  得: {
    pict: 'runner',
    label: 'chạy nhanh',
    chips: [
      ['他', 'anh ấy'],
      ['跑', 'động từ'],
      ['得', 'nối'],
      ['很快', 'mức độ'],
    ],
  },
  的: {
    pict: 'book',
    label: 'sách của tôi',
    chips: [
      ['这是', 'đây là'],
      ['我', 'người sở hữu'],
      ['的', 'của'],
      ['书', 'vật'],
    ],
  },
  第: {
    pict: 'ordinal',
    label: 'thứ tự',
    chips: [
      ['今天是', 'hôm nay là'],
      ['第', 'thứ'],
      ['二', 'số'],
      ['天', 'ngày'],
    ],
  },
  对: {
    pict: 'check',
    label: 'đúng rồi',
    chips: [
      ['你说', 'bạn nói'],
      ['得', 'nối'],
      ['对', 'đúng'],
    ],
  },
  非: {
    pict: 'gauge',
    label: 'rất, cực kỳ',
    chips: [
      ['非常', 'rất'],
      ['好', 'tốt'],
    ],
  },
  个: {
    pict: 'apples',
    label: '3 quả táo',
    chips: [
      ['我有', 'tôi có'],
      ['三', 'số'],
      ['个', 'lượng từ'],
      ['苹果', 'táo'],
    ],
  },
  还: {
    pict: 'question',
    label: 'còn nữa',
    chips: [
      ['我', 'tôi'],
      ['还', 'vẫn còn'],
      ['有', 'có'],
      ['一个问题', 'một câu hỏi'],
    ],
  },
  汉: {
    pict: 'bubble',
    label: 'nói tiếng Hán',
    chips: [
      ['我', 'tôi'],
      ['学', 'học'],
      ['汉语', 'tiếng Hán'],
    ],
  },
  号: {
    pict: 'calendar',
    label: 'ngày mấy',
    chips: [
      ['今天', 'hôm nay'],
      ['几', 'mấy'],
      ['号', 'ngày'],
    ],
  },
  和: {
    pict: 'pair',
    label: 'tôi và bạn',
    chips: [
      ['我', 'tôi'],
      ['和', 'và'],
      ['你', 'bạn'],
      ['是朋友', 'là bạn'],
    ],
  },
  很: {
    pict: 'gauge',
    label: 'mức độ',
    chips: [
      ['今天', 'hôm nay'],
      ['很', 'rất'],
      ['热', 'nóng'],
    ],
  },
  机: {
    pict: 'phone',
    label: '手机 = điện thoại',
    chips: [
      ['我的', 'của tôi'],
      ['手机', 'điện thoại'],
      ['在这里', 'ở đây'],
    ],
  },
  件: {
    pict: 'shirt',
    label: '1 cái áo',
    chips: [
      ['我买了', 'tôi mua'],
      ['一', 'số'],
      ['件', 'lượng từ'],
      ['衣服', 'quần áo'],
    ],
  },
  可: {
    pict: 'question',
    label: 'xin phép',
    chips: [
      ['我', 'tôi'],
      ['可以', 'có thể'],
      ['看', 'xem'],
      ['吗', 'không?'],
    ],
  },
  块: {
    pict: 'coin',
    label: 'đồng (tiền)',
    chips: [
      ['这个', 'cái này'],
      ['五', 'số'],
      ['块', 'đồng'],
      ['钱', 'tiền'],
    ],
  },
  两: {
    pict: 'cups',
    label: '2 cái cốc',
    chips: [
      ['我要', 'tôi cần'],
      ['两', 'hai'],
      ['个', 'lượng từ'],
      ['杯子', 'cốc'],
    ],
  },
  么: {
    pict: 'question',
    label: 'hỏi "gì"',
    chips: [
      ['你要', 'bạn muốn'],
      ['什么', 'cái gì'],
    ],
  },
  没: {
    pict: 'coin-empty',
    label: 'không có tiền',
    chips: [
      ['我', 'tôi'],
      ['没', 'không'],
      ['有', 'có'],
      ['钱', 'tiền'],
    ],
  },
  呢: {
    pict: 'bubble',
    label: 'hỏi lại',
    chips: [
      ['我很好', 'tôi khỏe'],
      ['你', 'bạn'],
      ['呢', 'còn…?'],
    ],
  },
  期: {
    pict: 'calendar',
    label: 'tuần',
    chips: [
      ['这个', 'này'],
      ['星期', 'tuần'],
      ['我很忙', 'tôi bận'],
    ],
  },
  什: {
    pict: 'question',
    label: 'hỏi "gì"',
    chips: [
      ['你', 'bạn'],
      ['吃', 'ăn'],
      ['什么', 'gì'],
    ],
  },
  识: {
    pict: 'pair',
    label: 'quen biết',
    chips: [
      ['我', 'tôi'],
      ['认识', 'quen biết'],
      ['他', 'anh ấy'],
    ],
  },
  事: {
    pict: 'doc',
    label: 'công việc',
    chips: [
      ['你', 'bạn'],
      ['有', 'có'],
      ['什么', 'gì'],
      ['事', 'việc'],
    ],
  },
  视: {
    pict: 'tv',
    label: 'tivi',
    chips: [
      ['我', 'tôi'],
      ['喜欢', 'thích'],
      ['看', 'xem'],
      ['电视', 'tivi'],
    ],
  },
  是: {
    pict: 'person',
    label: 'tôi là…',
    chips: [
      ['我', 'tôi'],
      ['是', 'là'],
      ['学生', 'học sinh'],
    ],
  },
  他: {
    pict: 'person',
    label: 'anh ấy',
    chips: [
      ['他', 'anh ấy'],
      ['是', 'là'],
      ['我的', 'của tôi'],
      ['老师', 'thầy'],
    ],
  },
  它: {
    pict: 'cat',
    label: 'con mèo (nó)',
    chips: [
      ['它', 'nó'],
      ['是', 'là'],
      ['我的', 'của tôi'],
      ['猫', 'mèo'],
    ],
  },
  题: {
    pict: 'doc',
    label: 'bài, câu hỏi',
    chips: [
      ['这个', 'này'],
      ['问题', 'vấn đề'],
      ['很难', 'rất khó'],
    ],
  },
  条: {
    pict: 'road',
    label: 'con đường',
    chips: [
      ['这', 'này'],
      ['条', 'lượng từ'],
      ['路', 'đường'],
      ['很长', 'dài'],
    ],
  },
  息: {
    pict: 'moon',
    label: 'nghỉ ngơi',
    chips: [
      ['我们', 'chúng ta'],
      ['休息', 'nghỉ'],
      ['一下', 'một chút'],
    ],
  },
  样: {
    pict: 'question',
    label: 'thế nào',
    chips: [
      ['这个', 'cái này'],
      ['怎么样', 'thế nào'],
    ],
  },
  也: {
    pict: 'cup',
    label: 'cũng thích trà',
    chips: [
      ['我', 'tôi'],
      ['也', 'cũng'],
      ['喜欢', 'thích'],
      ['茶', 'trà'],
    ],
  },
  宜: {
    pict: 'price-down',
    label: 'giá rẻ',
    chips: [
      ['这里的水果', 'trái cây ở đây'],
      ['很', 'rất'],
      ['便宜', 'rẻ'],
    ],
  },
  有: {
    pict: 'cat',
    label: 'có 1 con mèo',
    chips: [
      ['我', 'tôi'],
      ['有', 'có'],
      ['一只', 'một con'],
      ['猫', 'mèo'],
    ],
  },
  语: {
    pict: 'bubble',
    label: 'nói tiếng Hán',
    chips: [
      ['你会说', 'bạn biết nói'],
      ['汉语', 'tiếng Hán'],
      ['吗', 'không?'],
    ],
  },
  再: {
    pict: 'repeat',
    label: 'lại, lần nữa',
    chips: [
      ['明天', 'ngày mai'],
      ['再', 'lại'],
      ['来', 'đến'],
    ],
  },
  怎: {
    pict: 'question',
    label: 'bằng cách nào',
    chips: [
      ['你', 'bạn'],
      ['怎么', 'thế nào'],
      ['去', 'đi'],
      ['学校', 'trường'],
    ],
  },
  知: {
    pict: 'bulb',
    label: 'biết',
    chips: [
      ['我', 'tôi'],
      ['不', 'không'],
      ['知道', 'biết'],
    ],
  },
  只: {
    pict: 'cup',
    label: 'chỉ trà thôi',
    chips: [
      ['我', 'tôi'],
      ['只', 'chỉ'],
      ['喝', 'uống'],
      ['茶', 'trà'],
    ],
  },
  字: {
    pict: 'card',
    label: 'chữ Hán',
    chips: [
      ['这个', 'này'],
      ['字', 'chữ'],
      ['怎么', 'thế nào'],
      ['读', 'đọc'],
    ],
  },
};
