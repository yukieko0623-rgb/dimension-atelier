// [19 補丁：畫風擴展包參數面板（v2.16–v2.18）]

(function () {
  const trip = "cinemaPaintLight",
    rust = "rustNoirManga",
    fam = () => Object.prototype.hasOwnProperty.call(DW216.branches, s.style),
    isNew = () => fam() && DW216.branches[s.style].some((x) => x.name === branch27()?.name),
    modekey = () => "dw216mode_" + s.style,
    free = () => s.values[modekey()] === "free";
  const extra = [
    ["dwPalette", "色彩方案", "dwPalette"],
    ["dwProp", "场景道具", "dwProp"],
    ["dwTexture", "绘画 / 印刷质感", "dwTexture"],
    ["dwBorder", "边框", "dwBorder"],
  ];
  const rx = [
    ["dwInk", "墨线笔触", "dwInk"],
    ["dwShadow", "阴影方式", "dwShadow"],
    ["dwFx", "局部特效", "dwFx"],
  ];
  for (const [k, l, p] of [...extra, ...rx]) labels[p] = l;
  const old = { fields, normalize, options27, profile27, pick, render, roll, upgrade };
  const extras = () => (s.style === rust ? [...extra, ...rx] : extra);
  fields = function () {
    let f = old.fields();
    return isNew() ? [...f, ...extras()] : f;
  };
  function allowed(k, p) {
    let type = type27(k, p),
      bs = DW216.branches[s.style] || [],
      names = new Set(bs.flatMap((b) => b.options[type] || []));
    for (const v of s.dwCustom216?.[s.style]?.[p] || []) names.add(v);
    return (s.pools[p] || []).filter((x) => names.has(x.z));
  }
  options27 = function (k, p) {
    if (!isNew() || !free() || k === branchKey27()) return old.options27(k, p);
    let a = allowed(k, p);
    return a.length ? a : old.options27(k, p);
  };
  profile27 = function (b, ratio = true) {
    if (!fam()) return old.profile27(b, ratio);
    let k = modekey(),
      prev = s.values[k];
    s.values[k] = "guided";
    try {
      return old.profile27(b, ratio);
    } finally {
      s.values[k] = prev || "guided";
    }
  };
  normalize = function () {
    if (fam() && !s.values[modekey()]) s.values[modekey()] = "guided";
    old.normalize();
  };
  function contextual(k, p) {
    let a = allowed(k, p);
    if (!a.length) return a;
    const type = type27(k, p),
      scene = s.values.scene;
    const matched = DW216.branches[s.style].filter((b) => b.profile.scene === scene);
    if (["light", "action", "duo", "group", "pose", "dwProp"].includes(type) && matched.length) {
      let names = new Set(matched.flatMap((b) => b.options[type] || []));
      for (const n of s.dwCustom216?.[s.style]?.[p] || []) names.add(n);
      let m = a.filter((v) => names.has(v.z));
      if (m.length) a = m;
    }
    return a;
  }
  pick = function (k, p) {
    if (!isNew() || !free() || k === branchKey27()) return old.pick(k, p);
    if (s.locks[k]) return;
    let a = contextual(k, p);
    if (!a.length) return old.pick(k, p);
    a = safeDrawPool(k, a);
    let b = a.filter((x) => x.z !== s.values[k]);
    if (b.length) a = b;
    s.values[k] = a[Math.floor(Math.random() * a.length)].z;
  };
  roll = function (one) {
    if (!isNew() || !free()) return old.roll(one);
    if (one) {
      let f = fields().find((x) => x[0] === one);
      if (f && !s.locks[one]) pick(f[0], f[2]);
    } else {
      for (const [k, l, p] of fields()) if (k !== branchKey27() && !s.locks[k]) pick(k, p);
    }
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
  };

  function apply(b) {
    let k = branchKey27();
    if (s.locks[k] && s.values[k] !== b.name) {
      status("画风分支已锁定，请先解锁再套用模板。");
      return;
    }
    setMode221("guided");
    choose27(b.name);
    render();
    status("已套用 " + b.name + "；锁定项保持不变。");
  }
  function panel() {
    if ($("dwPanel216")) return $("dwPanel216");
    let p = el("div", null, "panel");
    p.id = "dwPanel216";
    p.innerHTML = `<div class="sectionhead"><h2 id="dwTitle216">旅拍 / 锈色 · 参考模板</h2><button class="small" id="dwRandom216">随机模板</button></div><div class="actions"><button class="small" id="dwGuided216">分支联动</button><button class="small" id="dwFree216">自由混搭</button></div><p class="muted spaced" id="dwNote216"></p><div id="dwPresets216" class="px-grid213"></div><details class="spaced"><summary>＋ 自定义任意选项（中英文）</summary><div class="fields spaced"><div><label>参数类别</label><select id="dwCustomField216"></select></div><div><label>自定义中文</label><input id="dwCustomZh216" placeholder="输入任意场景、动作、光影等"></div><div><label>英文（可选）</label><input id="dwCustomEn216" placeholder="English prompt"></div></div><button class="small" id="dwAdd216">加入选项池并锁定</button><p class="muted">未填英文沿用原文。自定义会切换到自由混搭，可在选项池编辑中进一步修改。</p></details>`;
    $("styleNote").parentElement.after(p);
    $("dwGuided216").onclick = () => {
      setMode221("guided");
      profile27(branch27());
      render();
    };
    $("dwFree216").onclick = () => {
      setMode221("mix");
      render();
    };
    $("dwRandom216").onclick = () => {
      let a = DW216.branches[s.style].filter(
        (b) =>
          b.name !== s.values[branchKey27()] &&
          !(s.style === "floralMinimal220" && b.name === "雾青樱粉·半脸花饰"),
      );
      if (a.length) apply(a[Math.floor(Math.random() * a.length)]);
    };
    $("dwAdd216").onclick = () => {
      if (!isNew()) {
        status("请先选一个支持自由混搭的参考模板。");
        return;
      }
      let k = $("dwCustomField216").value,
        f = fields().find((x) => x[0] === k),
        z = $("dwCustomZh216").value.trim(),
        e = $("dwCustomEn216").value.trim() || z;
      if (!f || !z) {
        status("请输入自定义内容。");
        return;
      }
      let pool = f[2];
      s.dwCustom216 ||= {};
      s.dwCustom216[s.style] ||= {};
      s.dwCustom216[s.style][pool] ||= [];
      if (!s.dwCustom216[s.style][pool].includes(z)) s.dwCustom216[s.style][pool].push(z);
      if (!s.pools[pool].some((x) => x.z === z)) s.pools[pool].push({ z, e });
      setMode221("mix");
      s.values[k] = z;
      s.locks[k] = true;
      $("dwCustomZh216").value = "";
      $("dwCustomEn216").value = "";
      render();
      status("已添加并锁定自定义选项。");
    };
    return p;
  }
  render = function () {
    old.render();
    let p = panel();
    p.hidden = !fam();
    if (!fam()) return;
    let isfree = free();
    $("dwTitle216").textContent =
      s.style === trip
        ? "电影光影半厚涂 · 旅拍与都市通勤"
        : s.style === rust
          ? "锈色地下漫画"
          : (s.styles.find((x) => x.id === s.style)?.name || "画风") + " · 参考模板";
    $("dwGuided216").classList.toggle("primary", !isfree);
    $("dwFree216").classList.toggle("primary", isfree);
    $("dwNote216").textContent = isNew()
      ? isfree
        ? "自由混搭：分支保留，镜头与构图独立重抽；动作、光线、道具优先匹配场景，所有锁定项保持不变。"
        : "分支联动：按例图推荐组合重抽。任意选项仍可手选和锁定。"
      : "选择下方新增参考模板以显示独立参数；旧分支仍保留原功能。";
    $("dwPresets216").replaceChildren(
      ...DW216.branches[s.style].map((b) => {
        let c = btn(
          "",
          () => apply(b),
          "px-card213" + (b.name === s.values[branchKey27()] ? " active" : ""),
        );
        let g =
          DW216.gallery.find((x) => x.branch === b.name && x.style === s.style) ||
          DW216.gallery.find((x) => x.id === "g220_" + b.preview) ||
          DW216.gallery.find((x) => x.style === s.style);
        let im = g && GALLERY_ASSETS[g.id] ? picture(GALLERY_ASSETS[g.id]) : placeholder(b.name);
        im.loading = "lazy";
        c.append(im, el("span", b.name));
        return c;
      }),
    );
    let f = $("dwCustomField216"),
      prior = f.value;
    f.replaceChildren(
      ...fields()
        .filter((x) => x[0] !== branchKey27())
        .map(([k, l]) => {
          let o = el("option", l);
          o.value = k;
          return o;
        }),
    );
    if ([...f.options].some((o) => o.value === prior)) f.value = prior;
  };
})();

