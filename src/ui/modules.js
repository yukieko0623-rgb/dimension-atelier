(() => {
  "use strict";
  const id = "rqRealityFusionStreetSnap";
  const primary = document.getElementById("copySourcePrompt");
  const note = document.getElementById("styleNote");
  const director = [...note.parentElement.querySelectorAll("button")].find(
    (button) => button.textContent === "进入 RQ 融合配方工作台",
  );
  const originalLabel = director.textContent;
  director.id = "rq10d-director";
  const exportText = document.createElement("button");
  exportText.id = "rq10d-export-text";
  exportText.className = "small";
  exportText.type = "button";
  exportText.textContent = "导出完整画风 TXT";
  exportText.onclick = () => {
    const style = s.styles.find((entry) => entry.id === id);
    if (s.style === id && style) download(style.name + ".txt", style.raw, "text/plain;charset=utf-8");
  };
  primary.after(exportText);

  // Native gallery navigation retains the previous search even across style changes.
  document.getElementById("viewStyleGallery").addEventListener(
    "click",
    () => {
      if (s.style === id) document.getElementById("gallerySearch").value = "";
    },
    true,
  );
  const originalShowImage = showImage;
  showImage = function (entry) {
    originalShowImage(entry);
    if (entry.style === id && entry.replay_id) {
      document.getElementById("copyExamplePrompt").textContent = "复制这张图的完整历史提示词";
    }
  };
  function syncActions() {
    const active = s.style === id;
    exportText.hidden = !active;
    director.textContent = active ? "进入 RQ 高级导演工作台" : originalLabel;
    if (active) primary.textContent = "复制完整画风提示词";
  }
  const previousChoices = renderStyleChoices;
  renderStyleChoices = function () {
    previousChoices();
    syncActions();
  };
  // These two original handlers captured the pre-registration function reference.
  document.getElementById("styleCategory").onchange = renderStyleChoices;
  document.getElementById("styleSearch").oninput = renderStyleChoices;
  syncActions();
})();
// Per-style state belongs to values so records, favorites and backups capture the same choices.
(() => {
  const current = () =>
    s.styles.find((x) => x.id === s.style && zone42(x) === "kit" && x.stylePools?.length);
  function saved(st) {
    const all = (s.values._stylePools41 ??= {});
    return (all[st.id] ??= { values: {}, locks: {} });
  }
  function draw(st, pool) {
    const data = saved(st);
    if (data.locks[pool.id]) return;
    const prev = modules41(st, s)[pool.id],
      list = pool.options.filter((x) => x.id !== prev?.id && x.id !== "custom");
    if (list.length) data.values[pool.id] = list[Math.floor(Math.random() * list.length)].id;
  }
  const baseRoll = roll,
    basePreset = specialPreset,
    baseRender = render,
    baseApply = applyPreset;
  specialPreset = function () {
    const st = current();
    if (!st) return basePreset();
    s.ratio = st.aspect || st.ratio || s.ratio;
    s.layout = "normal";
    s.textmode = "none";
  };
  applyPreset = function () {
    const target = s.styles.find((x) => x.id === s.style);
    if (target?.styleTraits?.length) {
      const d = traitData42(target);
      for (const t of target.styleTraits) if (!d.locks[t.id]) delete d.values[t.id];
    }
    const st = current();
    if (!st) return baseApply();
    const data = saved(st);
    if (st.id === "beverage_gijinka_poster" && !data.locks.beverageTheme) {
      delete data.values.headline;
      delete data.values.themeName;
    }
    for (const p of st.stylePools) if (!data.locks[p.id]) delete data.values[p.id];
    specialPreset();
    render();
    status("已恢复封面组合，保留已锁定的模块。");
  };
  roll = function (one) {
    const target = s.styles.find((x) => x.id === s.style);
    if (!one && target?.styleTraits?.length) for (const t of target.styleTraits) drawTrait42(target, t);
    const st = current();
    if (!st || one) return baseRoll(one);
    for (const pool of st.stylePools) if (pool.defaultRandom) draw(st, pool);
    if (saved(st).unlocked) return baseRoll(one);
    const rec = makeRecord();
    rec.label =
      roles()
        .map((r) => r.name)
        .join("＋") +
      " · " +
      st.name;
    s.history.unshift(rec);
    s.history = s.history.slice(0, 30);
    render();
    status("已重抽专属模块，保留角色和锁定项。");
  };
  const root = $("pools41"),
    panel = root.closest(".panel");
  function refresh() {
    const st = current();
    document.body.classList.toggle("active41", !!st && !s.values._stylePools41?.[st.id]?.unlocked);
    root.hidden = !st;
    root.replaceChildren();
    if (!st) return;
    const data = saved(st),
      selection = modules41(st, s);
    $("extra").value = s.extra || "";
    $("prompt").style.display = "";
    $("negative").parentElement.style.display = "";
    $("freshHint305").textContent =
      "「随机一发」保留锁定项。「开启全新创作」会清空各画风锁定和额外要求。";
    $("reroll").textContent = "🎲 随机一发";
    $("reroll").disabled = false;
    $("layout").parentElement.hidden = $("textmode").parentElement.hidden = true;
    $("summary").textContent = roles().length + " 人 · " + s.ratio + " · " + st.name;
    $("decouple303Status").textContent =
      "专属模块优先决定构图、动作和材质。封面仅供查看，人物跟随角色选择。";
    for (const field of $("fields").children) {
      field.classList.toggle(
        "allowed41",
        ["retro80sVinylCover", "dessertPlateFlatlay"].includes(st.id) &&
          !!field.querySelector('select[id^="f-expr:"]'),
      );
    }
    const head = el("div", null, "p41head");
    head.append(
      el("h3", "当前画风专属模块"),
      el("span", st.source + " · " + st.stylePools.length + " 项", "pill"),
    );
    unlock42(head, st, data);
    root.append(head, el("p", "手选自动锁定，解锁后参与随机。切换画风会保留各自组合。", "muted"));
    const grid = el("div", null, "p41grid");
    root.append(grid);
    for (const p of st.stylePools) {
      const locked = !!data.locks[p.id],
        item = selection[p.id],
        box = el("div", null, "p41cell"),
        label = el("label", p.label);
      const sel = el("select");
      sel.id = label.htmlFor = "pool41-" + p.id;
      for (const o of p.options) {
        const opt = el("option", o.label.replace(/（[^（）]*）$/, ""));
        opt.value = o.id;
        opt.title = o.label;
        sel.append(opt);
      }
      sel.value = item.id;
      sel.title = item.label;
      function update(focus) {
        render();
        $(focus)?.focus({ preventScroll: true });
      }
      sel.onchange = () => {
        data.values[p.id] = sel.value;
        data.locks[p.id] = true;
        update(sel.id);
      };
      const dice = btn(
        "🎲 随机",
        () => {
          draw(st, p);
          update(dice.id);
        },
        "small",
      );
      dice.disabled = locked;
      dice.id = "draw41-" + p.id;
      const lock = btn(
        locked ? "🔒 已锁定" : "🔓 锁定",
        () => {
          data.locks[p.id] = !locked;
          update(lock.id);
        },
        "small",
      );
      lock.id = "lock41-" + p.id;
      lock.setAttribute("aria-pressed", String(locked));
      lock.setAttribute("aria-label", p.label + (locked ? "解锁" : "锁定"));
      dice.setAttribute("aria-label", p.label + "随机");
      const row = el("div", null, "p41head");
      row.append(label, dice, lock);
      box.append(row, sel);
      if (p.id === "beverageTheme") {
        if (item.id === "custom") {
          for (const [key, caption, placeholder] of [
            ["headline", "英文海报大字", "MATCHA LATTE"],
            ["themeName", "自定义主题名", "Matcha latte"],
          ]) {
            const label = el("label", caption);
            const input = el("input");
            input.id = label.htmlFor = "pool41-" + key;
            input.maxLength = 60;
            input.placeholder = placeholder;
            input.value = data.values[key] || "";
            input.addEventListener("input", () => {
              data.values[key] = input.value;
              updatePreview4();
              persist();
            });
            box.append(label, input);
          }
        } else box.append(el("small", item.title, "muted"));
      } else if (p.id === "colorMode") {
        box.append(el("small", item.id === "keep_oc"
          ? "保留原发色、瞳色与标志发饰。"
          : "保留五官与发型，发色、瞳色和冬装随主题换色。", "muted"));
      } else if (p.type === "linkedKit")
        box.append(el("small", "联动瓷盘、服装、品尝动作和四角水果", "muted"));
      else if (item.label.endsWith("）") || item.label.length > 15)
        box.append(
          el(
            "small",
            item.label.endsWith("）") ? item.label.split("（")[1].replace(/）$/, "") : item.label,
            "muted",
          ),
        );
      grid.append(box);
    }
    panel.querySelector(".sectionhead").after(root);
    if (!data.unlocked && $("fields").querySelector(".allowed41"))
      root.append(el("p", "可选表情 · 仅将锁定的表情加入画面", "muted spaced"));
    $("status").textContent = "";
  }
  const createFromGallery = useGallery;
  useGallery = function (entry, preset = false) {
    if (s.mode === "create" || !s.styles.some((style) => style.id === entry.style))
      return createFromGallery(entry, preset);
    // Gallery presets also change cast and draw settings. Here only the style applies.
    s.style = entry.style;
    closeImage();
    tab("studio");
    $("styleSearch").value = "";
    $("styleCategory").value = "全部分类";
    render();
  };
  render = function () {
    if (s.mode !== "create") return renderStyleWorkbench();
    baseRender();
    refresh();
    panel42();
  };
  if (pendingWorkbench) {
    s.createStyle = s.style;
    Object.assign(s, pendingWorkbench);
    renderStyleWorkbench();
  } else {
    refresh();
    panel42();
  }
})();

for (const link of document.querySelectorAll("[data-repo]")) link.href = ATELIER.repository;
