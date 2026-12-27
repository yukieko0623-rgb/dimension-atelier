function mediumGuard(medium) {
  const media = {
    pixel: ["像素网格与阶梯轮廓", "pixel grid and stepped edges"],
    chibi: ["简化比例与手绘轮廓", "simplified proportions and hand-drawn contours"],
    flat_print: ["平面色块与印刷肌理", "flat shapes and print texture"],
    watercolor: ["颜料层次与纸面质感", "pigment layers and paper texture"],
    sketch: ["笔触方向与线条疏密", "stroke direction and line density"],
    photo_hybrid: ["人物质感与现场曝光关系", "subject texture and scene exposure"],
    semi_impasto: ["块面塑形与可见笔触", "painted planes and visible brushwork"],
    cel: ["线稿节奏与分层明暗", "line rhythm and layered shading"],
  };
  return media[medium] || media.cel;
}
function redLines(ir, k) {
  if (ir.guard) return "• " + ir.guard[k];
  const en = k === "e",
    t = (z, e) => (en ? e : z),
    q = ir.quality;
  const flat = ["pixel", "chibi", "flat_print", "sketch", "watercolor"].includes(ir.style.meta.medium);
  const m = mediumGuard(ir.style.meta.medium);
  const avoid = ir.guardrails[k].slice(0, 3);
  const undesired = [
    [
      /photographic background|photorealistic scenery|photorealistic rendering|photographic scenery|realistic hospital interiors/i,
      "写实背景",
      "photographic backgrounds",
    ],
    [
      /glossy (?:rendering|airbrushing)|airbrush|plastic finish/i,
      "光滑塑料质感",
      "polished plastic surfaces",
    ],
    [/neon bloom|saturated neon|high saturation rainbow/i, "高饱和霓虹泛光", "saturated neon bloom"],
    [/gore|realistic blood/i, "写实血腥细节", "graphic gore"],
    [/overwhelming flare|excessive bloom|excessive hdr/i, "过强泛光", "excessive bloom"],
    [/muddy colors/i, "浑浊色块", "muddy colors"],
  ];
  for (const [pattern, z, e] of undesired)
    if (avoid.length < 2 && ir.negative.e.some((x) => pattern.test(x)) && !avoid.includes(t(z, e)))
      avoid.push(t(z, e));
  if (
    !avoid.length &&
    !flat &&
    ir.style.meta.fidelityMode !== "strict_raw" &&
    ir.negative.e.some((x) => /photorealistic character|3D character/i.test(x))
  )
    avoid.push(t("人物真人化", "live-action characters"));
  const rules = [
    t("保留" + m[0], "Retain the " + m[1]) +
      (avoid.length ? t("，避免", " and avoid ") + avoid.join(en ? ", " : "、") : ""),
  ];
  if (ir.constraints.wordless)
    rules.push(
      t(
        "单一主体，无分身、倒影、拟人装饰或文字",
        "One subject only, without copies, reflections, personified motifs or lettering",
      ),
    );
  else if (q[3] || ir.anti)
    rules.push(
      t(
        "发型、瞳色和标志配饰与各自身份一致",
        "Keep each hairstyle, eye color and signature accessory distinct",
      ),
    );
  if (q[0] || ir.anti || q[1] || q[2]) {
    const geometry = [];
    if (q[0] || ir.anti)
      geometry.push(
        ir.style.meta.fidelityMode === "strict_raw"
          ? t("手脚结构与关节自然", "Keep hands, feet and joints natural")
          : t("肢体与手部姿态松弛协调，无多余肢体", "Natural, relaxed limbs and hands, no extra limbs"),
      );
    if (q[1] && !ir.exempt.includes("perspective"))
      geometry.push(t("落点与投影一致", "ground contact and shadows aligned"));
    if (q[2] && ir.prop) geometry.push(t("握持与遮挡可信", "believable grip and occlusion"));
    if (geometry.length) rules.push(geometry.join(en ? ", " : "，"));
  }
  const edits = [];
  if (q[4] && ir.hasCharRef && ir.roles.length > 1)
    edits.push(t("各角色参考图分别对应本人", "Use each reference for its own subject"));
  if (q[5]) edits.push(t("维持原曝光与色温", "Preserve exposure and color temperature"));
  if (q[6]) edits.push(t("仅修改指定区域", "Edit only the specified area"));
  if (edits.length) rules.push(edits.join(en ? ", " : "，"));
  if (rules.length < 2)
    rules.push(t("主体轮廓清晰，保持角色辨识度", "Keep the subject silhouette recognizable"));
  rules.push(t("无水印、签名或未指定文字", "Omit watermarks, signatures and unspecified lettering"));
  return rules.map((x) => "• " + x + (en ? "." : "。")).join("\n");
}
function transferGPT(ir, lang) {
  const reshape = ir.fidelity === "reshape", target = ir.colorStrategy === "target";
  const lines = lang === "en" ? [
    "Treat the uploaded reference image as the sole source of subject and scene content, and perform a complete visual style transfer redraw. Ignore any earlier scenes or settings from previous turns, and do not add or remove major characters or key props.",
    "",
    "[Strictly Locked Content & Structure]",
    "- Structure & Composition: " + (reshape
      ? "Preserve the core composition, pose flow, character identity, and scene layout of the reference image, while naturally adapting head-to-body proportions, facial styling, line rhythm, and shape stylization to fit the target art style."
      : "Maintain a strict 1:1 match with the reference image in camera angle, framing, facial orientation, pose, hand gestures, proportions, and background object placement."),
    "- Color & Palette: " + (target
      ? "Recolor the overall lighting temperature, shadow hues, and atmospheric color grading to match the target style's signature palette, while keeping the subject's iconic hair, eye, and primary outfit hues recognizable."
      : "Retain the exact hue distribution, dominant colors, and the subject's signature hair, eye, and outfit colors from the reference image, re-rendering only the tonal contrast, pigment texture, and lighting in the target style."),
    ir.curated && "- Layout Integration: Keep the core subject from the reference image and arrange it cleanly within the target style's signature framing, border, and graphic layout.",
    "",
    "[Full Visual Style Redraw]",
    "- Completely replace the original rendering medium, linework, brushwork, surface texture, and lighting logic. Remove all rendering artifacts of the source medium and redraw the entire image in the target style below:",
  ] : [
    "请以本次上传的参考图为唯一画面内容来源，对其进行彻底的画风转译重绘。忽略此前对话中的旧场景与旧设定，不要凭空增删主要角色或关键道具。",
    "",
    "【严格锁定项（构图与内容锚点）】",
    "- 结构与构图：" + (reshape
      ? "保留参考图的核心构图、动作走势、角色辨识度与场景语义，但允许顺应目标画风的审美规律，自然重塑头身比例、五官结构、线条张力与形体概括度。"
      : "镜头视角、构图裁剪、人物朝向、肢体动作、手势、头身比例与背景物体位置均与参考图保持 1:1 高度一致，禁止改动原图几何结构。"),
    "- 色彩与色调：" + (target
      ? "整体画面色温、暗部色偏与光影氛围统一切换至目标画风专属的色调体系，同时确保角色标志性的发色、瞳色与主服饰颜色依然清晰可辨。"
      : "严格沿用参考图的色相分布、主次配色及角色发色、瞳色与服装固有色，仅按目标画风重构明暗对比、颜料质感与受光表现。"),
    ir.curated && "- 版式适配：保留原图主体与核心互动关系，并将其自然编排进目标画风的专属版式框架、边框或平面视觉设计中。",
    "",
    "【全面重绘项（目标画风转译）】",
    "- 彻底替换原图的绘画媒介、线条语言、笔触质感与光影逻辑，完全抹除原图自带的渲染痕迹，以以下目标画风重新绘制整幅画面：",
  ];
  lines.push(extractStyleDNA(ir.style, { platform: "gpt", lang }));
  if (ir.extraNote) lines.push("", lang === "en" ? "[Additional Adjustments]" : "【补充微调】", "- " + ir.extraNote);
  return { positive: lines.filter((line) => line !== false).join("\n"), negative: "" };
}

