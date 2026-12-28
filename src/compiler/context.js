// Elumi v2.1: preserve orbital imagery as a background motif, separate from her headwear.
function separateOrbits4(ir) {
  if (!ir.roles.some((r) => r.id === "elumi")) return;
  const space = (x) => {
    if (!x) return x;
    const z = x.z?.replace(/行星环/g, "行星轨道").replace(/星环/g, "天体轨道");
    const e = x.e
      ?.replace(/angel halo above head/gi, "angel motif in the margin")
      .replace(/wearable angel halo/gi, "angel motif")
      .replace(/\bhalos\b/gi, "rings of light")
      .replace(/\bhalo\b/gi, "ambient ring of light");
    return z === x.z && e === x.e ? x : { ...x, z, e };
  };
  if (ir.style.meta.fidelityMode !== "strict_raw") ir.style.core = space(ir.style.core);
  ir.style.visual = ir.style.visual.map(space);
  ir.lighting = ir.lighting.map(space);
  ir.prop = space(ir.prop);
}
function getStyleMeta(style) {
  const m = { ...defaultsMeta(), ...builtins.get(style?.id)?.meta, ...style?.meta };
  for (const k of ["negExempt", "allowDirectorOverride"])
    m[k] = Array.isArray(m[k]) ? [...m[k]] : defaultsMeta()[k];
  return m;
}
// Standard text only. Return extracted exclusions separately to avoid negative cues in visual descriptions.
// Keep editorial punctuation in the supplied bilingual anchors. Edited text still
// passes through the standard clause splitter and all exclusion checks.
const punctuatedAnchors = new Set(styles0.filter(st => st.meta?.positiveOnly)
  .flatMap(st => [st.z, st.e, st.z.replace(/。$/, ""), st.e.replace(/[.]$/, "")]));
