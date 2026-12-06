import { SYLLABUS_L1 } from '@/hanzi/syllabusL1';

/**
 * HSK 3.0 Level 1 study module (R2). Static, read-only, original content written for this project:
 * no textbook text is copied. The 246-character recognition inventory (`syllabusL1.ts`) is tracked
 * separately from lesson vocabulary: natural words may use characters outside it. Alignment with the
 * learning objectives lives in `curriculum.ts`.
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
  /** Optional teaching topics and original drills (pronunciation, strokes, tone changes). */
  guide?: HskGuide;
}
export interface HskTopic {
  title: string;
  points: string[];
  table?: { head: string[]; rows: string[][] };
}
export interface HskDrill {
  q: string;
  options: string[];
  answer: number;
  why: string;
}
export interface HskGuide {
  topics: HskTopic[];
  drills: HskDrill[];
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
  {
    id: 'gioi-thieu',
    title: 'Giới thiệu bản thân',
    intro: 'Nói tên, tuổi, quốc tịch và việc học tiếng Hán.',
    words: [
      w('叫', 'jiào', 'gọi là; tên là'),
      w('什么', 'shénme', 'cái gì'),
      w('谁', 'shéi', 'ai'),
      w('哪儿', 'nǎr', 'ở đâu'),
      w('岁', 'suì', 'tuổi'),
      w('人', 'rén', 'người'),
      w('是', 'shì', 'là'),
      w('认识', 'rènshi', 'quen biết'),
      w('汉语', 'Hànyǔ', 'tiếng Hán'),
    ],
    grammar: {
      title: 'A 是 B – “A là B”',
      body: 'Dùng 是 để nối hai danh từ: 我是学生. Phủ định đặt 不 trước 是.',
      examples: [
        s('我是中国人。', 'Wǒ shì Zhōngguó rén.', 'Tôi là người Trung Quốc.'),
        s('她是我的老师。', 'Tā shì wǒ de lǎoshī.', 'Cô ấy là giáo viên của tôi.'),
      ],
    },
    sentences: [
      s('我叫小明。', 'Wǒ jiào Xiǎo Míng.', 'Tôi tên là Tiểu Minh.'),
      s('他是谁？', 'Tā shì shéi?', 'Anh ấy là ai?'),
      s('你是哪国人？', 'Nǐ shì nǎ guó rén?', 'Bạn là người nước nào?'),
      s('我今年二十岁。', 'Wǒ jīnnián èrshí suì.', 'Năm nay tôi hai mươi tuổi.'),
      s('我认识她。', 'Wǒ rènshi tā.', 'Tôi quen cô ấy.'),
      s('我会说汉语。', 'Wǒ huì shuō Hànyǔ.', 'Tôi biết nói tiếng Hán.'),
    ],
  },
  {
    id: 'chi-thi-so-huu',
    title: 'Chỉ thị và sở hữu',
    intro: 'Này, kia, của tôi, cũng, đều — những từ nhỏ dùng rất nhiều.',
    words: [
      w('这', 'zhè', 'này'),
      w('那', 'nà', 'kia; đó'),
      w('的', 'de', 'của (trợ từ sở hữu)'),
      w('个', 'gè', 'cái (lượng từ chung)'),
      w('都', 'dōu', 'đều'),
      w('也', 'yě', 'cũng'),
      w('和', 'hé', 'và'),
      w('没有', 'méiyǒu', 'không có'),
      w('吗', 'ma', 'trợ từ nghi vấn'),
    ],
    grammar: {
      title: 'A 的 B – sở hữu',
      body: 'Người sở hữu đứng trước 的, vật bị sở hữu đứng sau: 我的书. Với người thân thiết có thể bỏ 的: 我妈妈.',
      examples: [
        s('这是我的书。', 'Zhè shì wǒ de shū.', 'Đây là sách của tôi.'),
        s('那是你的手机。', 'Nà shì nǐ de shǒujī.', 'Kia là điện thoại của bạn.'),
      ],
    },
    sentences: [
      s('他也是学生。', 'Tā yě shì xuésheng.', 'Anh ấy cũng là học sinh.'),
      s('我们都是学生。', 'Wǒmen dōu shì xuésheng.', 'Chúng tôi đều là học sinh.'),
      s('我和你是朋友。', 'Wǒ hé nǐ shì péngyou.', 'Tôi và bạn là bạn bè.'),
      s('你有书吗？', 'Nǐ yǒu shū ma?', 'Bạn có sách không?'),
      s('我没有手机。', 'Wǒ méiyǒu shǒujī.', 'Tôi không có điện thoại.'),
      s('这个人是谁？', 'Zhège rén shì shéi?', 'Người này là ai?'),
    ],
  },
  {
    id: 'hoc-tap',
    title: 'Học tập ở lớp',
    intro: 'Sách, bài học, lớp và bạn học.',
    words: [
      w('书', 'shū', 'sách'),
      w('本', 'běn', 'cuốn (lượng từ cho sách)'),
      w('课', 'kè', 'bài học; tiết học'),
      w('课本', 'kèběn', 'sách giáo khoa'),
      w('汉字', 'Hànzì', 'chữ Hán'),
      w('中文', 'Zhōngwén', 'tiếng Trung'),
      w('班', 'bān', 'lớp'),
      w('同学', 'tóngxué', 'bạn học'),
      w('问题', 'wèntí', 'câu hỏi; vấn đề'),
    ],
    grammar: {
      title: 'Số từ + 本 + sách',
      body: 'Khi đếm sách, đặt số từ và lượng từ 本 trước danh từ: 一本书, 两本书. Với 二 dùng 两 trước lượng từ.',
      examples: [
        s('我有三本书。', 'Wǒ yǒu sān běn shū.', 'Tôi có ba cuốn sách.'),
        s(
          '她买了两本课本。',
          'Tā mǎi le liǎng běn kèběn.',
          'Cô ấy đã mua hai cuốn sách giáo khoa.',
        ),
      ],
    },
    sentences: [
      s(
        '我们班有二十个学生。',
        'Wǒmen bān yǒu èrshí gè xuésheng.',
        'Lớp chúng tôi có hai mươi học sinh.',
      ),
      s('他是我的同学。', 'Tā shì wǒ de tóngxué.', 'Anh ấy là bạn học của tôi.'),
      s('我有一个问题。', 'Wǒ yǒu yí gè wèntí.', 'Tôi có một câu hỏi.'),
      s('我们学习中文。', 'Wǒmen xuéxí Zhōngwén.', 'Chúng tôi học tiếng Trung.'),
      s('我会写这个汉字。', 'Wǒ huì xiě zhège Hànzì.', 'Tôi biết viết chữ Hán này.'),
    ],
  },
  {
    id: 'thich-nang-luc',
    title: 'Thích, muốn và khả năng',
    intro: 'Nói điều mình thích, muốn, biết làm và có thể làm.',
    words: [
      w('喜欢', 'xǐhuan', 'thích'),
      w('爱', 'ài', 'yêu'),
      w('想', 'xiǎng', 'muốn; nhớ; nghĩ'),
      w('要', 'yào', 'muốn; cần'),
      w('会', 'huì', 'biết (đã học); sẽ'),
      w('能', 'néng', 'có thể (khả năng, điều kiện)'),
      w('可以', 'kěyǐ', 'được phép; có thể'),
      w('知道', 'zhīdào', 'biết'),
      w('觉得', 'juéde', 'cảm thấy; cho rằng'),
    ],
    grammar: {
      title: '会 / 能 / 可以 + động từ',
      body: '会 chỉ kỹ năng đã học được; 能 chỉ khả năng hoặc điều kiện cho phép; 可以 chỉ sự cho phép. Phủ định: 不会, 不能, 不可以.',
      examples: [
        s('我会做饭。', 'Wǒ huì zuòfàn.', 'Tôi biết nấu ăn.'),
        s('这里可以坐吗？', 'Zhèlǐ kěyǐ zuò ma?', 'Ở đây ngồi được không?'),
      ],
    },
    sentences: [
      s('我喜欢喝茶。', 'Wǒ xǐhuan hē chá.', 'Tôi thích uống trà.'),
      s('我爱我的家。', 'Wǒ ài wǒ de jiā.', 'Tôi yêu gia đình mình.'),
      s('你想吃什么？', 'Nǐ xiǎng chī shénme?', 'Bạn muốn ăn gì?'),
      s('我要一杯水。', 'Wǒ yào yì bēi shuǐ.', 'Tôi muốn một cốc nước.'),
      s('我知道她的名字。', 'Wǒ zhīdào tā de míngzi.', 'Tôi biết tên cô ấy.'),
      s('我觉得很好。', 'Wǒ juéde hěn hǎo.', 'Tôi thấy rất tốt.'),
    ],
  },
  {
    id: 'phu-dinh-hoi',
    title: 'Phủ định, hỏi và mức độ',
    intro: 'Nói “không”, hỏi số lượng và cách thức, nhấn mạnh mức độ.',
    words: [
      w('不', 'bù', 'không'),
      w('没', 'méi', 'không; chưa'),
      w('几', 'jǐ', 'mấy (số lượng nhỏ)'),
      w('怎么', 'zěnme', 'thế nào; làm sao'),
      w('怎么样', 'zěnmeyàng', 'thế nào; ra sao'),
      w('呢', 'ne', 'trợ từ hỏi lại'),
      w('吧', 'ba', 'nhé; đi (đề nghị)'),
      w('真', 'zhēn', 'thật; thật là'),
      w('太', 'tài', 'quá'),
      w('非常', 'fēicháng', 'vô cùng; rất'),
    ],
    grammar: {
      title: '不 và 没',
      body: '不 phủ định thói quen, ý muốn hoặc hiện tại: 我不去. 没 phủ định 有 và việc chưa xảy ra: 我没有钱, 他没来.',
      examples: [
        s('我不是老师。', 'Wǒ bú shì lǎoshī.', 'Tôi không phải giáo viên.'),
        s('他没来。', 'Tā méi lái.', 'Anh ấy chưa đến.'),
      ],
    },
    sentences: [
      s('现在几点？', 'Xiànzài jǐ diǎn?', 'Bây giờ mấy giờ?'),
      s('你怎么去学校？', 'Nǐ zěnme qù xuéxiào?', 'Bạn đến trường bằng cách nào?'),
      s('今天怎么样？', 'Jīntiān zěnmeyàng?', 'Hôm nay thế nào?'),
      s('我很好，你呢？', 'Wǒ hěn hǎo, nǐ ne?', 'Tôi khỏe, còn bạn?'),
      s('我们吃饭吧。', 'Wǒmen chīfàn ba.', 'Chúng ta ăn cơm đi.'),
      s('这个太贵了，我不买。', 'Zhège tài guì le, wǒ bù mǎi.', 'Cái này đắt quá, tôi không mua.'),
    ],
  },
  {
    id: 'sinh-hoat',
    title: 'Sinh hoạt hằng ngày',
    intro: 'Một ngày: thức dậy, đi làm, nghỉ ngơi, giải trí.',
    words: [
      w('起床', 'qǐchuáng', 'thức dậy'),
      w('上班', 'shàngbān', 'đi làm'),
      w('下班', 'xiàbān', 'tan làm'),
      w('公司', 'gōngsī', 'công ty'),
      w('休息', 'xiūxi', 'nghỉ ngơi'),
      w('打电话', 'dǎ diànhuà', 'gọi điện thoại'),
      w('做', 'zuò', 'làm'),
      w('玩', 'wán', 'chơi'),
      w('唱歌', 'chànggē', 'hát'),
      w('开', 'kāi', 'mở; lái; bật'),
      w('关', 'guān', 'đóng; tắt'),
    ],
    grammar: {
      title: '在 + nơi chốn + động từ',
      body: 'Dùng 在 trước địa điểm để nói hành động diễn ra ở đâu: 我在家休息.',
      examples: [
        s('我在家休息。', 'Wǒ zài jiā xiūxi.', 'Tôi nghỉ ngơi ở nhà.'),
        s('他在公司上班。', 'Tā zài gōngsī shàngbān.', 'Anh ấy đi làm ở công ty.'),
      ],
    },
    sentences: [
      s('我七点起床。', 'Wǒ qī diǎn qǐchuáng.', 'Tôi dậy lúc bảy giờ.'),
      s('她五点下班。', 'Tā wǔ diǎn xiàbān.', 'Cô ấy tan làm lúc năm giờ.'),
      s('我给朋友打电话。', 'Wǒ gěi péngyou dǎ diànhuà.', 'Tôi gọi điện cho bạn.'),
      s('请关电视。', 'Qǐng guān diànshì.', 'Xin hãy tắt tivi.'),
      s('我喜欢唱歌。', 'Wǒ xǐhuan chànggē.', 'Tôi thích hát.'),
    ],
  },
  {
    id: 'quan-ao-thuc-pham',
    title: 'Quần áo và thực phẩm',
    intro: 'Mặc gì, mua gì ở siêu thị.',
    words: [
      w('衣服', 'yīfu', 'quần áo'),
      w('件', 'jiàn', 'chiếc (lượng từ cho áo, việc)'),
      w('穿', 'chuān', 'mặc'),
      w('漂亮', 'piàoliang', 'đẹp'),
      w('新', 'xīn', 'mới'),
      w('白', 'bái', 'trắng'),
      w('超市', 'chāoshì', 'siêu thị'),
      w('牛奶', 'niúnǎi', 'sữa bò'),
      w('面包', 'miànbāo', 'bánh mì'),
      w('鸡蛋', 'jīdàn', 'trứng gà'),
    ],
    grammar: {
      title: 'Số từ + 件 + quần áo',
      body: '件 là lượng từ cho quần áo (áo khoác, áo sơ mi) và cả “việc”: 一件衣服.',
      examples: [
        s('这件衣服很漂亮。', 'Zhè jiàn yīfu hěn piàoliang.', 'Chiếc áo này rất đẹp.'),
        s('我有两件白衣服。', 'Wǒ yǒu liǎng jiàn bái yīfu.', 'Tôi có hai chiếc áo trắng.'),
      ],
    },
    sentences: [
      s('她今天穿新衣服。', 'Tā jīntiān chuān xīn yīfu.', 'Hôm nay cô ấy mặc quần áo mới.'),
      s('我去超市买牛奶。', 'Wǒ qù chāoshì mǎi niúnǎi.', 'Tôi đi siêu thị mua sữa.'),
      s('我想吃面包和鸡蛋。', 'Wǒ xiǎng chī miànbāo hé jīdàn.', 'Tôi muốn ăn bánh mì và trứng.'),
      s('这个超市很大。', 'Zhège chāoshì hěn dà.', 'Siêu thị này rất to.'),
    ],
  },
  {
    id: 'giai-tri-suc-khoe',
    title: 'Giải trí và sức khỏe',
    intro: 'Xem tivi, xem phim, gọi điện và đi khám.',
    words: [
      w('电视', 'diànshì', 'tivi'),
      w('电影', 'diànyǐng', 'phim'),
      w('喂', 'wèi', 'alô'),
      w('东西', 'dōngxi', 'đồ vật'),
      w('病', 'bìng', 'bệnh; ốm'),
      w('医生', 'yīshēng', 'bác sĩ'),
      w('看病', 'kànbìng', 'đi khám bệnh'),
      w('晚上', 'wǎnshang', 'buổi tối'),
      w('星期', 'xīngqī', 'tuần; thứ'),
    ],
    grammar: {
      title: 'Cuối câu 了 – trạng thái mới',
      body: '了 đặt cuối câu có thể báo một thay đổi: 天冷了 (trời đã lạnh), 我病了 (tôi bị ốm rồi).',
      examples: [
        s('天冷了。', 'Tiān lěng le.', 'Trời lạnh rồi.'),
        s('我病了。', 'Wǒ bìng le.', 'Tôi bị ốm rồi.'),
      ],
    },
    sentences: [
      s('喂，你好！', 'Wèi, nǐ hǎo!', 'Alô, xin chào!'),
      s('晚上我在家看电视。', 'Wǎnshang wǒ zài jiā kàn diànshì.', 'Buổi tối tôi xem tivi ở nhà.'),
      s('星期六我想看电影。', 'Xīngqīliù wǒ xiǎng kàn diànyǐng.', 'Thứ bảy tôi muốn xem phim.'),
      s('他去医院看病。', 'Tā qù yīyuàn kànbìng.', 'Anh ấy đến bệnh viện khám bệnh.'),
      s('这个东西多少钱？', 'Zhège dōngxi duōshao qián?', 'Món đồ này bao nhiêu tiền?'),
      s('医生说我可以回家。', 'Yīshēng shuō wǒ kěyǐ huí jiā.', 'Bác sĩ nói tôi có thể về nhà.'),
    ],
  },
  {
    id: 'so-lon-tien-bac',
    title: 'Số lớn, tiền và thứ tự',
    intro: 'Đếm trăm, nghìn, nói nửa, nói giá và thứ tự.',
    words: [
      w('一百', 'yībǎi', 'một trăm'),
      w('一千', 'yīqiān', 'một nghìn'),
      w('一半', 'yībàn', 'một nửa'),
      w('两', 'liǎng', 'hai (trước lượng từ)'),
      w('元', 'yuán', 'đồng (tiền Trung Quốc)'),
      w('第一', 'dì yī', 'thứ nhất'),
      w('分钟', 'fēnzhōng', 'phút'),
    ],
    grammar: {
      title: '两 và 二',
      body: 'Trước lượng từ dùng 两 (两个人), còn khi đếm số hoặc đọc số thứ tự dùng 二. Thứ tự: 第 + số, ví dụ 第一, 第二.',
      examples: [
        s('我有两个朋友。', 'Wǒ yǒu liǎng ge péngyou.', 'Tôi có hai người bạn.'),
        s('他是第一个学生。', 'Tā shì dì yī ge xuésheng.', 'Cậu ấy là học sinh thứ nhất.'),
      ],
    },
    sentences: [
      s('这个五百元。', 'Zhège wǔbǎi yuán.', 'Cái này năm trăm đồng.'),
      s(
        '苹果一千元太多了。',
        'Píngguǒ yīqiān yuán tài duō le.',
        'Táo một nghìn đồng là quá nhiều.',
      ),
      s('我吃一半，你吃一半。', 'Wǒ chī yībàn, nǐ chī yībàn.', 'Tôi ăn một nửa, bạn ăn một nửa.'),
      s('他学了十分钟。', 'Tā xué le shí fēnzhōng.', 'Anh ấy đã học mười phút.'),
      s(
        '这是我第一天上学。',
        'Zhè shì wǒ dì yī tiān shàngxué.',
        'Đây là ngày đầu tiên tôi đi học.',
      ),
    ],
  },
  {
    id: 'ngay-gio-hen',
    title: 'Ngày, giờ và hẹn gặp',
    intro: 'Hỏi ngày, hỏi lúc nào và nói buổi trưa.',
    words: [
      w('生日', 'shēngrì', 'sinh nhật'),
      w('号', 'hào', 'ngày (trong tháng); số'),
      w('时候', 'shíhou', 'lúc; khi'),
      w('中午', 'zhōngwǔ', 'buổi trưa'),
      w('午饭', 'wǔfàn', 'bữa trưa'),
      w('时间', 'shíjiān', 'thời gian'),
    ],
    grammar: {
      title: '什么时候 – hỏi thời điểm',
      body: 'Đặt 什么时候 ở vị trí cần hỏi thời điểm: 你什么时候来？ Khi nói ngày trong tháng dùng 号: 五月三号.',
      examples: [
        s('你什么时候回家？', 'Nǐ shénme shíhou huí jiā?', 'Khi nào bạn về nhà?'),
        s('今天几号？', 'Jīntiān jǐ hào?', 'Hôm nay ngày mấy?'),
      ],
    },
    sentences: [
      s(
        '我的生日是六月八号。',
        'Wǒ de shēngrì shì liù yuè bā hào.',
        'Sinh nhật tôi là ngày 8 tháng 6.',
      ),
      s('中午我在家吃午饭。', 'Zhōngwǔ wǒ zài jiā chī wǔfàn.', 'Buổi trưa tôi ăn trưa ở nhà.'),
      s('你有时间吗？', 'Nǐ yǒu shíjiān ma?', 'Bạn có thời gian không?'),
      s('我小的时候在中国。', 'Wǒ xiǎo de shíhou zài Zhōngguó.', 'Hồi nhỏ tôi ở Trung Quốc.'),
    ],
  },
  {
    id: 'xung-ho-le-phep',
    title: 'Xưng hô và lịch sự',
    intro: 'Hai ngôi thứ ba, cách nói kính trọng và tiếp khách.',
    words: [
      w('他', 'tā', 'anh ấy; ông ấy'),
      w('她', 'tā', 'cô ấy; bà ấy'),
      w('它', 'tā', 'nó (vật, con vật)'),
      w('您', 'nín', 'ngài; bác (kính trọng)'),
      w('先生', 'xiānsheng', 'ông; ngài; thầy'),
      w('女士', 'nǚshì', 'bà; quý bà'),
      w('客人', 'kèrén', 'khách'),
      w('客气', 'kèqi', 'khách sáo; lịch sự'),
      w('忙', 'máng', 'bận'),
    ],
    grammar: {
      title: '他 / 她 / 它 và 您',
      body: 'Ba chữ 他, 她, 它 đều đọc là tā; viết khác nhau theo nam, nữ, vật. 您 là dạng kính trọng của 你, dùng với người lớn tuổi hoặc khách.',
      examples: [
        s('她是我的老师。', 'Tā shì wǒ de lǎoshī.', 'Cô ấy là giáo viên của tôi.'),
        s('您好，请坐。', 'Nín hǎo, qǐng zuò.', 'Chào ngài, mời ngồi.'),
      ],
    },
    sentences: [
      s('他是我的朋友。', 'Tā shì wǒ de péngyou.', 'Anh ấy là bạn tôi.'),
      s('这是小猫，它很好看。', 'Zhè shì xiǎo māo, tā hěn hǎokàn.', 'Đây là mèo con, nó rất xinh.'),
      s('先生，您好！', 'Xiānsheng, nín hǎo!', 'Chào ông!'),
      s('今天家里有客人。', 'Jīntiān jiāli yǒu kèrén.', 'Hôm nay nhà có khách.'),
      s('不客气，我不太忙。', 'Bú kèqi, wǒ bú tài máng.', 'Đừng khách sáo, tôi không bận lắm.'),
    ],
  },
  {
    id: 'noi-chon-di-lai',
    title: 'Nơi chốn và đi lại',
    intro: 'Bên trong, bên cạnh, cửa, cửa hàng, tàu và máy bay.',
    words: [
      w('这里', 'zhèlǐ', 'ở đây'),
      w('里面', 'lǐmiàn', 'bên trong'),
      w('前边', 'qiánbian', 'phía trước'),
      w('出口', 'chūkǒu', 'lối ra'),
      w('商人', 'shāngrén', 'thương nhân'),
      w('火车', 'huǒchē', 'tàu hỏa'),
      w('飞机', 'fēijī', 'máy bay'),
    ],
    grammar: {
      title: 'Danh từ + 里 / 边',
      body: 'Thêm 里 sau danh từ để chỉ bên trong (家里, 学校里); thêm 边 sau từ chỉ phương hướng: 前边 (phía trước).',
      examples: [
        s('他在家里。', 'Tā zài jiāli.', 'Anh ấy ở trong nhà.'),
        s('学校在医院前边。', 'Xuéxiào zài yīyuàn qiánbian.', 'Trường học ở phía trước bệnh viện.'),
      ],
    },
    sentences: [
      s('我在这里学习。', 'Wǒ zài zhèlǐ xuéxí.', 'Tôi học ở đây.'),
      s('里面有很多人。', 'Lǐmiàn yǒu hěn duō rén.', 'Bên trong có rất nhiều người.'),
      s('出口在前边。', 'Chūkǒu zài qiánbian.', 'Lối ra ở phía trước.'),
      s('我坐火车去学校。', 'Wǒ zuò huǒchē qù xuéxiào.', 'Tôi đi học bằng tàu hỏa.'),
      s('你坐飞机吗？', 'Nǐ zuò fēijī ma?', 'Bạn đi máy bay à?'),
    ],
  },
  {
    id: 'viec-hang-ngay',
    title: 'Việc hằng ngày và tiện lợi',
    intro: 'Đưa, tìm, đang làm, giá rẻ và vài lượng từ.',
    words: [
      w('给', 'gěi', 'đưa; cho'),
      w('找', 'zhǎo', 'tìm'),
      w('还', 'hái', 'còn; vẫn'),
      w('正在', 'zhèngzài', 'đang'),
      w('了', 'le', 'rồi; đã (trợ từ)'),
      w('便宜', 'piányi', 'rẻ'),
      w('一些', 'yìxiē', 'một ít; một vài'),
      w('条', 'tiáo', 'lượng từ cho chó, cá, đường…'),
      w('只', 'zhǐ', 'chỉ; mới (chỉ có)'),
      w('关系', 'guānxi', 'quan hệ'),
      w('有事', 'yǒu shì', 'có việc'),
      w('住', 'zhù', 'ở; sống'),
    ],
    grammar: {
      title: '正在 + động từ',
      body: 'Đặt 正在 trước động từ để nói hành động đang diễn ra: 我正在吃饭. Có thể thêm 呢 cuối câu cho tự nhiên.',
      examples: [
        s('他正在看书。', 'Tā zhèngzài kàn shū.', 'Anh ấy đang đọc sách.'),
        s('我正在学习中文。', 'Wǒ zhèngzài xuéxí Zhōngwén.', 'Tôi đang học tiếng Trung.'),
      ],
    },
    sentences: [
      s('请给我一杯水。', 'Qǐng gěi wǒ yì bēi shuǐ.', 'Xin đưa tôi một cốc nước.'),
      s('我在找我的手机。', 'Wǒ zài zhǎo wǒ de shǒujī.', 'Tôi đang tìm điện thoại.'),
      s('这个很便宜。', 'Zhège hěn piányi.', 'Cái này rất rẻ.'),
      s('这个东西很便宜。', 'Zhège dōngxi hěn piányi.', 'Món đồ này rất rẻ.'),
      s('我只有一条狗。', 'Wǒ zhǐyǒu yì tiáo gǒu.', 'Tôi chỉ có một con chó.'),
      s('我住在学校里。', 'Wǒ zhù zài xuéxiào li.', 'Tôi sống trong trường.'),
      s(
        '明天我有事，不能来。',
        'Míngtiān wǒ yǒu shì, bù néng lái.',
        'Mai tôi có việc, không đến được.',
      ),
      s(
        '没关系，我还有一些钱。',
        'Méi guānxi, wǒ hái yǒu yìxiē qián.',
        'Không sao, tôi vẫn còn ít tiền.',
      ),
    ],
  },
  // ---- Textbook alignment batch (R2-C): original content for objectives not yet covered ----
  {
    id: 'ho-ten-quoc-tich',
    title: 'Họ tên và quốc tịch',
    intro: 'Giới thiệu họ, tên và bạn đến từ nước nào.',
    words: [
      w('姓', 'xìng', 'họ; mang họ'),
      w('越南', 'Yuènán', 'Việt Nam'),
      w('美国', 'Měiguó', 'nước Mỹ'),
      w('日本', 'Rìběn', 'Nhật Bản'),
      w('欢迎', 'huānyíng', 'chào mừng'),
    ],
    grammar: {
      title: '不是 và 不是…是…',
      body: 'Phủ định của 是 là 不是. Khi muốn đính chính, dùng mẫu “A 不是 B，是 C”: nói điều không đúng trước, điều đúng sau.',
      examples: [
        s(
          '我不是中国人，我是越南人。',
          'Wǒ bú shì Zhōngguó rén, wǒ shì Yuènán rén.',
          'Tôi không phải người Trung Quốc, tôi là người Việt Nam.',
        ),
        s(
          '他不是老师，是学生。',
          'Tā bú shì lǎoshī, shì xuésheng.',
          'Anh ấy không phải giáo viên, mà là học sinh.',
        ),
      ],
    },
    sentences: [
      s('我姓王，叫王明。', 'Wǒ xìng Wáng, jiào Wáng Míng.', 'Tôi họ Vương, tên Vương Minh.'),
      s('她是美国人。', 'Tā shì Měiguó rén.', 'Cô ấy là người Mỹ.'),
      s(
        '他是日本人，不是中国人。',
        'Tā shì Rìběn rén, bú shì Zhōngguó rén.',
        'Anh ấy là người Nhật, không phải người Trung Quốc.',
      ),
      s('欢迎你来越南。', 'Huānyíng nǐ lái Yuènán.', 'Chào mừng bạn đến Việt Nam.'),
    ],
  },
  {
    id: 'cau-hoi-co-ban',
    title: 'Câu hỏi cơ bản',
    intro: 'Hỏi để làm quen: 吗, 吧, 呢 và 哪.',
    words: [
      w('哪', 'nǎ', 'nào; đâu'),
      w('请问', 'qǐngwèn', 'xin hỏi'),
      w('对', 'duì', 'đúng'),
      w('介绍', 'jièshào', 'giới thiệu'),
      w('不客气', 'bú kèqi', 'đừng khách sáo'),
    ],
    grammar: {
      title: '吗, 吧, 呢 và 哪 + lượng từ',
      body: '吗 biến câu kể thành câu hỏi có/không. 吧 dùng khi bạn đoán và muốn xác nhận. 呢 hỏi lại “còn bạn thì sao?”. 哪 hỏi “nào”, đi kèm lượng từ hoặc danh từ: 哪国人.',
      examples: [
        s('你是学生吗？', 'Nǐ shì xuésheng ma?', 'Bạn là học sinh à?'),
        s('你是越南人吧？', 'Nǐ shì Yuènán rén ba?', 'Bạn là người Việt Nam đúng không?'),
        s('我很好，你呢？', 'Wǒ hěn hǎo, nǐ ne?', 'Tôi khoẻ, còn bạn?'),
      ],
    },
    sentences: [
      s('请问，你是哪国人？', 'Qǐngwèn, nǐ shì nǎ guó rén?', 'Xin hỏi, bạn là người nước nào?'),
      s('这是你的书，对吗？', 'Zhè shì nǐ de shū, duì ma?', 'Đây là sách của bạn, đúng không?'),
      s(
        '我来介绍一下，这是我朋友。',
        'Wǒ lái jièshào yíxià, zhè shì wǒ péngyou.',
        'Để tôi giới thiệu, đây là bạn tôi.',
      ),
      s('谢谢！——不客气。', 'Xièxie! — Bú kèqi.', 'Cảm ơn! — Không có gì.'),
    ],
  },
  {
    id: 'ye-dou-he',
    title: 'Cũng, đều và cùng nhau',
    intro: 'Nói về nhiều người cùng làm hoặc cùng là một điều.',
    words: [
      w('一起', 'yìqǐ', 'cùng nhau'),
      w('大家', 'dàjiā', 'mọi người'),
      w('同事', 'tóngshì', 'đồng nghiệp'),
      w('邻居', 'línjū', 'hàng xóm'),
      w('一样', 'yíyàng', 'giống nhau'),
    ],
    grammar: {
      title: '也, 都 đứng trước động từ; 和 nối danh từ',
      body: '也 và 都 đặt sau chủ ngữ, trước động từ hoặc tính từ. 和 chỉ nối hai danh từ, không nối hai động từ. Khi dùng cả hai: 也都.',
      examples: [
        s(
          '我是学生，她也是学生。',
          'Wǒ shì xuésheng, tā yě shì xuésheng.',
          'Tôi là học sinh, cô ấy cũng là học sinh.',
        ),
        s('我们都是学生。', 'Wǒmen dōu shì xuésheng.', 'Chúng tôi đều là học sinh.'),
        s('爸爸和妈妈都在家。', 'Bàba hé māma dōu zài jiā.', 'Bố và mẹ đều ở nhà.'),
      ],
    },
    sentences: [
      s('大家好！', 'Dàjiā hǎo!', 'Chào mọi người!'),
      s('我和同事一起吃饭。', 'Wǒ hé tóngshì yìqǐ chīfàn.', 'Tôi ăn cơm cùng đồng nghiệp.'),
      s('我的邻居也是老师。', 'Wǒ de línjū yě shì lǎoshī.', 'Hàng xóm của tôi cũng là giáo viên.'),
      s('我们的手机一样。', 'Wǒmen de shǒujī yíyàng.', 'Điện thoại của chúng tôi giống nhau.'),
    ],
  },
  {
    id: 'gia-dinh-tuoi',
    title: 'Gia đình và tuổi',
    intro: 'Hỏi nhà có mấy người và hỏi tuổi đúng cách.',
    words: [
      w('爷爷', 'yéye', 'ông nội'),
      w('奶奶', 'nǎinai', 'bà nội'),
      w('口', 'kǒu', 'lượng từ cho thành viên gia đình'),
      w('年纪', 'niánjì', 'tuổi tác'),
      w('今年', 'jīnnián', 'năm nay'),
      w('家人', 'jiārén', 'người nhà'),
    ],
    grammar: {
      title: '有, 几 / 多大 / 几岁',
      body: 'Hỏi số lượng nhỏ dùng 几: 你家有几口人？ Hỏi tuổi trẻ em dùng 几岁, hỏi bạn bè cùng tuổi dùng 多大, hỏi người lớn tuổi lịch sự dùng 多大年纪. Số người trong gia đình dùng lượng từ 口.',
      examples: [
        s('你家有几口人？', 'Nǐ jiā yǒu jǐ kǒu rén?', 'Nhà bạn có mấy người?'),
        s('你今年多大？', 'Nǐ jīnnián duō dà?', 'Năm nay bạn bao nhiêu tuổi?'),
        s('他今年五岁。', 'Tā jīnnián wǔ suì.', 'Năm nay bé năm tuổi.'),
      ],
    },
    sentences: [
      s('我家有五口人。', 'Wǒ jiā yǒu wǔ kǒu rén.', 'Nhà tôi có năm người.'),
      s('我有爷爷和奶奶。', 'Wǒ yǒu yéye hé nǎinai.', 'Tôi có ông và bà nội.'),
      s('奶奶多大年纪了？', 'Nǎinai duō dà niánjì le?', 'Bà bao nhiêu tuổi rồi ạ?'),
      s('我的家人都很好。', 'Wǒ de jiārén dōu hěn hǎo.', 'Người nhà tôi đều khoẻ.'),
    ],
  },
  {
    id: 'nghe-nghiep-noi-lam',
    title: 'Nghề nghiệp và nơi làm việc',
    intro: 'Nói bạn làm nghề gì, làm ở đâu, học ngành nào.',
    words: [
      w('护士', 'hùshi', 'y tá'),
      w('司机', 'sījī', 'tài xế'),
      w('经理', 'jīnglǐ', 'giám đốc; quản lý'),
      w('银行', 'yínháng', 'ngân hàng'),
      w('大学', 'dàxué', 'đại học'),
      w('专业', 'zhuānyè', 'chuyên ngành'),
    ],
    grammar: {
      title: '在 + nơi + 工作 / 学习',
      body: 'Nơi chốn đứng sau 在 và trước động từ: 我在银行工作. Hỏi nơi làm việc: 你在哪儿工作？ Hỏi nghề: 你做什么工作？',
      examples: [
        s('我在银行工作。', 'Wǒ zài yínháng gōngzuò.', 'Tôi làm việc ở ngân hàng.'),
        s('她在大学学习中文。', 'Tā zài dàxué xuéxí Zhōngwén.', 'Cô ấy học tiếng Trung ở đại học.'),
      ],
    },
    sentences: [
      s('你做什么工作？', 'Nǐ zuò shénme gōngzuò?', 'Bạn làm nghề gì?'),
      s('我妈妈是护士。', 'Wǒ māma shì hùshi.', 'Mẹ tôi là y tá.'),
      s('他是出租车司机。', 'Tā shì chūzūchē sījī.', 'Anh ấy là tài xế taxi.'),
      s('你的专业是什么？', 'Nǐ de zhuānyè shì shénme?', 'Chuyên ngành của bạn là gì?'),
    ],
  },
  {
    id: 'gio-phut',
    title: 'Giờ, khắc, phút',
    intro: 'Đọc giờ giấc: giờ đúng, rưỡi, kém.',
    words: [
      w('半', 'bàn', 'rưỡi; một nửa'),
      w('刻', 'kè', 'một khắc (15 phút)'),
      w('分', 'fēn', 'phút'),
      w('差', 'chà', 'kém; thiếu'),
      w('早饭', 'zǎofàn', 'bữa sáng'),
      w('晚饭', 'wǎnfàn', 'bữa tối'),
    ],
    grammar: {
      title: '点, 半, 刻, 分, 差',
      body: 'Giờ + 点, thêm 半 cho 30 phút, 一刻 cho 15 phút, 三刻 cho 45 phút. Với phút lẻ: 七点十分. Nói kém: 差五分八点 là 8 giờ kém 5. Từ chỉ giờ đứng trước động từ.',
      examples: [
        s('现在八点半。', 'Xiànzài bā diǎn bàn.', 'Bây giờ là tám giờ rưỡi.'),
        s('现在差五分九点。', 'Xiànzài chà wǔ fēn jiǔ diǎn.', 'Bây giờ là chín giờ kém năm.'),
        s('我七点一刻起床。', 'Wǒ qī diǎn yí kè qǐchuáng.', 'Tôi dậy lúc bảy giờ mười lăm.'),
      ],
    },
    sentences: [
      s('现在几点？', 'Xiànzài jǐ diǎn?', 'Bây giờ mấy giờ?'),
      s('我六点半吃早饭。', 'Wǒ liù diǎn bàn chī zǎofàn.', 'Tôi ăn sáng lúc sáu giờ rưỡi.'),
      s('晚饭是七点。', 'Wǎnfàn shì qī diǎn.', 'Bữa tối lúc bảy giờ.'),
      s(
        '我们十二点十分吃午饭。',
        'Wǒmen shí’èr diǎn shí fēn chī wǔfàn.',
        'Chúng tôi ăn trưa lúc mười hai giờ mười.',
      ),
    ],
  },
  {
    id: 'ngay-thang-nam',
    title: 'Ngày, tháng, năm, thứ',
    intro: 'Nói ngày tháng theo thứ tự lớn đến nhỏ.',
    words: [
      w('星期天', 'xīngqītiān', 'chủ nhật'),
      w('周末', 'zhōumò', 'cuối tuần'),
      w('日期', 'rìqī', 'ngày tháng'),
      w('去年', 'qùnián', 'năm ngoái'),
      w('明年', 'míngnián', 'sang năm'),
    ],
    grammar: {
      title: 'Thứ tự năm – tháng – ngày',
      body: 'Tiếng Trung sắp xếp từ lớn đến nhỏ: 年 → 月 → 号 → thứ → giờ. Số năm đọc từng chữ số: 二零二六年. Từ chỉ thời điểm đứng trước động từ.',
      examples: [
        s(
          '今天是十二月六号。',
          'Jīntiān shì shí’èr yuè liù hào.',
          'Hôm nay là ngày sáu tháng mười hai.',
        ),
        s('我二零零五年出生。', 'Wǒ èr líng líng wǔ nián chūshēng.', 'Tôi sinh năm 2005.'),
      ],
    },
    sentences: [
      s('今天几月几号？', 'Jīntiān jǐ yuè jǐ hào?', 'Hôm nay ngày mấy tháng mấy?'),
      s('今天星期天。', 'Jīntiān xīngqītiān.', 'Hôm nay là chủ nhật.'),
      s('周末我在家休息。', 'Zhōumò wǒ zài jiā xiūxi.', 'Cuối tuần tôi nghỉ ở nhà.'),
      s('明年我去中国。', 'Míngnián wǒ qù Zhōngguó.', 'Sang năm tôi đi Trung Quốc.'),
    ],
  },
  {
    id: 'thoi-quen-lua-chon',
    title: 'Thói quen và lựa chọn',
    intro: 'Nói mình thường làm gì, và chọn giữa hai điều.',
    words: [
      w('每天', 'měitiān', 'mỗi ngày'),
      w('一般', 'yìbān', 'thường; nói chung'),
      w('有时候', 'yǒu shíhou', 'đôi khi'),
      w('经常', 'jīngcháng', 'thường xuyên'),
      w('咖啡', 'kāfēi', 'cà phê'),
      w('习惯', 'xíguàn', 'thói quen; quen'),
    ],
    grammar: {
      title: '还是 / 或者 và …的时候',
      body: '还是 dùng trong câu hỏi lựa chọn: 喝茶还是喝咖啡？ 或者 dùng trong câu kể: 喝茶或者喝水都可以. “…的时候” nghĩa là “khi…”, đặt ở đầu vế câu.',
      examples: [
        s('你喝茶还是喝咖啡？', 'Nǐ hē chá háishi hē kāfēi?', 'Bạn uống trà hay cà phê?'),
        s(
          '吃饭的时候不看手机。',
          'Chīfàn de shíhou bú kàn shǒujī.',
          'Khi ăn cơm thì không xem điện thoại.',
        ),
      ],
    },
    sentences: [
      s('我每天七点起床。', 'Wǒ měitiān qī diǎn qǐchuáng.', 'Mỗi ngày tôi dậy lúc bảy giờ.'),
      s('我一般在家吃早饭。', 'Wǒ yìbān zài jiā chī zǎofàn.', 'Thường thì tôi ăn sáng ở nhà.'),
      s('我有时候喝咖啡。', 'Wǒ yǒu shíhou hē kāfēi.', 'Đôi khi tôi uống cà phê.'),
      s('我经常听中文歌。', 'Wǒ jīngcháng tīng Zhōngwén gē.', 'Tôi thường nghe nhạc tiếng Trung.'),
    ],
  },
  {
    id: 'mau-sac-kich-co',
    title: 'Màu sắc và kích cỡ',
    intro: 'Miêu tả quần áo: màu gì, to hay nhỏ.',
    words: [
      w('颜色', 'yánsè', 'màu sắc'),
      w('红', 'hóng', 'đỏ'),
      w('黑', 'hēi', 'đen'),
      w('蓝', 'lán', 'xanh lam'),
      w('鞋', 'xié', 'giày'),
      w('裤子', 'kùzi', 'quần'),
    ],
    grammar: {
      title: '有点儿 và 很',
      body: '很 chỉ mức độ trung tính hoặc khen: 很好. 有点儿 đứng trước tính từ và thường mang ý chê, không hài lòng: 有点儿贵, 有点儿大. Không nói 有点儿 trước điều tốt.',
      examples: [
        s('这条裤子有点儿大。', 'Zhè tiáo kùzi yǒudiǎnr dà.', 'Chiếc quần này hơi rộng.'),
        s('这双鞋很漂亮。', 'Zhè shuāng xié hěn piàoliang.', 'Đôi giày này rất đẹp.'),
      ],
    },
    sentences: [
      s('你喜欢什么颜色？', 'Nǐ xǐhuan shénme yánsè?', 'Bạn thích màu gì?'),
      s('我喜欢红色的衣服。', 'Wǒ xǐhuan hóngsè de yīfu.', 'Tôi thích quần áo màu đỏ.'),
      s('他有一双黑鞋。', 'Tā yǒu yì shuāng hēi xié.', 'Anh ấy có một đôi giày đen.'),
      s('这件蓝衣服有点儿贵。', 'Zhè jiàn lán yīfu yǒudiǎnr guì.', 'Cái áo xanh này hơi đắt.'),
    ],
  },
  {
    id: 'luong-tu-chi-dinh',
    title: 'Lượng từ và chỉ định',
    intro: 'Đếm đồ vật: một đôi, một tờ, một cây.',
    words: [
      w('双', 'shuāng', 'đôi (lượng từ)'),
      w('张', 'zhāng', 'tờ; tấm (lượng từ)'),
      w('支', 'zhī', 'cây (bút)'),
      w('笔', 'bǐ', 'bút'),
      w('票', 'piào', 'vé'),
      w('瓶', 'píng', 'chai; bình'),
    ],
    grammar: {
      title: '这 / 那 / 哪 + số từ + lượng từ + danh từ',
      body: 'Giữa chỉ từ và danh từ cần lượng từ: 这支笔, 那张票, 哪双鞋. Khi có số: 这两支笔. Mỗi loại đồ vật đi với lượng từ riêng nên học theo cụm.',
      examples: [
        s('这支笔很好。', 'Zhè zhī bǐ hěn hǎo.', 'Cây bút này rất tốt.'),
        s('我要两张票。', 'Wǒ yào liǎng zhāng piào.', 'Tôi cần hai vé.'),
        s('你要哪双鞋？', 'Nǐ yào nǎ shuāng xié?', 'Bạn lấy đôi giày nào?'),
      ],
    },
    sentences: [
      s('我有三支笔。', 'Wǒ yǒu sān zhī bǐ.', 'Tôi có ba cây bút.'),
      s('那张票是你的吗？', 'Nà zhāng piào shì nǐ de ma?', 'Tờ vé đó là của bạn à?'),
      s('我想买一瓶水。', 'Wǒ xiǎng mǎi yì píng shuǐ.', 'Tôi muốn mua một chai nước.'),
      s('这双鞋是我的。', 'Zhè shuāng xié shì wǒ de.', 'Đôi giày này là của tôi.'),
    ],
  },
  {
    id: 'tien-te-tinh-gia',
    title: 'Tiền tệ và tính giá',
    intro: 'Đọc giá tiền: 元/块, 角/毛 và tổng cộng.',
    words: [
      w('角', 'jiǎo', 'hào (văn viết)'),
      w('毛', 'máo', 'hào (khẩu ngữ)'),
      w('一共', 'yígòng', 'tổng cộng'),
      w('斤', 'jīn', 'nửa ký (500 g)'),
      w('水果', 'shuǐguǒ', 'trái cây'),
      w('香蕉', 'xiāngjiāo', 'chuối'),
    ],
    grammar: {
      title: '元 / 块, 角 / 毛 và giá theo đơn vị',
      body: 'Văn viết dùng 元, 角, 分; khẩu ngữ dùng 块, 毛. Đơn vị cuối thường được lược: 十二块五 là 12,5 tệ. Giá theo đơn vị: 五块钱一斤. Hỏi tổng: 一共多少钱？',
      examples: [
        s('香蕉五块钱一斤。', 'Xiāngjiāo wǔ kuài qián yì jīn.', 'Chuối năm tệ một cân.'),
        s('一共十二块五。', 'Yígòng shí’èr kuài wǔ.', 'Tổng cộng mười hai tệ rưỡi.'),
      ],
    },
    sentences: [
      s(
        '这些水果一共多少钱？',
        'Zhèxiē shuǐguǒ yígòng duōshao qián?',
        'Chỗ trái cây này tổng cộng bao nhiêu?',
      ),
      s('这支笔三块五毛。', 'Zhè zhī bǐ sān kuài wǔ máo.', 'Cây bút này ba tệ năm hào.'),
      s('我买两斤苹果。', 'Wǒ mǎi liǎng jīn píngguǒ.', 'Tôi mua hai cân táo.'),
      s('一元等于十角。', 'Yì yuán děngyú shí jiǎo.', 'Một tệ bằng mười hào.'),
    ],
  },
  {
    id: 'lap-dong-tu-zai',
    title: 'Thử một chút và làm lại',
    intro: 'Làm nhẹ câu nói bằng 看看, 试一下 và nói “thêm lần nữa” với 再.',
    words: [
      w('试', 'shì', 'thử'),
      w('再', 'zài', 'lại; thêm (chưa xảy ra)'),
      w('一下', 'yíxià', 'một chút'),
      w('合适', 'héshì', 'vừa vặn; phù hợp'),
      w('付钱', 'fù qián', 'trả tiền'),
    ],
    grammar: {
      title: 'Lặp động từ, V 一下 và 再 + V',
      body: 'Lặp động từ (看看, 听听) hoặc thêm 一下 làm lời nói nhẹ nhàng, thân thiện: 看一下, 试一下. 再 + động từ nói hành động sẽ lặp lại trong tương lai: 再说一遍.',
      examples: [
        s('我看看。', 'Wǒ kànkan.', 'Để tôi xem.'),
        s('请再说一遍。', 'Qǐng zài shuō yí biàn.', 'Xin nói lại một lần nữa.'),
      ],
    },
    sentences: [
      s('我可以试一下吗？', 'Wǒ kěyǐ shì yíxià ma?', 'Tôi thử một chút được không?'),
      s('这件衣服很合适。', 'Zhè jiàn yīfu hěn héshì.', 'Cái áo này rất vừa.'),
      s('你再看一下。', 'Nǐ zài kàn yíxià.', 'Bạn xem lại một chút.'),
      s('我在这里付钱。', 'Wǒ zài zhèlǐ fù qián.', 'Tôi trả tiền ở đây.'),
    ],
  },
  {
    id: 'yeu-cau-chon-mua',
    title: 'Muốn mua và hỏi có hay không',
    intro: 'Nói bạn cần gì, muốn gì và hỏi dạng “có... không”.',
    words: [
      w('需要', 'xūyào', 'cần'),
      w('打算', 'dǎsuàn', 'dự định'),
      w('决定', 'juédìng', 'quyết định'),
      w('选', 'xuǎn', 'chọn'),
      w('带', 'dài', 'mang theo'),
    ],
    grammar: {
      title: '要 / 想 và câu hỏi A 不 A',
      body: '要 nói nhu cầu hoặc muốn lấy một thứ, 想 nói mong muốn hay ý định. Câu hỏi khẳng định–phủ định: 要不要, 贵不贵, 有没有. Không dùng thêm 吗 trong câu này.',
      examples: [
        s('你要不要这个？', 'Nǐ yào bu yào zhège?', 'Bạn có lấy cái này không?'),
        s('这个贵不贵？', 'Zhège guì bu guì?', 'Cái này có đắt không?'),
      ],
    },
    sentences: [
      s('我需要一件新衣服。', 'Wǒ xūyào yí jiàn xīn yīfu.', 'Tôi cần một chiếc áo mới.'),
      s('你打算买什么？', 'Nǐ dǎsuàn mǎi shénme?', 'Bạn định mua gì?'),
      s('我决定买红的。', 'Wǒ juédìng mǎi hóng de.', 'Tôi quyết định mua cái màu đỏ.'),
      s('你带钱了没有？', 'Nǐ dài qián le méiyǒu?', 'Bạn có mang tiền không?'),
    ],
  },
  {
    id: 'phien-am',
    title: 'Phiên âm: vận mẫu, thanh mẫu, thanh điệu',
    intro: 'Nền tảng đọc pinyin: 6 vận mẫu đơn, 21 thanh mẫu, bốn thanh điệu và cách đặt dấu.',
    words: [
      w('你', 'nǐ', 'bạn'),
      w('女', 'nǚ', 'nữ; con gái'),
      w('鱼', 'yú', 'cá'),
      w('绿', 'lǜ', 'màu xanh lá'),
      w('马', 'mǎ', 'ngựa'),
    ],
    grammar: {
      title: 'Cách đọc và viết pinyin',
      body: 'Một âm tiết gồm thanh mẫu (phụ âm đầu), vận mẫu (phần còn lại) và thanh điệu. Học theo ba mục bên dưới, rồi làm bài tập nghe mặt chữ.',
      examples: [
        s('妈妈骂马。', 'Māma mà mǎ.', 'Mẹ mắng con ngựa (cùng âm ma, bốn thanh khác nhau).'),
        s('我去绿色的地方。', 'Wǒ qù lǜsè de dìfang.', 'Tôi đến nơi có màu xanh lá.'),
      ],
    },
    sentences: [
      s('你好吗？', 'Nǐ hǎo ma?', 'Bạn khỏe không?'),
      s('她是女学生。', 'Tā shì nǚ xuésheng.', 'Cô ấy là nữ sinh.'),
      s('鱼在水里。', 'Yú zài shuǐ lǐ.', 'Cá ở trong nước.'),
    ],
    guide: {
      topics: [
        {
          title: '6 vận mẫu đơn',
          points: [
            'a: miệng mở rộng, như "a" trong tiếng Việt.',
            'o: tròn môi, như "ô" kéo dài.',
            'e: môi không tròn, lưỡi lùi, gần "ơ" kéo từ phía sau họng.',
            'i: như "i"; u: tròn môi như "u".',
            'ü: đặt lưỡi như khi đọc i rồi tròn môi như u. Tiếng Việt không có âm này.',
          ],
          table: {
            head: ['Vận mẫu', 'Ví dụ có dấu', 'Chữ'],
            rows: [
              ['a', 'mā', '妈'],
              ['o', 'wǒ', '我'],
              ['e', 'hē', '喝'],
              ['i', 'nǐ', '你'],
              ['u', 'shū', '书'],
              ['ü', 'yú', '鱼'],
            ],
          },
        },
        {
          title: '21 thanh mẫu',
          points: [
            'Môi: b p m f. Đầu lưỡi: d t n l. Gốc lưỡi: g k h.',
            'Mặt lưỡi: j q x. Lưỡi cong: zh ch sh r. Đầu lưỡi răng: z c s.',
            'b / p, d / t, g / k, j / q, zh / ch, z / c khác nhau ở độ bật hơi: p t k q ch c thổi ra hơi mạnh.',
            'y và w không phải thanh mẫu: chỉ là cách viết khi âm tiết bắt đầu bằng i, u, ü (ví dụ yi, wu, yu).',
          ],
          table: {
            head: ['Nhóm', 'Thanh mẫu'],
            rows: [
              ['Môi', 'b p m f'],
              ['Đầu lưỡi', 'd t n l'],
              ['Gốc lưỡi', 'g k h'],
              ['Mặt lưỡi', 'j q x'],
              ['Lưỡi cong', 'zh ch sh r'],
              ['Đầu lưỡi răng', 'z c s'],
            ],
          },
        },
        {
          title: 'Bốn thanh điệu và cách đặt dấu',
          points: [
            'Thanh 1 ā: cao và đều. Thanh 2 á: đi lên. Thanh 3 ǎ: xuống rồi lên. Thanh 4 à: đi xuống dứt khoát. Thanh nhẹ không có dấu.',
            'Thứ tự ưu tiên đặt dấu: a, rồi o hoặc e, rồi mới đến i, u, ü. Ví dụ hǎo (a), duō (o), xiě (e).',
            'Với iu và ui, dấu đặt trên chữ cái đứng sau: liú, guì.',
            'Khi dấu đặt trên i, bỏ chấm của i: nǐ, bù.',
            'Chữ ü: sau j, q, x, y viết là u nhưng đọc là ü (ju, qu, xu, yu). Sau n, l vẫn viết ü để phân biệt: nǚ, lǜ khác nù, lù.',
          ],
          table: {
            head: ['Thanh', 'Dấu', 'Ví dụ'],
            rows: [
              ['1', 'ā', 'mā 妈'],
              ['2', 'á', 'má 麻'],
              ['3', 'ǎ', 'mǎ 马'],
              ['4', 'à', 'mà 骂'],
            ],
          },
        },
      ],
      drills: [
        {
          q: 'Vận mẫu nào KHÔNG có trong tiếng Việt và cần tròn môi như u trong khi đặt lưỡi như i?',
          options: ['a', 'o', 'ü', 'e'],
          answer: 2,
          why: 'ü là âm môi tròn, lưỡi trước.',
        },
        {
          q: 'Chọn nhóm thanh mẫu bật hơi (thổi ra hơi mạnh):',
          options: ['b d g', 'p t k', 'm n l', 'z zh j'],
          answer: 1,
          why: 'p t k (cùng q ch c) là âm bật hơi; b d g không bật hơi.',
        },
        {
          q: 'Dấu thanh trong "hao" (thanh 3) đặt trên chữ nào?',
          options: ['h', 'a', 'o', 'không cần dấu'],
          answer: 1,
          why: 'Có a thì dấu đặt trên a: hǎo.',
        },
        {
          q: 'Dấu thanh 4 trong "gui" đặt trên chữ nào?',
          options: ['g', 'u', 'i', 'cả hai'],
          answer: 1,
          why: 'Với iu/ui dấu đặt trên chữ đứng sau: guì (ui → dấu trên i).',
        },
        {
          q: 'Vì sao viết "qu" nhưng đọc như q + ü?',
          options: [
            'Vì u không bao giờ đi với q',
            'Quy tắc chính tả: sau j q x y, ü bỏ hai chấm',
            'Vì đó là thanh điệu',
            'Đây là lỗi in ấn',
          ],
          answer: 1,
          why: 'Sau j, q, x, y không có u thật nên được viết rút gọn là u.',
        },
        {
          q: 'Cách viết nào đúng cho "nữ"?',
          options: ['nu3', 'nǚ', 'nù', 'nǔ'],
          answer: 1,
          why: 'Sau n, l giữ ü để phân biệt với nu, lu: nǚ.',
        },
        {
          q: 'Chọn từ đúng thanh 2:',
          options: ['mā', 'má', 'mǎ', 'mà'],
          answer: 1,
          why: 'Thanh 2 là dấu sắc, giọng đi lên: má.',
        },
      ],
    },
  },
  {
    id: 'net-chu',
    title: 'Nét chữ cơ bản và thứ tự nét',
    intro: 'Năm nét cơ bản, nét móc và các quy tắc viết thường gặp.',
    words: [
      w('木', 'mù', 'gỗ; cây'),
      w('山', 'shān', 'núi'),
      w('火', 'huǒ', 'lửa'),
      w('中', 'zhōng', 'giữa; trong'),
      w('日', 'rì', 'mặt trời; ngày'),
    ],
    grammar: {
      title: 'Thứ tự nét',
      body: 'Viết đúng thứ tự giúp chữ cân đối và dễ nhớ. Quy tắc thường dùng: ngang trước dọc sau, trên trước dưới, trái trước phải, ngoài trước trong, vào trong rồi mới đóng khung. Có ngoại lệ; khi nghi ngờ hãy xem hoạt hình nét của chữ trong công cụ Hán tự.',
      examples: [
        s(
          '十：先写横，再写竖。',
          'Shí: xiān xiě héng, zài xiě shù.',
          'Chữ 十: viết nét ngang trước, nét sổ sau.',
        ),
        s('三：从上到下写。', 'Sān: cóng shàng dào xià xiě.', 'Chữ 三: viết từ trên xuống dưới.'),
      ],
    },
    sentences: [
      s('这是木。', 'Zhè shì mù.', 'Đây là chữ 木.'),
      s('山很高。', 'Shān hěn gāo.', 'Núi rất cao.'),
      s('今天是几月几日？', 'Jīntiān shì jǐ yuè jǐ rì?', 'Hôm nay là ngày mấy tháng mấy?'),
    ],
    guide: {
      topics: [
        {
          title: 'Năm nét cơ bản',
          points: [
            '点 (điểm): chấm nhỏ ấn xuống, như trong 火 và 六.',
            '横 (ngang): kéo từ trái sang phải, như 一.',
            '竖 (sổ): kéo từ trên xuống, như nét giữa của 十.',
            '撇 (phẩy): kéo từ phải trên xuống trái dưới, như nét đầu của 人.',
            '捺 (mác): kéo xuống rồi hất sang phải, như nét sau của 人.',
          ],
          table: {
            head: ['Nét', 'Tên', 'Ví dụ'],
            rows: [
              ['丶', '点', '六'],
              ['一', '横', '二'],
              ['丨', '竖', '十'],
              ['丿', '撇', '人'],
              ['㇏', '捺', '人'],
            ],
          },
        },
        {
          title: 'Nét móc (钩)',
          points: [
            'Nhiều nét kết thúc bằng một cái móc nhỏ: 横钩 (ngang móc, như phần 冖 ở đầu chữ 写) và 竖钩 (sổ móc, như nét giữa của 小 và 水).',
            'Móc là một phần của nét: viết liền một mạch, không nhấc bút rồi thêm.',
          ],
        },
        {
          title: 'Quy tắc thứ tự thường gặp',
          points: [
            '先横后竖: ngang trước, dọc sau (十).',
            '先上后下: trên trước, dưới sau (三).',
            '先左后右: trái trước, phải sau (川).',
            '先外后内: khung ngoài trước, bên trong sau (月).',
            '先中间后两边: giữa trước, hai bên sau (小).',
            '最后封口: nét đóng khung viết cuối cùng (日, 国).',
          ],
        },
      ],
      drills: [
        {
          q: 'Chữ 十 có hai nét. Nét nào viết trước?',
          options: ['Nét sổ', 'Nét ngang', 'Cả hai cùng lúc', 'Tùy ý'],
          answer: 1,
          why: 'Ngang trước, dọc sau.',
        },
        {
          q: 'Nét nào kéo từ phải trên xuống trái dưới?',
          options: ['横', '竖', '撇', '捺'],
          answer: 2,
          why: '撇 đi xuống về bên trái; 捺 đi xuống về bên phải.',
        },
        {
          q: 'Chữ 三 viết theo thứ tự nào?',
          options: ['Dưới lên', 'Từ trên xuống', 'Từ giữa ra', 'Từ phải sang'],
          answer: 1,
          why: 'Quy tắc trên trước dưới sau.',
        },
        {
          q: 'Chữ 人 gồm hai nét nào theo thứ tự?',
          options: ['捺 rồi 撇', '撇 rồi 捺', '横 rồi 竖', '点 rồi 横'],
          answer: 1,
          why: 'Trái trước phải sau: 撇 rồi 捺.',
        },
        {
          q: 'Trong chữ 日, nét nào viết sau cùng?',
          options: ['Nét ngang giữa', 'Nét sổ trái', 'Nét ngang đáy đóng khung', 'Nét ngang trên'],
          answer: 2,
          why: 'Đóng khung viết cuối.',
        },
        {
          q: 'Chữ 六 có chấm ở đầu. Chấm đó gọi là nét gì?',
          options: ['点', '撇', '横', '竖'],
          answer: 0,
          why: '点 là nét chấm.',
        },
      ],
    },
  },
  {
    id: 'bien-dieu',
    title: 'Biến điệu: thanh 3, 一 và 不',
    intro: 'Phân biệt pinyin ghi trong từ điển với cách đọc thực tế khi nói.',
    words: [
      w('很好', 'hěn hǎo', 'rất tốt'),
      w('手表', 'shǒubiǎo', 'đồng hồ đeo tay'),
      w('一个', 'yí ge', 'một cái'),
      w('不是', 'búshì', 'không phải'),
      w('一天', 'yì tiān', 'một ngày'),
      w('不要', 'búyào', 'không cần'),
    ],
    grammar: {
      title: 'Quy tắc biến điệu',
      body: 'Từ điển ghi thanh gốc của từng chữ; khi nói, thanh điệu có thể đổi theo chữ đứng sau. Quy tắc: hai thanh 3 liền nhau thì chữ đầu đọc thanh 2; thanh 3 trước thanh khác chỉ đọc nửa thanh. 一 là thanh 1 khi đọc riêng; trước thanh 4 đọc yí, trước thanh 1, 2, 3 đọc yì. 不 là bù, trước thanh 4 đọc bú. Sách giáo trình thường ghi luôn thanh đã biến (yí ge, búshì), còn thanh 3 + 3 vẫn ghi nguyên (nǐ hǎo) dù nói là ní hǎo.',
      examples: [
        s('你好！', 'Nǐ hǎo! (nói: ní hǎo)', 'Xin chào! Hai thanh 3, chữ đầu đọc thanh 2.'),
        s(
          '我不是学生。',
          'Wǒ búshì xuésheng.',
          'Tôi không phải học sinh. 不 trước thanh 4 đọc bú.',
        ),
      ],
    },
    sentences: [
      s(
        '我很好。',
        'Wǒ hěn hǎo. (nói: wó hén hǎo)',
        'Tôi rất tốt. Chuỗi nhiều thanh 3 biến thành 2 ở các chữ trước.',
      ),
      s('我有一个手表。', 'Wǒ yǒu yí ge shǒubiǎo.', 'Tôi có một chiếc đồng hồ.'),
      s('这一天很忙。', 'Zhè yì tiān hěn máng.', 'Ngày hôm nay rất bận.'),
      s('我不要茶。', 'Wǒ búyào chá.', 'Tôi không cần trà.'),
    ],
    guide: {
      topics: [
        {
          title: 'Hai thanh 3 liền nhau',
          points: [
            'Hai thanh 3 đứng cạnh nhau: chữ đầu đọc thành thanh 2. 你好 viết nǐ hǎo, nói ní hǎo.',
            'Từ điển và pinyin chuẩn vẫn ghi thanh gốc 3; chỉ khi học nói mới chú ý đổi.',
            'Thanh 3 đứng trước thanh 1, 2, 4 hoặc thanh nhẹ chỉ đọc nửa thanh 3 (xuống thấp, không lên lại): 老师 lǎoshī, 我们 wǒmen.',
          ],
        },
        {
          title: '一 đổi thanh',
          points: [
            'Đọc riêng, đếm số, số thứ tự: yī (一, 第一).',
            'Trước thanh 4: đọc yí (一个 yí ge, 一样 yíyàng).',
            'Trước thanh 1, 2, 3: đọc yì (一天 yì tiān, 一年 yì nián, 一起 yìqǐ).',
          ],
          table: {
            head: ['Sau 一', 'Đọc', 'Ví dụ'],
            rows: [
              ['Thanh 4', 'yí', '一个 yí ge'],
              ['Thanh 1', 'yì', '一天 yì tiān'],
              ['Thanh 2', 'yì', '一年 yì nián'],
              ['Thanh 3', 'yì', '一起 yìqǐ'],
            ],
          },
        },
        {
          title: '不 đổi thanh',
          points: [
            'Gốc là bù. Trước thanh 4 đọc bú: 不是 búshì, 不要 búyào.',
            'Trước thanh 1, 2, 3 vẫn đọc bù: 不吃 bù chī, 不来 bù lái, 不好 bù hǎo.',
          ],
        },
      ],
      drills: [
        {
          q: 'Nói "你好" tự nhiên, chữ 你 đọc thanh mấy?',
          options: ['Thanh 1', 'Thanh 2', 'Thanh 3', 'Thanh 4'],
          answer: 1,
          why: 'Hai thanh 3 liền nhau: chữ đầu thành thanh 2.',
        },
        {
          q: '"一个" đọc như thế nào?',
          options: ['yī ge', 'yí ge', 'yì ge', 'yǐ ge'],
          answer: 1,
          why: '个 là thanh 4 nên 一 đọc yí.',
        },
        {
          q: '"一天" đọc như thế nào?',
          options: ['yī tiān', 'yí tiān', 'yì tiān', 'yǐ tiān'],
          answer: 2,
          why: '天 là thanh 1 nên 一 đọc yì.',
        },
        {
          q: '"不是" đọc như thế nào?',
          options: ['bù shì', 'bú shì', 'bǔ shì', 'bū shì'],
          answer: 1,
          why: '是 là thanh 4 nên 不 đọc bú.',
        },
        {
          q: '"不好" đọc như thế nào?',
          options: ['bú hǎo', 'bù hǎo', 'bǔ hǎo', 'bū hǎo'],
          answer: 1,
          why: '好 là thanh 3 nên 不 vẫn là bù.',
        },
        {
          q: 'Pinyin trong từ điển ghi 你好 là nǐ hǎo. Điều gì đúng?',
          options: [
            'Từ điển sai',
            'Từ điển ghi thanh gốc, khi nói chữ đầu thành thanh 2',
            'Phải viết ní hǎo trong mọi sách',
            'Khi nói cả hai chữ đều thanh 3',
          ],
          answer: 1,
          why: 'Phân biệt pinyin gốc và cách đọc thực tế.',
        },
      ],
    },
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
 * The curriculum reference is the owner-provided textbook (see curriculum.ts), not an exam syllabus.
 * No exhaustive vocabulary coverage of that textbook is claimed.
 */
export const CURRICULUM_SOURCE = {
  kind: 'learning-reference' as const,
  claimsExhaustiveVocabulary: false,
};
