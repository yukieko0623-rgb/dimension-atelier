// Gemini adapter. Never amend the archive, IR, or shared GPT/MJ text.
function nanoClean4(value) {
  return String(value || "")
    .replace(
      /(?:^|[\s。；;])(?:【|\[|#{1,4}\s*)?\s*(?:negative\s*prompt|负面提示词|负面词|负面约束)\s*(?:】|\]|[:：])?[\s\S]*?(?=\n\s*(?:【|\[|#{1,4}\s)|$)/gi,
      " ",
    )
    .replace(/\(([^()]+?):\s*\d*\.?\d+\)/g, "$1")
    .replace(/\d*\.?\d+::([\s\S]*?)::/g, "$1")
    .replace(/[【\[][^【】\[\]\n]{1,45}[】\]]/g, " ")
    .replace(/[；;]+/g, mark => punctuatedAnchors.has(value) ? mark : "，")
    .replace(/\s*\n+\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function nanoCore4(ir, lang) {
  if (ir.style.id === laceId421 && ir.style.nbStyle) return nanoLace421(ir, lang);
  let raw = readCore(ir, lang);
  if (ir.style.id === street42) raw = positive42(raw);
  return nanoVisualText(raw);
}

function nanoVisualText(raw) {
  return nanoClean4(nanoAnchors.get(raw) ?? raw)
    .replace("整体不是普通梦幻萌系插画，而是", "整体采用")
    .replace("，不幼态化不过度夸张", "，比例克制")
    .replace("，不能满头碎发乱飞", "，整体轮廓干净")
    .replace("，不为美化人物而额外补光", "，人物照明来自现场")
    .replace("，不将现实环境统一处理成传统动漫绘景", "，保留实景质感")
    .replace(
      "不将人物真人化或三维模型化，也不让人物像贴图一样浮在背景前",
      "二维人物凭借接触阴影与环境自然衔接",
    )
    .replace("，但不要做成滤镜效果", "，颗粒融入画面肌理")
    .replace("，不固定冷暖色调、室内外环境、时间、姿势或表情", "，其余特征由当前场景决定")
    .replace("，不作为本画风成立的必要条件", "")
    .replace("Not generic dreamy moe art: cinematic", "Use cinematic")
    .replace("without infantilization or exaggeration", "in balanced proportions")
    .replace("no cosmetic fill light", "with illumination motivated by the scene")
    .replace(", rather than generic anime scenery", "")
    .replace(
      "Neither photoreal human nor 3D character, no pasted-on cutout.",
      "Ground the drawn figures with natural contact shadows.",
    )
    .replace(", not a filter", ", integrated into the artwork")
    .replace(
      "no compulsory temperature, indoor/outdoor setting, time, pose or expression",
      "adapt the time, setting, temperature and poses to the scene",
    )
    .replace(", not prerequisites", "");
}
// Screen both editable DNA and notes. Drop an exclusion as a clause, never turn it into a request.
function nanoExcluded(value) {
  const enExclusion = /\b(?:no|not|never|without|none|nothing|neither|nor|nobody|nowhere|cannot|avoid\w*|omit\w*|exclud\w*|exclusion\w*|remov\w*|forbid\w*|prohibit\w*|eliminat\w*|negative\w*|lack\w*|non|zero|free of|rather than|instead of|except|unless|absen[ct]\w*|prevent\w*|discard\w*|restrict\w*|reject\w*|ban(?:ned|ning)?|ignore\w*|skip\w*|minus|missing)\b|n['’]t\b|-(?:free|less)\b/i;
  const zhExclusion = /[不无無勿非禁忌没沒甭]|未(?!来|來)|莫(?!兰迪|蘭迪)|(?<!识|識|分|区|區|特|个|個|性|类|類)[别別]|避免|拒[绝絕]|排除|去除|去掉|移除|省略|消除|防止|杜[绝絕]|远离|遠離|[负負][面向]|取消|舍弃|捨棄/;
  // In these phrases 别 describes fastening a pin, not a prohibition.
  const wording = value.replace(/密密麻麻别满|小别针/g, "饰");
  return enExclusion.test(value) || zhExclusion.test(wording);
}
function nanoTransferText(value, en) {
  const text = positive42(nanoClean4(value))
    .replace(/\bnegative[- ]space\b/gi, "open space")
    .replace(/positive-negative shapes/gi, "figure-ground shapes")
    .replace(/无边框/g, "满幅构图")
    .replace(/无描边/g, "色块界定轮廓")
    .replace(/无袖/g, "露臂")
    .replace(/无笑/g, "平静")
    .replace(/非对称|不对称/g, "错落均衡")
    .replace(/不同/g, "各异的")
    .replace(/非主流/g, "另类")
    .replace(/不均匀/g, "疏密有致")
    .replace(/不完美/g, "随性")
    .replace(/不可能路径/g, "超现实路径")
    .replace(/不透明/g, "实色")
    .replace(/不规则/g, "自然错落的")
    .replace(/无缝/g, "连贯")
    .replace(/^[,，\s]+|[。.,，\s]+$/g, "");
  if (!nanoExcluded(text)) return text;
  return text
    .replace(/(?:\s+|—)(?:and )?(?=(?:without|avoiding|excluding|rather than|instead of|free of|no)\b)/gi, ", ")
    .split(/[,，;；。!?！？\n]+|\.(?!\d)/)
    .map((clause) => clause.trim())
    .filter((clause) => clause && !nanoExcluded(clause))
    .join(en ? ", " : "，");
}

function transferNano(ir, lang) {
  const en = lang === "en", reshape = ir.fidelity === "reshape", target = ir.colorStrategy === "target";
  const dna = extractStyleDNA(ir.style, { platform: "nanobanana", lang });
  const note = nanoTransferText(ir.extraNote, en);
  const lines = en ? [
    "Reinterpret the uploaded reference image as a complete visual redraw in the target art medium, preserving the subject identity, pose, and spatial layout from the source image while unifying every surface under the target style's physical craft.",
    reshape
      ? "Preserve the core composition, pose flow, character identity, and scene layout of the reference image while harmonizing the head-to-body ratio, facial features, line rhythm, and stylized abstraction with the target art style."
      : "Align the camera angle, framing, silhouette, facial orientation, hand gestures, limb proportions, and background placement 1:1 with the reference image, translating every form cleanly through the target linework, shading, and surface texture.",
    target
      ? "Shift the overall color temperature, shadow tints, and atmospheric color grading to the target style's signature palette, while keeping the character's distinctive hair, eye, and main outfit hues clearly recognizable."
      : "Keep the hue distribution, dominant color scheme, and signature hair, eye, and outfit colors from the reference image, rendering them through the target style's pigment texture, tonal contrast, and lighting.",
    ir.curated && "Integrate the preserved subject cleanly into the target style's signature framing, border, and graphic layout composition.",
    "Target visual craft and rendering medium: " + dna + ".",
    "Every edge, brushstroke, shadow, highlight, and background surface shares this cohesive artistic language.",
    note && "Additional scene refinement: " + note + ".",
  ] : [
    "以本次上传的参考图为画面来源，运用目标画风的绘画媒介全面重绘，保留原图主体身份、姿态与空间布局，以统一的工艺质感呈现整个画面。",
    reshape
      ? "保留参考图的核心构图、动作走势、角色辨识度与场景布局，顺应目标画风自然重塑头身比例、五官结构、线条节奏与形体概括度。"
      : "镜头视角、构图裁剪、轮廓、面部朝向、手势、肢体比例与背景物体位置均与参考图保持 1:1 一致，以目标画风的线条、明暗和材质清晰呈现每个形体。",
    target
      ? "整体色温、暗部色偏与氛围色调统一采用目标画风的配色体系，角色标志性的发色、瞳色与主服饰颜色保持清晰可辨。"
      : "沿用参考图的色相分布、主次配色及角色标志性的发色、瞳色与服装固有色，以目标画风的颜料质感、明暗对比与光照重新表现。",
    ir.curated && "将保留的原图主体自然编排进目标画风的专属版式框架、边框与平面视觉设计中。",
    "目标视觉工艺与绘画媒介：" + dna + "。",
    "所有边缘、笔触、阴影、高光与背景表面共享统一的艺术语言。",
    note && "补充微调：" + note + "。",
  ];
  return { positive: lines.filter(Boolean).join(en ? " " : ""), negative: "" };
}

function compileNanoBanana(ir, lang = "zh") {
  if (ir.mode === "meta") return { positive: compileMeta(ir, "nanobanana", lang), negative: "" };
  if (ir.mode === "transfer") return transferNano(ir, lang);
  const result = composeNanoBanana(ir, lang);
  if (ir.blocked || !nanoExcluded(result.positive)) return result;
  // Screen the assembled prompt too: editable notes, cast, scene and kit modules all contribute.
  const positive = result.positive.split("\n").map(line =>
    line.replace(/(?:[^。.!?！？]|\.(?=\d))+[。.!?！？]?/g, sentence => {
      if (!nanoExcluded(sentence)) return sentence;
      const body = nanoTransferText(sentence, lang === "en");
      if (!body) return "";
      return sentence.match(/^\s*/)[0] + body + (sentence.match(/[。.!?！？]$/)?.[0] || "");
    }).trim()
  ).join("\n").trim();
  return { positive, negative: "" };
}

function composeNanoBanana(ir, lang) {
  const en = lang === "en",
    k = en ? "e" : "z",
    t = (z, e) => (en ? e : z);
  if (ir.blocked) return { positive: blockNotice[k], negative: "" };
  if (ir.style.facialOverride && ir.zone42 !== "director") return nano41(ir, lang);
  const clean = (v) =>
    nanoClean4(v)
      .replace(/，/g, en ? ", " : "，")
      .replace(/^[,，\s]+|[。.,，\s]+$/g, "");
  const text = (v) =>
      clean(v?.[k])
        .replace("不要添加无来源魔法辉光", "所有反光均有现场光源")
        .replace(/no unmotivated magical glow/i, "reflections from practical sources")
        .replace("，避免整体泛黄", "，维持白平衡")
        .replace(" without a yellow wash", " with balanced whites")
        .replace("界面抽象不出现可读私人信息", "界面以抽象色块概括")
        .replace("无额外图形装饰", en ? "uncluttered graphic space" : "简洁留白"),
    period = t("。", ". "),
    join = t("，", ", ");
  const sentence = (v) => {
    const body = clean(v);
    return body ? (en ? body.charAt(0).toUpperCase() + body.slice(1) : body) + period : "";
  };
  const list = (xs) => [...new Set(xs.filter(Boolean))].join(join);
  const { medium, fidelityMode } = ir.style.meta,
    g = fidelityMode === "strict_raw" ? null : ir.craftGuards;
  let intro = ir.antiCarryover
    ? t("本次独立创作，仅依据本条描述绘制。", "Create a fresh image based solely on this description. ")
    : "";
  if (ir.hasCharRef && ir.style.facialOverride) intro += reference41(ir, k, true) + (en ? " " : "");
  else if (ir.hasCharRef)
    intro += ir.constraints.sheet
      ? t(
          "参考图仅锁定角色身份，各视图统一采用下述画风。",
          "Use the reference for identity alone and render every view in the following style. ",
        )
      : ATELIER.directorDetails[ir.style.id]
        ? t(
            "参考图仅用于锁定角色身份特征，绘制一幅独立插画，线条、笔触、色彩与光影遵循下方画风。",
            "Use the reference solely for character identity. Render a single standalone illustration with linework, color and lighting in the following style. ",
          )
        : t(
          "参考图仅用于锁定角色身份特征，严禁生成三视图或多角度设定表，所有线条、笔触、色彩与光影严格服从下方画风。",
          "Use the reference only to establish character identity. Render one independent illustration, never a turnaround or multi-angle sheet. All lines, brushwork, color and lighting follow the style below. ",
        );
  const core = nanoCore4(ir, lang);
  intro += sentence(core);
  const details = list(ir.style.visual.map(text).filter((v) => v && !core.includes(v)));
  if (details && ir.style.id === street42) intro += sentence(details);
  else if (details) intro += sentence(t("细节采用", "Set the visual accents with ") + details);
  const guards = ir.guardrails?.[k]?.join(" ") || "";
  const flat = medium === "flat_print",
    photo = medium === "photo_hybrid";
  if (/3D|真人|写实|photoreal|live.action|realistic/i.test(guards) && !photo)
    intro += sentence(
      t(
        "人物轮廓与背景沿用同一种二维绘制语言",
        "Keep the figures and surroundings within the same two-dimensional visual language",
      ),
    );
  if (/塑料|plastic|airbrush/i.test(guards))
    intro += sentence(
      t("材质表面保留细微的笔触起伏", "Preserve fine variations in the painted surfaces"),
    );
  if (/高饱和|霓虹|bloom|saturat/i.test(guards))
    intro += sentence(
      t(
        "控制亮部色度，让边缘与底色清晰分离",
        "Keep highlights measured so edges read against their local colors",
      ),
    );
  const n = ir.roles.length,
    who = n === 1 ? text(ir.roles[0].name) : "众人";
  let subject =
    n > 1
      ? sentence(t("画面中有 " + n + " 位主角", "Frame " + n + " distinct main characters together"))
      : "";
  if (ir.style.facialOverride)
    subject += sentence(
      ir.style.id === laceId421
        ? laceFace421(ir.style.facialOverride[k])
        : positive42(ir.style.facialOverride[k]),
    );
  for (const v of traitText42(ir, k, true)) subject += sentence(positive42(v));
  for (const r of ir.roles) {
    const identity = text(r.identity).replace(/^简化|^simplified /i, "");
    let desc = en ? text(r.name) + " has " + identity : text(r.name) + "保留" + identity;
    const dress = ir.wardrobe === "classic" && text(r.outfit);
    if (dress) desc += t("，身穿", ", wearing ") + dress;
    subject += sentence(desc);
    if (
      text(r.expression) &&
      !(/^(自然微笑|natural smile)$/i.test(text(r.expression)) && /微笑|smile/i.test(text(ir.action)))
    ) {
      const expression = text(r.expression).replace("困倦冷淡轻张嘴", "神情困倦而淡然，嘴唇微张");
      subject += sentence(
        en
          ? "Give " + text(r.name) + " an expression of " + expression
          : (n > 1 ? text(r.name) : "") + expression,
      );
    }
  }
  if (ir.wardrobe !== "classic" && text(ir.roles[0]?.outfit))
    subject += sentence(
      t(n > 1 ? "众人统一穿着" : "服装选用", n > 1 ? "Dress the cast in " : "Dress the subject in ") +
        text(ir.roles[0].outfit).replace(
          "T恤＋斜挎机能包，猫耳帽＋像素徽章＋斜挎包挂件",
          "T恤，戴猫耳帽，斜挎机能包，以像素徽章和挂件点缀",
        ),
    );
  const action = text(ir.action),
    pose = text(ir.pose),
    prop = text(ir.prop);
  if (action || (pose && !/随动作自然|matching action/i.test(pose))) {
    const movement = list([action, /随动作自然|matching action/i.test(pose) ? "" : pose]);
    if (movement && ir.style.id === street42) subject += sentence(movement);
    else if (movement)
      subject += sentence(
        en
          ? "For the pose and gesture, " + movement.replace(/^./, (c) => c.toLowerCase())
          : "镜头捕捉" +
              who +
              list([/随动作自然|matching action/i.test(pose) ? "" : pose, action]).replace(
                "身体微前倾，手持手机向镜头展示界面",
                "身体微微前倾、向镜头展示手机界面",
              ) +
              "的瞬间",
      );
  }
  if (ir.safeNano42) subject += sentence(ir.safeNano42[k]);
  if (prop)
    subject += sentence(
      en ? "The main prop is " + prop : /屏幕朝向/.test(prop) ? prop : "画面中的主要道具是" + prop,
    );
  if (text(g?.hair)) subject += sentence((en ? "Render the hair as " : "") + text(g.hair));
  const hands = list([text(g?.hand), text(g?.sleeveHint)]);
  if (hands) subject += sentence(en ? "Show " + hands : hands);
  let space = sentence(
    t("采用 " + ir.ratio + " 画幅", "Frame the image at " + ir.ratio) +
      (text(ir.scene) ? t("，场景设在", ", set in ") + text(ir.scene) : ""),
  );
  const frame = list(
    [ir.camera, ir.shot, ir.composition]
      .map(text)
      .filter((v) => !/随场景自然|according to the scene|natural composition/i.test(v)),
  );
  if (frame && ir.style.id === street42) space += sentence(frame);
  else if (frame) space += sentence(t("取景采用", "Compose the view with ") + frame);
  if (ir.layout === "lock")
    space += sentence(
      t(
        "人物置于中下方，顶部约四成留作锁屏空间",
        "Place the figures below center and reserve the upper 40% for the lock screen",
      ),
    );
  if (ir.layout === "wide")
    space += sentence(
      t(
        "以周围环境引导视线，交代人物的空间关系",
        "Use the setting to lead the eye between subjects and establish scale",
      ),
    );
  const lights = ir.lighting.map(text).filter(Boolean);
  const rules = lights.filter((v) =>
    /^(?:主光与投影|沿画面主光|锁住暗部|Align cast|Separate light|Preserve shadow)/i.test(v),
  );
  const sources = lights.filter((v) => !rules.includes(v));
  if (!en && sources.length === 2 && /树影/.test(sources[1]) && /树影/.test(sources[0])) {
    space += sentence("午后日光穿过树冠，在人物和街道上投下斑驳的树影，衬出清凉的机能街拍氛围");
  } else if (sources.length === 2 && rules.length) {
    space += sentence(
      en
        ? "Light the scene with " + sources[0] + ", evoking " + sources[1]
        : "用" + sources[0] + "营造" + sources[1],
    );
  } else if (sources.length) space += sentence(list(sources));
  for (const rule of rules)
    if (!(photo && /主光与投影|Align cast/i.test(rule))) space += sentence(rule);
  if (flat)
    space += sentence(
      t(
        "将印刷画面正面平铺至满幅，画面本身占满纸面，让墨色边缘与纸张纤维自然咬合",
        "Present the finished artwork straight on and edge to edge, letting the printed inks settle into the paper grain",
      ),
    );
  else if (
    photo ||
    (!["pixel", "chibi", "sketch"].includes(medium) && /暗调|暗夜|低调光|low.key|noir/i.test(core))
  )
    space += sentence(
      t(
        "沿主光方向组织明暗，亮度随距离衰减，暗部保留环境冷暖色相，接触阴影与遮挡贴合空间层次",
        "Follow the key light across each surface with distance-based falloff, preserving warm and cool ambient hues in the shadows and anchoring contact shadows to the scene",
      ),
    );
  else if (medium === "watercolor")
    space += sentence(
      t(
        "用纸白托出亮面，以色层叠染表现远近",
        "Reserve paper white for highlights and build depth with overlapping washes",
      ),
    );
  else if (medium === "pixel")
    space += sentence(
      t(
        "用统一的像素网格和阶梯色块组织全部明暗",
        "Build light and shade from stepped color clusters on a consistent pixel grid",
      ),
    );
  else if (medium === "cel" || medium === "semi_impasto")
    space += sentence(
      t(
        "用明暗块面与前后遮挡交代纵深，投影顺着主光落在承托面上",
        "Build depth with overlapping shapes and value planes, letting shadows follow the key light onto supporting surfaces",
      ),
    );
  let end = "";
  if (ir.textmode === "none")
    space += sentence(t("画面以纯图像叙事", "Tell the story entirely through imagery"));
  else
    end += sentence(
      text(ir.lettering) ||
        t(
          ir.textmode === "theme" ? "文字排版呼应主题" : "文字仅采用指定内容",
          ir.textmode === "theme"
            ? "Integrate typography into the theme"
            : "Use only the supplied lettering",
        ),
    );
  const extra = nanoClean4(ir.extra);
  if (ir.style.id === street42) {
    const cute = ir.traits42?.some((o) => o.id === "cute25");
    const cleanStreet = (str) =>
      positive42(str)
        .replace(/Q\s*版/gi, (m, i, s) => (cute && s.slice(0, i).endsWith("2.5头身") ? "Q版" : "漫化"))
        .replace(/\s+,/g, ",")
        .replace(/  +/g, " ");
    intro = cleanStreet(intro);
    subject = cleanStreet(subject);
    space = cleanStreet(space);
  }
  if (extra) end += t("优先落实以下要求，", "Give highest priority to the following request. ") + extra;
  return {
    positive: [intro, subject, space, end]
      .map((v) => v.trim())
      .filter(Boolean)
      .join("\n\n"),
    negative: "",
  };
}