// Preserve supplied punctuation in built-in visual descriptions. Nano uses a
// positive Chinese equivalent where GPT explicitly describes an exclusion.
const nanoAnchors = new Map();
const artworkAnchors = new Set();
const directorEnglish = new Set();
for (const style of styles0) {
  if (style.id !== "chibi_photo_overlay" && !ATELIER.directorDetails[style.id]?.gpt) continue;
  artworkAnchors.add(style.id);
  if (ATELIER.directorDetails[style.id]?.gpt) directorEnglish.add(style.e);
  for (const text of [style.z, style.z.slice(0, -1)]) {
    const positive = text
      .replace("呆萌、波澜不惊的松弛感", "呆萌、平静从容的松弛感")
      .replace("（弧度平淡，绝不画成夸张弯曲的弯月笑眼）", "，弧度极浅")
      .replace("无缝合成", "自然合成")
      .replace("柔和克制而不发白洗灰", "柔和克制，色阶饱满通透");
    nanoAnchors.set(text, positive);
    punctuatedAnchors.add(text);
    punctuatedAnchors.add(positive);
  }
  punctuatedAnchors.add(style.e);
  punctuatedAnchors.add(style.e.slice(0, -1));
}
function visualParts(input, lang) {
  const en = lang === "en",
    guards = [];
  let text = String(input || "")
    .replace(/\d*\.?\d+::([\s\S]*?)::/g, "$1")
    .replace(/\(([^()]+?):\s*[\d.]+\)/g, "$1");
  // These exact factory sentences describe anatomy and gaze, including clauses
  // beginning with “The character”. Edited text still uses the regular filters.
  if (en && directorEnglish.has(text)) return { text: text.replace(/[.]$/, ""), guards };
  const admin =
    /^冲突时|^若.*覆盖|^除明确|^按需选择|^指定换装|^发生冲突|^如有冲突|^以实际|^in case of conflict|^if (?:specified|there is a conflict)|^actual selections|^fixed rendering|明确选择优先|按用户锁定|明确授权|检查人体|仅授权时|明确提供的文字|(?:镜头|服装|动作|场景|表情|配色|装饰密度|人数|道具|角色).{0,30}独立(?:选择|输入)?$|(?:服装|服饰)(?:按|可按|可为|可选)|文字由用户|仅按用户指定|按用户指定|仅在用户指定|明确要求|只按指定|不把某一配色|具体场景、|由所选参数|保留参考角色|未授权|^explicit choices|respect locked|check anatomy|identity is|change (?:the )?(?:clothes|clothing|outfit)|(?:character )?identity,|use selected |only (?:as|when) specified|are independent|explicitly authorized|^preserve simplified|only with explicit|^never inherit|^do not inherit|^no fixed setting|再安放人物|见下方选项|实际选项优先|原设身份|参考场景|不可改变标志|^不继承|explicit controls|^reference setting|^then place|^subject and props|^telephones belong|以下方|为准|优先(?:遵循|于|执行)|若指定换装|具体模块|分支仅|仅作参考|仅复现本分支|兔耳非必需|不复制|不复刻|(?:保留|保持|锁定|不改变|不改动|禁止改变|不替换)(?:简化的)?(?:角色|原设|原有|原角色|标志|原瞳|星空眼)|原设服|原装|身份(?:是|、|独立)|(?:参考图|示例图|角色图)|可选主题|默认保留|特殊瞳孔|仅在选|^(?:开放|允许广角|构图与视觉创意|按实际选项|保留海风棱光|不固定|不继承|不强制|严格遵循)|下方选项|锁定项|明确授权|独立输入|不预设|自由选择|(?:发型|瞳色|发色).*(?:饰品|配件|头饰)|take[s]? precedence|reference (?:image|character|subject|person|gallery)|(?:preserve|retain|keep|lock|maintain) (?:the |each )?(?:character|signature|original|identity|hair|iris|starry)|actual choices|below|optional themes|eye symbols only|by default|explicit(?:ly)? (?:select|cho|lock|change)|selected (?:outfit|clothes)|^allow wide|^composition and visual|^retain the seaside|blind.box|^do not copy|^never copy|^only reproduce|independent input|not mandatory|unless (?:explicit|specified)|(?:reference|selected) (?:outfit|costume|only)|original clothing/i;
  const neg =
    /^(?:无需|不要|不得|不直接|不需要|不使用|不用|不做|不画|不添加|不采用|禁止|避免|而非|非真实|非写实|不真人|不3D|no |not |avoid |never |without |rather than |do not )/i;
  const out = [];
  for (let s of text.replace(/而非/g, "，而非").split(en ? /(?<!\d)\.\s+|[;；\n。]/ : /[。；\n]/)) {
    s = s.trim().replace(/[.。]+$/, "");
    if (!s) continue;
    if (
      /^(?:Character identity|Identity,|Respect locked|Check anatomy|Use selected |Role identity|Face, hairstyle|Keep signature|The character|Change clothing|Preserve (?:signature|simplified|character|the character|original)|(?:Scene|Setting|Camera|Characters|Composition|Wardrobe|Subject|Character|Outfit|Hair|Identity|Location|Expression|Clothing|Action|Palette|Costume|Pose|Props|Framing|Headcount|Number of characters|Cast|Count).{0,160}(?:are independent|independently|take priority|explicitly authorized|locked by))/i.test(
        s,
      )
    )
      continue;
    if (
      /^(?:构图与视觉创意|具体配色|具体衣装|具体服装|参考场景|角色身份|可选主题|仅复现|分支仅|保留角色原设|兔耳非必需|allow wide|composition and visual|use the supplied|reference setting|only reproduce|if .*outfit)/i.test(
        s,
      )
    )
      continue;
    if (
      /^(?:服装|角色、|服饰|道具、|镜头、|场景、|配色、|构图、|动作、|表情、|人数、).*(?:独立|锁定|可选|所选参数)/.test(
        s,
      )
    )
      continue;
    if (
      admin.test(s) &&
      /^(具体|保留|保持角色|角色身份|仅以|仅复现|开放|原设|分支|使用参考|不改变|选定|若指定|配色、|除明确|特[殊定]瞳孔|兔耳非必需|请|the selected|use the supplied|preserve |keep original|retain |simplify but preserve|in open|selected |only reproduce|eye symbols|composition and visual|allow wide)/i.test(
        s,
      )
    )
      continue;
    const clauses = [];
    for (let c of s.split(en ? /, +/ : /，/)) {
      c = c.trim();
      if (!c || admin.test(c)) continue;
      if (neg.test(c)) {
        guards.push(
          c
            .replace(/、不/g, "、")
            .replace(
              /^(?:避免|无需|不要|不得|不直接|不需要|不使用|不用|不做|不画|不添加|不采用|禁止|而非|非(?=真实|写实)|不(?=真人|3D)|no |not |avoid |never |without |rather than |do not )/i,
              "",
            ),
        );
        continue;
      }
      clauses.push(c);
    }
    if (clauses.length) out.push(clauses.join(en ? ", " : "，"));
  }
  const cleaned = [...new Set(out)].join(en ? ". " : "。");
  const original = text.replace(/[.。]$/, "");
  const keep = punctuatedAnchors.has(text) && cleaned === original.replace(/[;；]/g, en ? "." : "。");
  return { text: keep ? original : cleaned, guards: guards.filter(Boolean) };
}
function sanitizeVisualText(text, lang = "zh") {
  return visualParts(text, lang).text;
}
const sidePair = (v) =>
  Array.isArray(v) ? irPair(v[0], v[1]) : irPair(v?.z || "", v?.e || v?.z || "");