function compileGPT(ir, lang = "zh") {
  if (ir.mode === "meta") return { positive: compileMeta(ir, "gpt", lang), negative: "" };
  if (ir.mode === "transfer") return transferGPT(ir, lang);
  const en = lang === "en",
    k = en ? "e" : "z",
    t = (z, e) => (en ? e : z);
  if (ir.blocked) return { positive: blockNotice[k], negative: "" };
  const parts = [],
    section = (zh, e, content) => parts.push(t("【" + zh + "】", "[" + e + "]") + "\n" + content);
  if (ir.antiCarryover)
    parts.push(
      t(
        ir.style.meta.positiveOnly ? "本次独立创作，仅依据本条提示绘制。" :
          "本次独立创作，忽略上轮画面与设定，仅依据本条提示绘制。",
        ir.style.meta.positiveOnly ? "Create a new image from this prompt alone." :
          "Create a new image from this prompt alone, ignoring earlier scenes and settings.",
      ),
    );
  const template = en ? null : ir.gpt;
  const core = readCore(ir, lang),
    detail = ir.style.visual.map((x) => x[k]).filter((x) => x && !core.includes(x));
  section(
    "画风与视觉语言",
    "Style and visual language",
    [template ? core + "。" : core, [...new Set(detail)].join(en ? "; " : "；")].filter(Boolean).join("\n"),
  );
  const subject = [];
  if (ir.style.facialOverride)
    subject.push(...[reference41(ir, k), ir.style.facialOverride[k]].filter(Boolean));
  else if (ir.hasCharRef && ir.style.meta.positiveOnly)
    subject.push(t("参考图仅锁定角色身份，按上述画风绘制单张独立插画。",
      "Use the reference for identity alone and draw a standalone illustration in the style above."));
  else if (ir.hasCharRef)
    subject.push(
      ir.constraints.sheet
        ? t(
            "参考图仅用于锁定角色外貌特征，各视图沿用上方画风。",
            "Use the reference for appearance only, with the same style in every view.",
          )
        : t(
            "参考图仅用于锁定角色外貌特征，请绘制单张独立插画（非三视图），所有线条、上色与光影严格服从上方画风。",
            "Use the reference only for character appearance. Draw one standalone illustration, not a turnaround, with linework, color and light in the style above.",
          ),
    );
  subject.push(...traitText42(ir, k));
  const g = ir.style.meta.fidelityMode === "strict_raw" ? null : ir.craftGuards;
  const sep = en ? "; " : "；";
  subject.push([castText(ir, k), g?.hair?.[k]].filter(Boolean).join(sep));
  if (ir.subject) subject.push(...ir.subject.map((x) => x[k]));
  section("主体与穿搭", "Subject and clothing", subject.join("\n"));
  section(
    "场景、动作与镜头",
    "Scene, action and framing",
    [
      template?.scene,
      [ir.ratio, ...sceneParts(ir, k), g?.hand?.[k], g?.sleeveHint?.[k]]
        .filter((x) => x != null)
        .join(sep),
    ].filter(Boolean).join("\n"),
  );
  const lighting = combine(ir.lighting, "；", "; ")[k];
  section("光影与色温控制", "Lighting and color temperature",
    [template?.lighting, lighting].filter(Boolean).join("\n"));
  section("画风红线", "Visual constraints", template?.redLines ?? redLines(ir, k));
  if (ir.extra) section("最高优先级额外要求", "Highest-priority user requirements", ir.extra);
  return { positive: parts.join("\n\n"), negative: ir.negative[k].join(", ") };
}
