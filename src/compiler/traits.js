// v4.2 — separate composition kits from additive director controls.
const street42 = "rqRealityFusionStreetSnap";
const laceId421 = "ornateHeartPortrait";
const laceRecipe421 = Object.fromEntries(
  ["z", "e", "facialOverride", "neg", "nbStyle", "laceVersion"].map((k) => [k, byId.get(laceId421)[k]]),
);
const laceLegacy421 = {
  z: "中心对称的少女装饰肖像插画：单人正面半身到腰部以上，人物被置于大型心形或徽章式画框中，四周围绕蕾丝花纹、珠链、丝带、蝴蝶结、星月、爱心、十字、花朵等繁复装饰。整体是细腻手绘线稿、低饱和马卡龙或深色哥特限定配色、轻微纸张颗粒与柔和腮红，像少女收藏卡、圣像画框、梦幻杂志内页和徽章海报的结合。强调绝对居中、装饰边框的对称感和服装细节。",
  e: "Centered decorative girl portrait illustration: a single character shown frontally from bust-up to waist-up, placed inside a large heart-shaped or medallion-like frame. Surround the figure with ornate lace motifs, bead chains, ribbons, bows, stars, moons, hearts, crosses, flowers and other decorative elements. Use delicate hand-drawn linework, low-saturation pastel or dark gothic limited palettes, slight paper grain and soft blush. A hybrid of a shojo collectible card, sacred icon frame, dreamy magazine page and decorative badge poster. Emphasize perfect centering, symmetrical ornamental framing and clothing details.",
  neg: "photorealism, realistic depth of field, messy asymmetry, crowded background, extra unrelated figures, muddy rendering, broken hands, malformed anatomy, unreadable dense text",
};
function upgradeLace421(st) {
  // Keep a recoverable copy of locally edited fields, leaving all other state intact.
  const previous = {};
  for (const key of ["z", "e", "neg", "facialOverride", "nbStyle"]) {
    if (st[key] != null && st[key] !== laceLegacy421[key]) previous[key] = st[key];
  }
  if (Object.keys(previous).length) st.previous421 = previous;
  Object.assign(st, clone(laceRecipe421));
}