const combine = (items, z = "，", e = ", ") =>
  irPair(
    ...["z", "e"].map((k) =>
      [...new Set(items.map((x) => x?.[k]).filter(Boolean))].join(k === "z" ? z : e),
    ),
  );
const pickPair = (rows, z) => rows?.find((x) => x.z === z);
const isOpenIR = (mode) => ["open", "experiment"].includes(mode);
function resolveContext(state = s) {
  const original = state.styles.find(x => x.id === state.style) || state.styles[0];
  const variant = ATELIER.directorDetails[original.id]?.variants?.find(
    item => item.id === state.values?.fisheyeScene,
  );
  const style = variant?.e ? { ...original, z: variant.z, e: variant.e } : original;
  if (state.mode === "transfer" || state.mode === "meta") {
    const mj = style.e === builtins.get(style.id)?.e ? ATELIER.directorDetails[style.id]?.mj : "";
    const base = {
      mode: state.mode,
      style: { z: style.z, e: style.e, mj, medium: style.meta?.medium },
      curated: zone42(style) === "kit",
    };
    if (state.mode === "meta")
      return { ...base, ...metaOptions(state), ratio: style.aspect || style.ratio };
    return {
      ...base,
      mjVersion: ATELIER.directorDetails[style.id]?.mjVersion,
      fidelity: state.fidelity,
      colorStrategy: state.colorStrategy,
      extraNote: state.extraNote?.trim() || "",
    };
  }
  const live = state === s,
    id = state.style,
    v = state.values,
    locks = { ...state.locks };
  const meta = getStyleMeta(style);
  const unlocked42 = zone42(style) === "kit" && v._stylePools41?.[id]?.unlocked === true;
  if (unlocked42)
    meta.allowDirectorOverride.push("rendering", "lighting", "scene", "action", "camera", "outfit");
  const bb = v._bb221 || {},
    open = isOpenIR(bb.mode);
  const blind = open ? IRSources.blind?.(live ? null : bb) : null;
  const modules = live ? IRSources.modules?.() || {} : {};
  if (!live && DW223.modules[id])
    for (const k of ["scene", "composition", "action", "prop", "decor"]) {
      const value = v._modules223?.[k];
      modules[k] = pickPair(DW223.modules[id][k], value) || pickPair(state.pools[k], value);
    }
  const d = window.__director227,
    vd = window.__visual228;
  const director =
    open && v._director227?.on !== false ? (live ? d?.current() : v._director227?.card) : null;
  const policy = director
    ? live
      ? d.policy()
      : locks.outfit
        ? "locked"
        : v._director227?.outfit || "classic"
    : "";
  const cast = (
    live ? roles() : state.selected.map((k) => state.roles.find((r) => r.id === k)).filter(Boolean)
  ).map(normalizeRole);
  const branchKey = "branch_" + id,
    bs = BRANCH_DATA[id],
    branch = bs?.find((b) => b.name === v[branchKey]) || bs?.[0];
  const rows =
    live || id === s.style
      ? fields()
      : Object.keys(v)
          .filter((k) => state.pools[k] || k.startsWith("expr:"))
          .map((k) => [
            k,
            /^(mido|elumi|single|duo|group)$/.test(k) ? "动作 / 互动" : "",
            k.startsWith("expr:") ? { mido: "exprM", elumi: "exprE" }[k.slice(5)] || "expr" : k,
          ]);
  const native = {},
    activeLocks = { ...locks };
  for (const [key, label, pool] of rows) {
    if (key.startsWith("branch_") || key === "popVariant") continue;
    const k = label === "动作 / 互动" ? "action" : key.replace(/^detail(?:29|210|211)_[^_]+_/, "");
    const row = pickPair(state.pools[pool], v[key]);
    if (row) {
      native[k] = sidePair(row);
      activeLocks[k] = locks[key];
    }
  }
  for (const [key, x] of Object.entries(modules))
    if (x) {
      native[key] = sidePair(x);
      activeLocks[key] = locks["mod223_" + key];
    }
  const visual = {},
    byStyle = v._visual228?.byStyle?.[id],
    cinema = [],
    controls = {},
    titles = [];
  for (const [k, value] of Object.entries(byStyle?.values || {}))
    if (value && vd) {
      const item = (IRSources.visual?.some((row) => row[0] === k) ? vd.allowed(k, id) : [])?.find(
        (x) => x.id === value,
      );
      visual[k] = item ? sidePair(item) : null;
    }
  for (const [i, value] of Object.entries(v._cine223?.values || {})) {
    if (!value || (open && !v._cine223.locks?.[i])) continue;
    const row = IRSources.cinema?.[i]?.[2].find((x) => x[0] === value);
    if (row) cinema.push({ i: Number(i), ...sidePair(row) });
  }
  const spec = CANDIDATES303.find((x) => x.id === id),
    c = v._style303?.[id],
    title = c?.title?.trim() || "";
  for (const [k, options] of Object.entries(spec?.controls || {})) {
    const row = pickPair(options, c?.v?.[k]);
    if (!row) continue;
    if (k.startsWith("lettering")) titles.push(sidePair(row));
    else if (!window.__style303?.native.has(k) && (!open || c?.locks?.[k])) controls[k] = sidePair(row);
  }
  const pop = id === "pop" && POP_BRANCHES[v.popVariant] ? v.popVariant : null;
  const preset = live && bb.mode === "guided" ? IRSources.phone?.() || IRSources.quick?.() : null;
  const fusion = state.styles.find((x) => x.id === bb.fusion && x.id !== id);
  const source =
    meta.fidelityMode === "strict_raw" || !open
      ? sidePair(style)
      : irPair(pure303(style, "zh"), pure303(style, "en"));
  return {
    unlocked42,
    traits42: selectedTraits42(style, state),
    modules41: modules41(style, state),
    stylePools: state.pools.outfit,
    id,
    style,
    meta,
    source,
    cast,
    locks: activeLocks,
    native,
    branch,
    branchKey,
    pop,
    preset,
    bb,
    open,
    blind,
    director,
    policy,
    visual,
    cinema,
    controls,
    hasCinema: Object.values(v._cine223?.values || {}).some(Boolean),
    guard: live ? vd?.stockGuard?.() : null,
    fusion,
    titles,
    title: !c?.v?.letteringMode || c.v.letteringMode.startsWith("无字") ? "" : title,
    useSignatureProp: !!state.useSignatureProp,
    quality: v._quality225 || [],
    hairHandSafe: state.hairHandSafe === true,
    anti: state.anti,
    antiCarryover: !!v._fresh305?.antiCarryover,
    hasCharRef: state.hasCharRef !== false,
    ratio: state.ratio,
    layout: state.layout,
    textmode: state.textmode,
    explicitClassic: state.explicitClassic,
    extra: (state.extra || "").trim(),
  };
}
const commonNeg = {
  anatomy: [
    "bad anatomy",
    "extra limbs",
    "extra fingers",
    "missing fingers",
    "malformed hands",
    "dislocated joints",
    "mixed character features",
    "inconsistent shadows",
  ],
  duplicate: ["duplicate characters"],
  perspective: ["incorrect perspective"],
  ui: ["smartphone UI"],
  border: ["border"],
  grain: ["excessive digital noise"],
  marks: ["watermark", "signature"],
  text: ["unwanted text"],
};
const negTags = {
  duplicate: /duplicate (?:characters?|figures?)|重复角色|角色重复/i,
  perspective: /perspective|透视/i,
  ui: /\bUI\b|smartphone interface|手机界面/i,
  border: /\bborders?\b|边框|画框/i,
  grain: /grain|颗粒/i,
  text: /^(?:unwanted |random |extra |unrelated |unintended |incidental |无关|额外|多余)?(?:text|lettering|文字|文字错误|字样)$/i,
};
function negatives(ctx, exempt) {
  const parts = ctx.anti && !ctx.meta.positiveOnly ? Object.entries(commonNeg).flatMap(([k, a]) => (exempt.has(k) ? [] : a)) : [];
  function filter(raw) {
    const a = String(raw || "")
      .split(/[,，;；、。\n]+/)
      .map((x) => x.trim())
      .filter(Boolean);
    return [...new Set([...a, ...parts].filter((x) => ![...exempt].some((k) => negTags[k]?.test(x))))];
  }
  return { z: filter(ctx.style.negativeZh || ctx.style.neg), e: filter(ctx.style.neg) };
}
const opticalConflict =
  /景深|散景|眩光|镜头光晕|3D|三维渲染|虚化|写实(?:材质|光影|景深)|实拍|真实摄影|照片级|photoreal|live.action|depth of field|lens flare|bokeh|cinematic blur|realistic (?:material|lighting)/i;