// [20 补丁：v2.19 海滨旅拍快捷模板与独立细节]
(function () {
  const b = DW219.beach,
    mode = "beach219Active",
    slots = [
      ["dwPalette", "海滨配色", "dwPalette"],
      ["dwProp", "海滨道具", "dwProp"],
      ["dwTexture", "摄影质感", "dwTexture"],
    ];
  const active = () => s.style === "reality" && s.values[mode] === "yes";
  const old = { fields, pick, render, useGallery };
  fields = function () {
    const a = old.fields();
    return active() ? [...a, ...slots] : a;
  };
  pick = function (k, p) {
    if (active() && slots.some((f) => f[0] === k) && !s.locks[k]) {
      let a = (s.pools[p] || []).filter((x) => b.options[p]?.includes(x.z));
      if (a.length) {
        a = safeDrawPool(k, a);
        let c = a.filter((x) => x.z !== s.values[k]);
        s.values[k] = (c.length ? c : a)[Math.floor(Math.random() * (c.length || a.length))].z;
        return;
      }
    }
    return old.pick(k, p);
  };
  function apply() {
    s.style = "reality";
    setMode221("guided");
    s.values[mode] = "yes";
    for (const [k, l, p] of fields()) {
      if (s.locks[k]) continue;
      const t = type27(k, p);
      let v = b.profile[t];
      if (k === "expr:mido") v = "俏皮眨眼";
      if (s.pools[p]?.some((x) => x.z === v)) s.values[k] = v;
    }
    s.ratio = b.ratio;
    s.layout = "normal";
    s.textmode = "none";
    render();
    status("已套用南加州海滩模板，角色及锁定参数保持不变。");
  }
  useGallery = function (g, preset = false) {
    if (g.id === "g219_6" && preset) {
      closeImage();
      tab("studio");
      apply();
      return;
    }
    return old.useGallery(g, preset);
  };

  function panel() {
    let p = $("beachPanel219");
    if (p) return p;
    p = el("div", null, "panel");
    p.id = "beachPanel219";
    p.innerHTML =
      '<div class="sectionhead"><h2>次元陪伴摄影 · 海滨旅行</h2></div><div class="actions"><button id="beachApply219" class="primary small">南加州斜阳冰淇淋 · 套用模板</button><button id="beachOff219" class="small">退出海滨附加参数</button></div><p class="muted spaced">保留原版旅拍自由选择，额外提供海滨道具、色彩和摄影质感。套用不会改变角色名单或锁定项。</p>';
    $("styleNote").parentElement.after(p);
    $("beachApply219").onclick = apply;
    $("beachOff219").onclick = () => {
      s.values[mode] = "no";
      render();
    };
    return p;
  }
  render = function () {
    old.render();
    let p = panel();
    p.hidden = s.style !== "reality";
    $("beachOff219").hidden = !active();
  };
})();