function lacePortrait421(ctx, ir) {
  const st = ctx.style;
  ir.style.core = sidePair(st);
  ir.style.nbStyle = irPair(st.nbStyle.zh, st.nbStyle.en);
  // Keep explicit motifs on the rim, leaving the center clear.
  const motif = ctx.native.scene;
  if (motif?.z && (!ctx.open || ctx.locks.scene)) {
    ir.scene = {
      source: "native",
      ...irPair(
        "饰有「" + motif.z + "」平面刺绣的蕾丝框缘内，框内保留柔雾纯色平面",
        "a heart with the " +
          motif.e +
          " motif embroidered along the rim and a flat, solid misty pastel interior",
      ),
    };
  } else ir.scene = { source: "fixed", ...irPair() };
  if (ir.action?.z) {
    ir.style.core.z = ir.style.core.z.replace(
      "纤细修长的双手优雅抬至脸侧微翘指尖或轻搭心框下缘蕾丝边",
      "纤细双手按指定手势自然穿插于框缘",
    );
    ir.style.core.e = ir.style.core.e.replace(
      "slender hands poised delicately near the face or resting lightly along the lower lace rim",
      "slender hands following the chosen gesture",
    );
  }
  // The role's silhouette and accessories stay intact. Strand texture comes from the style.
  for (const r of ir.roles) {
    r.identity.z = r.identity.z
      .replace("为利落厚色块", "以细丝勾勒")
      .replace("归并为少量宽大顺滑的连续波浪发束", "以轻盈细线勾出连续波浪")
      .replace("银白宽束波浪长发", "银白波浪长发");
    r.identity.e = r.identity.e
      .replace(" grouped into smooth broad locks", "")
      .replace("clean thick flat-cut", "finely drawn flat-cut")
      .replace(" gathered into a few broad cohesive flowing locks", "")
      .replace("Broad silver-white waves", "silver-white waves");
  }
  ir.lighting = ir.lighting.map((x) =>
    x.z === "深色背景下柔光"
      ? irPair("框缘深色刺绣上的柔光", "Soft light on darker rim embroidery")
      : x,
  );
  ir.guardrails = { z: [], e: [] };
  ir.craftGuards = ctx.hairHandSafe
    ? {
        warnings: [],
        hand: irPair(
          "指节自然，纤细指尖与袖口、蕾丝分界清晰",
          "natural knuckles and delicate fingertips clearly separated from cuffs and lace",
        ),
      }
    : { warnings: [] };
  // Border exemption applies to generic "border", not to a specific relief treatment.
  for (const k of ["z", "e"])
    if (
      st.neg?.includes("embossed relief border") &&
      !ir.negative[k].includes("embossed relief border")
    )
      ir.negative[k].push("embossed relief border");
  return ir;
}
function laceReference421(k, nano) {
  const lock = irPair(
    "参考图仅锁定角色发色、发型大轮廓、瞳色色相与核心服装配饰。",
    "Use the reference only for hair color, overall hairstyle silhouette, iris hue, and signature clothing and accessories. ",
  );
  const redraw = irPair(
    "以梦幻游丝彩线重新设计五官、适中眼型、比例与全部上色，绘制单张独立插画。",
    "Redraw the features, moderately sized eyes, proportions and all coloring with dreamy gossamer-thin colored lines in one standalone illustration.",
  );
  const discard = irPair(
    "抛弃参考图的常规厚涂、赛璐璐画法与萌系大眼。",
    "Discard the original impasto or cel shading and oversized anime eyes. ",
  );
  return nano ? lock[k].trim() : lock[k] + discard[k] + redraw[k];
}
// Preserve the bilingual source verbatim on the card. Convert its exclusions
// into affirmative media instructions only in the Nano Banana compiler.
function nanoLace421(ir, lang) {
  if (lang === "en")
    return ir.style.nbStyle.e
      .replace(
        "Completely transform the reference character into an",
        "Create a single standalone illustration in an",
      )
      .replace(
        "dreamy fashion illustration, replacing standard cel-shaded glossy anime rendering and dark black outlines (single standalone illustration, never a turnaround sheet)",
        "dreamy fashion style",
      )
      .replace(" rather than glossy specular bands; attire", ". Attire")
      .replace(
        "with poised hands",
        ir.action?.e
          ? "with the chosen hand gesture"
          : "with hair ornaments over the upper edge and fingertips near the cheek or on the lower lace rim",
      )
      .replace("Drawn with ultra-fine", "Redraw all features and forms with ultra-fine");
  return ir.style.nbStyle.z
    .replace(
      /^请彻底抛弃参考图[^，]+，将整幅作品完全重绘为/,
      "以梦幻游丝彩线重绘五官、比例与服饰，完成",
    )
    .replace("（绘制单张独立插画，严禁生成三视图）", "，画面为单张独立插画")
    .replace("心框内部为干净纯粹的低饱和柔雾纯色底", "心框内部采用干净平整的低饱和柔雾纯色底")
    .replace(
      "人物在心框中央自然破框穿插",
      ir.action?.z
        ? "人物在心框中央按指定手势自然破框穿插"
        : "人物在心框中央自然破框穿插，发饰越过上缘，指尖轻抬至脸侧或轻搭下缘蕾丝",
    );
}
function laceFace421(text) {
  return text
    .replace(/; /g, ". ")
    .replace(". very faint", ". Very faint")
    .replace(". soft peach", ". Soft peach")
    .replace("（严禁拉长颈部）", "")
    .replace(" (never elongated)", "")
    .replace("省略鼻梁", "鼻部以平滑肤色轻轻带过")
    .replace("omitted nose bridge", "a smooth, softly suggested nose");
}