const facetsIR = {
  line: /轮廓|线稿|描边|排线|线条|outline|linework|contour|hatch|inked/i,
  lighting: /光|影|反射|light|shadow|glow|reflect/i,
  palette: /色|蓝|粉|红|青|紫|黑|白|冷暖|灰|palette|color|blue|pink|gold|indigo|saturat/i,
  texture: /纸|纹理|质感|颗粒|笔触|网点|texture|grain|halftone|print|paper|brush|pigment/i,
  composition: /构图|留白|前景|透视|framing|negative space|perspective|composition|foreground/i,
};
function facetOf(row, k) {
  return irPair(
    ...["z", "e"].map(
      (side) =>
        String(row?.[side] || "")
          .split(/[，,。；;\n]|\.\s+/)
          .find(
            (t) =>
              facetsIR[k]?.test(t) &&
              !/(?:服装|穿着|衣装|角色身份|画风优先|^不|^no |outfit|costume|reference)/i.test(t) &&
              t.length < 180,
          )
          ?.trim() || "",
    ),
  );
}

const classicIR = (z) =>
  !z || /^(?:经典原设服装|原设服装$|简化原设服装|像素化经典原设服装|保留原设|原设经典)/.test(z);
const clothingIR =
  /外套|穿着|连衣裙|服装|上衣|衬衫|裙|T恤|夹克|胸针|披肩|衣装|服饰|穿搭|制服|洛丽塔|shirt|blouse|[ -]dress\b|gown|outfit|jacket|cape\b|coat\b|uniform|skirt|costume|clothing|wearing|brooch|fashion accessories/i;