// [21 补丁：v2.20 快捷预设与独立视觉模块]
(function () {
  const ids = new Set(DW220.styles.map((x) => x.id)),
    isNew = () => ids.has(s.style),
    defs = DW220.modules,
    slots = defs.flatMap(([id, l, items]) => items.map(([k, n]) => [k, n, k]));
  for (const [k, l] of slots) labels[k] = l;
  const activeDefaults = {
    floralMinimal220: ["flowers"],
    seasideCinema220: ["optics"],
    jewelGaze220: ["optics"],
    neonSigil220: ["graphic"],
    chapelStory220: ["graphic"],
    deskCollection220: ["desk"],
    candySticker220: ["graphic"],
    gothicFlat220: ["graphic"],
  };
  const modKey = (id) => "v220_module_" + id + "_" + s.style,
    on = (id) =>
      s.values[modKey(id)] === "on" ||
      (s.values[modKey(id)] !== "off" && (activeDefaults[s.style] || []).includes(id));
  const goods = [
    ["角色主题电脑壁纸", "Character-themed wallpaper"],
    ["机械键盘与鼠标", "Mechanical keyboard and mouse"],
    ["亚克力立牌", "Acrylic standees"],
    ["Q版手办", "Chibi figurines"],
    ["毛绒玩偶", "Plush toys"],
    ["角色主题手机壳", "Character phone case"],
    ["角色挂件与徽章", "Character charms and badges"],
    ["台历与文具", "Calendar and stationery"],
    ["咖啡与甜点", "Coffee and sweets"],
    ["主题包包", "Themed bag"],
    ["暖光灯具", "Warm lights"],
    ["花束与绿植", "Flowers and greenery"],
  ];
  const prev = { fields, normalize, pick, render, roll, profile27, upgrade };
  const defaultsFor = () => {
    const b = branch27()?.name || "";
    return (
      {
        floralMinimal220: {
          flower220: "樱粉五瓣花",
          leaf220: "灰青叶",
          flowerPlace220: "发侧",
          flowerDensity220: "稀疏",
        },
        seasideCinema220: {
          fx220: /列车/.test(b) ? "玻璃棱镜折射" : "无额外光效",
          fxDensity220: "轻微",
          fxFocus220: "背景与前景",
        },
        jewelGaze220: {
          fx220: "万花镜晶体折射",
          fxDensity220: "高密度但五官清晰",
          fxFocus220: "珠宝与饰品",
        },
        neonSigil220: {
          outline220: "霓虹辉线",
          pattern220: "花卉纹样",
          dots220: "中等",
          ratioBody220: "轻萌化",
          gloss220: "硬边高光",
          emotion220: "闪星",
          layer220: "全幅装饰",
        },
        chapelStory220: { ratioBody220: "Q版", gloss220: "哑光平涂", layer220: "背景图案" },
        deskCollection220: {
          deskPalette220: "粉棕奶油甜系",
          deskDensity220: "丰富但整洁",
          deskGoods220: "电脑壁纸、键盘、鼠标、立牌、玩偶、挂件",
        },
        candySticker220: {
          outline220: "双层糖果描边",
          pattern220: "爱心与星月",
          ratioBody220: "轻萌化",
          emotion220: /泪眼/.test(b) ? "泪珠" : "爱心",
          gloss220: "硬边高光",
          layer220: "人物周边贴纸",
        },
        gothicFlat220: {
          outline220: "粗白贴纸描边",
          pattern220: /薰紫/.test(b) ? "几何网格" : "棋盘格",
          dots220: "细密",
          gloss220: "硬边高光",
          layer220: "背景图案",
        },
      }[s.style] || {}
    );
  };
  fields = function () {
    let f = prev.fields();
    if (["candyDecora", "chekiDraw", "crimsonCalligraphy"].includes(s.style)) return f;
    for (const [id, l, items] of defs)
      if (on(id)) for (const [k, n] of items) if (!f.some((x) => x[0] === k)) f.push([k, n, k]);
    return f;
  };
  normalize = function () {
    for (const [k] of slots)
      if (!s.values[k] || !s.pools[k]?.some((x) => x.z === s.values[k]))
        s.values[k] = defaultsFor()[k] || s.pools[k]?.[0]?.z;
    prev.normalize();
  };
  profile27 = function (b, ratio = true) {
    let saveRatio = s.ratio,
      saveLayout = s.layout,
      saveText = s.textmode;
    prev.profile27(b, ratio);
    if (isNew()) {
      for (const [k, v] of Object.entries(defaultsFor())) if (!s.locks[k]) s.values[k] = v;
      if (s.locks.ratio || saveLayout === "lock") {
        s.ratio = saveRatio;
        s.layout = saveLayout;
        s.textmode = saveText;
      }
    }
  };
  function compatibleCrop() {
    if (!isNew()) return;
    let half = /半脸/.test(s.values.shot || "") || /半脸/.test(s.values.composition || "");
    if (half && s.style === "floralMinimal220") {
      let explicit =
        branch27()?.name === "雾青樱粉·半脸花饰" ||
        (s.locks.shot && /半脸/.test(s.values.shot)) ||
        (s.locks.composition && /半脸/.test(s.values.composition));
      if (!explicit) {
        if (!s.locks.shot) s.values.shot = "胸像";
        if (!s.locks.composition) s.values.composition = "完整面部居中留白";
      }
    }
  }
  pick = function (k, p) {
    if (s.locks[k]) return;
    if (slots.some((x) => x[0] === k)) {
      let a = s.pools[p] || [];
      a = safeDrawPool(k, a);
      let b = a.filter((x) => x.z !== s.values[k]);
      if (b.length) a = b;
      if (a.length) s.values[k] = a[Math.floor(Math.random() * a.length)].z;
      return;
    }
    if (isNew() && s.style === "floralMinimal220" && k === branchKey27()) {
      let a = DW220.branches[s.style].filter(
        (b) => b.name !== "雾青樱粉·半脸花饰" && b.name !== branch27()?.name,
      );
      if (a.length) choose27(a[Math.floor(Math.random() * a.length)].name);
      return;
    }
    if (
      isNew() &&
      ["shot", "composition"].includes(k) &&
      s.style === "floralMinimal220" &&
      branch27()?.name !== "雾青樱粉·半脸花饰"
    ) {
      let a = (options27(k, p) || []).filter((x) => !/半脸/.test(x.z));
      if (a.length) {
        a = safeDrawPool(k, a);
        let b = a.filter((x) => x.z !== s.values[k]);
        if (b.length) a = b;
        s.values[k] = a[Math.floor(Math.random() * a.length)].z;
        return;
      }
    }
    return prev.pick(k, p);
  };
  function conflictNote(en) {
    let v = s.values,
      shot = v.shot || "",
      c = v.composition || "",
      cam = v.camera || "",
      act = v.mido || v.elumi || v.single || "",
      sc = v.scene || "";
    let warnings = [];
    if (
      (/全身/.test(shot) && /半脸|大头近景|面部特写/.test(c)) ||
      (/面部特写|半脸/.test(shot) && /全身立绘/.test(c)) ||
      (/全身/.test(shot) && /微距|极近距离/.test(cam))
    )
      warnings.push(
        en
          ? "Framing conflict: prioritize locked/explicit shot and adapt unlocked camera or composition."
          : "景别与镜头/构图冲突：优先明确锁定的景别，适配未锁定镜头或构图。",
      );
    if (/车厢/.test(sc) && /桌搭|电脑桌/.test(v.dwProp || ""))
      warnings.push(
        en
          ? "Keep the carriage setting; omit incompatible desk props unless explicitly locked."
          : "车厢场景优先，不适用桌搭道具，除非明确锁定。",
      );
    return warnings;
  }

  // Use native state and locks; optional goods checkboxes commit a bilingual combined pool entry.
  function apply(p) {
    if (!s.styles.some((x) => x.id === p.style)) {
      status("该画风已删除，先恢复画风。");
      return;
    }
    let k = "branch_" + p.style;
    if (s.locks[k] && s.values[k] !== p.name) {
      status("细分分支已锁定，请先解锁。");
      return;
    }
    s.style = p.style;
    setMode221("guided");
    choose27(p.name);
    compatibleCrop();
    render();
    status("已套用 " + p.name + "；角色和锁定项保留。");
  }
  function panel() {
    let p = $("quick220");
    if (p) return p;
    p = el("div", null, "panel");
    p.id = "quick220";
    p.innerHTML =
      '<div class="sectionhead"><h2>✦ v2.20 新增快捷预设</h2><button class="small" id="random220">随机新模板</button></div><p class="muted">18套联动模板；花饰默认完整露脸，半脸仅主动选取。角色和服装锁定优先。</p><div id="quickList220"></div><details class="spaced"><summary>独立视觉模块 · 可跨画风启用</summary><div class="actions spaced" id="moduleButtons220"></div><p class="muted">启用后可在随机参数区手选、锁定、重抽；也可在选项池中编辑中英文。</p><div id="goods220" hidden></div></details>';
    $("styleNote").parentElement.after(p);
    for (const st of DW220.styles) {
      let h = el("h3", st.name);
      h.style.fontSize = "13px";
      let row = el("div", null, "actions");
      for (const b of DW220.quickPresets.filter((x) => x.style === st.id)) {
        let c = btn(b.name, () => apply(b), "small");
        c.dataset.p220 = b.id;
        row.append(c);
      }
      $("quickList220").append(h, row);
    }
    $("random220").onclick = () => {
      let a = DW220.quickPresets.filter(
        (x) =>
          !x.name.includes("半脸") &&
          (!s.locks["branch_" + x.style] || s.values["branch_" + x.style] === x.name),
      );
      if (a.length) apply(a[Math.floor(Math.random() * a.length)]);
    };
    return p;
  }
  function goodsPanel() {
    let g = $("goods220");
    g.hidden = !on("desk");
    if (g.hidden) return;
    let current = s.values.deskGoods220 || "";
    g.replaceChildren(el("h3", "桌搭收藏物件 · 多选"));
    const wrap = el("div", null, "goods-grid220");
    for (const [z, e] of goods) {
      let l = el("label"),
        c = el("input");
      c.type = "checkbox";
      c.value = z;
      c.checked =
        current.includes(z) ||
        (current.startsWith("电脑壁纸、") &&
          ["角色主题电脑壁纸", "机械键盘与鼠标", "亚克力立牌", "毛绒玩偶", "角色挂件与徽章"].includes(
            z,
          ));
      l.append(c, document.createTextNode(z));
      wrap.append(l);
    }
    g.append(
      wrap,
      btn(
        "应用所选周边并锁定",
        () => {
          let selected = goods.filter(([z]) =>
              [...wrap.querySelectorAll("input:checked")].some((c) => c.value === z),
            ),
            z = selected.map((x) => x[0]).join("、") || "无额外收藏品",
            e = selected.map((x) => x[1]).join(", ") || "No extra collectibles";
          if (!s.pools.deskGoods220.some((x) => x.z === z)) s.pools.deskGoods220.push({ z, e });
          s.values.deskGoods220 = z;
          s.locks.deskGoods220 = true;
          render();
        },
        "small primary",
      ),
    );
  }
  render = function () {
    compatibleCrop();
    prev.render();
    panel();
    for (const c of $("quickList220").querySelectorAll("button"))
      c.classList.toggle(
        "primary",
        DW220.quickPresets.some(
          (x) => x.id === c.dataset.p220 && x.style === s.style && x.name === branch27()?.name,
        ),
      );
    $("moduleButtons220").replaceChildren(
      ...defs.map(([id, l]) =>
        btn(
          l + (on(id) ? " · 已启用" : " · 关闭"),
          () => {
            s.values[modKey(id)] = on(id) ? "off" : "on";
            if (on(id))
              for (const [k, v] of Object.entries(defaultsFor())) if (!s.locks[k]) s.values[k] = v;
            render();
          },
          "small" + (on(id) ? " primary" : ""),
        ),
      ),
    );
    goodsPanel();
  };

})();
