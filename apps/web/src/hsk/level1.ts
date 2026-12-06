import { SYLLABUS_L1 } from '@/hanzi/syllabusL1';

/**
 * HSK 3.0 Level 1 study module (R2). Static, read-only, original content written for this project:
 * no textbook text is copied and no official WORD or GRAMMAR list is claimed. The only official
 * inventory in the repo is the 246 recognition characters (`syllabusL1.ts`); coverage below is
 * computed against that list and is explicitly partial.
 */
export interface HskWord {
  zh: string;
  pinyin: string;
  vi: string;
}
export interface HskSentence {
  zh: string;
  pinyin: string;
  vi: string;
}
export interface HskLesson {
  id: string;
  title: string;
  intro: string;
  words: HskWord[];
  /** Short original grammar note. */
  grammar: { title: string; body: string; examples: HskSentence[] };
  sentences: HskSentence[];
}

const w = (zh: string, pinyin: string, vi: string): HskWord => ({ zh, pinyin, vi });
const s = (zh: string, pinyin: string, vi: string): HskSentence => ({ zh, pinyin, vi });

export const HSK1_LESSONS: readonly HskLesson[] = [
  {
    id: 'chao-hoi',
    title: 'Chào hỏi',
    intro: 'Những câu đầu tiên khi gặp và chia tay.',
    words: [
      w('你好', 'nǐ hǎo', 'xin chào'),
      w('谢谢', 'xièxie', 'cảm ơn'),
      w('再见', 'zàijiàn', 'tạm biệt'),
      w('对不起', 'duìbuqǐ', 'xin lỗi'),
      w('请', 'qǐng', 'mời; xin'),
      w('名字', 'míngzi', 'tên'),
    ],
    grammar: {
      title: '请 + động từ',
      body: 'Đặt 请 trước động từ để mời hoặc nhờ một cách lịch sự.',
      examples: [
        s('请坐。', 'Qǐng zuò.', 'Mời ngồi.'),
        s('请喝茶。', 'Qǐng hē chá.', 'Mời uống trà.'),
      ],
    },
    sentences: [
      s('你好！', 'Nǐ hǎo!', 'Xin chào!'),
      s('谢谢你。', 'Xièxie nǐ.', 'Cảm ơn bạn.'),
      s('再见，明天见。', 'Zàijiàn, míngtiān jiàn.', 'Tạm biệt, mai gặp.'),
      s('你叫什么名字？', 'Nǐ jiào shénme míngzi?', 'Bạn tên là gì?'),
    ],
  },
  {
    id: 'nguoi-gia-dinh',
    title: 'Người và gia đình',
    intro: 'Đại từ và các mối quan hệ quen thuộc.',
    words: [
      w('我', 'wǒ', 'tôi'),
      w('你们', 'nǐmen', 'các bạn'),
      w('爸爸', 'bàba', 'bố'),
      w('妈妈', 'māma', 'mẹ'),
      w('朋友', 'péngyou', 'bạn bè'),
      w('老师', 'lǎoshī', 'giáo viên'),
      w('学生', 'xuésheng', 'học sinh'),
    ],
    grammar: {
      title: '们 – số nhiều của người',
      body: 'Thêm 们 sau đại từ chỉ người để thành số nhiều: 我 → 我们, 他 → 他们.',
      examples: [
        s('我们是朋友。', 'Wǒmen shì péngyou.', 'Chúng tôi là bạn.'),
        s('他们是学生。', 'Tāmen shì xuésheng.', 'Họ là học sinh.'),
      ],
    },
    sentences: [
      s('我爱妈妈。', 'Wǒ ài māma.', 'Con yêu mẹ.'),
      s('他是我的老师。', 'Tā shì wǒ de lǎoshī.', 'Thầy ấy là giáo viên của tôi.'),
      s('我有两个朋友。', 'Wǒ yǒu liǎng ge péngyou.', 'Tôi có hai người bạn.'),
    ],
  },
  {
    id: 'so-dem',
    title: 'Số đếm 0–10',
    intro: 'Mười một con số đầu tiên và cách ghép thành số lớn hơn.',
    words: [
      w('零', 'líng', 'không (0)'),
      w('一', 'yī', 'một'),
      w('二', 'èr', 'hai'),
      w('三', 'sān', 'ba'),
      w('四', 'sì', 'bốn'),
      w('五', 'wǔ', 'năm'),
      w('六', 'liù', 'sáu'),
      w('七', 'qī', 'bảy'),
      w('八', 'bā', 'tám'),
      w('九', 'jiǔ', 'chín'),
      w('十', 'shí', 'mười'),
    ],
    grammar: {
      title: 'Ghép số từ 11 đến 99',
      body: '11–19 = 十 + số lẻ; chục tròn = số + 十; còn lại = chục + đơn vị.',
      examples: [
        s('十一', 'shíyī', 'mười một'),
        s('二十', 'èrshí', 'hai mươi'),
        s('三十五', 'sānshíwǔ', 'ba mươi lăm'),
      ],
    },
    sentences: [
      s('我有三个朋友。', 'Wǒ yǒu sān ge péngyou.', 'Tôi có ba người bạn.'),
      s('现在是九点。', 'Xiànzài shì jiǔ diǎn.', 'Bây giờ là chín giờ.'),
    ],
  },
  {
    id: 'thoi-gian',
    title: 'Thời gian',
    intro: 'Nói về hôm nay, ngày mai, giờ giấc.',
    words: [
      w('今天', 'jīntiān', 'hôm nay'),
      w('明天', 'míngtiān', 'ngày mai'),
      w('昨天', 'zuótiān', 'hôm qua'),
      w('现在', 'xiànzài', 'bây giờ'),
      w('年', 'nián', 'năm'),
      w('月', 'yuè', 'tháng'),
      w('点', 'diǎn', 'giờ'),
      w('早上', 'zǎoshang', 'buổi sáng'),
    ],
    grammar: {
      title: 'Từ chỉ thời gian đứng trước động từ',
      body: 'Trong câu tiếng Trung, thời gian thường đặt trước động từ: 我明天学习.',
      examples: [
        s('我明天学习。', 'Wǒ míngtiān xuéxí.', 'Ngày mai tôi học.'),
        s('他早上喝茶。', 'Tā zǎoshang hē chá.', 'Buổi sáng anh ấy uống trà.'),
      ],
    },
    sentences: [
      s('今天很热。', 'Jīntiān hěn rè.', 'Hôm nay rất nóng.'),
      s('现在三点。', 'Xiànzài sān diǎn.', 'Bây giờ là ba giờ.'),
    ],
  },
  {
    id: 'an-uong',
    title: 'Ăn uống',
    intro: 'Đồ ăn, thức uống và động từ ăn, uống.',
    words: [
      w('水', 'shuǐ', 'nước'),
      w('茶', 'chá', 'trà'),
      w('米饭', 'mǐfàn', 'cơm'),
      w('菜', 'cài', 'món ăn; rau'),
      w('苹果', 'píngguǒ', 'quả táo'),
      w('杯子', 'bēizi', 'cái cốc'),
      w('吃', 'chī', 'ăn'),
      w('喝', 'hē', 'uống'),
    ],
    grammar: {
      title: '想 + động từ',
      body: '想 đứng trước động từ để diễn đạt mong muốn: 我想喝水.',
      examples: [
        s('我想喝水。', 'Wǒ xiǎng hē shuǐ.', 'Tôi muốn uống nước.'),
        s('你想吃什么？', 'Nǐ xiǎng chī shénme?', 'Bạn muốn ăn gì?'),
      ],
    },
    sentences: [
      s('我想吃米饭。', 'Wǒ xiǎng chī mǐfàn.', 'Tôi muốn ăn cơm.'),
      s('这个苹果很好。', 'Zhège píngguǒ hěn hǎo.', 'Quả táo này rất ngon.'),
    ],
  },
  {
    id: 'hoat-dong',
    title: 'Hoạt động hằng ngày',
    intro: 'Các động từ hay dùng khi học và làm việc.',
    words: [
      w('看', 'kàn', 'xem; nhìn'),
      w('听', 'tīng', 'nghe'),
      w('说', 'shuō', 'nói'),
      w('读', 'dú', 'đọc'),
      w('写', 'xiě', 'viết'),
      w('学习', 'xuéxí', 'học tập'),
      w('工作', 'gōngzuò', 'làm việc'),
      w('睡觉', 'shuìjiào', 'ngủ'),
    ],
    grammar: {
      title: 'Chủ ngữ + động từ + tân ngữ',
      body: 'Thứ tự cơ bản giống tiếng Việt: ai + làm gì + cái gì.',
      examples: [
        s('我读书。', 'Wǒ dú shū.', 'Tôi đọc sách.'),
        s('他看电视。', 'Tā kàn diànshì.', 'Anh ấy xem tivi.'),
      ],
    },
    sentences: [
      s('我说汉语。', 'Wǒ shuō hànyǔ.', 'Tôi nói tiếng Hán.'),
      s('他在家工作。', 'Tā zài jiā gōngzuò.', 'Anh ấy làm việc ở nhà.'),
    ],
  },
  {
    id: 'tinh-chat',
    title: 'Tính chất và mức độ',
    intro: 'Mô tả sự vật, thời tiết, cảm xúc.',
    words: [
      w('大', 'dà', 'to, lớn'),
      w('小', 'xiǎo', 'nhỏ'),
      w('多', 'duō', 'nhiều'),
      w('少', 'shǎo', 'ít'),
      w('好', 'hǎo', 'tốt'),
      w('冷', 'lěng', 'lạnh'),
      w('热', 'rè', 'nóng'),
      w('很', 'hěn', 'rất'),
      w('高兴', 'gāoxìng', 'vui'),
    ],
    grammar: {
      title: '很 + tính từ',
      body: 'Tính từ làm vị ngữ thường đi với 很 (không dùng 是): 今天很热.',
      examples: [
        s('今天很冷。', 'Jīntiān hěn lěng.', 'Hôm nay rất lạnh.'),
        s('我很高兴。', 'Wǒ hěn gāoxìng.', 'Tôi rất vui.'),
      ],
    },
    sentences: [
      s('这个杯子很大。', 'Zhège bēizi hěn dà.', 'Cái cốc này rất to.'),
      s('菜很多。', 'Cài hěn duō.', 'Món ăn rất nhiều.'),
    ],
  },
  {
    id: 'noi-chon',
    title: 'Nơi chốn',
    intro: 'Nói bạn ở đâu và đi đâu.',
    words: [
      w('家', 'jiā', 'nhà'),
      w('学校', 'xuéxiào', 'trường học'),
      w('医院', 'yīyuàn', 'bệnh viện'),
      w('外面', 'wàimiàn', 'bên ngoài'),
      w('中国', 'Zhōngguó', 'Trung Quốc'),
      w('上', 'shàng', 'trên'),
      w('下', 'xià', 'dưới'),
      w('前面', 'qiánmiàn', 'phía trước'),
      w('后面', 'hòumiàn', 'phía sau'),
    ],
    grammar: {
      title: '在 + nơi chốn',
      body: '在 chỉ vị trí: chủ ngữ + 在 + nơi chốn.',
      examples: [
        s('我在家。', 'Wǒ zài jiā.', 'Tôi ở nhà.'),
        s('他在学校学习。', 'Tā zài xuéxiào xuéxí.', 'Anh ấy học ở trường.'),
      ],
    },
    sentences: [
      s('学校在前面。', 'Xuéxiào zài qiánmiàn.', 'Trường ở phía trước.'),
      s('医院在学校后面。', 'Yīyuàn zài xuéxiào hòumiàn.', 'Bệnh viện ở sau trường học.'),
    ],
  },
  {
    id: 'mua-sam',
    title: 'Mua sắm',
    intro: 'Hỏi giá, mua và bán những thứ quen thuộc.',
    words: [
      w('买', 'mǎi', 'mua'),
      w('卖', 'mài', 'bán'),
      w('钱', 'qián', 'tiền'),
      w('块', 'kuài', 'đồng (đơn vị tiền)'),
      w('贵', 'guì', 'đắt'),
      w('多少钱', 'duōshao qián', 'bao nhiêu tiền'),
    ],
    grammar: {
      title: '多少钱 – hỏi giá',
      body: 'Đặt tên món đồ trước 多少钱 để hỏi giá: 这个多少钱？',
      examples: [
        s('这个多少钱？', 'Zhège duōshao qián?', 'Cái này bao nhiêu tiền?'),
        s('一个杯子五块。', 'Yí gè bēizi wǔ kuài.', 'Một cái cốc năm đồng.'),
      ],
    },
    sentences: [
      s('我想买一个杯子。', 'Wǒ xiǎng mǎi yí gè bēizi.', 'Tôi muốn mua một cái cốc.'),
      s('这个太贵了。', 'Zhège tài guì le.', 'Cái này đắt quá.'),
      s('他卖苹果。', 'Tā mài píngguǒ.', 'Anh ấy bán táo.'),
    ],
  },
  {
    id: 'di-chuyen',
    title: 'Đi lại',
    intro: 'Đến, đi, về và các phương tiện đơn giản.',
    words: [
      w('来', 'lái', 'đến'),
      w('去', 'qù', 'đi'),
      w('回', 'huí', 'về'),
      w('到', 'dào', 'tới'),
      w('车', 'chē', 'xe'),
      w('出租车', 'chūzūchē', 'taxi'),
      w('坐', 'zuò', 'ngồi; đi (xe)'),
    ],
    grammar: {
      title: '坐 + phương tiện + 去/来',
      body: 'Nói đi bằng phương tiện gì: 坐 + phương tiện, rồi 去 hoặc 来 + nơi chốn.',
      examples: [
        s('我坐车去学校。', 'Wǒ zuò chē qù xuéxiào.', 'Tôi đi xe đến trường.'),
        s('他坐出租车回家。', 'Tā zuò chūzūchē huí jiā.', 'Anh ấy đi taxi về nhà.'),
      ],
    },
    sentences: [
      s('你几点到？', 'Nǐ jǐ diǎn dào?', 'Mấy giờ bạn đến?'),
      s('请来我家。', 'Qǐng lái wǒ jiā.', 'Mời đến nhà tôi.'),
      s('明天我去医院。', 'Míngtiān wǒ qù yīyuàn.', 'Mai tôi đi bệnh viện.'),
    ],
  },
  {
    id: 'phong-o',
    title: 'Phòng ở và đồ vật',
    intro: 'Gọi tên đồ vật quen thuộc và nói chúng ở đâu.',
    words: [
      w('房间', 'fángjiān', 'căn phòng'),
      w('床', 'chuáng', 'giường'),
      w('桌子', 'zhuōzi', 'cái bàn'),
      w('椅子', 'yǐzi', 'cái ghế'),
      w('电脑', 'diànnǎo', 'máy tính'),
      w('手机', 'shǒujī', 'điện thoại di động'),
      w('电话', 'diànhuà', 'điện thoại'),
    ],
    grammar: {
      title: 'Vật + 在 + nơi chốn',
      body: 'Dùng 在 để nói vật hoặc người ở đâu: 在 + nơi chốn (thường thêm 上, 里 sau danh từ).',
      examples: [
        s('我的手机在桌子上。', 'Wǒ de shǒujī zài zhuōzi shang.', 'Điện thoại của tôi ở trên bàn.'),
        s('他在房间里。', 'Tā zài fángjiān li.', 'Anh ấy ở trong phòng.'),
      ],
    },
    sentences: [
      s('房间里有床。', 'Fángjiān li yǒu chuáng.', 'Trong phòng có giường.'),
      s('我有一个电脑。', 'Wǒ yǒu yí gè diànnǎo.', 'Tôi có một chiếc máy tính.'),
      s('请坐椅子。', 'Qǐng zuò yǐzi.', 'Mời ngồi ghế.'),
      s('他在看电脑。', 'Tā zài kàn diànnǎo.', 'Anh ấy đang nhìn máy tính.'),
    ],
  },
  {
    id: 'anh-chi-em',
    title: 'Anh chị em',
    intro: 'Nói về anh, chị, em và trẻ nhỏ trong nhà.',
    words: [
      w('哥哥', 'gēge', 'anh trai'),
      w('姐姐', 'jiějie', 'chị gái'),
      w('弟弟', 'dìdi', 'em trai'),
      w('妹妹', 'mèimei', 'em gái'),
      w('孩子', 'háizi', 'đứa trẻ; con'),
      w('男孩', 'nánhái', 'bé trai'),
      w('女孩', 'nǚhái', 'bé gái'),
    ],
    grammar: {
      title: 'Sở hữu với 的',
      body: 'Đặt 的 giữa người sở hữu và vật/người thuộc về họ: 我的书. Với người thân gần gũi có thể bỏ 的: 我哥哥.',
      examples: [
        s('这是我的书。', 'Zhè shì wǒ de shū.', 'Đây là sách của tôi.'),
        s('那是他的手机。', 'Nà shì tā de shǒujī.', 'Kia là điện thoại của anh ấy.'),
      ],
    },
    sentences: [
      s('我有一个姐姐。', 'Wǒ yǒu yí gè jiějie.', 'Tôi có một người chị gái.'),
      s('他是我的弟弟。', 'Tā shì wǒ de dìdi.', 'Cậu ấy là em trai tôi.'),
      s('你的妹妹几岁？', 'Nǐ de mèimei jǐ suì?', 'Em gái bạn mấy tuổi?'),
      s('我哥哥有两个孩子。', 'Wǒ gēge yǒu liǎng gè háizi.', 'Anh trai tôi có hai đứa con.'),
    ],
  },
  {
    id: 'dong-vat-thoi-tiet',
    title: 'Động vật và thời tiết',
    intro: 'Vài con vật quen thuộc và cách nói về thời tiết.',
    words: [
      w('猫', 'māo', 'con mèo'),
      w('狗', 'gǒu', 'con chó'),
      w('鸡', 'jī', 'con gà'),
      w('天气', 'tiānqì', 'thời tiết'),
      w('下雨', 'xiàyǔ', 'trời mưa'),
      w('下雪', 'xiàxuě', 'tuyết rơi'),
    ],
    grammar: {
      title: '下 + hiện tượng thời tiết',
      body: 'Nói trời mưa hoặc tuyết bằng 下 + 雨/雪, thường đặt sau từ chỉ thời gian: 今天下雨.',
      examples: [
        s('今天下雨。', 'Jīntiān xiàyǔ.', 'Hôm nay trời mưa.'),
        s('明天下雪吗？', 'Míngtiān xiàxuě ma?', 'Mai có tuyết rơi không?'),
      ],
    },
    sentences: [
      s('我有一只猫。', 'Wǒ yǒu yì zhī māo.', 'Tôi có một con mèo.'),
      s('他的狗很大。', 'Tā de gǒu hěn dà.', 'Con chó của anh ấy rất to.'),
      s('今天天气很好。', 'Jīntiān tiānqì hěn hǎo.', 'Hôm nay thời tiết rất đẹp.'),
    ],
  },
];