function branchTechnique(row) {
  const technique =
    /线稿|墨线|线条|反射|倒影|光|色块|形状|线描|纯色|色彩|配色|高饱和|低饱和|色盘|纹理|笔触|铅笔|平涂|赛璐璐|材质|肌理|水彩|水粉|阴影|颗粒|印刷|留白|拼贴|网点|像素|边缘|渐变|细线|速写|描边|色调|排线|光晕|明暗|对比|笔刷|ink|wash|color|shade|shading|contrast|line|render|reflection|light|shadow|flat|palette|grain|texture|collage|cel\b|pixel|watercolor|saturated|halftone|brush/i;
  const unwanted =
    /快捷参数|参考场景|实际选项|具体|分支|镜头|近摄|俯拍|特写|全身|视角|人行道|手持|抱着|摄影机|瞳孔|风景区|reference|actual |selected |close.up|holding|portrait|viewpoint|branch |full.body|background of|prop /i;
  return irPair(
    ...["z", "e"].map((side) =>
      String(row?.[side] || "")
        .split(/[。；，,;\n]|\.\s+/)
        .filter((t) => technique.test(t) && !clothingIR.test(t) && !unwanted.test(t))
        .join(side === "z" ? "，" : ", "),
    ),
  );
}
// PromptIR v1 · optional craft constraints. Random selection is separate from manual options.
const riskyGesture =
  /双手OK眼镜|食指交叉X|双手比心框住一只眼睛|一手食指指向镜头|双手指枪|单手托腮|轻碰头侧蝴蝶结|互相整理头饰|拉下墨镜|making OK signs|crossing both index fingers|framing one eye|pointing toward (?:camera|lens)|double finger gun|chin on one hand/i;
