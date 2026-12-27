// [23 v2.21 全局生成式盲盒：离线抽取灵感，GPT 完成库外创作]
(function () {
  "use strict";
  const modes = [
    ["open", "生成式盲盒"],
    ["guided", "联动复现 / 原版"],
    ["mix", "自由混搭"],
    ["experiment", "视觉实验"],
  ];
  const world = [
    ["日常空间的陌生一角", "An overlooked corner of everyday life"],
    ["城市与自然的交界", "An urban-natural boundary"],
    ["行旅与等待", "Travel and waiting"],
    ["光、材料与建筑", "Light, material and architecture"],
    ["私人生活与收藏", "Private life and collections"],
    ["季节与天气的变化", "Seasonal and weather transitions"],
    ["历史与幻想交界", "A boundary of history and fantasy"],
    ["平面图形与设计空间", "Graphic or designed space"],
    ["未知生态或微观世界", "Unfamiliar ecology or a miniature world"],
    ["由画风自主发明的环境", "An environment invented to suit the style"],
    ["声音与色彩的联想", "Associations between sound and color"],
    ["熟悉物件的异常尺度", "Familiar objects at unusual scales"],
  ];
  const concept = [
    ["一个意外的视觉呼应", "An unexpected visual echo"],
    ["光影形成的第二层叙事", "A second narrative created by light and shadow"],
    ["大小与远近的反差", "Contrasts of scale and distance"],
    ["一种颜色贯穿画面", "One color threading through the composition"],
    ["用留白表现情绪", "Emotion through negative space"],
    ["动与静的对话", "A dialogue between movement and stillness"],
    ["物件串起一个小故事", "Objects connecting a small story"],
    ["一条自洽的幻想规则", "One coherent fantastical rule"],
    ["材质之间的反差", "Contrast between materials"],
    ["不寻常但合理的观看方式", "An unusual but coherent viewpoint"],
    ["平面图案中的叙事节奏", "Narrative rhythm within flat graphic patterns"],
    ["由角色特征引出的原创隐喻", "An original metaphor inspired by the character"],
  ];
  const event = [
    ["转瞬即逝的环境变化", "A fleeting environmental change"],
    ["发现一个有趣的细节", "Discovering a curious detail"],
    ["意料之外的相遇或回应", "An unexpected encounter or response"],
    ["自然物与人工物的交互", "An interaction of natural and artificial objects"],
    ["短暂的安静或停顿", "A moment of stillness"],
    ["小小的生活仪式", "A small personal ritual"],
    ["物件或图形产生视觉联系", "Objects or shapes form a visual connection"],
    ["一个即将发生的瞬间", "The moment before something happens"],
    ["一个已经发生的事件留下痕迹", "Traces of something that just happened"],
    ["由模型自行发明事件", "An event invented by the model"],
  ];
  const facets = [
    ["lighting", "光影", "lighting"],
    ["palette", "配色", "palette"],
    ["line", "线稿", "linework"],
    ["texture", "材质 / 印刷", "material or print texture"],
    ["composition", "构图", "composition grammar"],
  ];
  // Each experiment is a visual operation that can work inside the chosen medium.
  const studies221 = [
    [
      "正负形",
      "让一处留白呼应主体的轮廓；在缩略图尺寸也能读出两种形状。",
      "Figure and ground",
      "Shape one area of negative space to echo the subject silhouette. Both shapes should read at thumbnail size.",
    ],
    [
      "有限色阶",
      "在一处可调整的区域，把明暗压成三个清晰色阶，用最小的对比色块引导视线。",
      "Three tonal values",
      "Reduce one adjustable area to three distinct tonal values and lead the eye with the smallest contrasting shape.",
    ],
    [
      "纹理渐变",
      "让同一表面由疏到密地改变纹理节奏，用密度变化标出焦点，保持原有材质。",
      "Texture gradient",
      "Vary the density of marks across one surface. Use that change to mark the focal point while retaining the original material.",
    ],
    [
      "尺度回声",
      "把一个已有形状以三种尺度呼应在不同区域，以最大和最小形状建立视觉联系。",
      "Scale echoes",
      "Echo an existing shape at three different sizes. Relate the largest and smallest shapes across the image.",
    ],
    [
      "轮廓断续",
      "让一个次要物件的局部边缘融入相邻色块，再用一道清晰边缘将视线带回主体。",
      "Lost and found edges",
      "Lose part of a secondary object’s contour into an adjacent shape, then use a crisp edge to lead back to the subject.",
    ],
    [
      "节奏中断",
      "重复一种画面内已有的形状，只改变其中一次的方向或间距，让视线停留在变化处。",
      "Interrupted rhythm",
      "Repeat an existing shape, then change its direction or spacing once so the eye pauses at the interruption.",
    ],
  ];
  const special = () => ["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(s.style);
  const old = {
    render,
    roll,
    fields,
    normalize,
    options27,
    useGallery,
    applyPreset,
    upgrade,
    makeRecord,
  };
  function cfg() {
    let x = s.values._bb221;
    if (!x || typeof x !== "object" || Array.isArray(x))
      x = s.values._bb221 = {
        mode: "open",
        wow: 25,
        rare: 5,
        tier: "auto",
        secret: ATELIER.mode !== "extension",
        seed: null,
        recent: [],
        fusion: "",
        facets: ["lighting"],
        anchor: "",
        mutation: false,
      };
    x.mode = modes.some((a) => a[0] === x.mode) ? x.mode : "open";
    x.wow = Math.max(0, Math.min(100, Number.isFinite(+x.wow) ? +x.wow : 25));
    x.rare = Math.max(0, Math.min(100 - x.wow, Number.isFinite(+x.rare) ? +x.rare : 5));
    x.recent = Array.isArray(x.recent) ? x.recent.slice(0, 20) : [];
    x.facets = Array.isArray(x.facets)
      ? x.facets.filter((f) => facets.some((a) => a[0] === f))
      : ["lighting"];
    return x;
  }
  const isOpen = () => ["open", "experiment"].includes(cfg().mode);
  const pickIndex = (a) => Math.floor(Math.random() * a.length);
  function draw() {
    let x = cfg(),
      tier = x.tier;
    if (s.style === "seasideCinema220" && !s.locks[branchKey27()]) {
      let bs = BRANCH_DATA[s.style].filter((b) => b.name !== s.values[branchKey27()]);
      if (bs.length) s.values[branchKey27()] = bs[pickIndex(bs)].name;
    }
    if (x.mode !== "experiment" && !["daily", "wow", "rare"].includes(tier)) {
      let r = Math.random() * 100;
      tier = r < x.rare ? "rare" : r < x.rare + x.wow ? "wow" : "daily";
    }
    let study;
    if (x.mode === "experiment") {
      tier = "rare";
      let choices = studies221.map((_, index) => index).filter((index) => index !== x.seed?.study);
      study = choices[pickIndex(choices)];
    }
    let v;
    for (let i = 0; i < 200; i++) {
      v = {
        w: pickIndex(world),
        c: pickIndex(concept),
        e: pickIndex(event),
        tier,
        nonce: Math.random().toString(36).slice(2, 10),
      };
      if (study !== undefined) v.study = study;
      let signature = [s.style, v.w, v.c, v.e].join("|");
      let prev = x.recent[0]?.split("|");
      let same =
        prev &&
        prev[0] === s.style &&
        [v.w, v.c, v.e].filter((n, j) => String(n) === prev[j + 1]).length > 1;
      if (!x.recent.includes(signature) && !same) {
        x.recent.unshift(signature);
        x.recent = x.recent.slice(0, 20);
        x.seed = v;
        return;
      }
    }
    x.seed = v;
  }
  function seed() {
    let x = cfg(),
      v = x.seed;
    if (
      !v ||
      !world[v.w] ||
      !concept[v.c] ||
      !event[v.e] ||
      !["daily", "wow", "rare"].includes(v.tier)
    ) {
      draw();
      v = x.seed;
    }
    return v;
  }
  const t = (lang, z, e) => (lang === "en" ? e : z);
  const tr = (a, i, lang) => a[i][lang === "en" ? 1 : 0];
  IRSources.blind = (external) => {
    const x = external || cfg();
    const v = external ? x.seed : seed();
    if (!v || !world[v.w] || !concept[v.c] || !event[v.e]) return null;
    return {
      world: world[v.w],
      concept: concept[v.c],
      event: event[v.e],
      tier: v.tier,
      study:
        x.mode === "experiment" ? studies221[v.study] || studies221[v.c % studies221.length] : null,
    };
  };
  fields = function () {
    let a = old.fields();
    if (s.style === "seasideCinema220")
      for (let k of ["concept", "effect"])
        a.push([
          "prism221_" + k,
          k === "concept" ? "视觉概念" : "独立光学 / 动态效果",
          "prism221_" + k,
        ]);
    return a;
  };
  // Keep the historical picker for each format; extra parameters use native pools.
  normalize = function () {
    old.normalize();
    cfg();
  };

  function record() {
    let r = old.makeRecord();
    if (isOpen())
      r.label =
        roles()
          .map((x) => x.name)
          .join("＋") +
        (cfg().mode === "experiment" ? " · 视觉实验 · " : " · 灵感盲盒 · ") +
        seed().nonce;
    return r;
  }
  makeRecord = record;
  function mixRoll221(one) {
    const branch = branchKey27(),
      family = BRANCH_DATA[s.style] || [];
    const native =
      s.style === "retroPixelLife" || DW216.branches[s.style]?.some((b) => b.name === branch27()?.name);
    if (special() || (native && one !== branch)) return old.roll(one);
    const current = fields(),
      reference = family.length ? branch : s.style === "pop" ? "popVariant" : "";
    const fixed = [
      "papercraft",
      "sticker",
      "sheet",
      "idcard",
      "merch",
      "woodblock",
      "sketch",
      "gyaru",
      "rock",
      "bubble",
      "summer",
      "doodle",
    ];
    function sample(k, items) {
      items = safeDrawPool(k, items);
      const other = items.filter((item) => item.z !== s.values[k]);
      if (other.length) s.values[k] = other[pickIndex(other)].z;
      else if (items.length) s.values[k] = items[0].z;
    }
    function drawField([k, label, p]) {
      if (s.locks[k]) return;
      const pool = s.pools[p] || [];
      if (k === reference) {
        const choices = family.length ? pool.filter((v) => family.some((b) => b.name === v.z)) : pool;
        sample(k, choices);
        return;
      }
      const required =
        p === "composition"
          ? fixedComposition221[s.style]
          : s.style === "sheet" && p === "pose"
            ? "标准三视图站姿"
            : "";
      if (required) {
        const available = pool.find((v) => v.z === required);
        if (available) s.values[k] = available.z;
        return;
      }
      // Format-specific layout, Pop's count-aware slots and the beach add-on
      // keep their existing field rules. Each field is still drawn separately.
      const format = fixed.includes(s.style) || TEN_CURATED[s.style];
      if (
        (format && ["scene", "camera", "shot", "composition"].includes(p)) ||
        (["sheet", "idcard", "merch", "papercraft"].includes(s.style) &&
          ["mido", "elumi", "single", "duo", "group"].includes(p)) ||
        (s.style === "pop" && choices26(k, p)) ||
        (s.style === "reality" &&
          s.values.beach219Active === "yes" &&
          ["dwPalette", "dwProp", "dwTexture"].includes(p))
      ) {
        pick(k, p);
        return;
      }
      const type = type27(k, p);
      const names = new Set(family.flatMap((b) => b.options[type] || []));
      let choices;
      if (names.size) {
        const builtIn = new Set((defaults[p] || []).map((v) => v.z));
        choices = pool.filter((v) => names.has(v.z) || !builtIn.has(v.z));
      } else {
        const unrelated = new Set(BRANCH_ONLY[p] || []);
        choices = pool.filter((v) => !unrelated.has(v.z));
      }
      const valid = choices.filter((v) => compatible(p, v));
      if (valid.length) sample(k, valid);
      else {
        const fallback = pool.filter((v) => compatible(p, v));
        if (fallback.length) sample(k, fallback);
      }
    }
    if (one) {
      const field = current.find((f) => f[0] === one);
      if (field) drawField(field);
    } else {
      // Establish the setting before choosing compatible light and actions.
      for (const priority of ["scene", "light"]) {
        const field = current.find((f) => f[0] === priority);
        if (field) drawField(field);
      }
      for (const field of current)
        if (![reference, "scene", "light"].includes(field[0])) drawField(field);
    }
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
  }
  roll = function (one) {
    if (cfg().mode === "mix") return mixRoll221(one);
    if (one || !isOpen()) return old.roll(one);
    draw();
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
    status(cfg().mode === "experiment" ? "已抽取新的视觉实验课题。" : "已抽取新的灵感种子。");
  };
  function changeMode(m) {
    setMode221(m);
    if (isOpen()) draw();
    render();
  }
  function node(id) {
    return $(id);
  }
  function panel() {
    if (node("blind221")) return;
    let p = el("div", null, "panel");
    p.id = "blind221";
    p.innerHTML = `<div class="sectionhead"><h2>无限灵感盲盒</h2><span class="pill">全画风通用</span></div><div id="bbModes221" class="actions spaced"></div><p id="bbModeNote221" class="muted spaced" aria-live="polite"></p><div id="bbOpen221"><div id="bbOdds221" class="fields spaced"><div><label class="label">创意等级</label><select id="bbTier221"><option value="auto">按概率抽取</option><option value="daily">常规款</option><option value="wow">惊艳款</option><option value="rare">稀有款</option></select></div><div><label class="label">盲盒比例（常规 / 惊艳 / 稀有）</label><div id="bbWeights221" class="bbbar221"></div><small id="bbWeightText221"></small></div><div><label class="label">惊艳权重 %</label><input id="bbWow221" type="number" min="0" max="100"></div><div><label class="label">稀有权重 %</label><input id="bbRare221" type="number" min="0" max="100"></div></div><div class="actions spaced"><button class="primary" id="bbDraw221">✦ 开启新盲盒</button><button id="bbCopy221">复制盲盒提示词</button><button id="bbGo221">复制并打开 ChatGPT ↗</button></div><div class="checkboxline spaced"><input type="checkbox" id="bbSecret221"><label for="bbSecret221">隐藏提示词预览，保留惊喜</label></div><p class="muted" id="bbRecent221"></p></div><details class="spaced"><summary>跨画风融合（可选）</summary><label class="label spaced">辅助画风</label><select id="bbFusion221"></select><div class="bbfacets221 spaced" id="bbFacets221"></div><p class="muted">只借用选中的审美维度，主画风优先。</p></details><details><summary>灵感变异（可选）</summary><div class="checkboxline spaced"><input id="bbMut221" type="checkbox"><label for="bbMut221">启用灵感变异</label></div><textarea id="bbAnchor221" rows="4" placeholder="粘贴喜欢的成图描述、画风分析或原提示词（可另行上传参考图）"></textarea><div class="actions spaced"><button id="bbFrom221">提取当前主画风描述</button><button id="bbFav221">使用最近收藏提示词</button></div><p class="muted">此处不会自动识别图片或调用模型；图片分析请在 ChatGPT 中提供原图。</p></details>`;
    $("styleNote").parentElement.after(p);
    node("bbTier221").onchange = (e) => {
      cfg().tier = e.target.value;
      draw();
      render();
    };
    node("bbWow221").onchange = (e) => {
      cfg().wow = Math.min(100 - cfg().rare, Math.max(0, +e.target.value || 0));
      render();
    };
    node("bbRare221").onchange = (e) => {
      cfg().rare = Math.min(100 - cfg().wow, Math.max(0, +e.target.value || 0));
      render();
    };
    node("bbSecret221").onchange = (e) => {
      cfg().secret = e.target.checked;
      render();
    };
    node("bbDraw221").onclick = () => $("favoritesOnly").checked ? $("drawStyle").click() : roll();
    node("bbCopy221").onclick = async () =>
      status(
        (await copyStylePrompt($("prompt").value))
          ? cfg().mode === "experiment"
            ? "已复制实验提示词。"
            : "已复制盲盒提示词。"
          : "自动复制不可用；取消隐藏后手动复制。",
      );
    node("bbGo221").onclick = () => {
      $("chat").click();
    };
    node("bbFusion221").onchange = (e) => {
      cfg().fusion = e.target.value;
      render();
    };
    node("bbMut221").onchange = (e) => {
      cfg().mutation = e.target.checked;
      if (e.target.checked && !isOpen()) changeMode("open");
      else render();
    };
    node("bbAnchor221").oninput = (e) => {
      cfg().anchor = e.target.value;
      updatePreview4();
      persist();
    };
    node("bbFrom221").onclick = () => {
      let st = s.styles.find((r) => r.id === s.style);
      cfg().anchor = s.lang === "en" ? st.e : st.z;
      cfg().mutation = true;
      if (!isOpen()) changeMode("open");
      else render();
    };
    node("bbFav221").onclick = () => {
      let f = s.favorites[0];
      if (!f) {
        status("还没有收藏提示词。");
        return;
      }
      cfg().anchor = (f[s.lang]?.positive || "").slice(0, 12000);
      cfg().mutation = true;
      if (!isOpen()) changeMode("open");
      else render();
    };
  }
  render = function () {
    old.render();
    panel();
    let x = cfg();
    node("bbModes221").replaceChildren(
      ...modes.map(([m, l]) => {
        let b = btn(l, () => changeMode(m), "small" + (x.mode === m ? " primary" : ""));
        b.setAttribute("aria-pressed", String(x.mode === m));
        return b;
      }),
    );
    let exp = x.mode === "experiment";
    let note = {
      open: "抽取环境、概念和事件，由 GPT 据此构思新场景。选择「按概率抽取」时才使用下方权重。",
      experiment:
        "每次抽取一个稀有视觉实验课题，例如正负形或纹理渐变。固定版式、角色与锁定条件继续生效。",
      guided: "使用原版推荐参数和抽卡规则。有参考模板的画风可套用模板，也可在随机参数区重抽。",
      mix: "在随机参数区组合不同选项，或用「混搭重抽」重抽未锁定项。全抽保留当前参考分支。",
    };
    node("bbModeNote221").textContent =
      !isOpen() && !fields().length
        ? "当前画风使用固定构图，没有可重抽的参数。可调整角色、画幅或额外要求。"
        : note[x.mode];
    node("bbOdds221").hidden = exp;
    node("bbDraw221").textContent = exp ? "✦ 抽取实验课题" : "✦ 开启新盲盒";
    node("bbCopy221").textContent = exp ? "复制实验提示词" : "复制盲盒提示词";
    node("bbOpen221").hidden = !isOpen();
    node("bbTier221").value = x.tier || "auto";
    node("bbWow221").value = x.wow;
    node("bbRare221").value = x.rare;
    node("bbWeightText221").textContent =
      `${100 - x.wow - x.rare} / ${x.wow} / ${x.rare}（创意权重，不代表成图或点赞概率）`;
    node("bbWeights221").replaceChildren(
      ...[100 - x.wow - x.rare, x.wow, x.rare].map((v, i) => {
        let n = el("span");
        n.style.width = v + "%";
        n.style.background = ["#8298ad", "#a68ad0", "#dca34d"][i];
        return n;
      }),
    );
    node("bbSecret221").checked = !!x.secret;
    node("bbRecent221").textContent =
      `已记录最近 ${x.recent.length} / 20 次灵感组合；仅对本地种子去重。`;
    node("bbFusion221").replaceChildren(
      ...[["", "不融合"], ...s.styles.filter((a) => a.id !== s.style).map((a) => [a.id, a.name])].map(
        ([id, n]) => {
          let o = el("option", n);
          o.value = id;
          return o;
        },
      ),
    );
    node("bbFusion221").value = x.fusion === s.style ? "" : x.fusion || "";
    node("bbFacets221").replaceChildren(
      ...facets.map(([f, l]) => {
        let a = el("label"),
          c = el("input");
        c.type = "checkbox";
        c.checked = x.facets.includes(f);
        c.onchange = () => {
          x.facets = c.checked ? [...new Set([...x.facets, f])] : x.facets.filter((q) => q !== f);
          render();
        };
        a.append(c, document.createTextNode(l));
        return a;
      }),
    );
    node("bbMut221").checked = !!x.mutation;
    node("bbAnchor221").value = x.anchor || "";
    let hide = isOpen() && x.secret;
    $("prompt").style.display = hide ? "none" : "";
    $("negative").parentElement.style.display = hide ? "none" : "";
    $("reroll").textContent = exp
      ? "✦ 抽取实验课题"
      : isOpen()
        ? "✦ 新盲盒"
        : x.mode === "mix"
          ? "⟳ 混搭重抽"
          : "⟳ 全部抽卡";
    $("reroll").disabled = !isOpen() && s.style === "crimsonCalligraphy";
    $("summary").textContent =
      roles().length + "人 · " + s.ratio + " · " + modes.find(([m]) => m === x.mode)[1];
  };
  // Applying an actual example is explicitly a reproduction request, not an open draw.
  useGallery = function (g, preset = false) {
    if (preset && s.styles.some((st) => st.id === g.style)) setMode221("guided", g.style);
    return old.useGallery(g, preset);
  };
  applyPreset = function () {
    setMode221("guided");
    return old.applyPreset();
  };
  $("stylePreset").onclick = () => applyPreset();
  $("reroll").onclick = () => isOpen() ? node("bbDraw221").click() : roll();
  (function installModules223({ cfg, draw, seed }) {
    const previous = { roll, render, roles, fields, choose27, makeRecord, applyPreset };
    const slots = ["identity", "scene", "composition", "action", "prop", "decor"];
    const groups = { C: ["scene", "composition", "action"], D: ["prop", "decor"] };
    const labels223 = {
      dna: ["固定画风基因", "Fixed style DNA"],
      identity: ["角色身份", "Character identity"],
      scene: ["场景", "Setting"],
      composition: ["构图", "Composition"],
      action: ["动作", "Action"],
      prop: ["道具", "Props"],
      decor: ["装饰", "Decoration"],
    };
    const nativeFields = {
      camera: "Camera",
      shot: "Framing",
      light: "Lighting",
      mood: "Mood",
      outfit: "Outfit",
    };
    const nativeSelection = "@selected";
    const active = () => Object.hasOwn(DW223.modules, s.style);
    const locked = (k) =>
      k === "identity" ? s.locks["mod223_" + k] !== false : !!s.locks["mod223_" + k];
    const lock = (k, value) => {
      s.locks["mod223_" + k] = value;
    };
    const choose = (list) => list[Math.floor(Math.random() * list.length)];
    const state = () => {
      if (
        !s.values._modules223 ||
        typeof s.values._modules223 !== "object" ||
        Array.isArray(s.values._modules223)
      ) {
        s.values._modules223 = {};
      }
      return s.values._modules223;
    };
    function identityRow() {
      if (!active()) return null;
      const selected = state().identity;
      if (!selected || selected === nativeSelection) return null;
      return Object.values(DW223.modules)
        .flatMap((m) => m.identity)
        .find((r) => r.z === selected);
    }
    roles = function () {
      const row = identityRow();
      return row
        ? [
            {
              id: "moduleIdentity223",
              name: row.name || "模板角色",
              en: row.en || "Template character",
              z: row.z,
              e: row.e,
            },
          ]
        : previous.roles();
    };
    function nativePool(k) {
      if (k === "action") {
        const rr = roles();
        return rr.length > 2
          ? "group"
          : rr.length === 2
            ? "duo"
            : ["mido", "elumi"].includes(rr[0]?.id)
              ? rr[0].id
              : "single";
      }
      return { scene: "scene", composition: "composition", prop: "dwProp" }[k];
    }
    function entries(k) {
      if (k === "dna")
        return s.styles
          .filter((st) => Object.hasOwn(DW223.modules, st.id))
          .map((st) => ({ id: st.id, z: st.name, e: st.en }));
      const own = DW223.modules[s.style][k];
      const related =
        s.style === PRESENCE3081_ID ? [] : Object.values(DW223.modules).flatMap((m) => m[k]);
      if (k === "identity")
        return [
          { id: nativeSelection, z: "使用下方角色区所选人物", e: "Use selected characters" },
          ...s.roles.map((r) => ({ id: "@role:" + r.id, z: r.name, e: r.en || r.name })),
          ...[...new Map([...own, ...related].map((x) => [x.z, x])).values()].map((v) => ({
            ...v,
            id: v.z,
          })),
        ];
      const pool = s.style === PRESENCE3081_ID ? [] : s.pools[nativePool(k)] || [];
      const unique = new Map();
      for (const v of [...own, ...pool, ...related])
        if (!unique.has(v.z)) unique.set(v.z, { ...v, id: v.z });
      return [...unique.values()];
    }
    function ensureState() {
      const v = state();
      for (const k of slots) {
        if (entries(k).some((x) => x.id === v[k])) continue;
        const p = nativePool(k);
        const inherited = p && entries(k).find((x) => x.id === s.values[p]);
        v[k] = inherited
          ? inherited.id
          : k === "identity"
            ? nativeSelection
            : DW223.modules[s.style][k][0].z;
        if (inherited && s.locks[p]) lock(k, true);
      }
    }
    // Only the five controls moved into C and D are suppressed here. Original
    // camera, expressions, lighting, clothing and optional v2.20 details remain.
    fields = function () {
      const rows = previous.fields();
      const base = active()
        ? rows.filter(
            ([k, l]) =>
              ![
                "scene",
                "composition",
                "pose",
                "dwProp",
                "dwPalette",
                "dwBorder",
                "dwTexture",
              ].includes(k) && l !== "动作 / 互动",
          )
        : rows;
      return s.style === PRESENCE3081_ID
        ? base
            .filter(([k]) => Object.hasOwn(PRESENCE3081_NATIVE, k) || k.startsWith("expr:"))
            .map(([k, l, p]) => [k, l, Object.hasOwn(PRESENCE3081_NATIVE, k) ? "presence3081_" + k : p])
        : base;
    };
    function change(k, id) {
      if (k === "dna") {
        s.style = id;
        return;
      }
      if (k === "identity" && id.startsWith("@role:")) {
        s.selected = [id.slice(6)];
        state().identity = nativeSelection;
        return;
      }
      state()[k] = id;
    }
    function randomSlot(k) {
      if (locked(k)) return;
      let candidates = entries(k);
      if (k === "dna" && $("favoritesOnly").checked) {
        const pool = new Set(styleLibrary.pool().map(st => st.id));
        candidates = candidates.filter(x => pool.has(x.id));
      }
      let current = k === "dna" ? s.style : state()[k];
      if (k === "identity") {
        candidates = candidates.filter((x) => x.id !== nativeSelection);
        if (current === nativeSelection && s.selected.length === 1) current = "@role:" + s.selected[0];
      } else if (k !== "dna" && cfg().mode !== "mix") {
        candidates = DW223.modules[s.style][k].map((v) => ({ id: v.z, e: v.e }));
      }
      candidates = safeDrawPool(k, candidates, (x) => x.id + " " + (x.e || ""));
      const other = candidates.filter((x) => x.id !== current);
      if (other.length) change(k, choose(other).id);
    }
    function addHistory() {
      normalize();
      s.history.unshift(makeRecord());
      s.history = s.history.slice(0, 30);
      render();
    }
    function moduleRoll(k) {
      ensureState();
      for (const key of groups[k] || [k]) randomSlot(key);
      addHistory();
    }
    function selectedRow(k) {
      return entries(k).find((row) => row.id === state()[k]);
    }
    function branchRecipe(random = false) {
      ensureState();
      const branch = branch27(),
        catalog = DW223.modules[s.style];
      const index = Math.max(
        0,
        DW223.branches[s.style].findIndex((row) => row.name === branch?.name),
      );
      for (const k of [...groups.C, ...groups.D]) {
        if (locked(k)) continue;
        const suggested = branch?.profile[k === "prop" ? "dwProp" : k];
        const choices = random ? safeDrawPool(k, catalog[k]) : catalog[k];
        const row = choices.find((item) => item.z === suggested) || choices[index % choices.length];
        change(k, row.z);
      }
    }
    choose27 = function (name) {
      if (!active()) return previous.choose27(name);
      const branch = DW223.branches[s.style].find((b) => b.name === name);
      if (!branch) return;
      s.values[branchKey27()] = branch.name;
      if (cfg().mode === "guided") {
        branchRecipe();
        profile27(branch);
      }
    };
    function drawBranch() {
      const key = branchKey27();
      if (s.locks[key] || locked("dna")) return;
      const candidates = DW223.branches[s.style].filter((b) => b.name !== s.values[key]);
      if (candidates.length) choose27(choose(candidates).name);
    }
    const extraNames = {
      fx220: "Optics",
      fxDensity220: "Optical intensity",
      fxFocus220: "Focus area",
      flower220: "Flowers",
      leaf220: "Foliage",
      flowerPlace220: "Placement",
      flowerDensity220: "Flower density",
      deskPalette220: "Desk palette",
      deskDensity220: "Object density",
      deskGoods220: "Collectibles",
      outline220: "Outline",
      pattern220: "Pattern",
      dots220: "Halftone density",
      ratioBody220: "Body proportions",
      gloss220: "Gloss",
      emotion220: "Emotion symbols",
      layer220: "Graphic layer",
    };
    IRSources.modules = () => {
      if (!active()) return {};
      ensureState();
      return Object.fromEntries(slots.slice(1).map((k) => [k, selectedRow(k)]));
    };

    makeRecord = function () {
      if (!active()) return previous.makeRecord();
      ensureState();
      if (cfg().mode === "open" || cfg().mode === "experiment") seed();
      return {
        id: uid(),
        date: new Date().toISOString(),
        label:
          roles()
            .map((r) => r.name)
            .join("＋") +
          " · " +
          state().scene,
        config: snapshot(),
        ...recordPrompts4(),
      };
    };
    roll = function (one) {
      if (!active()) return previous.roll(one);
      ensureState();
      if (one === branchKey27()) drawBranch();
      else if (one) {
        const f = fields().find(([k]) => k === one);
        if (f && !s.locks[one]) pick(one, f[2]);
      } else {
        const mode = cfg().mode,
          open = ["open", "experiment"].includes(mode);
        if (open) draw();
        if (mode === "guided") {
          if (branch27()) {
            drawBranch();
            branchRecipe(true);
          } else {
            for (const k of [...groups.C, ...groups.D]) randomSlot(k);
          }
        } else for (const k of slots) randomSlot(k);
        normalize();
        if (!open) for (const [k, , p] of fields()) if (k !== branchKey27() && !s.locks[k]) pick(k, p);
      }
      addHistory();
    };
    applyPreset = function () {
      if (!active()) return previous.applyPreset();
      ensureState();
      setMode221("guided");
      if (branch27()) {
        branchRecipe();
        profile27(branch27());
      } else for (const k of [...groups.C, ...groups.D]) randomSlot(k);
      render();
      status("已套用当前画风的联动场景、动作与装饰，保留角色和已锁定项。");
    };
    function actions(k) {
      const members = groups[k] || [k],
        allLocked = members.every(locked);
      const toggle = btn(allLocked ? "解锁" : "锁定", () => {
        for (const m of members) lock(m, !allLocked);
        render();
      });
      toggle.id = "lock223-" + k;
      toggle.setAttribute("aria-pressed", String(allLocked));
      const reroll = btn("重抽", () => moduleRoll(k));
      reroll.id = "roll223-" + k;
      reroll.disabled = allLocked;
      const description = labels223[k]?.[0] || k + " 组";
      toggle.setAttribute("aria-label", toggle.textContent + description);
      reroll.setAttribute("aria-label", "重抽" + description);
      return [toggle, reroll];
    }
    function control(k) {
      const d = el("div", null, "field"),
        lab = el("label", labels223[k][0]),
        sel = el("select"),
        bar = el("div", null, "control");
      sel.id = "mod223-" + k;
      lab.htmlFor = sel.id;
      for (const x of entries(k)) {
        const opt = el("option", x.z);
        opt.value = x.id;
        sel.append(opt);
      }
      sel.value = k === "dna" ? s.style : state()[k];
      sel.onchange = () => {
        change(k, sel.value);
        lock(k, true);
        render();
      };
      bar.append(sel, ...actions(k));
      d.append(lab, bar);
      return d;
    }
    function section(title, keys, group) {
      const block = el("div", null, "spaced"),
        head = el("div", null, "sectionhead"),
        grid = el("div", null, "fields");
      head.append(el("h3", title));
      if (group) {
        const tools = el("div", null, "actions");
        tools.append(...actions(group));
        head.append(tools);
      }
      for (const k of keys) grid.append(control(k));
      block.append(head, grid);
      return block;
    }
    function updatePanel() {
      let panel = $("modules223");
      if (!active()) {
        if (panel) panel.hidden = true;
        return;
      }
      ensureState();
      if (!panel) {
        panel = el("div", null, "panel");
        panel.id = "modules223";
        $("styleNote").parentElement.after(panel);
      }
      panel.hidden = false;
      panel.replaceChildren(
        el("h2", "画风与画面模块"),
        el(
          "p",
          "单项选择会自动锁定。整组重抽只更新组内未锁定的项，全部抽卡始终保留当前画风。",
          "muted spaced",
        ),
        section("A · 画风", ["dna"]),
        section("B · 人物", ["identity"]),
        section("C · 场景与构图", groups.C, "C"),
        section("D · 道具与装饰", groups.D, "D"),
      );
      if (identityRow()) for (const b of $("roles").querySelectorAll("button")) b.disabled = true;
    }
    const previousRandomRole = $("randomRole").onclick;
    $("randomRole").onclick = function (e) {
      if (!active()) return previousRandomRole.call(this, e);
      if (locked("identity")) {
        status("角色身份已锁定，可在 B 模块解锁后重抽。");
        return;
      }
      const other = s.roles.filter((r) => s.selected.length !== 1 || r.id !== s.selected[0]);
      change("identity", "@role:" + choose(other.length ? other : s.roles).id);
      addHistory();
    };

    const mjDialog = $("mjDialog");
    const mjOutput = $("mjPrompt");
    $("generateMJ").onclick = () => {
      mjOutput.value = mjPromptText();
      $("mjStatus").textContent = "";
      if (mjDialog.showModal) mjDialog.showModal();
      else mjDialog.setAttribute("open", "");
    };
    $("closeMJ").onclick = () => {
      if (mjDialog.close) mjDialog.close();
      else mjDialog.removeAttribute("open");
    };
    $("copyMJ").onclick = async () => {
      if (!mjOutput.value.trim()) {
        $("mjStatus").textContent = "请先填写提示词。";
        mjOutput.focus();
        return;
      }
      let copied = false;
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(mjOutput.value);
          copied = true;
        }
      } catch {
        /* The selectable text field also works with local files. */
      }
      if (!copied) {
        mjOutput.focus();
        mjOutput.select();
        try {
          copied = document.execCommand("copy");
        } catch {}
      }
      if (copied) styleLibrary.remember(s.style);
      $("mjStatus").textContent = copied ? "已复制 MJ 提示词。" : "提示词已选中，可手动复制。";
    };

    $("stylePreset").onclick = () => applyPreset();
    render = function () {
      previous.render();
      updatePanel();
    };
  })({ cfg, draw, seed });

})();
