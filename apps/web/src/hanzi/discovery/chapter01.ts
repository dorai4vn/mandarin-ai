/**
 * R1-B VISUAL PREVIEW data — chapter 01 "Thiên địa" (天 地 日 月).
 * Source of truth for content: docs/R1_A1_CONTENT_PACKAGE_天地日月.md (+ docs/R1_A1_SOURCES_天地日月.md,
 * register numbers in `reg`). EVERYTHING here is a CANDIDATE awaiting owner visual/content approval:
 * 14 Commons SVGs are PRIVATE review artifacts (docs/artifacts/r1a1-staging/, NOT in public/; SHA-256 in MANIFEST.txt; licences in LICENSES.md, none approved), none visually QC'd, and no glyph is drawn or generated
 * by the app. Stops whose glyph is a Unicode character (dictionary variants, modern) are rendered
 * as text in the app font; all other stops show an honest "image not loaded" tile with the source link.
 */
import { PRIVATE_BASE } from './privateAssets';

export type StopTag = 'redraw' | 'dict' | 'uncertain' | 'candidate' | 'font-pending' | 'private';

export interface DiscoveryStop {
  label: string;
  caption: string;
  /** Source note shown verbatim to the reviewer. */
  source: string;
  reg?: string;
  url?: string;
  /** Unicode text to render in the app font (dictionary variants, modern). Absent = image not loaded. */
  text?: string;
  /** Same-origin path of a reviewed/shipped SVG (public/hanzi-discovery/). See public/hanzi-discovery/MANIFEST.txt. */
  asset?: string;
  /** Asset is a PRIVATE review artifact (licence unconfirmed): never in public/, shown only when a reviewer harness serves it. */
  private?: boolean;
  /** Code point, metadata only (never the visible glyph). Marks a dictionary variant drawn with the bundled variant font. */
  codepoint?: string;
  tags: StopTag[];
}

export interface DiscoveryChar {
  glyph: string;
  pinyin: string;
  meaning: string;
  story: string;
  storySource: string;
  /** Neutral reading note shown under the timeline when the data warrants it. */
  caution?: string;
  /** Separate illustration layer (existing mnemonic art, NOT historical evidence). Absent = none relevant. */
  art?: { src: string; alt: string; note: string };
  stops: [DiscoveryStop, DiscoveryStop, DiscoveryStop, DiscoveryStop, DiscoveryStop];
}

const C = 'https://commons.wikimedia.org/wiki/File:';
const MOE = 'https://dict.variants.moe.edu.tw/dictView.jsp?ID=';
const MODERN: DiscoveryStop = {
  label: 'Hiện đại',
  caption: 'Chữ chuẩn ngày nay.',
  source: 'Phông app (Noto Sans SC). Giấy phép phông cần ghi trong danh sách kiểm phát hành.',
  text: '',
  tags: [],
};
const modern = (g: string): DiscoveryStop => ({ ...MODERN, text: g });