const craftText = (...rows) =>
  rows
    .filter(Boolean)
    .map((x) => (typeof x === "string" ? x : [x.z, x.e].join(" ")))
    .join(" ");
function safeDrawPool(k, rows, describe = (x) => craftText(x)) {
  if (
    !s.hairHandSafe ||
    !rows?.length ||
    !/^(?:mido|elumi|duo|single|group|action|gesture|pose|chekiPose|candyAct|presence3081_action)$/.test(
      k,
    )
  )
    return rows;
  const safe = rows.filter((x) => !riskyGesture.test(describe(x)));
  return safe.length ? safe : rows;
}
const inkPriority =
  /doodle|monoPopPoster|chinesePixelPop|pixelPopSchool|cobaltInk|noirInk|woodblock|spotColorFashion|mutedEmotion|amberMidnight|nightScreenprint|rock|graffiti|rustNoirManga|粗黑|黑色粗线|粗重黑|墨线|单色|黑白留色|浮世绘|版画|粗线条|暗黑涂鸦|monochrome|(?:thick|bold|heavy) black|ink (?:outlines?|lines?|contours?)|ukiyo-e/i;
function resolveHairGuard(ctx, ir, compact = false) {
  const { medium, fidelityMode, simplifyRole } = ir.style.meta;
  if (
    !ctx.hairHandSafe ||
    fidelityMode === "strict_raw" ||
    simplifyRole ||
    ["pixel", "chibi", "sketch"].includes(medium)
  )
    return null;
  const hairGuard = ir.style.meta.hairGuard;
  if (hairGuard?.z && hairGuard?.e) return irPair(hairGuard.z, hairGuard.e);
  const moving =
    /跑|跃|跳|飞|风|漂浮|失重|转身|吹|奔|\b(?:run|jump|fly|wind(?!ow)|float|breeze|twirl)/i.test(
      craftText(ir.scene, ir.action, ir.pose),
    );
  const tinted =
    ["cel", "semi_impasto", "photo_hybrid", "watercolor"].includes(medium) &&
    !inkPriority.test(craftText(ir.style.id, ctx.source, ir.style.core, ...ir.style.visual));
  const hair = compact
    ? irPair(
        moving ? "宽发束顺势轻摆，发尾收束" : "宽大发束垂顺，发尾收束",
        moving
          ? "Broad locks sweep together with tidy ends"
          : "Smooth broad locks fall together with tidy ends",
      )
    : moving
      ? irPair(
          "长发整片顺势轻摆、归并为宽大发束、发尾整齐收束",
          "long hair sweeping together in smooth broad cohesive locks with tidy ends",
        )
      : irPair(
          "长发归并为少片顺滑宽大发束、自然垂坠、发尾整齐收束",
          "long hair grouped into a few smooth broad locks with natural weight and tidy ends",
        );
  if (ir.roles.some((r) => ["flotte", "fina", "lilo"].includes(r.id))) {
    hair.z = "发型轮廓利落，发束收束";
    hair.e = "Defined silhouettes with smooth cohesive locks";
  }
  if (tinted) {
    hair.z += compact ? "，浅色色线轻勾" : "，发丝以柔和浅色色线勾勒、减少内部细线";
    hair.e += compact
      ? ", sparse soft tinted contours"
      : ", soft tinted hair contours with minimal inner strands";
  }
  return hair;
}
const busyHands =
  /双手|抱着|捧着|抱胸|牵手|共撑|比心|both hands|hug|in both hands|fold (?:her|his|their) arms|hand in hand/i;