const CHAR_RE = /\p{Script=Han}/gu;
export const hanOf = (text: string): string[] => text.match(CHAR_RE) ?? [];

export const SYLLABUS_CHARS: readonly string[] = [...SYLLABUS_L1];

/** Syllabus characters that appear in the lesson WORDS (taught), plus those only seen in sentences. */
export function level1Coverage() {
  const official = new Set(SYLLABUS_CHARS);
  const taught = new Set<string>();
  const seen = new Set<string>();
  let wordCount = 0;
  for (const l of HSK1_LESSONS) {
    for (const x of l.words) {
      wordCount += 1;
      for (const c of hanOf(x.zh)) if (official.has(c)) taught.add(c);
    }
    for (const x of [...l.sentences, ...l.grammar.examples])
      for (const c of hanOf(x.zh)) if (official.has(c) && !taught.has(c)) seen.add(c);
  }
  for (const c of taught) seen.delete(c);
  return {
    officialChars: SYLLABUS_CHARS.length,
    taughtChars: taught.size,
    wordCount,
    lessons: HSK1_LESSONS.length,
    taught,
  };
}

/** Deterministic multiple-choice question: pick the meaning of a word among 4 options. */
export interface Choice {
  word: HskWord;
  options: string[];
  answer: number;
}
export function buildChoices(lesson: HskLesson, pool: readonly HskWord[]): Choice[] {
  return lesson.words.map((word, i) => {
    const others = pool.filter((p) => p.vi !== word.vi);
    const picks: string[] = [];
    for (let k = 0; picks.length < 3 && k < others.length; k++) {
      const v = others[(i * 7 + k * 5) % others.length]!.vi;
      if (!picks.includes(v)) picks.push(v);
    }
    const answer = i % 4;
    const options = [...picks];
    options.splice(Math.min(answer, options.length), 0, word.vi);
    return { word, options, answer: options.indexOf(word.vi) };
  });
}

/**
 * Official WORD / GRAMMAR inventories for HSK 3.0 L1 are NOT yet verified in this repo.
 * Attempt 2026-12-06: https://download.chinesetest.cn/newhsk-site/Syllabus/H_DG_1110.pdf could not be
 * fetched from CI (TLS error "unable to verify the first certificate"; verification was not disabled).
 * Until the owner/coordinator supplies the extracted list, word coverage is NOT claimed.
 */
export const OFFICIAL_WORD_INVENTORY = {
  status: 'unverified' as const,
  source: 'H_DG_1110.pdf (chinesetest.cn)',
  claimedCount: null as number | null,
};
