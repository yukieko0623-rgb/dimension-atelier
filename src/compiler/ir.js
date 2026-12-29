function arbitrateAndBuildIR(ctx) {
  // Style-only modes bypass cast, scene, wardrobe and kit arbitration.
  if (ctx.mode === "transfer" || ctx.mode === "meta") return ctx;
  if (zone42(ctx.style) === "kit" && !ctx.unlocked42) return buildStyle41(ctx);
  const { id, meta, style, cast, native: n, locks, open, branch, director: d, bb } = ctx;
  const strict = meta.fidelityMode === "strict_raw",
    presence = id === PRESENCE3081_ID,
    cheki = id === "chekiDraw",
    crimson = id === "crimsonCalligraphy",
    candy = id === "candyDecora";
  const fixed = cheki || crimson || candy,
    flat =
      !ctx.unlocked42 && ["flat_print", "pixel", "chibi", "watercolor", "sketch"].includes(meta.medium);
  const protectedStyle = flat || strict,
    allowed = new Set(meta.allowDirectorOverride),
    filtered = [],
    visual = [],
    lights = [],
    guards = { z: [], e: [] };
  const clean = (row) => {
    const result = irPair();
    for (const k of ["z", "e"]) {
      const a = visualParts(row?.[k], k === "z" ? "zh" : "en");
      result[k] = a.text;
      guards[k].push(...a.guards);
    }
    return result;
  };
  const add = (x, target = visual) => {
    if (!x?.z && !x?.e) return;
    if (flat && opticalConflict.test(x.z + " " + x.e)) {
      filtered.push("光学效果");
      return;
    }
    if (!target.some((t) => t.z === x.z && t.e === x.e))
      target.push(strict ? sidePair(x) : irPair(x.z || "", x.e ?? ""));
  };
  const use = (k) => !open || locks[k] || fixed;
  const value = (k) => (use(k) ? n[k] : null);
  const family = n.garment || n.costume;
  const explicitOutfit = locks.outfit && (!classicIR(n.outfit?.z) || ctx.explicitClassic);
  const authorized =
    d && ["adaptive", "creative"].includes(ctx.policy) && !fixed && !locks.garment && !locks.costume;
  let outfit = null,
    wardrobe = "classic";
  if (crimson) {
    wardrobe = "embedded";
  } else if (candy) {
    outfit = combine([n.candyOutfit, n.candyAccessories]);
    wardrobe = "module";
  } else if (explicitOutfit) {
    if (!classicIR(n.outfit?.z)) {
      if (presence && /授权/.test(n.outfit.z)) {
        outfit =
          d && !d.adaptive
            ? sidePair(d.outfit)
            : irPair("贴合当前活动的日常服饰", "Casual clothing suited to the activity");
        wardrobe = /原创/.test(n.outfit.z) ? "creative" : "adaptive";
      } else {
        outfit = n.outfit;
        wardrobe = "native";
      }
    }
  } else if (authorized) {
    wardrobe = ctx.policy;
    outfit = d.adaptive
      ? irPair("适合现场活动的轻便服饰", "Clothing suited to the activity")
      : sidePair(d.outfit);
    if (wardrobe === "creative") outfit = combine([outfit, irPair("原创剪裁", "original tailoring")]);
  } else if (family && !classicIR(family.z) && !cheki) {
    wardrobe = "module";
    outfit = combine([family, n.accessory]);
  } else if (!presence && !cheki) {
    const selected = !classicIR(n.outfit?.z) ? n.outfit : null;
    const z =
      branch?.profile?.outfit ||
      (["military", "tech", "bridal"].includes(id) ? style.profile?.outfit : null);
    const branchOutfit =
      !classicIR(z) && (!open || locks[ctx.branchKey] || ["military", "tech", "bridal"].includes(id))
        ? pickPair(ctx.stylePools || [], z)
        : null;
    outfit = selected || branchOutfit || null;
    if (outfit) wardrobe = selected ? "native" : "branch";
  }
  const presetOutfit = ctx.preset?.values?.outfit;
  if (wardrobe === "classic" && !explicitOutfit && !classicIR(presetOutfit)) {
    const look = pickPair(ctx.stylePools, presetOutfit);
    if (look) {
      wardrobe = "preset";
      outfit = sidePair(look);
    }
  }
  const roles = cast.map((r) => {
    let identity = sidePair(meta.simplifyRole ? r.chibiIdentity : r.identity),
      dress = outfit;
    const seed = Object.hasOwn(atoms, r.id) ? atoms[r.id] : null;
    if (wardrobe !== "classic" && (!seed || clothingIR.test(identity.z + identity.e)))
      for (const k of ["z", "e"]) {
        identity[k] = identity[k]
          .split(/[，。；,;]|\.\s+/)
          .filter((t) => !clothingIR.test(t))
          .join(k === "z" ? "，" : ", ");
      }
    if (wardrobe === "classic") {
      dress = sidePair(r.classicOutfit);

      if (ctx.hasCharRef || meta.simplifyRole) {
        for (const k of ["z", "e"])
          dress[k] =
            seed && dress[k] === seed[1][k] ? seed[3][k] : dress[k].split(/[，。；,;]|\.\s+/)[0];
      }
    }
    if (
      ctx.hasCharRef &&
      !meta.simplifyRole &&
      seed &&
      identity.z === seed[0].z &&
      identity.e === seed[0].e
    )
      identity = sidePair(seed[4]);
    if (
      meta.simplifyRole &&
      wardrobe !== "classic" &&
      seed &&
      r.chibiIdentity.z === seed[2].z &&
      ["leona", "lilo", "koran"].includes(r.id)
    )
      identity = sidePair(seed[4]);
    // Keep the saved wording intact while producing positive-only visual instructions.
    if (r.id === "flatwhite" && identity.z === seed?.[0].z)
      identity.z = identity.z.replace("披散不扎发", "头发完全自然披散");
    if (meta.simplifyRole && r.id === "lilo" && identity.z === seed?.[2].z)
      identity.z = identity.z.replace("与小锤轮廓", "");
    return {
      longSleeveClassic: r.longSleeveClassic === true,
      signatureProp: r.signatureProp ? sidePair(r.signatureProp) : null,
      id: r.id,
      name: irPair(r.name, r.en || r.name),
      identity,
      outfit: dress ? sidePair(dress) : null,
      expression: value("expr:" + r.id) || null,
    };
  });
  // Frozen definitions are referenced by immutable archive id. No raw administrative lines enter the IR.
  const rawRef =
    strict && rawLibrary.get(id)?.z === ctx.source.z && rawLibrary.get(id)?.e === ctx.source.e
      ? id
      : null;
  const core = rawRef ? null : strict ? ctx.source : clean(ctx.source);
  if (core && !strict) {
    core.z ||= "自由构思绘画媒介与笔触";
    core.e ||= "Expressive illustration with freely chosen medium and marks";
  }
  if (core && !strict && (wardrobe !== "classic" || id === "mutedEmotion"))
    for (const k of ["z", "e"]) {
      // “Uniform” line weight and satin clothing folds are rendering instructions.
      if (artworkAnchors.has(id) && ctx.source[k] === builtins.get(id)?.[k]) continue;
      core[k] = core[k]
        .split(k === "z" ? /[，。]/ : /, |\.\s+/)
        .filter((c) => !clothingIR.test(c) || /服装细节|garment detail|fabric detail/.test(c))
        .join(k === "z" ? "，" : ", ");
    }
  if (id === "catcapStreet" && open && !locks.scene && core) {
    core.z = core.z.replace("林荫街道采用", "");
    core.e = core.e.replace("illustrated tree-lined streets with", "illustrated environment with");
  }
  if (ctx.pop) {
    add(
      ctx.pop === POP_VARIANTS[1]
        ? irPair(
            "粗细变化漫画墨线，限定高饱和色盘，硬边赛璐璐阴影，水光、圆形网点与爱心气泡",
            "Variable manga ink, saturated limited palette, crisp cel shadows, wet glints, halftone dots and heart bubbles",
          )
        : irPair(
            "薄荷、粉紫、冰蓝的马卡龙 Y2K 贴纸，渐变镜片与虹彩反光",
            "Macaron Y2K stickers in mint, lilac and ice blue, gradient lenses and iridescent reflections",
          ),
    );
    if (n.popTheme) add(clean(irPair(popExtraZ[n.popTheme.z] || n.popTheme.z, n.popTheme.e)));
    add(n.popDecor);
    if (core) {
      core.z = core.z.replace("糖果粉、亮天蓝、柠檬黄撞色，", "");
      core.e = core.e.replace(/candy pink[^.]*?yellow,?\s*/i, "");
    }
  }
  if (branch && !strict && (!open || locks[ctx.branchKey] || !DW223.modules[id])) {
    const tech = clean(branchTechnique(branch));
    if (!tech.e && tech.z) {
      const visualEN = {
        纯白摄影棚留白中: "White studio negative space",
        纸面哑光: "Matte paper texture",
        "倾斜地平线、低角度夕照、水面和草穗的晶亮碎光":
          "Tilted horizon, low sunset glints on water and grass seedheads",
      };
      tech.e =
        visualEN[tech.z] ||
        (/^像素生活场景参考/.test(tech.z)
          ? branch.e.match(/Pixel slice-of-life reference: ([^.]+)/i)?.[1] || ""
          : "");
    }
    if (tech.z && !core?.z.includes(tech.z)) add(tech);
  }
  if (
    id === "cinemaPaintLight" &&
    DW216.branches[id]?.some((b) => b.name === branch?.name) &&
    !branch?.id?.endsWith("218")
  )
    add(clean(branchTechnique(DW216.travelStyleText)));
  if (ctx.preset && ctx.preset.sub && !branch)
    add(branchTechnique(irPair(ctx.preset.sub, ctx.preset.en || "")));
  const visualKeys = [
    "palette",
    "ui",
    "subfamily",
    "spotAccent",
    "spotArea",
    "chekiDecor",
    "pxPalette",
    "pxDecor",
    "pxGrid",
    "pxDither",
    "dwPalette",
    "dwTexture",
    "dwBorder",
    "dwInk",
    "dwShadow",
    "dwFx",
    "flower220",
    "leaf220",
    "flowerPlace220",
    "flowerDensity220",
    "deskPalette220",
    "deskDensity220",
    "deskGoods220",
    "outline220",
    "pattern220",
    "dots220",
    "ratioBody220",
    "gloss220",
    "emotion220",
    "layer220",
    "prism221_concept",
    "prism221_effect",
  ];
  for (const k of visualKeys)
    if (n[k] && (!open || locks[k] || !["dwProp", "deskGoods220", "prism221_concept"].includes(k)))
      add(clean(n[k]));
  if (n.fx220 && !/^无/.test(n.fx220.z) && protectedStyle) filtered.push("电影光效");
  else if (n.fx220 && !/^无/.test(n.fx220.z))
    for (const k of ["fx220", "fxDensity220", "fxFocus220"]) add(n[k]);
  if (value("decor")) add(clean(n.decor));
  if (n.chekiColor && n.chekiText?.z !== "仅装饰无文字")
    add(irPair("留言墨色为" + n.chekiColor.z, "Lettering ink in " + n.chekiColor.e));
  for (const item of Object.values(ctx.controls)) add(clean(item));
  if (ctx.guard && !strict) add(clean(sidePair(ctx.guard)));
  if (protectedStyle && ctx.hasCinema) filtered.push("电影光影");
  if (ctx.cinema.length) {
    if (id === "cinematicPrism223")
      ctx.cinema.forEach((row) => {
        if (row.i >= 2 && row.i <= 4) {
          if (!locks.light) add(row, lights);
        } else add(row);
      });
    else if (protectedStyle) filtered.push("独立电影光影");
  }
  for (const [k, x] of Object.entries(ctx.visual)) {
    const scene = ["arch", "space", "ornament", "motif", "theme"].includes(k),
      lighting = ["face", "env", "source", "edge", "shadow", "reflect", "optics"].includes(k);
    const dimension = scene ? "scene" : lighting ? "lighting" : "rendering";
    if (
      !x ||
      (!allowed.has(dimension) && !allowed.has(k)) ||
      (protectedStyle && !scene) ||
      (presence && ["theme", "motif", "ornament"].includes(k)) ||
      (!scene && locks.light && lighting)
    ) {
      filtered.push(k);
      continue;
    }
    add(clean(x), lighting ? lights : visual);
  }
  for (const k of bb.facets || [])
    if (ctx.fusion && facetsIR[k]) {
      const f = facetOf(ctx.fusion, k);
      if ((protectedStyle && k === "lighting") || (k === "composition" && locks.composition)) {
        filtered.push(k);
        continue;
      }
      add(clean(f));
    }
  if (bb.mutation && bb.anchor) {
    const note = String(bb.anchor).slice(0, 12000);
    for (const k of ["line", "texture", "palette"]) add(clean(facetOf(irPair(note), k)));
  }
  if (id !== laceId421 && ctx.blind?.study && !strict)
    add(clean(irPair(ctx.blind.study[1], ctx.blind.study[3])));
  const fixedScene = candy ? n.candyBg : fixed ? irPair() : null;
  let scene = { source: "native", ...sidePair(value("scene")) },
    action = value("action"),
    pose = value("pose"),
    prop = value("prop") || value("pxProp") || value("dwProp");
  if (fixedScene) {
    scene = { source: "fixed", ...fixedScene };
    action = n.candyAct || n.chekiPose;
  } else if (id === laceId421 && !locks.scene && open) {
    // Keep the selected wardrobe and locked controls, without automatic landscape staging.
    if (d || ctx.blind) filtered.push("心框背景");
  } else if (!locks.scene && d) {
    scene = { source: "director", ...sidePair(d.adaptive ? d.title : d.scene) };
    if ((flat && /留白背景|纯白背景/.test(style.z)) || (d.adaptive && flat) || style.hard303) {
      scene = {
        source: "director",
        ...irPair("主题意象「" + d.title[0] + "」", "Graphic theme inspired by " + d.title[1]),
      };
    }
    if (!d.adaptive && !style.hard303) {
      action ||= sidePair(cast.length === 1 ? d.solo : d.group);
      prop ||= sidePair(d.props);
      if (!locks.light && !presence && !flat && !d.lightLock) add(sidePair(d.light), lights);
    }
    if (!locks.action && !d.adaptive) action = combine([action, sidePair(d.moment)]);
    if (vividCue(ctx, d)) add(sidePair(d.hook));
  } else if (!locks.scene && open && ctx.blind) {
    const b = ctx.blind;
    scene = { source: "blind", ...combine([b.world, b.concept, b.event].map(sidePair)) };
  }
  if (presence) {
    if (!scene.z || scene.z === "由情景导演原创")
      scene = { source: "native", ...irPair("自然生活空间", "Believable everyday setting") };
    const info = IRSources.presence?.sceneInfo.find(([re]) => re.test(scene.z));
    if (info) add(irPair(info[1], info[2]), lights);
  }
  if (n.portal && value("composition")) add(n.portal);
  if (n.gesture && (!locks.action || locks.gesture)) action = n.gesture;
  if (n.prop && !prop && !d) prop = n.prop;
  if (prop && action && !locks.action) {
    const objects = [
      /手机|phone/i,
      /相机|camera body/i,
      /雨伞|umbrella/i,
      /饮料|drink|bottle/i,
      /镰刀|scythe/i,
      /吉他|guitar/i,
      /提包|手袋|handbag/i,
      /熊玩偶|毛绒熊|teddy bear/i,
      /书本|翻书|book in/i,
    ];
    if (objects.some((re) => re.test(action.z) && !re.test(prop.z)))
      action = irPair("双手自然靠近主道具", "Hands resting naturally near the main prop");
  }
  if (prop) {
    prop = irPair(...["z", "e"].map((k) => prop[k].split(/、|, |；/)[0]));
    if (/^无(?:额外)?道具|^按场景/.test(prop.z)) prop = null;
  }
  if (ctx.useSignatureProp && !prop && !strict && id !== "sheet") {
    const props = roles
      .filter((r) => r.signatureProp?.z)
      .map((r) =>
        roles.length === 1
          ? r.signatureProp
          : irPair(r.name.z + "的" + r.signatureProp.z, r.name.e + "'s " + r.signatureProp.e),
      );
    if (props.length) prop = combine(props, "、", ", ");
  }
  const frame = value("composition") || n.portal;
  let composition = frame,
    camera = value("camera"),
    shot = value("shot") || n.candyShot;
  const hasView =
    /高角度|低角度|平视|侧视|仰视|俯视|俯拍|仰拍|斜俯|斜仰|鸟瞰|高机位|低机位|顶视|鱼眼|第一人称|正面|eye.level|overhead|low.angle|high.angle/i;
  const hasShot =
    /近摄|半脸|全身|半身|胸像|头像|特写|膝上|腰上|近景|中景|远景|大头|三分之|全景|full.body|close.up|bust|portrait/i;
  if (
    !frame &&
    !camera &&
    !shot &&
    !style.hard303 &&
    scene.source === "director" &&
    !d.adaptive &&
    !d.frameLock
  )
    camera = sidePair(d.camera);
  if (frame) {
    if (
      !locks.composition &&
      ((locks.camera && hasView.test(frame.z)) || (locks.shot && hasShot.test(frame.z)))
    )
      composition = null;
    else {
      if (hasView.test(frame.z)) camera = null;
      if (hasShot.test(frame.z)) {
        shot = null;
        if (camera && hasShot.test(camera.z) && !locks.camera) camera = null;
      }
    }
  }
  if (camera && hasShot.test(camera.z) && shot) {
    if (locks.shot && !locks.camera) camera = null;
    else shot = null;
  }
  if (flat)
    for (const x of [camera, shot, composition])
      if (x && opticalConflict.test(x.z + x.e)) {
        filtered.push("镜头");
        if (x === camera) camera = null;
        if (x === shot) shot = null;
        if (x === composition) composition = null;
      }
  let textmode = style.hard303 ? "none" : ctx.textmode;
  let lettering = null;
  if (id === "anime_genga_sheet") {
    textmode = "exact";
    lettering = irPair("红笔手写编号 A1 和 END", "Handwritten production marks A1 and END in red");
  }
  if (crimson) {
    textmode = "exact";
    lettering = irPair("仅左「酔」、右「知」", "Only 酔 on the left and 知 on the right");
  }
  if (cheki) {
    textmode = n.chekiText?.z === "仅装饰无文字" ? "none" : "exact";
    lettering =
      textmode === "none"
        ? n.chekiText
        : irPair("底部手写留言“" + n.chekiText.z + "”", n.chekiText.e.replace(/border/gi, "margin"));
  }
  if (id === "fairytaleBubblePoster") {
    textmode = ctx.title ? "exact" : "none";
    if (ctx.title)
      lettering = combine([
        irPair("准确标题“" + ctx.title + "”", "Exact title “" + ctx.title + "”"),
        ...ctx.titles,
      ]);
  }
  if (n.popLetter && ctx.pop && textmode !== "none") lettering = n.popLetter;
  const exempt = new Set(meta.negExempt);
  if (textmode !== "none") exempt.add("text");
  if (/弹窗|窗口|界面|UI/.test(n.pxDecor?.z || "") || /界面|屏幕|弹窗/.test(scene.z)) exempt.add("ui");
  if (/镜子|镜面|相框|边框|黑胶/.test(scene.z) || (n.dwBorder && !/^无/.test(n.dwBorder.z)))
    exempt.add("border");
  if (/镜子|镜面|倒影/.test(scene.z)) exempt.add("duplicate");
  const negative = negatives(ctx, exempt);
  if (value("light") && (!ctx.cinema.length || locks.light || id !== "cinematicPrism223"))
    add(n.light, lights);
  if (value("mood")) add(n.mood, lights);
  const cold = /冷调|低饱和|低照|暗色|低明度|冷灰|冷蓝|深紫暗|暗黑|深靛蓝|冷影|暗调|午夜蓝|炭黑/.test(
    style.name + style.z,
  );
  if (meta.flatColor) {
    add(
      irPair("用边界清晰的纯色色块区分形体", "Define forms with crisp edges between solid colors"),
      lights,
    );
  } else if (!strict) {
    if (!lights.length)
      add(
        flat
          ? irPair("左上侧柔光，明暗概括", "Soft upper-left light with simple value shapes")
          : irPair("主光自左上方斜入，暗面弱反光", "Upper-left key with subdued reflected fill"),
        lights,
      );
    add(
      flat
        ? irPair(
            "沿画面主光方向分明暗，阴影沿用原色盘与笔触",
            "Separate light and shade along the key direction using the same palette and marks",
          )
        : irPair(
            "主光与投影方向一致，暗面保留环境反色",
            "Align cast shadows with the key light and retain reflected color in shadow",
          ),
      lights,
    );
    if (cold && !meta.blownHighlights)
      add(
        irPair(
          "锁住暗部原有色相与色温，亮部克制，白色保持中性，避免整体泛黄",
          "Preserve shadow hue and temperature, restrained highlights and neutral whites without a yellow wash",
        ),
        lights,
      );
  } else if (!lights.length)
    add(
      cheki
        ? irPair("正面直闪，近亮远暗", "Direct frontal flash with rapid falloff")
        : crimson
          ? irPair("绯红环境光，锐白轮廓光", "Crimson ambient light and sharp white rim light")
          : irPair(
              "以现场光源定向，保留有色暗面和环境色温",
              "Scene-motivated key direction, colored shadows and ambient white balance",
            ),
      lights,
    );
  for (const k of ["z", "e"])
    guards[k] = [...new Set(guards[k])].filter(
      (t) =>
        t.length < 65 &&
        !(flat && opticalConflict.test(t)) &&
        ![...exempt].some((tag) => negTags[tag]?.test(t)),
    );
  const ir = {
    version: 1,
    style: { id, meta, core, rawRef, visual },
    hasCharRef: ctx.hasCharRef,
    antiCarryover: ctx.antiCarryover,
    roles,
    wardrobe,
    scene,
    action: action || null,
    pose: pose || null,
    prop: prop || null,
    camera: camera || null,
    shot: shot || null,
    composition: composition || null,
    ratio: ctx.ratio,
    layout: ctx.layout,
    textmode,
    lettering: lettering || null,
    lighting: lights,
    guardrails: guards,
    negative,
    exempt: [...exempt],
    quality: ctx.quality.slice(),
    anti: !!ctx.anti,
    extra: ctx.extra,
    constraints: { solo: !!style.hard303 || fixed, wordless: !!style.hard303, sheet: id === "sheet" },
    blocked: !!(style.hard303 || fixed) && cast.length !== 1,
    filtered: [...new Set(filtered)],
  };
  // Match the original English source before wardrobe filtering changes its punctuation.
  const details = ATELIER.directorDetails[id];
  if (details && ctx.source.e === builtins.get(id)?.e) ir.style.mj = details.mj;
  if (meta.positiveOnly) {
    if (details?.guard && ctx.source.z === builtins.get(id)?.z && ctx.source.e === builtins.get(id)?.e)
      ir.guard = details.guard;
    if (textmode === "none" && !ir.lettering)
      ir.lettering = irPair("画面以图形符号叙事", "Tell the story through graphic symbols");
  }
  if (details?.gpt && ctx.source.z === builtins.get(id)?.z) ir.gpt = details.gpt;
  if (details?.lighting && ctx.source.z === builtins.get(id)?.z && ctx.source.e === builtins.get(id)?.e)
    ir.lighting.unshift(details.lighting);
  if (details?.avoid) {
    for (const k of ["z", "e"]) {
      if (ctx.source[k] === builtins.get(id)?.[k]) guards[k].unshift(details.avoid[k]);
    }
  }
  separateOrbits4(ir);
  ir.craftGuards = craftConstraints(ctx, ir);
  if (ctx.unlocked42) return mix42(ctx, ir);
  return enhanced42(style) ? director42(ctx, ir) : ir;
}
function vividCue(ctx, d) {
  return (
    !d.adaptive &&
    !d.frameLock &&
    !ctx.locks.composition &&
    ctx.meta.fidelityMode === "standard" &&
    !/景深|眩光|机位|俯拍|仰拍|特写/.test(d.hook?.[0] || "")
  );
}

