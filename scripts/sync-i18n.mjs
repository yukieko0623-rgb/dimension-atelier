import {createRequire} from "node:module";
import assert from "node:assert/strict";
import {catalog, json, write} from "./project.mjs";
const require = createRequire(import.meta.url);
const sourceLabels = require("../src/i18n/catalog-source.js");
const styles = catalog(), roles=json("src/data/roles.official.json"), pools=json("src/data/pools.json");
const source = sourceLabels(styles,roles,pools,json("src/data/director-details.json"));
const ui=json("src/i18n/ui/zh-CN.json");
// Display terminology only. Compiler strings and backup keys stay unchanged.
const englishLabels = {
  "桌对面平视近摄": "Eye-level close-up from across the table",
  "杯子与脸部集中构图": "Focus on the cup and face",
  "双手捧杯看向镜头": "Hold a cup in both hands and look at the camera",
  "天窗强白逆光": "Intense white backlight from a skylight",
  "大脸与上半身特写": "Upper-body close-up with the face filling the frame",
  "清冷平静微表情": "Subtle, cool composure",
  "手指轻搭在颊侧": "Rest fingertips lightly against the cheek",
  "侧前方轻俯拍": "Three-quarter view from slightly above",
  "人物与书架、桌面形成多层构图": "Layer the tabletop, figure and bookshelves in depth",
  "翻阅书籍或行程本": "Leaf through a book or travel planner",
  "深夜蓝紫卧室与玩偶书架": "Midnight bedroom in blue and violet with plush toys on a bookshelf",
  "清冷静谧的电子日常": "Quiet evening in the cool glow of a screen",
  "侧前方平视": "Eye-level three-quarter view",
  "前后玫瑰花枝包围式肖像": "Portrait with roses in the foreground and background",
  "玻璃感圆眼轻微惊讶": "Round, glassy eyes widened in surprise",
  "锐影色块·独立动画": "Indie Animation · Crisp Cel-shading",
  "粉棕祭坛·桌搭收藏系": "Pastel Fan Collection Desk",
  "电影光影半厚涂": "Cinematic Light · Semi-impasto",
  "墨水撑伞·斑驳碎光古风": "Parasol on Inky Water",
  "甜品瓷盘·俯拍美食拟人": "Dessert Couture · Overhead View",
  "黑底琉璃·霜花故障标本": "Frosted Crystal Specimen",
  "角色周边与手机挂件摄影": "Character Merchandise Photography",
  "冷影晴光·次元临场感": "Cool Shadows & Sunlight · 2.5D",
  "树影街拍猫耳机能": "Cat-Ear Techwear in Dappled Light",
  "蓝黑棋盘·甜酷平涂": "Blue & Black Gothic Pop",
  "冷银地雷 · 金属饰品肖像": "Silver Jirai-kei Portrait",
  "紫晶星瞳 · 荧光宝石肖像": "Amethyst Starry Eyes",
  "贴纸图鉴少女拼贴": "Sticker Collage Lookbook",
  "医护哥特贴纸平面": "Medical Gothic Stickers",
  "80年代黑胶唱片封面": "80s City Pop Vinyl Cover",
  "现实融合型Q版·次元街拍": "Chibi Street Snap · Live Action",
  "复古都市鱼眼半厚涂": "Retro Urban Fisheye · Semi-impasto",
  "晴空棱光·都市幻片（原海风棱光）": "Urban & Seaside Prism Cinema",
  "暗面冷霓·硬边陪伴摄影": "Neon Shadows · Cel-shading",
  "冷灰锐影·质感原画": "Textured Cel-shading",
  "无描边奶油Q版头像": "Cream Paper Chibi Portrait",
  "蕾丝心框肖像": "Lace Heart Portrait",
  "花语·原生手绘版": "Floral Ink Drawings",
  "红蓝撕纸漫画分区背景": "Red and blue torn-paper comic panels",
  "废弃温室里有褪色木架、细铅窗格与一丛休眠的蔷薇。": "Abandoned greenhouse, faded shelves, leaded glass and dormant roses",
  "暮色中的果园小径穿过低矮的拱门，远处有安静的树影。": "Orchard path through a low arch at dusk, trees in the distance",
  "旧唱片店中，弧形唱片箱、试听柜和矮凳沿墙排列。": "Record shop with curved bins, a listening booth and stools",
  "露天周末杂货摊上，折叠货架、帆布篷和木箱分出层次。": "Weekend market stall with racks, a canvas awning and crates",
  "夜间起居室里摆着条纹软椅、矮茶几和层叠书册，窗外露出月牙。": "Moonlit lounge with a striped chair, low table and stacks of books",
  "玫瑰海滨步道·米朵实测": "Rose promenade by the sea · Mido test",
  "樱花复古车站·米朵实测": "Retro cherry blossom station · Mido test",
  "微微侧首倾听，肩膀放松，一只手停在身前。": "Listen with head tilted, shoulders relaxed and one hand in front",
  "低头凝视近旁一处细节，手指轻轻并拢。": "Look down at a nearby detail, fingers gently together",
  "侧身坐下，一手轻托下巴，另一只手自然留在身前。": "Sit sideways, one hand under chin, the other in front",
  "身体微倾，一手抬至视线附近，视线追随指尖。": "Lean forward, raise a hand and follow the fingertips with the eyes",
  "两人围绕该场景自然互动，按道具分配动作": "Natural interaction for two, with actions based on props",
  "地雷系 / 甜酷街头装": "Jirai-kei / sweet punk streetwear",
  "天使恶魔主题街头装（保留原设头饰）": "Angel and devil streetwear with original headwear",
  "纵向画幅，人物居中略偏左，右侧留出一块素纸般的空隙。": "Portrait format, subject left of center and negative space on the right",
  "用前景细枝形成不对称边框，将人物放在中景亮部。": "Asymmetric twig frame, figure in a bright spot in the middle distance",
  "平视半身取景，以两层淡色景片衬出侧脸和手势。": "Eye-level waist shot, profile and hands against two pale backdrops",
  "以略高的斜俯视组织画面，前景遮挡一角，人物和手势处留出清晰轮廓。": "Slight overhead angle, corner framing, clear figure and hands",
  "人物位于中景一侧，大小不同的物件形成从近到远的三组色块。": "Off-center figure, three groups of objects receding into the distance",
  "用不对称的对角线串起人物与背景细节，脸部四周留一圈安静底色。": "Diagonal figure and backdrop, uncluttered space around the face",
  "按画幅决定": "Match Aspect Ratio",
  "小猫": "Kitten",
  "小兔子": "Bunny",
  "丝带": "Ribbon",
  "小天使": "Little angel",
  "小恶魔": "Little devil",
  "单手脸颊比心": "One-handed cheek heart",
  "双手脸颊比心": "Two-handed cheek heart",
  "叉腰鼓脸": "Hands on hips, cheeks puffed",
  "小狗拳托下巴": "Puppy paws under chin",
  "双手OK眼镜": "OK-sign glasses",
  "张开双手求抱抱": "Arms open for a hug",
  "食指交叉X": "Index fingers crossed in an X",
  "双手指枪": "Finger guns with both hands",
  "LOVE YOU!": "LOVE YOU!",
  "双手捧大包子，鼓脸小口吃，圆润漫画蒸汽": "Nibble a steamed bun with both hands, puffed cheeks and cartoon steam",
  "心形墨镜置于头顶＋彩色星心发夹＋糖果珠手链": "Heart shades on head, star and heart clips, candy bead bracelet",
  "新中式潮流装：红黑撞色、盘扣、金边宽袖": "Red and black Chinese streetwear, frog closures and gold-trimmed sleeves",
  "原宿Decora街头装：彩色叠穿、宽松T恤": "Harajuku Decora layers and an oversized tee",
  "Y2K甜酷装：短外套、彩色内搭、金属扣": "Sweet punk Y2K, cropped jacket, colorful top and metal buckles",
  "苏打天使 · 青蓝白黄": "Soda angel · cyan, white and yellow",
  "草莓恶魔 · 红粉墨黑": "Strawberry devil · red, pink and black",
  "天使×恶魔 · 冷暖双人": "Angel and devil duo · cool and warm colors",
  "液态气泡字 Kawaii": "Liquid bubble letters “Kawaii”",
  "立体标题 Angel & Devil": "3D title “Angel & Devil”",
  "根据场景使用适宜的定向光或漫射光，保留有色暗面": "Directional or diffuse light with colored shadows",
  "手机屏幕朝向镜头，界面抽象不出现可读私人信息": "Phone facing camera, abstract UI with no readable private details",
  "锈色地下漫画·米朵实测": "Rust-toned underground manga · Mido test",
  "推活电脑桌·高机位俯拍": "Fan collection desk · overhead shot",
  "一枚搪瓷闹钟，圆盘面与两只铃铛错落成三个色块。": "Round enamel alarm clock with twin bells",
  "杏桃粉、奶油黄、复古红、孔雀青、墨绿与冷紫": "Apricot pink, cream, red, teal, forest green and cool violet",
  "深靛蓝、强剪影、集中戏剧光源、可选奇幻天象": "Deep indigo, bold silhouettes, spotlight and optional fantasy sky",
  "灰橄榄阴影、香槟金逆光、碎金反射、风动": "Olive-gray shadows, champagne backlight, gold glints and wind",
  "硬边暖光、金属镜面碎色与局部厚涂": "Hard warm light, metallic glints and impasto accents",
  "柔和赛璐璐与暖灰细线": "Soft Cel-shading and fine warm-gray lines",
  "柔光赛璐璐与轻水粉": "Luminous Cel-shading and light gouache",
  "硬软结合半厚涂与金属反光": "Soft and sharp Semi-impasto with metallic glints",
  "细线与柔肤硬边赛璐璐": "Fine lines, soft skin and crisp Cel-shading",
  "干净赛璐璐与局部光学虚焦": "Clean Cel-shading with selective blur",
  "细线与精致糖果赛璐璐": "Fine lines and candy-colored Cel-shading",
  "精细线稿与硬边半厚涂": "Fine linework and hard-edged Semi-impasto",
  "清透赛璐璐与材质反光": "Clear Cel-shading with reflective surfaces",
  "硬边赛璐璐与简洁亮斑": "Hard-edged Cel-shading with clean highlights",
  "鎏金风迹｜玫瑰海滨步道·米朵实测": "Golden breeze · Seaside roses with Mido",
  "鎏金风迹｜樱花复古车站·米朵实测": "Golden breeze · Vintage cherry blossom station with Mido",
  "幻日夜刃｜末日赤日·彼岸花废墟": "Night blade · Red sun and spider lilies in the ruins",
  "粉霞冷影｜樱花电车站": "Pink dusk · Cherry blossom tram stop",
  "鎏金风迹｜盛夏积雨云天台": "Golden breeze · Summer storm clouds over the rooftop",
  "幻日夜刃｜都市夜刃天台": "Night blade · City rooftop",
  "鎏金风迹｜树影流金阶梯": "Golden breeze · Sun-dappled steps",
  "鎏金风迹｜黄昏铁路天桥": "Golden breeze · Railway footbridge at dusk",
  "雨霓冷影｜午夜自动贩卖机": "Neon rain · Midnight vending machine",
  "幻日夜刃｜巨月竹林": "Night blade · Giant moon over bamboo",
  "幻日夜刃｜雨夜霓虹刀光": "Night blade · Flash of steel in neon rain",
  "雨霓冷影｜透明伞与霓虹橱窗": "Neon rain · Clear umbrella and neon shop window",
  "雨霓冷影｜蓝影便利店": "Neon rain · Blue-lit convenience store",
  "雨霓冷影｜雨霓贩卖机": "Neon rain · Vending machine",
  "折光碎彩｜彩窗棱镜碎光": "Prismatic light · Stained glass",
  "秋窗流金｜秋窗课桌": "Golden autumn · Desk by the window",
  "秋窗流金｜窗框碎光近摄": "Golden autumn · Window light close-up",
  "秋窗流金｜横幅秋窗书室": "Golden autumn · Wide study interior",
  "鎏蜜碎光｜蜜色草莓蛋糕近摄": "Honey light · Strawberry cake close-up",
  "霓糖柔雾｜便利店霓糖柔雾": "Candy haze · Neon convenience store",
  "云端幻轨｜云海浮伞铁轨": "Sky railway · Umbrellas above the clouds",
  "云端幻轨｜红瓣梦境站台": "Sky railway · Dream platform with red petals",
  "彩窗碎形｜彩窗悬浮废墟": "Stained glass · Floating ruins",
  "彩窗碎形｜彩窗蝶影": "Stained glass · Butterfly silhouettes",
  "古典暗绘｜星夜残幕歌剧院": "Dark classics · Torn opera curtains under the stars",
  "黑白留色｜白空墨城": "Selective color · Ink city under a white sky",
  "黑白留色｜荆棘巨塔": "Selective color · Tower of thorns",
  "古纸朱墨｜群鸦与空鸟笼": "Vermilion ink · Crows and an empty cage",
  "古纸朱墨｜悬浮巨笼": "Vermilion ink · Giant floating cage",
  "古纸朱墨｜玫瑰笼与鸦群": "Vermilion ink · Rose cage and crows",
  "极简逆光｜无限书架的白光": "Minimal backlight · White light and endless shelves",
  "苏打甜心｜苏打奶油主题海报": "Soda sweetheart · Cream soda poster",
  "暗面冷霓｜青色轮廓·正面凝视": "Cool neon · Cyan rim light and direct gaze",
  "暗面冷霓｜冷霓俯拍凝视": "Cool neon · Gaze from above",
  "雪夜柔光｜蓝调雪岸围巾": "Snow glow · Scarf on a blue, snowy shore",
  "雪夜柔光｜雪夜暖灯小憩": "Snow glow · Rest under warm lights",
  "暮金逆光｜暮金高架桥": "Golden dusk · Overpass",
  "暮金逆光｜桥下金色剪影": "Golden dusk · Silhouette beneath the bridge",
  "星渊秘境｜星渊图书馆": "Starry depths · Library"
};
const traditionalTerms = {
  "默認": "預設",
  "導出": "匯出",
  "導入": "匯入",
  "提示词": "提示詞",
  "視頻": "影片",
  "鏈接": "連結",
  "緩存": "快取",
  "清空": "清除",
  "复制": "複製",
  "復制": "複製",
  "保存": "儲存",
  "自定義": "自訂",
  "分割槽": "分區",
  "引數": "參數",
  "順發": "順髮",
  "通用擴充套件": "通用擴充",
  "當前": "目前",
  "畫素": "像素",
  "檔案名": "檔名",
  "預設值值": "預設值",
  "滑鼠懸停": "滑鼠停留",
  "分支機構": "分支"
};
const traditionalLabels = {
  "三视图导入与角色档案": "匯入三視圖與角色檔案",
  "可上传一张合并三视图，或分别上传正面、侧面、背面。可直接填写描述保存，图片可选。离线不自动识图；可复制分析指令到 ChatGPT，上传原图后粘贴自然语言描述。JSON 仅用于档案迁移。": "可上傳一張合併三視圖，或分別上傳正面、側面和背面。也可以只填寫描述後儲存。離線模式不會自動分析圖片。若要分析，請將指令複製到 ChatGPT，上傳原圖後，再把產生的描述貼到這裡。JSON 僅供移轉角色檔案使用。",
  "目标角色（新增或补充）": "目標角色（新增或補充資料）",
  "补充参考": "補充參考圖",
  "合并三视图": "合併三視圖",
  "角色形象描述（直接输入或粘贴）": "角色外觀描述（可直接輸入或貼上）",
  "中文描述": "中文描述",
  "英文描述": "英文描述",
  "高级编辑 / JSON 导入（可选）": "進階編輯 / 匯入 JSON（選填）",
  "保存角色 / 更新": "儲存或更新角色",
  "读取 JSON 到编辑器": "將 JSON 載入編輯器",
  "发型、瞳色、经典服装、标志配件、气质等": "髮型、瞳色、經典服裝、招牌配件、氣質等",
  "选择文件": "選擇檔案",
  "未选择文件": "尚未選擇檔案",
  "更新 {name} 的档案？": "要更新 {name} 的檔案嗎？",
  "部分角色暂用中文描述，可在角色工坊补充英文描述。": "缺少英文描述的角色暫用中文描述，可在角色工坊補上英文描述。",
  "请仅依据上传的角色参考图中可见的特征，分别输出可直接粘贴的中文和英文外貌描述。包括发型、瞳色、五官、体型、经典服装、标志配件和气质。区分固定身份与可替换服装，省略未知项、画风、姿势和背景。": "請根據上傳的角色參考圖中看得見的特徵，分別提供可直接貼上的中文和英文外觀描述。請描述髮型、瞳色、五官、體型、經典服裝、招牌配件與氣質，並區分固定特徵和可替換的服裝。略過無法確認的細節、畫風、姿勢和背景。",
  "头像工坊 · Portrait Atelier": "頭像工坊",
  "独立头像参数，共享角色与画风，不改变插画控制台。": "共用角色與畫風，頭像設定獨立儲存。",
  "双人配对头像 · 双生映像": "雙人配對頭像",
  "共享画风": "共用畫風",
  "请先保存角色": "請先儲存角色。",
  "已复制，请同时上传参考图": "已複製，請一併上傳參考圖。",
  "已写入共享角色库；建议导出完整备份。": "已儲存至共用角色庫，建議匯出完整備份。",
  "高级导演工具": "進階導演工具",
  "隐藏预览图，仅看画风名称卡": "隱藏預覽圖，僅看畫風名稱卡",
  "挂载本地图包文件夹（covers）": "掛載本機圖包資料夾（covers）",
  "把 covers 文件夹放在 Lite 文件旁可自动加载。手动选择仅在本次打开时有效。": "把 covers 資料夾放在 Lite 檔案旁即可自動載入。手動選取僅在本次開啟時有效。",
  "本次已挂载 {n} 张封面": "本次已掛載 {n} 張封面",
  "没有找到匹配的 WebP 封面": "找不到相符的 WebP 封面",
  "选画风": "選畫風",
  "选角色": "選角色",
  "调参数": "調參數",
  "{n} 套 · {covers} 张封面": "{n} 套 · {covers} 張封面",
  "高曝留白·琉璃彩线赛璐璐": "高曝留白·琉璃彩線賽璐璐",
  "暗室冷光·色块厚涂梦核": "暗室冷光·色塊厚塗夢核",
  "古董童话·茶墨水彩薄纱": "古董童話·茶墨水彩薄紗",
  "高曝光 · 彩线 · 硬边阴影": "高曝光 · 彩線 · 硬邊陰影",
  "湿润水彩一直铺到纸边，蔷薇和透光蕾丝自然围拢人物。": "水彩濕染一直延伸到紙邊，薔薇與透光蕾絲自然環繞人物。",
  "古典童话 · 水彩 · 欧根纱": "古典童話 · 水彩 · 歐根紗",
  "扩写侧重（可多选）": "擴寫重點（可複選）",
  "微表情与动作张力": "細微表情與動作張力",
  "克制微调": "克制微調",
  "大胆脑洞": "大膽發想",
  "选择目标出图端，再将元提示词复制给 ChatGPT、Claude 或 Gemini 扩写。": "選擇目標生圖平台，再將元提示詞複製給 ChatGPT、Claude 或 Gemini 擴寫。",
  "转译时会保留原图主体，并套用所选画风的版式框架。": "轉譯時會保留原圖主體，並套用所選畫風的版面框架。",
  "请先将原图添加为图像提示（Image Prompt），再粘贴提示词。": "請先將原圖加入圖像提示（Image Prompt），再貼上提示詞。",
  "冷白荧光灯下的便利店零食区": "冷白螢光燈下的便利商店零食區",
  "超市推车通道，两列整齐的货架向远处收拢": "超市購物車走道，兩排整齊的貨架向遠處收攏",
  "雨夜街角，湿润柏油路映出霓虹灯影": "雨夜街角，濕潤柏油路映出霓虹燈影",
  "暗夜室外楼梯间，狭窄昏暗的水泥台阶": "深夜戶外樓梯間，狹窄昏暗的水泥階梯",
  "深夜霓虹街道，车流尾灯与街灯星芒": "深夜霓虹街道，車流尾燈與路燈星芒",
  "深夜电车站台，疾驰而过的电车拉出强烈动态拖影": "深夜電車月台，疾駛而過的電車拉出強烈動態殘影",
  "高位俯拍，隐蔽视角的抓拍感": "高處俯拍，隱蔽視角的抓拍感",
  "高机位倾斜广角俯拍（Dutch Angle）": "高機位傾斜廣角俯拍（荷蘭角）",
  "站在站台盲道旁回眸": "站在月台導盲磚旁回眸",
  "零食包装压住画面前缘，货架线条引向纵深": "零食包裝占據前景，貨架線條引向縱深",
  "虚化的秋千铁链垂在画面前景": "失焦的鞦韆鐵鍊垂在前景",
  "出行随拍，拉杆箱与黄色盲道沿画面对角线排列": "出行隨拍，行李箱與黃色導盲磚沿畫面對角線排列",
  "贴镜的手或道具大幅放大并重度虚化，焦点落在人物脸上": "貼鏡的手或道具大幅放大並強烈失焦，焦點落在人物臉上",
  "草莓玫瑰帕菲": "草莓玫瑰百匯",
  "实拍×哑光平涂日常": "實拍×霧面平塗日常",
  "28mm 随拍 · 单层硬边阴影": "28mm 隨拍 · 單層硬邊陰影",
  "实拍×粗墨广角夜拍": "實拍×粗墨廣角夜拍",
  "倾斜广角 · 墨块与车灯拖影": "傾斜廣角 · 墨塊與車燈光軌",
  "虹光瓷偶棚拍": "虹光瓷偶棚拍",
  "雾面瓷肌 · 发间蛋白石虹光": "霧面瓷肌 · 髮間蛋白石虹光",
  "点击例图可放大查看。套用画风会切换提示词。历史资料与原始提示词保留原文。": "點選例圖可放大檢視。套用畫風會切換提示詞。歷史資料與原始提示詞保留原文。",
  "已套用例图参数，保留角色与锁定项。例图人数 · ": "已套用例圖參數，保留角色與鎖定項目。例圖人數 · ",
  "已套用例图分支，角色和其他锁定项保持不变。": "已套用例圖分支，角色和其他鎖定項目保持不變。",
  "内置示范角色为作者原创 OC（保留所有权利），仅限工坊内预览测试；商用、二改分发或挪作他用前请先通过「＋新增角色」或「自定义角色」替换为你的角色。": "內建示範角色為作者原創 OC，作者保留所有權利，僅限工坊內預覽與測試。商用、修改後再散布或其他用途前，請先透過「＋新增角色」或「自訂角色」換成自己的角色。",
  "顺发稳手模式（发束收束 / 避高危手势 / 自动补手部支点）": "順髮穩手模式",
  "原创角色设定、头像、立绘、封面及实测生成图均由作者保留所有权利（All Rights Reserved），仅限工坊内预览测试。其他用途请先替换为自有角色与素材。详见仓库 OC_RIGHTS.md。": "作者保留原創角色設定、頭像、立繪、封面及實測生成圖的所有權利（All Rights Reserved）。僅限工坊內預覽與測試。其他用途請先換成自己的角色與素材。詳見儲存庫的 OC_RIGHTS.md。",
  "在线版按需加载图片，全图版内嵌全部公开素材。自定义资料保存在当前浏览器内，请定期备份。": "線上版視需要載入圖片，完整圖像版內含所有公開素材。請定期備份瀏覽器中的資料。輸出語言設為「自動」時，中文介面輸出中文，其他介面輸出英文。也可以手動指定語言。",
  "🔓 解锁自由导演（允许叠加通用场景/换装/视觉配方）": "🔓 解鎖自由導演區（套用共用場景、服裝與視覺設定）",
  "历史原词回放保留原语言。": "回放歷史提示詞時保留原始中文。",
  "自由导演": "自由導演區",
  "以略高的斜俯视组织画面，前景遮挡一角，人物和手势处留出清晰轮廓。": "略高斜俯視，前景遮一角，人物與手勢輪廓清晰",
  "用不对称的对角线串起人物与背景细节，脸部四周留一圈安静底色。": "對角線串起人物與背景，臉部四周留白",
  "改良东亚素面丝绸交领长裙（宽袖长系带、绣鞋白袜，随色盘变色）": "交領絲綢長裙，寬袖長飄帶、繡鞋白襪，隨色盤變色",
  "甜品拟人定制裙（裙装材质完全呼应当前甜品，保留角色发色发型与核心头饰）": "甜品主題洋裝，保留原髮色、髮型與主要髮飾",
  "保留角色经典原设装（仅在裙摆与配饰上点缀甜品元素与瓷盘布景）": "原設服裝，裙襬與配飾點綴甜品和瓷盤元素",
  "原发色透光霜化（保留角色原发色色相与发型轮廓，转为低饱和浅淡透光丝绸质感，最易认人）": "原髮色透光霜化，保留髮型，呈現低彩度絲綢光澤",
  "极致银霜同色化（发色统一转为银白冰晶色调，保留发型轮廓、瞳色色相与琉璃化标志配饰）": "銀白冰晶髮色，保留髮型、瞳色與琉璃化標誌配飾",
  "头身比风味": "頭身比例",
  "经典标杆 · 3.5头身酷萌（默认）": "經典酷萌 · 3.5 頭身（預設）",
  "高挑潮酷 · 4头身大长腿": "高挑俐落 · 4 頭身",
  "呆萌团子 · 2.5头身软萌": "圓潤可愛 · 2.5 頭身"
};
const tokens = s => (s.match(/\{[\w.]+\}/g)||[]).sort();
function compare(base,pack,where) {
  const missing=Object.keys(base).filter(k=>!Object.hasOwn(pack,k));
  const extra=Object.keys(pack).filter(k=>!Object.hasOwn(base,k));
  if(missing.length||extra.length) throw Error(where+" 缺键 "+missing.join(",")+" 多余 "+extra.join(","));
  for(const [key,v] of Object.entries(base)){
    const text=pack[key];
    if(typeof v==="object") compare(v,text,where+"."+key);
    else {
      assert(typeof text==="string" && text.trim(),where+" 空译文 "+key);
      assert(!/undefined|<unk>|�|▁|%[sd]|\?{2,}|[{}]/.test(text.replace(/\{[\w.]+\}/g,"")),where+" 无效占位符 "+key);
      if (/[\p{L}\p{N}]/u.test(v)) assert(/[\p{L}\p{N}]/u.test(text),where+" 译文只有标点 "+key);
      assert.deepEqual(tokens(text),tokens(v),where+" 变量不一致 "+key);
    }
  }
}
if(process.argv.includes("--write")){
  const convert=require("opencc-js").Converter({from:"cn",to:"twp"});
  const terms={...json("scripts/tw-terms.json"),...traditionalTerms};
  function translate(v){
    if(typeof v!=="string")return Object.fromEntries(Object.entries(v).map(([key,x])=>[key,translate(x)]));
    if (Object.hasOwn(traditionalLabels,v)) return traditionalLabels[v];
    let text=convert(v);
    for(const [a,b] of Object.entries(terms))text=text.replaceAll(a,b);
    return text;
  }
  for(const [group,obj] of Object.entries({ui,catalog:source}))
    write("src/i18n/"+group+"/zh-TW.json",JSON.stringify(translate(obj),null,2)+"\n");
}
for(const locale of ["zh-CN","zh-TW","en","ja","ko"]){
  compare(ui,json("src/i18n/ui/"+locale+".json"),locale+".ui");
  if(locale==="zh-CN")continue;
  const d=json("src/i18n/catalog/"+locale+".json");
  compare(source,d,locale+".catalog");
  if(locale==="en"){
    for(const s of styles)if(s.en)assert.equal(d.styles[s.id],englishLabels[s.name] ?? s.en);
    for(const r of roles)if(r.en)assert.equal(d.roles[r.id],r.en);
    for(const [key,items] of Object.entries(pools.general))
      items.forEach((v,i)=>assert.equal(d.pools[key+"."+i],englishLabels[v.z] ?? v.e));
  }
}
console.log("i18n ✓ 5 × "+Object.keys(ui).length+" UI · "+Object.keys(source.styles).length+" styles · "+Object.keys(source.pools).length+" pool options");

