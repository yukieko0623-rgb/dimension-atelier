(function () {
  "use strict";
  const prev = { render, roll, useGallery, applyPreset, upgrade };
  const T = (id, z, e, tags) => ({ id, z, e, tags });
  const D = [
    [
      "face",
      "人物曝光",
      "Character exposure",
      [
        T("natural", "自然曝光", "natural character exposure"),
        T("shade", "完整冷影", "coherent shadow-dominant character, readable features"),
        T(
          "dark",
          "深暗面（五官可读）",
          "deep character shadow, readable facial features, no beauty fill",
        ),
        T("sil", "近剪影（保留识别特征）", "near silhouette with readable identity features"),
        T("light", "高调柔亮", "high-key character values without clipping"),
      ],
    ],
    [
      "env",
      "环境曝光",
      "Background exposure",
      [
        T("natural", "自然层次", "natural environmental exposure"),
        T("bright", "明亮环境衬暗主体", "luminous background contrasting darker subject"),
        T("dark", "低照度环境", "low-key environment with readable spatial layers"),
        T("white", "高明度负空间", "high-key negative space"),
      ],
    ],
    [
      "source",
      "光源强度",
      "Light strength",
      [
        T("soft", "柔和散射", "soft diffuse scene-motivated light"),
        T("hard", "集中定向强光", "concentrated directional scene light"),
        T("tiny", "局部微光", "small localized scene-motivated light"),
        T("edge", "强逆光、细锐轮廓", "strong backlight and thin rim highlights"),
      ],
    ],
    [
      "edge",
      "阴影边界",
      "Shadow edges",
      [
        T("hard", "完整硬边色块", "coherent hard-edged shadow masses", [
          "paint",
          "photo",
          "flat",
          "pixel",
          "ink",
        ]),
        T("fragment", "不规则硬边碎光", "irregular hard-edged reflected fragments", [
          "paint",
          "photo",
          "flat",
        ]),
        T("soft", "局部柔和过渡", "selectively softened transitions", ["paint", "photo", "soft"]),
        T("hatch", "排线密度塑形", "form modeled by directional ink hatching", ["ink"]),
      ],
    ],
    [
      "medium",
      "背景媒介",
      "Background medium",
      [
        T("paint", "具象二维电影绘景", "representational hand-painted 2D environment", [
          "paint",
          "soft",
        ]),
        T(
          "photo",
          "真实相机摄影材质",
          "authentic photographic environment, coherent with 2D character",
          ["photo"],
        ),
        T("flat", "平面几何构成", "flat graphic shapes and simplified perspective", ["flat"]),
        T("ink", "钢笔线刻与纸面", "pen-and-ink architectural engraving and bare paper", ["ink"]),
        T("pixel", "统一像素网格", "consistent square pixel grid throughout", ["pixel"]),
      ],
    ],
    [
      "line",
      "线稿强度",
      "Linework",
      [
        T("fine", "极细彩线", "delicate fine colored contours", ["paint", "photo", "soft", "flat"]),
        T("lost", "强光局部消隐", "locally lost contours in strong light", ["paint", "soft"]),
        T("sharp", "锐利深色细墨线", "crisp variable dark ink contours", [
          "paint",
          "flat",
          "ink",
          "photo",
        ]),
        T("organic", "自然手绘线条", "organic irregular pen lines", ["ink", "flat"]),
        T("grid", "清晰阶梯像素轮廓", "crisp stepped pixel contours", ["pixel"]),
      ],
    ],
    [
      "texture",
      "媒介纹理",
      "Medium texture",
      [
        T("paper", "哑光古纸纤维", "matte aged-paper fibers", ["ink", "flat", "paint"]),
        T("fine", "精细版画颗粒", "fine engraved print grain", ["ink"]),
        T("screen", "旧漫画丝网网点", "retro manga halftone printing", ["flat", "ink"]),
        T("brush", "碎色干擦笔触", "broken painterly strokes and dry rubbing", ["paint", "soft"]),
        T("film", "克制胶片颗粒", "restrained film grain", ["paint", "photo", "soft"]),
        T("clean", "干净不透明色块", "clean opaque color masses", ["flat", "paint"]),
        T("dither", "有序像素抖色", "ordered pixel dithering", ["pixel"]),
      ],
    ],
    [
      "hatch",
      "排线方式",
      "Hatching",
      [
        T("parallel", "细密顺向排线", "fine directional parallel hatching", ["ink"]),
        T("cross", "交叉排线", "cross-hatching in dense shadow", ["ink"]),
        T("curve", "弧形排线与留白", "curved contour hatching and bare paper", ["ink"]),
        T("density", "由疏到密的纹理过渡", "texture density transitions from sparse to dense", [
          "ink",
          "flat",
          "pixel",
        ]),
      ],
    ],
    [
      "palette",
      "色彩关系",
      "Color relationship",
      [
        T("cyanOrange", "青蓝 × 橙金", "cool cyan-blue and amber-gold"),
        T("cyanRed", "深青 × 鲜红", "deep teal and concentrated scarlet"),
        T("bluePink", "蓝紫 × 蜜桃粉", "blue-violet and peach pink"),
        T("snow", "冷蓝 × 暖金", "cold blue and warm gold"),
        T("amber", "单色暮金", "limited amber and brown values"),
        T("spot", "单色底 + 局部角色色", "monochrome base with selective character-color accents", [
          "ink",
          "flat",
          "paint",
        ]),
        T("glass", "彩窗限定撞色", "limited stained-glass teal, magenta and yellow", ["flat", "paint"]),
        T("pastel", "高明度低饱和粉彩", "high-key muted pastels", ["flat", "soft", "paint"]),
        T("paperRed", "暖纸 × 朱墨", "warm ivory paper and vermilion ink", ["ink"]),
        T("natural", "低饱和自然色", "muted natural colors"),
      ],
    ],
    [
      "optics",
      "光学效果",
      "Optics",
      [
        T("none", "无额外光效", "no additional optical effects"),
        T("glint", "少量锐利星芒", "sparse sharp specular star glints", [
          "paint",
          "photo",
          "soft",
          "flat",
        ]),
        T("flare", "有来源的镜头眩光", "restrained source-motivated lens flare", [
          "paint",
          "photo",
          "soft",
        ]),
        T("prism", "玻璃棱镜折射", "localized glass prism refraction", [
          "paint",
          "photo",
          "soft",
          "flat",
        ]),
        T("haze", "克制柔雾与散景", "restrained atmospheric haze and bokeh", [
          "paint",
          "photo",
          "soft",
        ]),
        T("emissive", "局部发光剪影", "localized luminous silhouettes", ["paint", "flat", "soft"]),
      ],
    ],
    [
      "space",
      "空间逻辑",
      "Spatial logic",
      [
        T("real", "可信现实透视", "coherent realistic local perspective"),
        T("symbol", "象征空间", "symbolic space with coherent local contact", [
          "paint",
          "flat",
          "ink",
          "soft",
        ]),
        T(
          "surreal",
          "超现实尺度与路径",
          "surreal scale shifts and impossible paths, coherent local contact",
          ["paint", "flat", "ink", "soft"],
        ),
        T("float", "悬浮结构", "levitating structures with coherent local relationships", [
          "paint",
          "flat",
          "ink",
          "soft",
        ]),
        T("infinite", "重复结构无限延伸", "repeating structures receding into infinity", [
          "paint",
          "flat",
          "ink",
          "soft",
        ]),
      ],
    ],
    [
      "shadow",
      "遮光方式",
      "Shadow pattern",
      [
        T("window", "窗框硬边投影", "hard-edged window-frame shadow pattern"),
        T("leaves", "树叶碎光", "leaf-filtered dappled light"),
        T("slats", "百叶窗条纹投影", "slatted blind shadows"),
        T("geo", "几何形状光斑", "geometric light patches from a plausible occluder"),
      ],
    ],
    [
      "reflect",
      "反光介质",
      "Reflection material",
      [
        T("wet", "雨后湿地碎反光", "fragmented wet-ground reflections"),
        T("glass", "玻璃与透明材质", "glass and transparent material refraction"),
        T("metal", "金属锐利反光", "sharp metallic specular reflection"),
        T("satin", "丝缎片状高光", "satin plane highlights"),
        T("water", "水面与波纹倒影", "water reflection and ripples"),
      ],
    ],
    [
      "arch",
      "建筑状态",
      "Architecture",
      [
        T("whole", "完整清晰", "intact architecture"),
        T("aged", "古旧与自然磨损", "aged architecture with natural wear"),
        T("ruin", "破败但空间可读", "decayed but spatially legible architecture"),
        T("recast", "幻想重构与错位", "fantastically reconfigured architecture", [
          "paint",
          "flat",
          "ink",
          "soft",
        ]),
      ],
    ],
    [
      "motif",
      "图形与构图",
      "Graphic motifs",
      [
        T("echo", "三种尺度的形状呼应", "three-scale shape echoes"),
        T("gap", "正负形留白", "positive-negative shape balance"),
        T("rhythm", "重复形状的疏密节奏", "rhythmic density of repeated shapes"),
        T("giant", "巨物与小人物尺度对比", "monumental object and small-figure scale contrast"),
        T("float", "悬浮物件与引导曲线", "floating objects and leading curves", [
          "paint",
          "flat",
          "ink",
          "soft",
        ]),
      ],
    ],
    [
      "ornament",
      "装饰形态",
      "Decoration shapes",
      [
        T("none", "无额外装饰", "no additional decorations"),
        T("silhouette", "少量发光剪影", "sparse luminous graphic silhouettes", [
          "flat",
          "paint",
          "soft",
        ]),
        T("curves", "藤蔓或曲线节奏", "rhythmic curling lines or vines", ["ink", "paint", "flat"]),
        T("fragments", "几何碎片", "sparse geometric fragments", ["paint", "flat"]),
        T("paper", "少量飘散纸张", "sparse drifting pages where appropriate", [
          "ink",
          "paint",
          "flat",
          "soft",
        ]),
        T("dots", "小型印刷标点", "small printed graphic marks", ["ink", "flat", "pixel"]),
      ],
    ],
    [
      "theme",
      "主题设计",
      "Theme design",
      [
        T("soda", "苏打奶油", "soda cream: ice blue, ivory, cherry-red accents", [
          "flat",
          "soft",
          "paint",
        ]),
        T("strawberry", "草莓牛奶", "strawberry milk: ivory, pale pink, berry-red accents", [
          "flat",
          "soft",
          "paint",
        ]),
        T("mint", "薄荷巧克力", "mint chocolate: sage, mint, cocoa accents", ["flat", "soft", "paint"]),
        T("blueberry", "蓝莓酸奶", "blueberry yogurt: lavender, cream and indigo accents", [
          "flat",
          "soft",
          "paint",
        ]),
        T("lemon", "柠檬汽水", "lemon soda: pale yellow, pale cyan and lemon motifs", [
          "flat",
          "soft",
          "paint",
        ]),
        T("caramel", "焦糖布丁", "caramel pudding: custard cream and amber accents", [
          "flat",
          "soft",
          "paint",
        ]),
        T("peach", "蜜桃果冻", "peach jelly: peach, cream and coral accents", [
          "flat",
          "soft",
          "paint",
        ]),
        T("matcha", "抹茶白熊", "matcha bear: ivory, muted matcha and simple bear motifs", [
          "flat",
          "soft",
          "paint",
        ]),
        T("grape", "葡萄泡泡糖", "grape bubblegum: pale violet and plum accents", [
          "flat",
          "soft",
          "paint",
        ]),
      ],
    ],
  ];
  const sets = {
    photo: new Set([
      PRESENCE3081_ID,
      "chibiRealityStreetSnap",
      "reality",
      "snowCompanion225",
      "sunset225",
      "rain225",
      "darkNeon228",
      "cos",
      "mecha",
      "merch",
      "blueOrangeEditorial",
      "catcapStreet",
    ]),
    ink: new Set([
      "scarletInk228",
      "blackThorn228",
      "operaNoir228",
      "rustNoirManga",
      "woodblock",
      "cobaltInk",
      "spotInk225",
      "flowerInk225",
      "noirInk",
      "sketch",
      "indie",
    ]),
    flat: new Set([
      "fairytaleBubblePoster",
      "minimalMangaSelfie",
      "sharpCelIndieAnimation",
      "stainedGoth228",
      "sodaFashion228",
      "backlitDream228",
      "story",
      "gothicFlat220",
      "geometry225",
      "candySticker220",
      "monoPopPoster",
      "retroMaximalistZakka223",
      "pop",
      "candyDecora",
      "minimalFashionBlocks",
      "lofi",
      "creamChibi",
      "crayon225",
      "sticker",
      "paperDollSticker",
      "popEditorial225",
      "bubble",
      "berryPop",
      "marker225",
      "snowMinimal",
    ]),
    pixel: new Set([
      "pixelLuminousCinema",
      "retroPixelLife",
      "pixelPopSchool",
      "chinesePixelPop",
      "softPixelChibi",
    ]),
    soft: new Set([
      "neonHaze228",
      "amberSoft223",
      "quietNight225",
      "moonSoftDream",
      "creamWarmClose",
      "snowWatercolor",
      "vintageRoseGothic223",
      "watercolor",
      "roseGlass225",
    ]),
  };
  function medium(id = s.style) {
    for (const [k, set] of Object.entries(sets)) if (set.has(id)) return k;
    return "paint";
  }
  const defs = Object.fromEntries(D.map((x) => [x[0], x]));
  const themed = new Set([
    "sodaFashion228",
    "candyDecora",
    "candySticker220",
    "retroMaximalistZakka223",
    "story",
    "creamChibi",
    "berryPop",
    "bubble",
    "pop",
  ]);
  const special = new Set([
    "chekiDraw",
    "crimsonCalligraphy",
    "sheet",
    "idcard",
    "merch",
    "papercraft",
  ]);
  function allowed(k, id = s.style) {
    if (id === PRESENCE3081_ID) {
      const allow = {
        face: ["natural", "shade"],
        env: ["natural"],
        source: ["soft", "hard"],
        edge: ["hard", "soft"],
        medium: ["photo"],
        line: ["fine"],
        space: ["real"],
        shadow: ["window", "leaves", "slats"],
        reflect: ["wet", "glass", "metal", "satin", "water"],
        arch: ["whole", "aged"],
        ornament: ["none"],
      };
      return defs[k][3].filter((x) => allow[k]?.includes(x.id));
    }
    if (k === "face" && ["darkNeon228", "emberDream228"].includes(id))
      return defs[k][3].filter((x) => ["shade", "dark", "sil"].includes(x.id));
    if (k === "edge" && id === "darkNeon228")
      return defs[k][3].filter((x) => ["hard", "fragment"].includes(x.id));
    if (k === "theme" && !themed.has(id)) return [];
    if (
      ["face", "env", "source", "shadow", "reflect", "arch", "optics"].includes(k) &&
      ["pixel", "flat", "ink"].includes(medium(id))
    ) {
      if (k === "optics")
        return defs[k][3].filter((x) => x.id === "none" || (x.tags || []).includes(medium(id)));
      if (k === "shadow" && medium(id) === "ink") return [];
      if (k === "reflect" && medium(id) === "pixel") return [];
    }
    if (special.has(id) && ["space", "arch", "theme", "medium"].includes(k)) return [];
    return defs[k][3].filter((x) => !x.tags || x.tags.includes(medium(id)));
  }
  const profiles = {
    粉霞冷影: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        env: "bright",
        source: "edge",
        edge: "hard",
        palette: "bluePink",
        medium: "paint",
      },
    },
    鎏金风迹: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        env: "bright",
        source: "edge",
        edge: "fragment",
        palette: "cyanOrange",
        medium: "paint",
      },
    },
    幻日夜刃: {
      styles: ["cinematicPrism223"],
      v: {
        face: "dark",
        env: "dark",
        source: "hard",
        edge: "fragment",
        palette: "cyanRed",
        optics: "glint",
        medium: "paint",
      },
    },
    雨霓冷影: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        env: "dark",
        source: "hard",
        edge: "fragment",
        palette: "cyanOrange",
        reflect: "wet",
        medium: "paint",
      },
    },
    折光碎彩: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        source: "hard",
        edge: "fragment",
        optics: "prism",
        reflect: "glass",
        medium: "paint",
      },
    },
    秋窗流金: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        env: "bright",
        source: "hard",
        edge: "fragment",
        line: "lost",
        palette: "cyanOrange",
        shadow: "window",
        medium: "paint",
      },
    },
    鎏蜜碎光: {
      styles: ["cinematicPrism223"],
      v: {
        face: "shade",
        source: "hard",
        edge: "fragment",
        palette: "amber",
        reflect: "satin",
        medium: "paint",
      },
    },
    暗面冷霓: {
      styles: ["darkNeon228"],
      v: {
        face: "dark",
        env: "dark",
        source: "tiny",
        edge: "hard",
        line: "sharp",
        palette: "cyanRed",
        reflect: "wet",
        medium: "photo",
      },
    },
    雪夜柔光: {
      styles: ["snowCompanion225"],
      v: {
        face: "natural",
        env: "natural",
        source: "soft",
        edge: "soft",
        palette: "snow",
        optics: "haze",
        medium: "photo",
      },
    },
    暮金逆光: {
      styles: ["sunset225"],
      v: {
        face: "sil",
        env: "bright",
        source: "edge",
        edge: "hard",
        palette: "amber",
        optics: "flare",
        medium: "photo",
      },
    },
    霓糖柔雾: {
      styles: ["neonHaze228"],
      v: {
        face: "natural",
        source: "soft",
        edge: "soft",
        palette: "bluePink",
        optics: "haze",
        reflect: "wet",
        medium: "paint",
      },
    },
    云端幻轨: {
      styles: ["surrealWonder228"],
      v: { space: "surreal", motif: "echo", edge: "hard", medium: "paint" },
    },
    彩窗碎形: {
      styles: ["stainedGoth228"],
      v: {
        edge: "hard",
        medium: "flat",
        ornament: "silhouette",
        palette: "glass",
        optics: "emissive",
        space: "surreal",
        motif: "gap",
      },
    },
    古典暗绘: {
      styles: ["operaNoir228"],
      v: {
        face: "shade",
        env: "dark",
        source: "hard",
        medium: "ink",
        texture: "fine",
        hatch: "cross",
        arch: "ruin",
        motif: "giant",
      },
    },
    黑白留色: {
      styles: ["blackThorn228"],
      v: {
        face: "dark",
        env: "white",
        edge: "hatch",
        medium: "ink",
        palette: "spot",
        hatch: "parallel",
        motif: "gap",
      },
    },
    古纸朱墨: {
      styles: ["scarletInk228"],
      v: {
        medium: "ink",
        line: "organic",
        texture: "paper",
        hatch: "curve",
        palette: "paperRed",
        motif: "rhythm",
        space: "symbol",
      },
    },
    幽烬微光: {
      styles: ["emberDream228"],
      v: {
        face: "dark",
        env: "dark",
        source: "tiny",
        space: "surreal",
        optics: "haze",
        motif: "giant",
      },
    },
    极简逆光: {
      styles: ["backlitDream228"],
      v: { face: "sil", env: "white", edge: "hard", medium: "flat", space: "infinite", motif: "gap" },
    },
    星渊秘境: {
      styles: ["celestial225"],
      v: { env: "dark", source: "tiny", space: "surreal", motif: "giant", palette: "snow" },
    },
    奶油萌绘: {
      styles: ["story", "creamChibi", "creamWarmClose"],
      v: {
        face: "light",
        env: "white",
        edge: "hard",
        palette: "pastel",
        medium: "flat",
        optics: "none",
      },
    },
    苏打甜心: {
      styles: ["sodaFashion228"],
      v: {
        face: "light",
        edge: "hard",
        medium: "flat",
        palette: "pastel",
        theme: "soda",
        motif: "rhythm",
      },
    },
  };
  // Default safeguards are attached to the selected stock rendering language; never edit stored user-authored DNA.
  const guards = {
    cinematicPrism223: [
      "完整阴影必须占据人物主要暗面，不能自动提升为全脸明亮；亮部仅出现在真实光源能照及的位置，色块边界锐利，局部碎色反射而非均匀闪粉。环境与人物同为二维绘景。禁止默认粉色美容补光或整幅柔化。",
      "Keep coherent large shadow masses on the figure; do not automatically brighten the face. Restrict highlights to physically lit areas, with hard edges and broken-color reflections instead of uniform glitter. Both setting and character are 2D painted. No default pink beauty fill or blanket softening.",
    ],
    snowCompanion225: [
      "背景为真实摄影材质；人物仍为二维，冷暖环境照明统一，细节不得漂移成3D或真人。",
      "Photographic material in the background; the character remains 2D and shares scene lighting. No 3D or live-action character.",
    ],
    sunset225: [
      "二维人物配摄影感背景，人物暗面保留可信曝光，暖金主光与接触阴影一致。",
      "2D character in a photographic setting, coherent dark-side exposure, warm directional sunlight and contact shadows.",
    ],
    story: [
      "维持奶油粉彩、概括萌系五官与平涂色块，背景不抢人物互动；不得漂移为精细商业厚涂。",
      "Keep creamy pastels, simplified cute faces and flat color masses; background supports interaction. Do not drift into polished commercial painting.",
    ],
    celestial225: [
      "晶光、星空或魔法结构仅为可选物件；保持二维轮廓、冷暖局部反光，避免全幅过曝和美容补光。",
      "Crystal, starfield and magic forms are optional objects. Retain 2D contours and local cool-warm reflections, no blanket overexposure or beauty fill.",
    ],
    darkNeon228: [
      "深暗面是必要特征，不得因为角色可爱而提升人物曝光；仅局部轮廓与反射高光。",
      "Deep character shadow is essential, not brightened for cuteness; localized rim light and reflections only.",
    ],
    scarletInk228: [
      "明暗由排线疏密形成，古纸留白必须可见；不改用普通渐变或赛璐璐大阴影。",
      "Hatching density models value, visible bare paper; do not substitute ordinary gradients or cel shadow masses.",
    ],
    blackThorn228: [
      "保留墨黑与白空的强正负形、精细排线与局部留色；不改成粗粝工业漫画。",
      "Maintain strong black-white shapes, fine hatching and spot color; no scratchy industrial manga.",
    ],
    stainedGoth228: [
      "彩窗分割和纯色平面是核心，不加写实体积渲染。",
      "Stained-glass divisions and flat graphic colors are essential, not volumetric rendering.",
    ],
    backlitDream228: [
      "保持极简动画造型和宽阔留白，不提高局部纹样复杂度。",
      "Keep minimal animation shapes and broad negative space; do not add elaborate detail.",
    ],
    emberDream228: [
      "保留低照度及暗部层次，仅场景发光体局部照明，禁止全脸补光。",
      "Keep low-key values and shadow depth; localized emissive lighting only, no face fill.",
    ],
    sodaFashion228: [
      "平面时装海报不是厚涂人像；主题图案须有疏密和留白，保留角色固有配件；未授权不换装。",
      "Flat fashion poster, not painterly portrait. Rhythmic themed graphics and negative space; preserve identity accessories, no unauthorized outfit change.",
    ],
  };
  function state() {
    let v = s.values._visual228;
    if (!v || typeof v !== "object" || Array.isArray(v))
      v = s.values._visual228 = { byStyle: {}, auto: false, guard: true };
    if (!v.byStyle || typeof v.byStyle !== "object" || Array.isArray(v.byStyle)) v.byStyle = {};
    if (typeof v.guard !== "boolean") v.guard = true;
    return v;
  }
  function cfg() {
    const v = state();
    let x = v.byStyle[s.style];
    if (!x || typeof x !== "object" || Array.isArray(x))
      x = v.byStyle[s.style] = { values: {}, locks: {}, profile: "" };
    if (!x.values || typeof x.values !== "object" || Array.isArray(x.values)) x.values = {};
    if (!x.locks || typeof x.locks !== "object" || Array.isArray(x.locks)) x.locks = {};
    return x;
  }
  function selectProfile(name) {
    let p = profiles[name];
    if (!p?.styles.includes(s.style)) return false;
    let c = cfg();
    for (const [k] of D)
      if (!c.locks[k]) {
        let v = p.v[k];
        c.values[k] = allowed(k).some((a) => a.id === v) ? v : "";
      }
    c.profile = name;
    return true;
  }
  function randomOne(k) {
    let c = cfg();
    if (c.locks[k]) return;
    let a = allowed(k).filter((x) => x.id !== c.values[k]);
    c.values[k] = a.length ? a[Math.floor(Math.random() * a.length)].id : "";
    c.profile = "";
  }
  function randomGroup() {
    let c = cfg(),
      names = Object.keys(profiles).filter((n) => profiles[n].styles.includes(s.style));
    if (names.length) {
      let a = names.filter((n) => n !== c.profile);
      selectProfile((a.length ? a : names)[Math.floor(Math.random() * (a.length || names.length))]);
    } else {
      // Avoid blindly combining several different media, optics and colors.
      for (const [k] of D) if (!c.locks[k]) c.values[k] = "";
      for (const k of ["motif", "space"]) if (!c.locks[k]) randomOne(k);
    }
  }
  function stockGuard() {
    const st = s.styles.find((x) => x.id === s.style),
      base = styles0.find((x) => x.id === s.style);
    return state().guard && st && base && st.z === base.z && st.e === base.e ? guards[s.style] : null;
  }
  IRSources.visual = D;

  roll = function (one) {
    if (!one && state().auto) randomGroup();
    return prev.roll(one);
  };
  // Guide the existing example flow. A plain style switch does not overwrite the user's visual selections.
  useGallery = function (g, preset = false) {
    let r = prev.useGallery(g, preset);
    if (preset && s.style === g.style && g.visual228) {
      if (g.branch && s.locks[branchKey27()] && s.values[branchKey27()] !== g.branch) {
        status("细分分支已锁定，未套用另一例图的视觉配方。");
        return r;
      }
      selectProfile(g.visual228);
      render();
      status("已套用本图视觉配方；保留已锁定参数。");
    }
    return r;
  };
  applyPreset = function () {
    let r = prev.applyPreset();
    let name = branch27()?.name?.split("｜")[0];
    if (!profiles[name]?.styles.includes(s.style)) {
      let names = Object.keys(profiles).filter((n) => profiles[n].styles.includes(s.style));
      if (names.length === 1) name = names[0];
    }
    if (selectProfile(name)) {
      render();
      status("已套用原画风推荐参数与视觉配方；保留锁定项。");
    }
    return r;
  };
  // New catalogue styles are registered before fresh()/upgrade(), so legacy imports merge via the existing BRANCH_STYLES / BRANCH_POOLS migration.
  function setup() {
    let panel = $("visual228Panel");
    if (panel) return panel;
    panel = el("div", null, "panel");
    panel.id = "visual228Panel";
    panel.innerHTML = `<div class="sectionhead"><h2>视觉导演 · v2.28</h2><span class="pill">按画风独立保存</span></div><p class="muted">固定画风决定媒介；曝光、纹理、反光和主题独立可选。自动 = 不额外约束。手选即锁定，所有模式及 MJ 输出生效。</p><div class="checkboxline spaced"><input id="v228Guard" type="checkbox"><label for="v228Guard">强化原生画风防漂移（不覆盖自定义描述）</label></div><div class="checkboxline"><input id="v228Auto" type="checkbox"><label for="v228Auto">全部抽卡时联动重抽未锁定视觉配方</label></div><details id="v228Details" class="spaced"><summary>独立视觉参数 · 17 项（按画风适配）</summary><div class="actions spaced"><select id="v228Profile" class="fill" aria-label="视觉预设"></select><button id="v228Apply" class="small" type="button">应用预设</button><button id="v228Random" class="small" type="button">整组重抽</button><button id="v228Clear" class="small" type="button">清空未锁</button></div><p id="v228Hint" class="muted spaced"></p><div id="v228Fields" class="fields spaced"></div></details>`;
    let anchor = $("director227") || $("portable222Panel") || $("styleNote").parentElement;
    anchor.after(panel);
    $("v228Guard").onchange = () => {
      state().guard = $("v228Guard").checked;
      render();
    };
    $("v228Auto").onchange = () => {
      state().auto = $("v228Auto").checked;
      render();
    };
    $("v228Apply").onclick = () => {
      if (selectProfile($("v228Profile").value)) {
        render();
        status("已应用视觉预设，锁定项保持。");
      }
    };
    $("v228Random").onclick = () => {
      randomGroup();
      render();
      status("已重抽未锁定视觉配方。");
    };
    $("v228Clear").onclick = () => {
      let c = cfg();
      for (const [k] of D) if (!c.locks[k]) delete c.values[k];
      c.profile = "";
      render();
    };
    return panel;
  }
  function update() {
    setup();
    let v = state(),
      c = cfg(),
      p = $("v228Profile"),
      previous = p.value,
      available = Object.keys(profiles).filter((n) => profiles[n].styles.includes(s.style));
    $("v228Guard").checked = v.guard;
    $("v228Auto").checked = !!v.auto;
    p.replaceChildren(
      ...[["", "选择当前画风的视觉预设"], ...available.map((x) => [x, x])].map(([value, label]) => {
        let o = el("option", label);
        o.value = value;
        return o;
      }),
    );
    p.value = available.includes(previous) ? previous : available.includes(c.profile) ? c.profile : "";
    p.onchange = () => {
      $("v228Apply").disabled = !p.value;
    };
    $("v228Apply").disabled = !p.value;
    const fieldset = $("v228Fields");
    let fragment = document.createDocumentFragment();
    let active = 0;
    for (const [k, z, e] of D) {
      let options = allowed(k);
      if (!options.length) continue;
      let f = el("div", null, "field"),
        label = el("label", z),
        bar = el("div", null, "control"),
        select = el("select");
      select.id = "v228-" + k;
      label.htmlFor = select.id;
      select.replaceChildren(
        ...[T("", "自动·遵循画风", "Auto"), ...options].map((x) => {
          let o = el("option", x.z);
          o.value = x.id;
          return o;
        }),
      );
      select.value = options.some((x) => x.id === c.values[k]) ? c.values[k] : "";
      if (select.value) active++;
      select.onchange = () => {
        c.values[k] = select.value;
        c.locks[k] = !!select.value;
        c.profile = "";
        render();
      };
      let lock = btn(
        c.locks[k] ? "已锁" : "锁定",
        () => {
          c.locks[k] = !c.locks[k];
          render();
        },
        "small",
      );
      lock.id = "v228lock-" + k;
      lock.setAttribute("aria-pressed", String(!!c.locks[k]));
      let random = btn(
        "↻",
        () => {
          randomOne(k);
          render();
        },
        "small",
      );
      random.disabled = !!c.locks[k];
      random.setAttribute("aria-label", "重抽" + z);
      bar.append(select, lock, random);
      f.append(label, bar);
      fragment.append(f);
    }
    fieldset.replaceChildren(fragment);
    $("v228Hint").textContent =
      "当前 " +
      active +
      " 项显式控制；" +
      (available.length ? "可使用专属配方。" : "当前画风使用兼容的通用选项。") +
      " 隐藏不相容媒介选项；不强制添加不存在的光源或道具。";
  }
  render = function () {
    prev.render();
    update();
    persist();
  };
  // Install diagnostics before final render, including MJ output built by the original v2.27 dialog.
  window.__visual228 = {
    state,
    cfg,
    allowed,
    profiles,
    selectProfile,
    randomGroup,
    stockGuard,
    counts: () => ({
      styles: s.styles.length,
      gallery: GALLERY.length,
      assets: Object.keys(paths).length,
    }),
  };
  // Use the existing archive export but include independent visual controls / presets alongside portable style definitions.
  function portable(st, lang) {
    let en = lang === "en",
      g = guards[st.id],
      base = styles0.find((x) => x.id === st.id),
      stock = base && st.z === base.z && st.e === base.e;
    return [
      en ? "[Standalone visual style]" : "【独立视觉定义】",
      en ? st.en || st.name : st.name,
      en ? st.e : st.z,
      stock && g ? g[en ? 1 : 0] : "",
      en ? "[Negative constraints]" : "【负面约束】",
      (en ? st.neg : st.negativeZh || st.neg) || "",
      en
        ? "Use actual character description and reference for identity. Wardrobe changes only when explicitly authorized. Style names are labels; concrete visual definitions take precedence."
        : "角色身份以实际提供的角色描述与参考图为准；除非明确授权换装，保留标志性服饰。画风名称只是标签，以具体视觉定义为准。",
    ]
      .filter(Boolean)
      .join("\n");
  }
  function archiveEntry(st) {
    const m = DW223.modules[st.id];
    const A = {
      styleId: st.id,
      zh: st.z,
      en: st.e,
      negative: { zh: st.negativeZh || st.neg, en: st.neg },
    };
    let modules = m
      ? {
          A,
          B: { identity: m.identity },
          C: { scene: m.scene, composition: m.composition, action: m.action },
          D: { prop: m.prop, decor: m.decor },
        }
      : {
          A,
          B: { source: "角色数据库 / character database" },
          C: { source: "原生画风专用参数与场景、构图、动作池 / native style-specific parameters" },
          D: { source: "原生道具、装饰与材质参数 / native props, decoration and material controls" },
        };
    return {
      id: st.id,
      name: st.name,
      en: st.en,
      zh: portable(st, "zh"),
      english: portable(st, "en"),
      modules,
      branches: BRANCH_DATA[st.id] || [],
      antiDrift: guards[st.id] || null,
      example: st.example || null,
      ...(!m ? { audit: "pending_visual_review" } : {}),
    };
  }
  $("styleCopy222").onclick = async () => {
    let st = s.styles.find((x) => x.id === s.style);
    status((await copyText(portable(st, s.lang))) ? "已复制自包含画风卡。" : "复制失败，请导出档案。");
  };
  $("styleArchive222").onclick = () =>
    download(
      "Atelier_v304_Style_Archive.json",
      JSON.stringify(
        {
          version: "3.04",
          newStyleResearch: CANDIDATES303,
          afternoonStyles: DW303.styles.map((x) => x.id),
          styles: s.styles.map(archiveEntry),
          visualControls: D,
          visualProfiles: profiles,
          studies: notes,
        },
        null,
        2,
      ),
      "application/json",
    );
  const help = el("div", null, "panel");
  help.innerHTML =
    '<h2>v2.28 · 视觉导演与画风精修</h2><p class="spaced">本版以 v2.27 优化 Lite 为底稿；新增独立视觉控制及参考图分支。参数在本地生成双语提示词，不直接调用图像模型。画风控制是提示约束而非成图保证。</p><p class="muted spaced">视觉控制保存在每个画风自己的配置中，导出 JSON 可迁移。使用旧备份前建议先导出当前配置。新版内嵌图片为 Lite 压缩例图，并非原始高清文件。</p>';
  $("settings").append(help);
})();