export const CHAPTER_01 = {
  id: 'thien-dia',
  title: 'Thiên địa',
  lead: 'Trời, đất, mặt trời, mặt trăng — bốn chữ mở đầu.',
  chars: [
    {
      glyph: '天',
      pinyin: 'tiān',
      meaning: 'trời, bầu trời',
      story:
        'Theo CUHK, 天 thời cổ vẽ một người đứng thẳng, nhìn chính diện, phần đầu được làm nổi bật. Từ “đầu người” nghĩa mở rộng thành “bên trên”, rồi “bầu trời”. Nét ở phần đầu về sau được giản hoá. Đây là một cách giải thích; học giả vẫn còn tranh luận, nên đừng xem là kết luận cuối cùng.',
      storySource: 'CUHK, mục 天',
      caution:
        'Các dạng dưới đây là mẫu độc lập, không phải chuỗi sinh ra nhau. Dạng 兲 là biến thể có ghi trong từ điển (không phải hiện vật có niên đại); 䒶 là phương án phụ, chưa dùng.',
      art: {
        src: '/mnemonic-candidates/tian-sky.webp',
        alt: 'Tranh minh hoạ bầu trời',
        note: 'Tranh gợi nhớ HSK sẵn có (ứng viên, chưa duyệt) — minh hoạ, không phải bằng chứng lịch sử.',
      },
      stops: [
        {
          label: 'Giáp cốt',
          caption: 'Dạng giáp cốt (Sinica 乙6390). Niên đại Thương hay Chu chưa chắc: tệp tự mâu thuẫn, nên không ghi thời kỳ.',
          source:
            'Sinica 41.E045 乙6390 合22103 午組 · PD (người tải). Chú thích tệp ghi Chu, mô tả ghi Thương — mâu thuẫn; ngay cả nhãn “午組” cũng chưa kiểm độc lập. Không dùng niên đại trong nhãn.',
          reg: '#1',
          url: `${C}天-oracle.svg`,
          tags: ['candidate', 'uncertain'],
        },
        {
          label: 'Kim văn cuối Thương',
          caption: 'Dạng đúc trên chiếc rượu đồng 天父辛卣, cuối thời Thương.',
          source: 'Sinica 31.E038 · CC0/PD · giai đoạn rộng, không có ngày chính xác.',
          reg: '#2',
          url: `${C}天-bronze-shang.svg`,
          tags: ['candidate'],
        },
        {
          label: '兲 — dạng trong từ điển',
          caption: 'Biến thể được 四聲篇海 ghi nhận; không phải hiện vật có niên đại.',
          source:
            'Từ điển biến thể MOE (ID -9213 / 9213, mục 天 A00849). R1-A6: đã mở trang, nhưng danh sách biến thể nạp động nên CHƯA xác nhận được 兲 hay 䒶 từ HTML; 四聲篇海 là lời của chủ dự án. Hiển thị bằng phông Noto Sans CJK TC (bản con, OFL), không chép ảnh MOE. Thay cho dạng triện 天-seal (giấy phép Sears chưa rõ, giữ riêng tư).',
          reg: '#20',
          url: `${MOE}-9213&la=1`,
          text: '兲',
          codepoint: 'U+5172',
          tags: ['dict'],
        },
        {
          label: 'Lệ thư Đông Hán',
          caption: 'Dạng lệ thư thời Đông Hán (25–220), vẽ lại từ tư liệu Sinica.',
          source: 'Ian Remsen, 2024-05-08 · CC0 · vẽ tay lại từ Sinica.',
          reg: '#15',
          url: `${C}天-clerical-han.svg`,
          tags: ['candidate', 'redraw'],
        },
        modern('天'),
      ],
    },
    {
      glyph: '地',
      pinyin: 'dì',
      meaning: 'đất, mặt đất',
      story:
        '地 là chữ hình thanh: bộ 土 (đất) chỉ nghĩa, 也 chỉ âm — theo phân tích của Thuyết văn như CUHK nêu. Nó đứng đối với 天: trời trên, đất dưới. Đừng kể 地 như một bức tranh vẽ mặt đất. Trong lịch sử còn có những dạng riêng như 埊 (gắn với thời Võ Tắc Thiên: núi, nước, đất), được từ điển ghi nhận.',
      storySource: 'CUHK, mục 地; từ điển biến thể MOE',
      caution:
        'Phân biệt thời điểm một dạng được ghi nhận với thời điểm nó được tạo ra. 坔 được 正字通 coi là dạng viết tắt của 埊 — không khẳng định phái sinh theo dòng thời gian.',
      stops: [
        {
          label: 'Kim văn cuối Tây Chu',
          caption: 'Dạng đúc trên đồ đồng 㝬簋, cuối Tây Chu (theo metadata).',
          source:
            'Sinica 34.E059 · PD, nguồn Sinica CC0 · Wargaz 2018-04-18. CUHK không liệt kê ví dụ kim văn cho 地; cần xác nhận độc lập.',
          reg: '#4',
          url: `${C}地-bronze.svg`,
          tags: ['candidate', 'uncertain'],
        },
        {
          label: 'Triện (Thuyết văn)',
          caption: 'Dạng triện kiểu Thuyết văn, do người sau vẽ lại.',
          source: 'Sears S10133 · Sinica 27.5730 · không có niên đại hiện vật.',
          reg: '#5',
          url: `${C}地-seal.svg`,
          tags: ['candidate', 'redraw'],
        },
        {
          label: '埊 — thời Võ Tắc Thiên',
          caption: 'Biến thể ghi nhận gắn với thời Võ Tắc Thiên: núi, nước, đất.',
          source:
            'MOE A00742-002 (ID 7597, tiêu đề trang: 埊 (地)): 集韻 và 類篇 ghi “唐武后作”; 玉篇 và 四聲篇海 gọi là “古地字” — hai ghi nhận không khớp, không suy ra niên đại tạo chữ. Mở lại R1-A6. Hiển thị bằng phông Noto Sans CJK TC (bản con, OFL), không chép ảnh MOE.',
          reg: '#18',
          url: `${MOE}7597&la=0`,
          text: '埊',
          codepoint: 'U+57CA',
          tags: ['dict'],
        },
        {
          label: '坔 — dạng trong từ điển',
          caption: 'Biến thể được bàn trong 廣韻, 集韻, 正字通.',
          source:
            'MOE A00742-001 (ID 7596, tiêu đề trang: 坔 (地)): 正字通 “同地 … 按即埊之省”; 廣韻 và 集韻 cũng bàn tới. Mở lại R1-A6. Hiển thị bằng phông Noto Sans CJK TC (bản con, OFL).',
          reg: '#19',
          url: `${MOE}7596`,
          text: '坔',
          codepoint: 'U+5754',
          tags: ['dict'],
        },
        modern('地'),
      ],
    },
    {
      glyph: '日',
      pinyin: 'rì',
      meaning: 'mặt trời, ngày',
      story:
        '日 vẽ lại mặt trời. Khi khắc lên xương hay đồng, hình tròn có thể trở nên tròn hoặc hơi góc cạnh vì dễ khắc. Nét ở giữa giúp phân biệt với một ô khung rỗng. Từ “mặt trời”, nghĩa mở rộng thành “ngày”.',
      storySource: 'CUHK, mục 日',
      caution:
        'Dự phòng (chưa chọn): 日-bigseal (Liushutong, niên đại không rõ, #12). 日-silk đã xem lại (R1-A6): không có tham chiếu hiện vật, không dùng. Dạng biến thể từ điển cho 日 chưa kiểm được nên chưa bổ sung.',
      art: {
        src: '/mnemonic-candidates/ri-sun.webp',
        alt: 'Tranh minh hoạ mặt trời',
        note: 'Tranh gợi nhớ HSK sẵn có (ứng viên, chưa duyệt) — minh hoạ, không phải bằng chứng lịch sử.',
      },
      stops: [
        {
          label: 'Giáp cốt',
          caption: 'Dạng khắc trên giáp cốt thời Thương.',
          source: 'Sinica 42.ED48 鐵180.2 合5216 · CC0.',
          reg: '#6',
          url: `${C}日-oracle.svg`,
          tags: ['candidate'],
        },
        {
          label: 'Kim văn giữa Tây Chu',
          caption: 'Dạng đúc trên 師虎簋, giữa Tây Chu.',
          source: 'Sinica 32.EE8F · Sears b09941 · CC0 (trang). Cần kiểm khớp tệp–tham chiếu.',
          reg: '#7',
          url: `${C}日-bronze.svg`,
          tags: ['candidate', 'uncertain'],
        },
        {
          label: 'Triện (Thuyết văn)',
          caption: 'Dạng triện theo Thuyết văn, mẫu truyền lại.',
          source: 'Sinica 27.65E5 · Sears s04780 · không phải hiện vật Tần có niên đại.',
          reg: '#8',
          url: `${C}日-seal.svg`,
          tags: ['candidate', 'redraw'],
        },
        {
          label: 'Lệ thư kiểu Thanh',
          caption: 'Dạng lệ thư theo phong cách đời Thanh, vẽ lại.',
          source:
            'Lee Sau Dan (theo lịch sử tệp) · PD khai báo · hiện vật không rõ, không suy ra niên đại.',
          reg: '#13',
          url: `${C}Character_Ri4_Cler.svg`,
          tags: ['candidate', 'redraw'],
        },
        modern('日'),
      ],
    },
    {
      glyph: '月',
      pinyin: 'yuè',
      meaning: 'mặt trăng, tháng',
      story:
        '月 lấy hình trăng lưỡi liềm hoặc bán nguyệt. Trăng tròn rồi khuyết theo chu kỳ, nên chữ còn chỉ “tháng”. Ở dạng cổ, 月 và 夕 (buổi tối) có thể trông gần nhau; sự phân biệt rõ ràng đến muộn hơn. Vì vậy, đừng vội đọc các dạng cổ bên dưới như một chuỗi tiến hoá.',
      storySource: 'CUHK, mục 月',
      caution:
        'Hai dạng giáp cốt cùng thời Thương: thứ tự giữa chúng không được ngụ ý. Dạng Sở là điểm yếu nhất — nếu không xác nhận được hiện vật thì thay hoặc bỏ.',
      art: {
        src: '/mnemonic-candidates/yue-moon.webp',
        alt: 'Tranh minh hoạ mặt trăng',
        note: 'Tranh gợi nhớ HSK sẵn có (ứng viên, chưa duyệt) — minh hoạ, không phải bằng chứng lịch sử.',
      },
      stops: [
        {
          label: 'Giáp cốt (歷組)',
          caption: 'Dạng khắc trên giáp cốt thời Thương, nhóm 歷.',
          source: 'Sinica 42.EEB0 簠天1 合33694 · CC0.',
          reg: '#9',
          url: `${C}月-oracle.svg`,
          tags: ['candidate'],
        },
        {
          label: 'Giáp cốt (賓組)',
          caption: 'Một dạng giáp cốt thời Thương khác, nhóm 賓.',
          source:
            'Wargaz 2018-08-30 · Sinica 42.EEB0 乙6819 合4611 · CC0/PD. Cùng mã Sinica với #9 nhưng tham chiếu khác — đối chiếu khi duyệt.',
          reg: '#16',
          url: `${C}月-oracle-2.svg`,
          tags: ['candidate'],
        },
        {
          label: 'Dạng Sở (lụa/giản)',
          caption: 'Dạng chữ cổ vùng Sở, từ nhóm lụa/thẻ tre.',
          source:
            'Thẻ public-domain ancient-script. Hiện vật và người đóng góp chưa xác nhận; không ghi niên đại chính xác.',
          reg: '#17',
          url: `${C}月-silk.svg`,
          tags: ['candidate', 'uncertain'],
        },
        {
          label: 'Lệ thư kiểu Thanh',
          caption: 'Dạng lệ thư theo phong cách đời Thanh, vẽ lại.',
          source: 'Lee Sau Dan (theo lịch sử tệp) · PD khai báo · hiện vật không rõ.',
          reg: '#14',
          url: `${C}Character_Yue4_Cler.svg`,
          tags: ['candidate', 'redraw'],
        },
        modern('月'),
      ],
    },
  ] as DiscoveryChar[],
};