const gestureCue =
  /手(?!机|帐|账|提包|绘|表|袋|链|套|持相机视角)|指向|手持|手指|食指|掌心|双?臂|肘|托腮|扶|握|抓|持(?:有|伞|杯|书)|捧|拥抱|抱住|端着|端起|递|举|提着|捏|取出|拿|撑伞|挽|整理|触|轻碰|比[心V]|捂|轻提|拉下|拉低|伸出|翻阅|翻书|抱玩偶|抱紧|搂|自拍|挥|抚|拨|弹奏|托起|搭在|\b(?:hands?|palms?|fingers?|arms?|elbows?|gestures?|pointing|reach|offer|lift|grasp|grip|touch|adjust|hold|holding|hug|carry|carrying|wave|waving|selfie)\b/i;
const usesHands = (x) => busyHands.test(x) || gestureCue.test(x);
// Keep the body position when a second, unlocked clause competes for the same hands.
function bodyPose(pose) {
  const body = irPair(
    ...["z", "e"].map((k) =>
      (pose[k] || "")
        .split(/[，,；;。·]/)
        .map((t) => {
          if (!usesHands(t)) return t.trim();
          if (k === "z" && /^一手扶手机边框前冲/.test(t)) return "前冲";
          if (k === "e" && /^Sideways umbrella pose/i.test(t)) return "Sideways stance";
          if (k === "z" && /^手肘内收/.test(t)) return "";
          const prefix = t
            .split(
              /(?:微微)?(?:双手|一手|抬手|伸手|双肘|扶|递物|撑伞|挥手|抱胸|捧|比心|托腮|抱着|牵手)|\s+(?:with|and|to)\s+(?=[^,]*(?:hand|elbow|reach|offer|grip|hold|wave|arm|touch))/i,
            )[0]
            .trim();
          return prefix !== t && !usesHands(prefix) ? prefix : "";
        })
        .filter(Boolean)
        .join(k === "z" ? "，" : ", "),
    ),
  );
  return body.z || body.e ? body : null;
}
function resolveHandGuard(ctx, ir) {
  const out = { hand: null, sleeveHint: null, warnings: [] };
  if (!ctx.hairHandSafe || ir.style.meta.fidelityMode === "strict_raw" || ir.constraints.sheet)
    return out;
  const action = craftText(ir.action);
  if (!ctx.locks.pose && busyHands.test(action) && usesHands(craftText(ir.pose)))
    ir.pose = bodyPose(ir.pose);
  const frame = craftText(ir.shot, ir.composition, ir.camera),
    motion = craftText(ir.action, ir.pose);
  if (
    ["9:20", "9:16"].includes(ir.ratio) &&
    /全身|环境(?:大|中)?远景|full[- ](?:body|length)|environmental (?:wide|long) shot/i.test(frame)
  )
    out.warnings.push(
      "提示：超长竖幅全身手部像素较少，较易崩手；建议改三分之二身，或保留满意底片二轮局部修手。",
    );
  if (
    /极高角度广角|超低机位广角|鱼眼|超近距离广角|fish[- ]?eye/i.test(frame) &&
    /伸手|指向|手伸向|前景手|手向前伸|reach(?:ing)? (?:out|toward)|point(?:ing)? (?:toward|at)/i.test(
      motion,
    )
  )
    out.warnings.push("提示：强广角前景手部透视较易变形，若出图崩手建议二轮局部换简化手势。");
  const closeup =
    /面部特写|脸部特写|半脸特写|大脸特写|(?:face|facial) close[- ]?up|close[- ]?up of (?:the )?face/i.test(
      frame,
    );
  const support = craftText(ir.action, ir.pose, ir.prop);
  out.hand = usesHands(motion)
    ? irPair("手势松弛、手指自然轻并", "relaxed hands with fingers softly together")
    : closeup
      ? null
      : /坐|沙发|长椅|椅子|\b(?:sit|seat|lounge|sofa|bench)/i.test(craftText(motion, ir.shot))
        ? irPair("双手轻搭膝上，手指自然轻并", "hands resting on lap, fingers softly together")
        : /杯|饮|书|包|点心|花|伞|手机|糖|灯|\b(?:cup|drink|book|bag|phone|snack|umbrella|flower)/i.test(
              support,
            )
          ? irPair("双手稳托物品，手指自然贴合", "hands cradling the object, fingers gently curved")
          : /走|步|跑|迈|\b(?:walk|stride|jog|run)/i.test(motion)
            ? irPair("手臂垂落轻摆，手掌放松轻合", "arms swinging naturally, hands loosely closed")
            : irPair("双手轻搭身前，手指自然轻并", "hands resting in front, fingers softly together");
  const long =
    /冬装|大衣|毛衣|针织|浴衣|和服|长袖|斗篷|连帽衫|开衫|卫衣|\b(?:coat|sweater|knit|yukata|kimono|hoodie|cardigan|cape|long[- ]sleeve)/i;
  const bare =
    /短袖|无袖|吊带|夏装|T恤|短T|\b(?:tee\b|t[- ]?shirt|sleeveless|short[- ]sleeve|tank top|summer outfit|spaghetti strap)/i;
  const eligible =
    ir.roles.length &&
    ir.roles.every((r) => {
      const dress = craftText(
        r.outfit,
        ir.wardrobe === "classic" && ctx.cast.find((c) => c.id === r.id)?.classicOutfit,
      );
      return (
        !bare.test(dress) &&
        (ir.wardrobe === "classic" ? r.longSleeveClassic === true : long.test(dress))
      );
    });
  if (eligible && !bare.test(ctx.extra))
    out.sleeveHint = irPair(
      "袖口略长自然微遮手腕",
      "slightly long sleeves softly overlapping the wrists",
    );
  return out;
}
function craftConstraints(ctx, ir) {
  const { hand, sleeveHint, warnings } = resolveHandGuard(ctx, ir);
  let hair = resolveHairGuard(ctx, ir);
  // Choose complete phrases before compiling. Count separators too.
  const rows = [hair, hand, sleeveHint].filter(Boolean);
  if (
    hair &&
    (rows.reduce((n, v) => n + 1 + v.z.length, 0) > 45 ||
      rows.reduce((n, v) => n + v.e.split(/\s+/).length, 0) > 30)
  )
    hair = resolveHairGuard(ctx, ir, true);
  return { hair, hand, sleeveHint, warnings };
}
