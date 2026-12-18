// Each pair is one editable shot. Keep translations together so a language switch never rerolls it.
const metaSeeds = [
  irPair("冷白荧光灯下的便利店零食区，两只手同时伸向最后一包薯片。包装袋挤在镜头前，货架线条引向远处。",
    "In a convenience store under cool fluorescent lights, two hands reach for the last bag of chips. Snack packets crowd the foreground as the shelves recede."),
  irPair("从购物车内透过金属网格看超市通道，推车的人俯身把一盒草莓放到镜头前，两列货架在身后收拢。",
    "From inside a shopping cart, look through the wire mesh as the shopper leans in with a carton of strawberries. Two rows of shelves converge behind them."),
  irPair("末班公交车窗边侧向近摄，乘客用指尖在雾气里画出一颗星。车窗侧逆光勾亮脸颊，流动的街灯光斑滑过玻璃。",
    "A side close-up by the window on the last bus home. A passenger traces a star in the mist. Side backlight rims a cheek as streetlights slide across the glass."),
  irPair("低机位广角拍摄黄昏公园里的秋千，脚尖还在沙地上画圈。前景铁链虚化，低垂的晚霞把影子拉得很长。",
    "A low-angle wide shot of a park swing at dusk. A toe keeps tracing circles in the sand, framed by blurred chains and long sunset shadows."),
  irPair("电车站台出行随拍，即将出发的旅人听见呼唤回头，拉杆箱与黄色盲道沿画面对角线排列。",
    "A candid shot on a train platform as a departing traveler turns at a farewell call. A rolling suitcase and yellow tactile paving form a diagonal."),
  irPair("雨夜街角，等灯的人把透明伞向身旁偏了偏，霓虹映亮伞面的水珠和湿润的柏油路。",
    "On a rainy night at a crossing, someone tilts a clear umbrella toward a companion. Neon lights up droplets on the canopy and glints on the wet asphalt."),
  irPair("暗夜室外楼梯间，从高处透过铁网和锈蚀栏杆的缝隙抓拍，跑上狭窄水泥台阶的人忽然停下侧耳听。",
    "From high above an outdoor stairwell at night, glimpse a runner pausing to listen on narrow concrete steps, framed through wire mesh and rusty railings."),
  irPair("深夜霓虹街道，超广角贴镜拍摄，递向镜头的汽水罐被夸张放大、虚化，焦点落在笑脸上，身后是车流尾灯与街灯星芒。",
    "An ultra-wide close shot on a neon street at midnight. A soda can offered to the lens looms large and blurred, a smiling face in focus against taillights and starburst lamps."),
  irPair("深夜电车站台，高机位倾斜广角俯拍（Dutch Angle），旅人在盲道旁回眸，电车疾驰拉出动态拖影，冷白顶灯切开夜色。",
    "A high, wide Dutch angle on a late-night platform. A traveler glances back beside tactile paving as a train streaks past under cool white lights against deep shadows."),
  irPair("森系木屋与打盹小动物的慵懒午后，读到一半的书摊在膝头，一只松鼠抱着书签睡着了。",
    "A lazy afternoon in a woodland cabin among dozing animals. A squirrel sleeps curled around the bookmark of an open book on a reader’s lap."),
  irPair("微缩人物坐在巨型甜点杯沿，用饼干当跳板，准备跃进草莓奶油里。",
    "A miniature figure sits on the rim of a giant dessert glass, testing a wafer diving board above the strawberry cream."),
  irPair("微缩人物坐在巨型特调饮品杯沿，拿薄荷叶当船帆，等一块冰漂到脚边。",
    "A tiny sailor sits on the rim of an enormous mixed drink, mint leaf sail in hand, waiting for an ice cube to drift close."),
];
const metaFocusCues = {
  environment: irPair("环境杂物与生活感 · 用物件的位置和使用痕迹暗示刚刚发生的事。",
    "Everyday surroundings · Let the placement and wear of objects hint at what just happened."),
  lighting: irPair("光影与氛围叙事 · 交代光源方向，让一处亮暗变化带出情绪。",
    "Light and atmosphere · Locate the light source and use a shift in brightness to convey mood."),
  expression: irPair("微表情与动作张力 · 抓住视线转移、嘴角或指尖动作的瞬间。",
    "Expression and movement · Catch a shift of gaze, a twitch of the lips or a fingertip in motion."),
  camera: irPair("镜头与构图创意 · 用机位、前景遮挡和引导线突出关键动作。",
    "Camera and composition · Use viewpoint, foreground framing and leading lines to reveal the key action."),
};
function metaOptions(config = {}) {
  return {
    metaSeed: typeof config.metaSeed === "string" ? config.metaSeed : "",
    metaFocus: Array.isArray(config.metaFocus)
      ? Object.keys(metaFocusCues).filter((key) => config.metaFocus.includes(key))
      : [],
    metaFreedom: config.metaFreedom === "bold" ? "bold" : "restrained",
  };
}
function metaSeedText(seed, lang) {
  const pair = metaSeeds.find((item) => item.z === seed || item.e === seed);
  return pair ? pair[lang === "en" ? "e" : "z"] : seed;
}
function compileMeta(ir, platform, lang) {
  const en = lang === "en", k = en ? "e" : "z", t = (z, e) => en ? e : z;
  const mj = platform === "mj", nano = platform === "nanobanana";
  const dna = extractStyleDNA(ir.style, { platform, lang });
  const seed = metaSeedText(ir.metaSeed.trim(), lang);
  const guard = ir.style.medium
    ? mediumGuard(ir.style.medium)[en ? 1 : 0]
    : t("原有媒介与表面肌理", "the original medium and surface texture");
  const sections = [];
  const add = (zh, english, ...lines) => sections.push([
    t("【" + zh + "】", "[" + english + "]"), ...lines.filter(Boolean),
  ].join("\n"));
  add("导演任务", "Director’s brief",
    t("请担任资深插画与分镜导演，把灵感种子扩写成可直接生图的提示词。每组定格一个能看出故事的瞬间。",
      "Act as a senior illustration and storyboard director. Expand the seed into image-ready prompts, each capturing a single moment that tells a story."));
  add("核心灵感种子", "Story seed",
    (nano ? nanoTransferText(seed, en) : seed) ||
      t("请构思一个与画风契合的日常小场景。", "Imagine a small everyday moment that suits the visual style."));
  add("锁定画风 DNA 与防崩红线", "Locked style DNA and safeguards",
    dna,
    t("每组严格沿用上述线稿、上色、配色与光影质感，保留" + guard + "。主体身份与比例稳定，关节自然，握持、遮挡与投影关系可信。",
      "Lock the linework, coloring technique, palette and lighting texture in every prompt. Preserve " + guard + ". Keep identity and proportions consistent, joints natural, and grips, overlaps and shadows convincing."),
    ir.curated && t("保留画风专属版式与边框关系。", "Preserve the signature graphic layout and framing."));
  add("AI 自由度与扩写侧重", "Creative freedom and focus",
    ir.metaFreedom === "bold"
      ? t("大胆脑洞 · 保留种子的主体与情境，可围绕它扩展一段小剧情，设计新的互动与道具。",
        "Bold exploration · Keep the seed’s subject and setting. Invent a short story beat with new interactions and props.")
      : t("克制微调 · 紧贴种子，固定人物、事件和已有道具，仅补足当下可见的细节。",
        "Restrained refinement · Stay close to the seed. Keep the cast, event and props fixed and fill in only visible details."),
    t("仅在此范围内调整情节、神态动作、环境细节与用光，取景和光影叙事服从既定画法。",
      "Within these limits, vary only the story beat, expression, gesture, surroundings and light. Keep framing and narrative lighting faithful to the style."),
    ir.metaFocus.length && t("优先刻画以下细节。", "Give priority to these details."),
    ...ir.metaFocus.map((key) => "• " + metaFocusCues[key][k]));
  let rule;
  if (mj) {
    const ratio = /^\d+:\d+$/.test(ir.ratio) ? ir.ratio : "2:3";
    const params = "--ar " + ratio + " --v 9 --raw --s " + (stylize[ir.style.medium] || 150);
    rule = t("Midjourney · 每组用凝练的英文视觉词串，按主体、动作、环境、构图、画风排列。末尾建议附上 ",
      "Midjourney · Use concise English visual phrases ordered by subject, action, setting, composition and style. Suggested parameters at the end of each prompt are ") + params;
  } else if (nano) {
    rule = t("Nano Banana · 全程仅用正向、具象的中文描述。每句都用肯定句，把每条约束写成画面中可见的形状、材质、光线与空间关系，整合为一个自然段。",
      "Nano Banana · Use only concrete, affirmative English sentences throughout. Express every constraint as visible shapes, materials, light and spatial relationships in one flowing paragraph.");
  } else {
    rule = t("ChatGPT · 用中文自然语言叙事，明确视觉焦点，交代前景、中景与背景的构图层次和视线动线。",
      "ChatGPT · Write in natural English prose. Establish a clear focal point and guide the eye through the foreground, middle ground and background.");
  }
  add("出图端规则", "Target format", rule);
  add("输出要求", "Deliverable",
    t("仅输出 1～3 组完整生图提示词，组间空一行。每组写全主体、场景、动作、构图和画风 DNA，可独立复制使用。",
      "Return only 1–3 complete image prompts separated by blank lines. Include the subject, setting, action, composition and style DNA in each so it can be copied independently."));
  return sections.join("\n\n");
}