/**
 * R1-A4: chapter-01 SVGs are PRIVATE review artifacts (docs/artifacts/r1a1-staging/, bytes unmodified, SHA-256 in
 * MANIFEST.txt). Per-file licences are unresolved (LICENSES.md), so they were REMOVED from public/ and are only
 * fulfilled by the reviewer harness at PRIVATE_BASE. Keyed by Commons file name.
 */
const PB = PRIVATE_BASE;
const LOCAL_ASSETS: Record<string, string> = {
  '天-oracle.svg': PB + 'tian-oracle.svg',
  '天-bronze-shang.svg': PB + 'tian-bronze-shang.svg',
  '天-seal.svg': PB + 'tian-seal.svg',
  '天-clerical-han.svg': PB + 'tian-clerical-han.svg',
  '地-bronze.svg': PB + 'di-bronze.svg',
  '地-seal.svg': PB + 'di-seal.svg',
  '日-oracle.svg': PB + 'ri-oracle.svg',
  '日-bronze.svg': PB + 'ri-bronze.svg',
  '日-seal.svg': PB + 'ri-seal.svg',
  'Character_Ri4_Cler.svg': PB + 'ri-clerical-qing.svg',
  '月-oracle.svg': PB + 'yue-oracle.svg',
  '月-oracle-2.svg': PB + 'yue-oracle-2.svg',
  '月-silk.svg': PB + 'yue-silk.svg',
  'Character_Yue4_Cler.svg': PB + 'yue-clerical-qing.svg',
};
/**
 * R1-A5 ACTIVATED (public, normal runtime): only files whose Commons page (opened via the Commons API on 2026-12-04)
 * carries an explicit PD/CC0 release by the uploader, whose local bytes' SHA-1 equals the Commons-reported SHA-1, and
 * which do not depend on a Sears permission. Served as strict-allow-list DERIVED copies (public/hanzi-discovery/,
 * hashes in MANIFEST.txt); original bytes stay in docs/artifacts/r1a1-staging/. Still candidates pending owner visual approval.
 */