// Platform compilers consume only plain IR and the immutable original-language archive.
function extractStyleDNA(style, target) {
  const { platform, lang = "en" } = typeof target === "string" ? { platform: target } : target;
  const en = platform === "mj" || lang === "en";
  const nano = platform === "nanobanana";
  let raw = (platform === "mj" && style.mj) || (en ? style.e : style.z) || style.e || style.z || "";
  raw = raw.replace(/\s*--[a-z]+.*$/gim, "")
    .replace(/(?:^|\s)(?:negative(?: prompt)?|负面(?:提示)?词)\s*[:：].*$/is, "");
  if (nano) raw = nanoVisualText(raw);
  let dna = sanitizeVisualText(raw, en ? "en" : "zh");
  if (nano) dna = nanoTransferText(dna, en);
  if (!dna) {
    const medium = String(style.medium || style.meta?.medium || "").replaceAll("_", " ");
    dna = (nano ? nanoTransferText(medium, en) : medium) || (en ? "illustrated surface texture" : "手绘插画肌理");
  }
  if (platform === "mj" && !style.mj) {
    // Keep whole visual phrases when there is no hand-authored MJ summary.
    const phrases = dna.split(/[,，;；。]\s*|\.\s+/).filter(Boolean);
    const concise = [];
    for (const phrase of phrases) {
      if (concise.length && [...concise, phrase].join(", ").length > 300) break;
      concise.push(phrase);
    }
    dna = concise.join(", ");
  }
  return dna;
}

