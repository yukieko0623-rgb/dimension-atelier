(() => {
  "use strict";
  const prev = { render, roll, choose27, useGallery, applyPreset };
  const map = Object.fromEntries(CANDIDATES303.map((x) => [x.id, x]));
  const names = {
    pixelDensity: ["像素密度", "Pixel density"],
    dithering: ["抖色", "Dithering"],
    lighting: ["光影", "Lighting"],
    lineWeight: ["线稿", "Linework"],
    shadow: ["阴影", "Shadows"],
    palette: ["配色", "Palette"],
    background: ["背景处理", "Background"],
    camera: ["镜头", "Camera"],
    expression: ["表情", "Expression"],
    wardrobe: ["服装", "Wardrobe"],
    texture: ["质感", "Texture"],
    decorDensity: ["装饰密度", "Decoration density"],
    bodyRatio: ["头身比例", "Body proportions"],
    contact: ["人物环境衔接", "Contact with environment"],
    letteringMode: ["标题模式", "Title mode"],
    letteringLanguage: ["标题语言", "Title language"],
    letteringStyle: ["标题字形", "Title style"],
  };
  const native = new Set([
    "scene",
    "composition",
    "action",
    "prop",
    "decor",
    "camera",
    "expression",
    "wardrobe",
  ]); // native controls remain authoritative for shared fields
  const titleKeys = new Set(["letteringMode", "letteringLanguage", "letteringStyle"]);
  function state(id = s.style) {
    let x = s.values._style303;
    if (!x || typeof x !== "object" || Array.isArray(x)) x = s.values._style303 = {};
    let c = x[id];
    if (!c || typeof c !== "object") c = x[id] = { v: {}, locks: {}, title: "" };
    c.v ||= {};
    c.locks ||= {};
    return c;
  }
  function spec() {
    return map[s.style];
  }
  function titleInfo() {
    let c = state("fairytaleBubblePoster");
    let text = String(c.title || "")
      .trim()
      .slice(0, 120);
    let mode = c.v.letteringMode || "";
    return { c, text, mode, on: !!text && !!mode && !mode.startsWith("无字") };
  }

  window.__style303 = { catalog: CANDIDATES303, titleInfo, native, titleKeys };
  function randomize() {
    let st = spec();
    if (!st) return;
    let c = state();
    for (const [k, rows] of Object.entries(st.controls))
      if (!native.has(k) && !titleKeys.has(k) && !c.locks[k]) {
        let q = rows.filter((x) => x.z !== c.v[k]);
        if (q.length) c.v[k] = q[Math.floor(Math.random() * q.length)].z;
      }
  }
  roll = function (one) {
    if (!one && spec()) randomize();
    return prev.roll(one);
  };
  function branchControls(b) {
    let st = spec();
    if (!st || !b) return;
    let c = state();
    const p = b.profile;
    const match = { lighting: p.light, palette: p.palette, background: p.scene };
    for (const [k, row] of Object.entries(match)) {
      if (c.locks[k] || !row) continue;
      let z = typeof row === "string" ? row : row.z;
      let v = st.controls[k]?.find((x) => x.z === z);
      if (v) c.v[k] = v.z;
    }
  }
  choose27 = function (name) {
    let r = prev.choose27(name);
    if (spec()) branchControls(spec().branches.find((b) => b.name === name));
    return r;
  };
  useGallery = function (g, preset = false) {
    let r = prev.useGallery(g, preset);
    if (
      preset &&
      map[g.style] &&
      s.style === g.style &&
      g.branch &&
      (!s.locks[branchKey27()] || s.values[branchKey27()] === g.branch)
    ) {
      setMode221("guided");
      choose27(g.branch);
      prev.applyPreset();
      render();
    }
    return r;
  };
  function panel() {
    let p = $("style303Panel");
    if (!p) {
      p = el("div", null, "panel");
      p.id = "style303Panel";
      $("styleNote").parentElement.after(p);
    }
    return p;
  }
  function update() {
    let p = panel(),
      st = spec();
    p.hidden = !st;
    if (!st) return;
    let c = state(),
      f = el("div", null, "fields spaced");
    p.replaceChildren(
      el("h2", "v3.04 · " + st.name + " 专属参数"),
      el(
        "p",
        "独立画风候选 · 尚待生图验收。场景、动作、镜头、表情与服装继续使用共享控件；开放盲盒仅输出锁定的专属视觉选项。",
        "muted spaced",
      ),
    );
    let bar = el("div", null, "actions");
    bar.append(
      btn("重抽未锁定专属参数", () => {
        randomize();
        render();
      }),
      btn("清除未锁定专属参数", () => {
        for (let k of Object.keys(c.v)) if (!c.locks[k] && !titleKeys.has(k)) delete c.v[k];
        render();
      }),
    );
    p.append(bar);
    for (const [k, rows] of Object.entries(st.controls)) {
      if (native.has(k)) continue;
      let d = el("div", null, "field"),
        sel = el("select"),
        lab = el("label", names[k]?.[0] || k);
      sel.id = "style303-" + k;
      lab.htmlFor = sel.id;
      for (const v of [{ z: "", e: "" }, ...rows]) {
        let o = el("option", v.z || "自动 / 遵循画风");
        o.value = v.z;
        sel.append(o);
      }
      sel.value = c.v[k] || "";
      sel.onchange = () => {
        c.v[k] = sel.value;
        c.locks[k] = !!sel.value;
        render();
      };
      let controls = el("div", null, "control");
      controls.append(sel);
      if (!titleKeys.has(k))
        controls.append(
          btn(c.locks[k] ? "已锁" : "锁定", () => {
            c.locks[k] = !c.locks[k];
            render();
          }),
        );
      d.append(lab, controls);
      f.append(d);
    }
    p.append(f);
    if (st.id === "fairytaleBubblePoster") {
      let d = el("div", null, "field spaced"),
        lab = el("label", "自定义准确标题（留空即无字）"),
        i = el("input");
      i.id = "style303-title";
      i.maxLength = 120;
      i.value = c.title || "";
      i.oninput = () => {
        c.title = i.value;
        updatePreview4();
        persist();
      };
      lab.htmlFor = i.id;
      d.append(
        lab,
        i,
        el("p", "标题模式不参加随机；头像工坊仍默认无字。输入后原样使用，不自动翻译。", "muted"),
      );
      p.append(d);
      $("textmode").parentElement.hidden = true;
    }
  }
  render = function () {
    prev.render();
    update();
    if (spec()) {
      persist();
    }
  };
})();
