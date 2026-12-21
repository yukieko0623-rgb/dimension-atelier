// Portrait prompts use the original option keys, independently of the display locale.
const portraitOptionsEn = {
  景别: "Framing", 表情: "Expression", 角度: "View", 背景: "Background", 光线: "Lighting",
  服装: "Outfit", 系列: "Series", 画幅: "Aspect ratio", 头像姿势: "Pose", 氛围: "Mood",
  头像构图: "Composition", 头像装饰: "Accents", 关系氛围: "Relationship", 配对构图: "Pair composition",
  主题: "Theme", 输出方式: "Output",
  头肩特写: "head and shoulders", 脸部特写: "facial close-up", 胸像: "bust portrait",
  眼部特写: "close-up on the eyes", 肩上近摄: "close-up above the shoulders",
  半身头像: "half-length portrait", 圆形裁切头像: "circular portrait crop",
  安静微笑: "quiet smile", 微羞侧目: "shy sidelong glance", 俏皮眨眼: "playful wink",
  冷淡凝视: "aloof gaze", 元气笑容: "bright, energetic smile",
  平视正面: "front view at eye level", 四分之三侧面: "three-quarter view",
  轻微俯视: "slightly high angle", 回眸: "looking back over the shoulder",
  低机位仰视: "low angle looking up", 侧脸剪影: "profile silhouette",
  斜侧近摄: "oblique close-up", 轻微倾斜镜头: "slight camera tilt",
  简洁纯色: "simple solid color", 柔和环境散景: "soft environmental bokeh",
  画风适配背景: "background suited to the style", 纯白留白: "open white space",
  渐变色块: "gradient color blocks", 室内窗边: "indoors by a window",
  城市夜景散景: "city lights in soft bokeh at night", 花卉图形: "floral graphics", 星空图形: "starry sky motifs",
  柔和自然光: "soft daylight", 冷暖侧光: "warm and cool side lighting", 清晰轮廓光: "crisp rim light",
  经典原设: "original signature outfit", 甜酷街头装: "sweet and edgy streetwear", 简洁日常装: "simple casual clothes",
  单张头像: "single portrait", "统一系列：保持构图光线背景，仅改变表情": "match framing, lighting and background across the series, varying just the expression",
  自然放松: "relaxed posture", 单手轻触发饰: "one hand lightly touching a hair accessory",
  双手自然靠近胸前: "both hands resting near the chest", 手持小道具: "holding a small prop",
  回头看镜头: "turning to look at the camera", 自然亲切: "warm and approachable",
  居中圆形安全区: "centered within a circular safe area", 偏置留白: "off-center with open space",
  对角线构图: "diagonal composition", 近景框景: "foreground framing", 对称图鉴: "symmetrical character plate",
  保留标志配件: "keep signature accessories", 无额外装饰: "signature details only",
  少量星点: "a few tiny stars", 花卉点缀: "floral accents", 几何图形: "geometric shapes",
  手绘情绪符号: "hand-drawn emotion symbols",
  闺蜜: "best friends", 情侣: "romantic partners", 姐妹: "sisters", 搭档: "teammates", 挚友: "close friends", 自由: "open choice",
  相向呼应: "facing each other", 跨图互动: "interaction across the frames", 镜像构图: "mirrored poses",
  互补主题: "complementary themes", 表情反差: "contrasting expressions", 同场景分镜: "two views of the same scene",
  共享甜品: "sharing dessert", 共伞: "sharing an umbrella", 共享耳机: "sharing earphones",
  日月呼应: "sun and moon motifs", 冷暖对照: "warm and cool contrast", 碰杯: "clinking glasses", 自由主题: "open theme",
  "2:1 横向合图": "2:1 horizontal diptych", "两张独立 1:1": "two separate square portraits",
  "1:1 双人同框": "1:1 joint portrait",
};

function portraitOptionEn(key, value, role, pools) {
  if (Object.hasOwn(portraitOptionsEn, value)) return portraitOptionsEn[value];
  if (/^\d+:\d+$/.test(value)) return value;
  const expression = role.id === "mido" ? "exprM" : role.id === "elumi" ? "exprE" : "expr";
  for (const pool of key === "expression" ? [expression, "expr"] : [key]) {
    const item = pools[pool]?.find(x => x.z === value);
    if (item?.e) return nanoTransferText(item.e, true).replaceAll("，", ", ");
  }
  const outfit = role.wardrobe30?.find(x => (x.description || x.name) === value);
  const custom = outfit?.descriptionEn || outfit?.e || outfit?.en || value;
  return /\p{Script=Han}/u.test(custom) ? "use the selected custom " + key : nanoTransferText(custom, true);
}