const PUBLIC_BASE = '/hanzi-discovery/';
export const ACTIVATED_ASSETS: Record<string, string> = {
  '天-oracle.svg': PUBLIC_BASE + 'tian-oracle.svg',
  '天-bronze-shang.svg': PUBLIC_BASE + 'tian-bronze-shang.svg',
  '天-clerical-han.svg': PUBLIC_BASE + 'tian-clerical-han.svg',
  '地-bronze.svg': PUBLIC_BASE + 'di-bronze.svg',
  '日-oracle.svg': PUBLIC_BASE + 'ri-oracle.svg',
  '月-oracle.svg': PUBLIC_BASE + 'yue-oracle.svg',
  '月-oracle-2.svg': PUBLIC_BASE + 'yue-oracle-2.svg',
};
for (const ch of CHAPTER_01.chars) {
  for (const st of ch.stops) {
    const f = st.url?.startsWith(C) ? decodeURIComponent(st.url.slice(C.length)) : undefined;
    if (f && ACTIVATED_ASSETS[f]) {
      st.asset = ACTIVATED_ASSETS[f];
    } else if (f && LOCAL_ASSETS[f]) {
      st.asset = LOCAL_ASSETS[f];
      st.private = true;
      if (!st.tags.includes('private')) st.tags.push('private');
    }
  }
}

