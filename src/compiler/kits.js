// Style-owned modules are resolved before compilation. Reading a preview never rolls dice.
function modules41(style, state) {
  const data = state.values._stylePools41?.[style.id],
    out = Object.create(null);
  for (const pool of style.stylePools || []) {
    const item =
      pool.options.find((x) => x.id === data?.values?.[pool.id]) ||
      pool.options.find((x) => x.id === pool.initial) ||
      pool.options[0];
    if (item) out[pool.id] = item;
  }
  if (style.id === "beverage_gijinka_poster" && out.beverageTheme?.id === "custom") {
    const title = String(data.values.headline || "").replace(/[^A-Za-z0-9 '&+!-]/g, " ")
      .replace(/-{2,}/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    const theme = String(data.values.themeName || "").replace(/[^\p{L}\p{M}\p{N} '&+-]/gu, " ")
      .replace(/-{2,}/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    out.beverageTheme = { ...out.beverageTheme, title: title || "SPECIAL BLEND", theme: theme || title || "SPECIAL BLEND" };
  }
  return out;
}
function buildStyle41(ctx) {
  const { id, style, meta, cast, modules41: m } = ctx,
    P = irPair,
    B = (x) => P(x.zh, x.en || x.zh),
    F = B(style.facialOverride || { zh: "" });
  const choice = (k, num) => m[k]?.id === k + "_" + num,
    get = (k) => B(m[k]);
  const silver = choice("hairFrostMode", 2);
  let core = sidePair(style),
    scene = P(),
    camera = null,
    action = null,
    pose = null,
    composition = null,
    lettering = null,
    textmode = "none",
    classic = true,
    cloth = null,
    lighting = [],
    face = F;
  let guard = P(
    "保持人物辨识度和统一的手绘材质。",
    "Keep distinct identities and a consistent illustrated surface.",
  );
  const subject = [];
  switch (id) {
    case "four_season_prism_split":
      scene = P(
        "冬、春、夏、秋自左至右各占四分之一，三条竖线前后是同一个连续的面部",
        "Winter, spring, summer and autumn run left to right in equal quarters across a single continuous face",
      );
      camera = P("歪头侧倾，画幅紧贴头颈至锁骨", "Tilt the head and crop tightly from the crown to the collarbones");
      composition = get("prismFocus");
      lighting = [P(
        "银白逆光穿透四栏，冰蓝、樱粉、灿黄和绯红分别映入该栏的发丝、皮肤与衣料",
        "Silver backlight shines through four filters, tinting hair, skin and cloth ice blue, pink, gold and crimson in their respective strips",
      )];
      guard = P(
        "三条白线只切换季节光色，五官与轮廓跨线连续，严禁四人拼图或直立证件照。",
        "Change only seasonal light at the dividers. Align the face and silhouette exactly across them. Avoid separate portraits or a stiff passport pose.",
      );
      break;
    case "beverage_gijinka_poster": {
      const { title, theme, label, zh, en } = m.beverageTheme;
      classic = false;
      textmode = "exact";
      lettering = P(
        "海报大字准确拼写为“" + title + "”，巨字顶天立地，左右自然裁切，穿插于人物身后",
        'Spell the headline "' + title + '" in giant letters behind the figure, filling the height and cropping at both sides',
      );
      scene = P("满版出血纯色底板，印刷圆点仅点缀局部背景", "Full-bleed solid backdrop with halftone dots confined to background patches");
      camera = P("约 4.5–5 头身，厚底大靴完整入画", "Compact 4.5–5 head proportions, chunky platform boots fully in frame");
      subject.push(
        P("主题为“" + (theme || label) + "”，配色取" + zh,
          "Theme: " + (theme || title) + ". Palette: " + en),
        get("colorMode"),
      );
      cloth = P(
        "主题街头冬装搭配堆堆袜、厚底大靴和立体原料造型斜挎包",
        "Themed winter streetwear with slouch socks, chunky boots and a sculpted ingredient-shaped crossbody bag",
      );
      action = P("双手捧着同款热饮，蒸汽卷成云团", "Cradle the matching hot drink as steam curls into clouds");
      lighting = [P("以专色对比和单层硬边投影塑形，肤色与衣料平滑纯净", "Model smooth skin and fabrics with contrasting spot colors and one hard shadow plane")];
      guard = P(
        "禁止做旧黄纸、粗糙噪点和外边框，皮肤与衣服上不铺网点，英文大字按指定拼写。",
        "Avoid aged paper, coarse noise, outer borders and dots on skin or clothing. Spell the headline exactly as given.",
      );
      break;
    }
    case "linelessCreamAvatar":
      core = P(
        "日系奶油 Q 版剪纸头像，形体完全由相邻哑光色块的干净边缘界定，细腻的复古纸面微颗粒均匀铺满色面。",
        "Japanese creamy paper-cut chibi portrait. Crisp adjoining matte color edges alone define every shape, with fine vintage speckles evenly distributed across the paper.",
      );
      scene = P("暖奶油米白纯色背景", "Solid warm cream-ivory backdrop");
      camera = P(
        "肩部和流动的宽大发束自然延伸至画面底边，胸像满幅",
        "Full-bleed bust with shoulders and broad locks flowing to the bottom edge",
      );
      action = get("headPose");
      pose = choice("chibiExpr", 2)
        ? P("呆萌平静脸，一字小嘴", m.chibiExpr.en)
        : choice("chibiExpr", 1)
          ? P("半睁眼温柔微笑", m.chibiExpr.en)
          : get("chibiExpr");
      if (choice("chibiExpr", 4))
        face = P(
          F.z.replace("双点小腮红", "轻微粉晕"),
          F.e.replace("double-dot blush", "a soft flush"),
        );
      composition = choice("emotionIcon", 1)
        ? P("头侧保持纯色留白", m.emotionIcon.en)
        : get("emotionIcon");
      lighting = [
        P(
          "低对比暖调，极简扁平投影仅落在颈下、衣领和宽发束交界",
          "Low-contrast warm palette, minimal flat shade under the chin, collar and overlapping locks",
        ),
      ];
      guard = P(
        "色块直接相接，避免勾边、镜面眼光和立体渐变。",
        "Keep color planes adjacent. Avoid outlines, glossy eye glints and modeled gradients.",
      );
      break;
    case "inkWaterUmbrella":
      core = P(style.z.split("。")[0] + "。", style.e.split(". ")[0] + ".");
      classic = choice("outfitMode", 2);
      cloth = get("outfitMode");
      scene = combine([
        get("inkPalette"),
        P("低垂盛开的淡白花枝框住四角", "Pale flowering branches frame all four corners"),
      ]);
      camera = P(
        "极高角度鸟瞰俯拍，上大下小的强透视，半透明竹骨油纸伞与头肩占据上半幅，衣摆向下急剧收窄至一只轻点浅水的鞋尖，激起同心涟漪与水花",
        "Extreme high-angle bird’s-eye view with strong foreshortening. A translucent bamboo-ribbed paper parasol and shoulders fill the upper frame, tapering to a shoe touching the shallows and sending out concentric ripples and splashes",
      );
      action = get("waterPose");
      if (choice("waterPose", 2)) action.z = action.z.replace("垂眸静立", "静立");
      if (classic && choice("waterPose", 1)) action = P(action.z.replace("裙摆", "衣摆"), action.e);
      pose = get("gazeMood");
      lighting = [
        P(
          "强顶逆光穿透伞面与花叶，以平头笔触在衣褶上切出几何碎光斑，衬出极暗水面对比",
          "Strong overhead backlight through paper and leaves cuts geometric dappled shapes into the fabric with flat brush marks against near-black water",
        ),
      ];
      guard = P(
        "保持俯视缩短与素面质感，避免平视、繁复刺绣和喷枪柔焦。",
        "Preserve steep foreshortening and plain fabrics. Avoid eye-level framing, elaborate embroidery and airbrush blur.",
      );
      break;
    case "retro80sVinylCover": {
      core = P(style.z.split("。")[0] + "。", style.e.split(". ")[0] + ".");
      scene = combine([get("vinylPalette"), get("retroDeco")]);
      camera = P(
        "方形封套正面平铺满幅，人物半身像置于细黑内框线中",
        "Front-facing full-bleed square jacket, half-length portrait within a thin black keyline",
      );
      const name = cast.map((r) => (r.en || r.name).toUpperCase()).join(" & ");
      const title = P(
        "底部以粗白描边复古手写斜体大字排印「" + name + "」",
        "Set “" + name + "” in bold white-outlined retro cursive along the bottom",
      );
      if (choice("obiLayout", 2))
        lettering = P(
          "左侧日版侧封带框架内仅排纯图形，整版由插画和几何图案组成",
          "A Japanese obi frame on the left with purely graphic ornaments. Compose the entire cover from illustration and geometry alone",
        );
      else {
        textmode = "theme";
        lettering = choice("obiLayout", 1)
          ? combine([
              P(
                "左侧完整日版纵排侧封带（Obi），自上而下为圆形厂牌徽、STEREO、33⅓ r.p.m.、纵排日文与条形码",
                "Full Japanese obi at left with a circular emblem, STEREO, 33⅓ r.p.m., vertical Japanese text and barcode in sequence",
              ),
              title,
            ])
          : combine([
              P(
                "四边仅留等宽的纯复古方框",
                "A simple square frame with four equal uninterrupted margins",
              ),
              title,
            ]);
      }
      lighting = [
        P(
          "均匀漫射光，阴影层次以胶印网点疏密呈现",
          "Even diffuse light with tonal depth carried by halftone density",
        ),
      ];
      guard = P(
        "只呈现封套正面，避免实体碟片、斜角样机与投影。",
        "Show the jacket front alone. Avoid a physical disc, angled mockup or drop shadow.",
      );
      break;
    }
    case "patisserieGlassOrnateFrame":
      scene = get("glassDessert");
      action = get("rimGesture");
      camera = P(
        "正面竖幅全景，微缩人物稳坐杯沿，杯口椭圆、杯脚与四角金线完整入画",
        "Front-facing vertical full view, miniature cast seated securely on the rim, with the entire ellipse, glass foot and four gold corners in frame",
      );
      composition = get("goldFrame");
      lighting = [P(
        "柔亮侧光沿杯壁拉出细长反光，在冰块切面凝成亮点，杯沿与人物接触处压一层薄影",
        "Soft side light draws long highlights along the glass and pinpoints on ice facets, with fine contact shadows where the figures meet the rim",
      )];
      guard = P(
        "保留人物与巨杯的尺度反差，杯沿承托坐姿，四边金线完整连贯。",
        "Keep the miniature scale, seated weight on the rim and a continuous gold border on all four sides.",
      );
      break;
    case "dessertPlateFlatlay": {
      const [rim, skirt, gesture, fruit] = m.dessertKit.parts.map(B);
      core = P(style.z.split("。")[0] + "。", style.e.split(". ")[0] + ".");
      classic = choice("outfitStrategy", 2);
      cloth = classic
        ? P(
            "仅在衣摆与配饰点缀" + m.dessertKit.label + "元素",
            "Limit matching dessert accents to the hem and accessories",
          )
        : P(
            "保留原头饰，换上甜品拟人定制裙。可食用裙摆的设计为" + skirt.z,
            "A custom edible skirt made of " + skirt.e + ", paired with the original headpiece",
          );
      subject.push(get("eyeEasterEgg"));
      scene = P(
        "人物半卧于巨大的雕花白瓷甜品盘中央，盘沿饰" +
          rim.z +
          "，左右盘缘自然溢出画框，宽大发束沿盘面放射状铺展至画外",
        "Recline at the center of a giant white porcelain plate with " +
          rim.e +
          ". Both side rims bleed off the frame and broad locks fan radially beyond its edges",
      );
      action = gesture;
      camera = P(
        "90° 垂直鸟瞰俯拍，膝上三分之二身紧裁切，头肩与品尝动作占满近景，底边自然截过衣摆与膝部",
        "Strict 90-degree overhead flat lay, tight knees-up crop focused on the head, shoulders and tasting gesture, cutting through the hem and knees at the bottom",
      );
      composition = P(
        "四角疏密错落地铺陈" + fruit.z + "、甜品、鲜奶油和银质餐具，放大静物并让画框切过边缘",
        "Asymmetrically arrange oversized " +
          fruit.e +
          ", pastries, cream and silver cutlery, partly cropped in all four corners",
      );
      lighting = [
        P(
          "明亮白色顶光投下紧贴瓷盘的冷浅接触阴影，清爽哑光肌肤与鲜果糖浆的油亮高光形成反差",
          "Bright white overhead light casts cool close contact shadows on porcelain, contrasting matte skin with gleaming fruit and glaze",
        ),
      ];
      guard = P(
        "保持盘缘溢边与指尖接触，避免全身远景、完整盘面及对称贴纸布局。",
        "Preserve rim overflow and fingertip contact. Avoid a distant full figure, a complete plate or a symmetrical sticker layout.",
      );
      break;
    }
    case "crystalSpecimenGlitch":
      core = P(
        "空灵华丽的暗黑童话高定海报，半厚涂数码插画，极细柔和轮廓结合精密透明材质刻画，静谧圣洁。",
        "Ethereal dark fairy-tale couture poster in digital semi-impasto with delicate contours and finely rendered translucent surfaces.",
      );
      scene = combine([
        P(
          "纯黑虚空衬出细密叶脉与蕾丝纹理的半透明琉璃蝶翼",
          "A pitch-black void behind translucent butterfly wings traced with lace and fine leaf veins",
        ),
        get("specimenFlavor"),
      ]);
      camera = get("specimenCrop");
      subject.push(
        silver
          ? P(
              "发色统一转为银白冰晶色调，保留发型轮廓与原瞳色色相",
              "Ice-silver hair retains the original silhouette and iris hue",
            )
          : P("保留原发色色相与发型轮廓，发束霜化为低饱和浅淡透光丝绸", m.hairFrostMode.en),
      );
      classic = false;
      cloth = P(
        "银白绒霜花蓟草头饰配轻盈欧根纱荷叶边礼裙，标志配饰转化为琉璃和欧根纱",
        "Silver frosted thistles and an airy organza ruffle gown with the signature accessories translated into glass and organza",
      );
      composition = P(
        "水滴与碎水晶悬浮于发间和浅景深前景",
        "Droplets and crystal shards float through the hair and softly defocused foreground",
      );
      lighting = [
        P(
          "清透高调冷光勾亮人物，翼膜、水晶切面与发梢局部呈彩虹色散光斑及克制的数字故障细纹",
          "Clear high-key cool light picks out the figure, with restrained prismatic glints and fine digital glitch traces on wing membranes, crystal facets and hair tips",
        ),
      ];
      guard = P(
        "保留透光层次和黑色留白，避免塑料感、粗黑漫画线与霓虹过曝。",
        "Keep the translucent layers and black negative space. Avoid plastic sheen, heavy ink and blown neon.",
      );
      break;
    default:
      scene = combine(Object.values(m).map(B));
      lighting = [P("统一画面光向", "Consistent light direction")];
  }
  const ref = builtins.get(id);
  if (ref && style.z !== ref.z) core.z = style.z;
  if (ref && style.e !== ref.e) core.e = style.e;
  const roles = cast.map((r) => {
    const seed = Object.hasOwn(atoms, r.id) ? atoms[r.id] : null,
      key = meta.simplifyRole ? "chibiIdentity" : "identity",
      base = seed?.[meta.simplifyRole ? 2 : 0];
    const original = seed && r[key].z === base.z && r[key].e === base.e;
    const identity = sidePair(original ? seed[4] : r[key]);
    if (id !== "dessertPlateFlatlay") {
      identity.z = identity.z.replace("深蓝星空瞳带金色四角星芒", "深蓝瞳").replace("星芒紫瞳", "紫瞳");
      identity.e = identity.e
        .replace(" with golden four-point glints", "")
        .replace("violet starry", "violet");
    }
    if (m.colorMode?.id === "gijinka") {
      // Treat editable character text as a shape reference. The palette comes from the drink.
      const silhouette = !original ? identity.z : identity.z
        .replace(/^(粉色|银白|浅冰蓝|暖栗棕|暖金|暖橘|绯红|梅子紫)/, "")
        .replace(/橘色猫耳/, "猫耳")
        .replace(/、[^、]*瞳与?/, "、")
        .replace(/、+$/, "").replace(/、、/g, "、");
      const shape = !original ? identity.e : identity.e
        .replace(/^(pink|ice-blue|chestnut|blonde|orange|crimson|plum) |silver-white /i, "")
        .replace(/, [^,]*?\beyes\b(?: and |$|, )/i, ", ")
        .replace(/, $/, "");
      identity.z = "五官与发型轮廓参考（" + silhouette + "），发瞳着色采用" + m.beverageTheme.zh;
      identity.e = "Shape reference for features and hair silhouette (" + shape +
        "), render hair and irises in " + m.beverageTheme.en;
    }
    if (silver) {
      identity.z = identity.z.replace(/^(粉色|银白|浅冰蓝|暖栗棕|暖金|暖橘|绯红|梅子紫)/, "");
      identity.e = identity.e.replace(
        /^(pink |ice-blue |chestnut |blonde |orange |crimson |plum )|silver-white /gi,
        "",
      );
    }
    const look = sidePair(
      seed && r.classicOutfit.z === seed[1].z && r.classicOutfit.e === seed[1].e
        ? seed[3]
        : r.classicOutfit,
    );
    const expr = "expr:" + r.id;
    return {
      id: r.id,
      name: P(r.name, r.en || r.name),
      identity,
      outfit: classic ? look : cloth,
      expression:
        ["dessertPlateFlatlay", "retro80sVinylCover"].includes(id) && ctx.locks[expr]
          ? ctx.native[expr]
          : null,
    };
  });
  if (classic && cloth) subject.push(cloth);
  const craftGuards = { warnings: [] };
  if (ctx.hairHandSafe) {
    if (m.waterPose)
      craftGuards.hand = P(
        "握伞的手指自然环绕竹柄，拇指在对侧支撑",
        "Fingers curve around the bamboo shaft with the thumb supporting the opposite side",
      );
    if (m.dessertKit)
      craftGuards.hand = P(
        "指尖顺着手持物表面弯曲，受力点和遮挡关系清晰",
        "Fingertips curve around the object with clear contact points and overlaps",
      );
    if (m.specimenCrop)
      craftGuards.hair = P(
        "发束走向连贯，发梢与晶翼轮廓分层可辨",
        "Coherent locks with distinct layers separating hair tips from crystal wings",
      );
  }
  if (ctx.anti && cast.length > 1 && m.colorMode?.id !== "gijinka")
    subject.push(
      P(
        "各角色的发色、瞳色和标志配饰一一对应，人物轮廓清晰分离",
        "Match each accessory, hair color and iris hue to its owner with distinct silhouettes",
      ),
    );
  const negative = typeof style.neg === "string" ? style.neg.split(/,\s*/) : [];
  return {
    version: 1,
    style: {
      id, meta, core, visual: [], facialOverride: face, modules: m,
      mj: ref && style.e === ref.e ? ATELIER.directorDetails[id]?.mj : undefined,
    },
    silver,
    subject,
    guard,
    roles,
    wardrobe: classic ? "classic" : "module",
    hasCharRef: ctx.hasCharRef,
    antiCarryover: ctx.antiCarryover,
    scene: { source: "style", ...scene },
    action,
    pose,
    camera,
    composition,
    shot: null,
    prop: null,
    lighting,
    lettering,
    textmode,
    ratio: ctx.ratio || style.aspect,
    layout: "normal",
    quality: [],
    anti: ctx.anti,
    extra: ctx.extra,
    exempt: meta.negExempt,
    guardrails: { z: [], e: [] },
    negative: { z: negative, e: negative },
    constraints: { solo: id === "four_season_prism_split", sheet: false, wordless: textmode === "none" },
    blocked: id === "four_season_prism_split" && cast.length !== 1,
    filtered: [],
    craftGuards,
  };
}
function reference41(ir, k, nano = false) {
  if (!ir.hasCharRef) return "";
  if (ir.style.modules?.colorMode?.id === "gijinka")
    return k === "e"
      ? "Use the reference for facial features and hair silhouette alone. Paint hair and irises in the drink palette."
      : "参考图仅锁定五官与标志发型剪影，发色和瞳色按饮品主题重新配色。";
  if (ir.style.id === laceId421) return laceReference421(k, nano);
  if (ir.zone42 === "director") return refDirector42(k, nano);
  const zh = ir.silver
    ? "参考图仅锁定发型大轮廓、瞳色色相与核心标志配饰，发色按银霜策略转换"
    : "参考图仅用于锁定角色的发色色相、发型大轮廓、瞳色色相与核心标志配饰";
  const en = ir.silver
    ? "Use the reference only for hair silhouette, iris hue and signature accessories, translating the hair to silver frost"
    : "Use the reference only for hair hue, hairstyle silhouette, iris hue and signature accessories";
  if (k === "e")
    return (
      en +
      (nano
        ? ". Use the chosen style for facial structure, eye makeup, body proportions and pose in one standalone illustration."
        : ". Discard the original rendering, facial treatment and static pose. Redraw facial structure, eye makeup and proportions in this style as one standalone illustration, not a turnaround.")
    );
  return (
    zh +
    (nano
      ? "。严格按当前画风重绘脸型、眼妆与比例，采用下述动态绘制单张独立插画。"
      : "，彻底抛弃参考图的常规画风、五官画法与静态站姿，严格按当前画风重绘脸型、眼妆与比例（绘制单张独立插画，非三视图）。")
  );
}
function nano41(ir, lang) {
  const en = lang === "en",
    k = en ? "e" : "z";
  const say = (v) => {
    let t = nanoClean4(v)
      .replace(/[。.]+$/, "")
      .replace(/（严格保留角色原瞳特征）/g, "，保留原瞳特征")
      .replace(/（转为轻盈素面丝绸质感并承接硬边碎光）/g, "，面料改用轻盈素面丝绸承接硬边碎光")
      .replace(/省略鼻点/g, "鼻部以平滑色面概括")
      .replace(/无描边/g, "纯色边界")
      .replace(/无高光/g, "哑光")
      .replace(/无印花/g, "素面");
    if (en) t = t.replaceAll("，", ", ").replace(/^./, (c) => c.toUpperCase());
    return t ? t + (en ? ". " : "。") : "";
  };
  const clauses = (items) => items.map(say).join("").trim();
  const intro = clauses([
    ir.antiCarryover
      ? en
        ? "Create a fresh illustration based solely on this description"
        : "本次独立创作，仅依据本条描述绘制"
      : "",
    reference41(ir, k, true),
    ir.style.core[k],
    ...ir.style.visual.map((x) => x[k]),
  ]);
  const people = clauses([
    castText(ir, k),
    ir.style.facialOverride[k],
    ...ir.subject.map((x) => x[k]),
    ir.craftGuards.hair?.[k],
  ]);
  const space = clauses([
    (en ? "Frame the image at " : "采用 ") + ir.ratio + (en ? "" : " 画幅"),
    ...sceneParts({ ...ir, textmode: null }, k),
    ir.craftGuards.hand?.[k],
    ...ir.lighting.map((x) => x[k]),
  ]);
  return { positive: [intro, people, space, say(ir.extra)].filter(Boolean).join("\n\n"), negative: "" };
}