// Some archived layouts prescribe an entire outfit, lettering or multiple views.
// Use only their drawing techniques for portraits. Edited styles retain their own text.
const portraitAnchors = {
  crimsonCalligraphy: ["棱角分明的粗笔触，深绯红色块、细白霓虹轮廓与红色外发光，隐约砖墙肌理、洋红薄雾、锐利轮廓光和浓黑阴影。",
    "Angular ink brushwork, deep crimson interiors, thin white neon contours, red glow, faint brick textures, magenta haze, sharp rim lighting and deep black shadows."],
  sheet: ["专业角色设定稿，精准线条，清爽浅底，发型、衣料和配件细节清晰。",
    "Professional character model art, precise clean linework, light ground, meticulous hair, fabric and accessory details."],
  vintageWardrobeEditorial: ["日系复古时装画册，精细墨线、克制赛璐璐阴影和局部手绘笔触，酒红、暖象牙白和灰蓝色，暖调纸纹。",
    "Japanese vintage fashion editorial, fine ink contours, refined cel shading with local painterly accents, rich fabric detail, muted burgundy, warm ivory and dusty blue on textured paper."],
  paperDollSticker: ["少女换装纸偶贴纸，细黑线、平涂、奶油白纸纹，单一亮色与棋盘格点缀。",
    "Shojo paper-doll sticker art, fine black linework, clean flat coloring, creamy paper texture, a vivid theme color and checker accents."],
  amberMidnight: ["古董童话墨绘，午夜蓝、炭黑、琥珀与暖象牙色，流畅墨线，硬边平涂和细密织物线条。",
    "Antique fairytale ink illustration in midnight blue, charcoal, amber and warm ivory, flowing ink contours, flat hard-edge shading and fine fabric lines."],
  popEditorial225: ["复古漫画墨线，有限对比色，厚实平涂，半调网点和印刷纸纹。",
    "Retro manga ink, opaque flat color, limited contrasting palette, halftone dots and printed paper grain."],
  retro80sVinylCover: ["八十年代日系城市流行唱片插画，细褐黑漫画线、胶印网点、柔和粉彩与哑光奶油纸纹。",
    "1980s Japanese City Pop art, fine sepia-black G-pen manga linework, offset halftone shading, muted pastels and aged matte cream paper grain."],
  dessertPlateFlatlay: ["日系甜品插画，超细深棕漫画线、通透赛璐璐阴影，局部高光半厚涂与白瓷光泽。",
    "Japanese patisserie illustration, fine dark brown manga linework, luminous cel shading, selective glossy semi-impasto and porcelain highlights."],
  patisserieGlassOrnateFrame: ["日系甜品收藏卡，深棕与炭灰细线，明亮柔和肤色，晶透玻璃光泽和暖白纸面金色藤蔓。",
    "Japanese patisserie card art, fine brown and charcoal lines, luminous skin, crystalline glass highlights and gold vine ornament on cream paper."],
  beverage_gijinka_poster: ["饮品主题街头平面插画，纯黑变粗细轮廓，鲜明专色平涂、单层硬阴影和精细印刷网点。",
    "Beverage-inspired street graphics, varied black vector outlines, vibrant flat spot colors, crisp single-layer cel shadows and fine Ben-Day dots."],
};
function portraitStyle(style, en) {
  const lang = en ? "en" : "zh";
  const base = styles0.find(x => x.id === style.id);
  if (base && base.z === style.z && base.e === style.e && Object.hasOwn(portraitAnchors, style.id))
    return portraitAnchors[style.id][en ? 1 : 0];
  // The single-instance rule is enforced by pairedPortrait before compilation.
  const core = pure303(style, lang);
  const text = extractStyleDNA({ [en ? "e" : "z"]: core }, { platform: "nanobanana", lang });
  return en ? text.replaceAll("，", ", ") : text;
}

function portraitIdentity(role, en) {
  if (!en) return role.name + "：" + role.z;
  const name = role.en && !/\p{Script=Han}/u.test(role.en) ? role.en : "Character";
  const text = role.descriptionEn?.trim() || role.z;
  return name + ": " + (nanoExcluded(text) ? nanoTransferText(text, true) : text);
}

function portraitField(key, label, value, role, pools, en) {
  if (en) return portraitOptionsEn[label] + ": " + portraitOptionEn(key, value, role, pools);
  return label + "：" + (value === "无额外装饰" ? "仅保留原设配件" : nanoTransferText(value, false));
}

function pairedPortrait(v, style, describe, shared, en) {
  const separate = v.output === "两张独立 1:1";
  if (style.hard303 && !separate)
    return en ? "Layout conflict. This style supports one character per image. Choose two separate square portraits or a different style."
      : "【版式冲突】此画风只允许一个角色实例，请选择两张独立 1:1 分别生成，或选择其他画风。";
  const common = [
    en ? "[Shared portrait style]" : "【共享画风】",
    portraitStyle(style, en),
    en ? "Apply the visual treatment to the portrait framing specified here." : "仅继承视觉语言，采用下方头像构图。",
    en ? "[Pair direction]" : "【配对导演】",
    ...shared,
    en ? "Keep each identity and signature accessory distinct. Outfit changes affect clothing only. Pose hands naturally around shared props. Keep faces and headwear inside their own circular safe areas. Pure illustration."
       : "分别保留角色身份与配件，明确换装仅替换衣物。互动道具与手部接触自然，面部与头饰处于各自圆形安全区。纯图像叙事。",
  ].join("\n");
  if (separate)
    return ["a", "b"].map(side => [
      common,
      en ? "[Generate only " + side.toUpperCase() + "]" : "【本次仅生成 " + side.toUpperCase() + "】",
      describe(side),
      en ? "One 1:1 portrait. Coordinate gaze, palette, scale and lighting with its companion."
         : "1:1 单图，配对另一张的视线、色彩、比例和光线。",
    ].join("\n")).join(en ? "\n\n--- Submit separately ---\n\n" : "\n\n—— 分别提交两段提示词 ——\n\n");
  return [
    common, en ? "[Character A]" : "【角色 A】", describe("a"),
    en ? "[Character B]" : "【角色 B】", describe("b"),
    v.output === "2:1 横向合图"
      ? en ? "2:1 diptych. Place A on the left and B on the right in equal square halves. Continue the artwork across the center and keep both faces clear."
           : "2:1 横图，左 A 右 B，各占精确一半，各自完整 1:1 头像。中线自然衔接，跨图互动保持面部清晰。"
      : en ? "1:1 shared frame with two clearly distinct characters." : "1:1 双人同框，两个角色清晰可辨。",
  ].join("\n");
}