function readCore(ir, lang = "zh") {
  return (ir.style.core || rawLibrary.get(ir.style.rawRef))[lang === "en" ? "e" : "z"];
}
const blockNotice = irPair(
  "【无法生成：人数冲突】本画风只允许单角色，请只选一名角色或更换画风。",
  "INCOMPATIBLE: This style requires exactly one character. Select one character or another style.",
);
function sceneParts(ir, k) {
  const en = k === "e",
    p = [];
  if (ir.scene[k]) p.push(ir.scene[k]);
  for (const x of [ir.action, ir.pose])
    if (x?.[k] && !/随动作自然|随场景自然|natural posture matching|naturally determined/i.test(x[k]))
      p.push(x[k]);
  if (ir.safe42) p.push(ir.safe42[k]);
  for (const r of ir.roles)
    if (r.expression?.[k]) p.push((ir.roles.length > 1 ? r.name[k] + " " : "") + r.expression[k]);
  if (ir.prop?.[k]) p.push((en ? "Main prop — " : "主道具为") + ir.prop[k]);
  for (const x of [ir.camera, ir.shot, ir.composition])
    if (
      x?.[k] &&
      !/随场景自然|according to the scene|scene.appropriate|natural composition/i.test(x[k])
    )
      p.push(x[k]);
  if (ir.layout === "lock")
    p.push(
      en
        ? "Lock screen, figures below center, top 40% clear"
        : "锁屏构图，人物位于中下方，顶部约 40% 留空",
    );
  if (ir.layout === "wide")
    p.push(en ? "Frame the cast through the environment" : "以环境叙事组织人物与空间");
  p.push(
    ir.lettering?.[k] ||
      {
        exact: en ? "Only the supplied exact lettering" : "仅绘制指定的准确文字",
        theme: en ? "Thematic typography" : "允许主题排版文字",
        none: en ? "No extra lettering" : "不添加额外文字",
      }[ir.textmode],
  );
  return [...new Set(p.filter(Boolean))];
}
function castText(ir, k) {
  const en = k === "e",
    n = ir.roles.length;
  const people = ir.roles.map((r) =>
    [r.name[k], r.identity[k], ir.wardrobe === "classic" ? r.outfit?.[k] : null]
      .filter(Boolean)
      .join(en ? ", " : "，"),
  );
  if (ir.wardrobe !== "classic" && ir.roles[0]?.outfit?.[k]) people.push(ir.roles[0].outfit[k]);
  return [
    en ? (n === 1 ? "One main character" : n + " main characters") : "主角 " + n + " 人",
    ...people,
  ].join(en ? "; " : "；");
}