export const TAG_LABEL: Record<StopTag, string> = {
  candidate: 'Ứng viên · hình chưa duyệt',
  redraw: 'Vẽ lại',
  dict: 'Biến thể có ghi trong từ điển',
  uncertain: 'Giai đoạn/nguồn chưa chắc',
  'font-pending': 'Cần kiểm phông',
  private: 'Tệp riêng · chưa phục vụ công khai',
};

export const RELEASE_CHECKLIST = [
  'Chủ dự án duyệt hình thực tế (chưa ai xem SVG) trước khi tích hợp.',
  'Quyền: 7 SVG công khai chỉ dựa trên tuyên bố PD/CC0 của người tải bản vẽ lại; chưa xác nhận quyền của dữ liệu gốc (Sinica/Sears) — chưa coi là đã thông qua.',
  'Tải byte asset được chọn trong bước được phép; SHA-256 chỉ cho asset ship.',
  'Giấy phép từng tệp (Sears và Sinica CC0 tách riêng); xác nhận tác giả gốc khi kiểm được.',
  'Làm rõ: 天 #1 Thương/Chu; 地 #4 Sinica 34.E059; 日 #7 tệp–tham chiếu; 月 #17 hiện vật; 月 #9/#16 tham chiếu.',
  'MOE 7597=埊, 7596=坔 đã xác nhận qua tiêu đề trang (R1-A6); 兲/䒶 trên ID -9213 chưa xác nhận được; phông bản con Noto Sans CJK TC (OFL) đã kiểm cmap 埊 坔 兲 䒶.',
  'Chủ dự án duyệt nội dung tiếng Việt; đọc tài liệu học thuật gốc.',
];