function zone42(st) {
  return st.zone === "kit" || (!st.zone && st.stylePools?.length) ? "kit" : "director";
}
function enhanced42(st) {
  return zone42(st) === "director" && !!(st.styleTraits?.length || st.facialOverride);
}
function selectedTraits42(st, state) {
  const values = state.values._traits42?.[st.id]?.values;
  return (st.styleTraits || [])
    .map(
      (t) =>
        t.options.find((o) => o.id === values?.[t.id]) ||
        t.options.find((o) => o.id === t.defaultId) ||
        t.options[0],
    )
    .filter(Boolean);
}
function director42(ctx, ir) {
  const st = ctx.style,
    traits = ctx.traits42 || [],
    P = irPair;
  ir.traits42 = traits;
  ir.zone42 = "director";
  if (st.facialOverride) ir.style.facialOverride = P(st.facialOverride.zh, st.facialOverride.en);
  const hint = traits.find((o) => o.cameraHintZh || o.cameraHintEn);
  if (ctx.locks.camera && ctx.native.camera) {
    ir.camera = ctx.native.camera;
  } else if (hint) {
    ir.camera = P(hint.cameraHintZh || hint.cameraHintEn, hint.cameraHintEn || hint.cameraHintZh);
    if (ctx.locks.shot && ctx.native.shot) {
      ir.camera.z = ir.camera.z.replace(/全身|[（，]机位.*?）|，双脚.*$/g, "");
      ir.camera.e = ir.camera.e.replace(/full-body |, feet .*/g, "");
      ir.shot = ctx.native.shot;
    } else ir.shot = null;
    if (
      !ctx.locks.composition &&
      /特写|俯视|俯拍|平视|仰拍|胸像|半身|大头|近景|鸟瞰/.test(ir.composition?.z || "")
    )
      ir.composition = null;
  }
  if (st.id === laceId421) return lacePortrait421(ctx, ir);
  if (st.id !== street42) return ir;
  ir.style.core = sidePair(st);
  // For a short cut or a tied bun, keep the selected silhouette.
  if (ctx.cast.some((r) => ["flotte", "fina", "lilo"].includes(r.id))) {
    ir.style.facialOverride.z = ir.style.facialOverride.z.replace(
      "长发从肩后向左右大幅扇形舒展成",
      "沿各自原发型轮廓将发束归纳成",
    );
    ir.style.facialOverride.e = ir.style.facialOverride.e.replace(
      "fanning out widely behind the shoulders",
      "shaped along each character’s original silhouette",
    );
  }
  ir.style.rawRef = null;
  ir.guardrails = { z: [], e: [] };
  ir.guard = P(
    "角色保留二维硬边色块，背景保持手机原片质感。避免人物立体化与背景插画化。",
    "Keep crisp flat characters against candid smartphone photography. Avoid modeled figures and illustrated backgrounds.",
  );
  ir.craftGuards = { warnings: [] };
  if (ctx.hairHandSafe) {
    ir.safe42 = P(
      "手势优先双手插兜、双手捧杯或捧物，也可自然垂落。宽袖与指尖分开，避免单手拎细提手塑料袋造成粘连",
      "Favor hands in pockets, both hands cradling a cup or object, or arms resting naturally. Separate cuffs from fingers and avoid thin plastic bag handles catching on wide sleeves",
    );
    ir.safeNano42 = P(
      "双手优先插兜、轻捧杯子或其他物件，也可自然垂落，指尖与袖口轮廓清晰分开",
      "Hands rest in pockets, cradle a cup or object together, or hang naturally, with clear separation between fingertips and cuffs",
    );
  }
  return ir;
}
function refDirector42(k, nano) {
  if (k === "e")
    return (
      "Use the reference only for hair hue, hairstyle silhouette, iris hue and signature accessories. " +
      (nano ? "" : "Discard its usual six-head proportions and soft rendering. ") +
      "Redraw the face, hair shapes and proportions in the chosen style as one standalone illustration" +
      (nano ? "." : ", not a turnaround.")
    );
  return (
    "参考图仅锁定角色的发色、发型轮廓、瞳色色相与核心标志配饰，" +
    (nano ? "" : "彻底抛弃参考图的常规 6 头身比例与柔美画法，") +
    "按当前画风重绘五官、发片与比例，绘制单张独立插画" +
    (nano ? "。" : "（非三视图）。")
  );
}
function traitText42(ir, k, nano = false) {
  const field = (nano ? "nb" : "gpt") + (k === "e" ? "En" : "Zh");
  return (ir.traits42 || []).map((o) => o[field] || o.label).filter(Boolean);
}
function positive42(str) {
  return str
    .replace(
      /，拒绝半厚涂、柔焦喷枪渐变或油亮质感|，严禁动漫绘景|[、，]去除写实肌肉起伏|, completely avoiding painterly airbrushing, soft gradients or glossy 3D finishes|—no illustrated scenery| free of realistic muscle contours/gi,
      "",
    )
    .replace("省略鼻点", "鼻部以平滑色面概括")
    .replace("omitting the nose dot", "with a smooth nose plane")
    .replace("2.5头身呆萌 Q 版比例", "2.5头身Q版呆萌比例")
    .replace(/极度夸张大头/g, "协调头身比例")
    .replace(/不默认美容补光/g, "以现场光照亮面部")
    .replace(/no automatic beauty fill/gi, "natural facial light from the surroundings")
    .replace(/无额外文字|不要额外文字/g, "纯图像叙事")
    .replace(/避免整体泛黄/g, "白色保持中性");
}
function mix42(ctx, free) {
  const kit = buildStyle41(ctx),
    P = irPair,
    n = ctx.native,
    l = ctx.locks;
  // A locked general field replaces its equivalent kit field. Other modules remain intact.
  kit.style.visual = free.style.visual;
  kit.filtered = free.filtered;
  const scene = free.scene.z ? free.scene : n.scene;
  if (scene?.z) {
    const base =
      kit.style.id === "linelessCreamAvatar"
        ? P("场景概括为暖奶油色剪纸背景", "Translate the scene into warm cream paper shapes")
        : kit.scene;
    const place =
      kit.style.id === "crystalSpecimenGlitch"
        ? P("晶面倒映" + scene.z, "Crystal facets reflect " + scene.e)
        : kit.style.id === "retro80sVinylCover"
          ? P(
              "封套背景以网点描绘" + scene.z,
              "Render the sleeve background in halftones depicting " + scene.e,
            )
          : scene;
    kit.scene = { source: free.scene.source, ...combine([place, base]) };
  }
  if (free.wardrobe !== "classic" || ctx.explicitClassic) {
    kit.wardrobe = free.wardrobe;
    kit.roles.forEach((r, i) => (r.outfit = free.roles[i]?.outfit));
    kit.subject = kit.subject.filter((x) => !/经典原设|仅在衣摆/.test(x.z));
  }
  if (free.action?.z) {
    if (l.action || !kit.action) {
      kit.action = free.action;
      kit.craftGuards.hand = null;
    } else if (kit.style.modules.dessertKit || kit.style.modules.waterPose) {
      kit.scene = combine([
        kit.scene,
        P(
          "以环境细节暗示这一情节「" + free.action.z + "」",
          "Let details of the setting suggest the event “" + free.action.e + "”",
        ),
      ]);
      kit.scene.source = free.scene.source;
    } else kit.action = combine([kit.action, free.action]);
  }
  if (free.pose?.z && (l.pose || !kit.pose)) kit.pose = free.pose;
  kit.roles.forEach((r, i) => {
    if (free.roles[i]?.expression) r.expression = free.roles[i].expression;
  });
  if (free.prop) {
    if ((kit.style.modules.dessertKit || kit.style.modules.waterPose) && !l.action && !l.prop)
      kit.composition = combine([
        kit.composition,
        P("环境点缀" + free.prop.z, "Set dressing includes " + free.prop.e),
      ]);
    else kit.prop = free.prop;
  }
  if (l.camera || l.shot || l.composition || !kit.camera) {
    kit.camera = free.camera;
    kit.shot = free.shot;
  }
  if (free.composition) kit.composition = free.composition;
  kit.lighting = l.light ? free.lighting : [...kit.lighting, ...free.lighting];
  kit.layout = ctx.layout;
  if (ctx.textmode !== "none") {
    kit.textmode = ctx.textmode;
    kit.lettering = free.lettering;
  }
  return kit;
}
