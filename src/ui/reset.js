(() => {
  "use strict";
  // v3.05 补丁：一键「开启全新创作」（保留资产/角色/画风/画幅/去重历史 + 彻底清锁与隐藏残留 + 情景导演全随机）
  const prev = { render };

  function prefState() {
    let f = s.values._fresh305;
    if (!f || typeof f !== "object" || Array.isArray(f)) {
      f = s.values._fresh305 = {
        outfit: "adaptive",
        randomVisual: false,
        randomStyle: false,
        antiCarryover: true,
      };
    }
    if (!["adaptive", "creative", "classic"].includes(f.outfit)) f.outfit = "adaptive";
    if (s.style === PRESENCE3081_ID && !f.presenceAuthorized) f.outfit = "classic";
    if (typeof f.antiCarryover !== "boolean") f.antiCarryover = true;
    return f;
  }

  function countStickyItems() {
    let n = 0;
    for (const v of Object.values(s.locks || {})) if (v) n++;
    if (s.extra && s.extra.trim()) n++;
    if (s.quickPreset215) n++;
    if (s.values.beach219Active === "yes") n++;
    if (s.layout && s.layout !== "normal") n++;
    if (s.textmode && s.textmode !== "none") n++;
    for (const k of Object.keys(s.values || {})) {
      if (k.startsWith("v220_module_") && s.values[k] === "on") n++;
    }
    const bb = s.values._bb221;
    if (bb?.fusion) n++;
    if (bb?.mutation && String(bb?.anchor || "").trim()) n++;
    const mod = s.values._modules223;
    if (mod?.identity && mod.identity !== "@selected") n++;
    const cine = s.values._cine223;
    if (cine?.locks) for (const v of Object.values(cine.locks)) if (v) n++;
    const vis = s.values._visual228?.byStyle;
    if (vis && typeof vis === "object") {
      for (const c of Object.values(vis)) {
        if (c?.locks) for (const v of Object.values(c.locks)) if (v) n++;
      }
    }
    const st303 = s.values._style303;
    if (st303 && typeof st303 === "object") {
      for (const c of Object.values(st303)) {
        if (c?.locks) for (const v of Object.values(c.locks)) if (v) n++;
        if (c?.title && String(c.title).trim()) n++;
      }
    }
    const q = s.values._quality225;
    if (Array.isArray(q) && (q[5] || q[6])) n++;
    for (const entry of Object.values(s.values._stylePools41 || {}))
      n += Object.values(entry.locks || {}).filter(Boolean).length;
    for (const entry of Object.values(s.values._traits42 || {}))
      n += Object.values(entry.locks || {}).filter(Boolean).length;
    return n;
  }

  function resetCreativeState(opts = {}) {
    if (s.mode !== "create") return 0;
    const { toDirector = false, outfit = "adaptive" } = opts;
    const pref = prefState();
    const clearedCount = countStickyItems();

    // 1. 保留历史去重队列与基础偏好（同时保留 s.roles/styles/pools/gallery/favorites/history/selected/style/ratio/lang/avatar30/pair302）
    const oldBB =
      s.values._bb221 && typeof s.values._bb221 === "object" && !Array.isArray(s.values._bb221)
        ? s.values._bb221
        : {};
    const oldDir =
      s.values._director227 &&
      typeof s.values._director227 === "object" &&
      !Array.isArray(s.values._director227)
        ? s.values._director227
        : {};
    const oldVis =
      s.values._visual228 &&
      typeof s.values._visual228 === "object" &&
      !Array.isArray(s.values._visual228)
        ? s.values._visual228
        : {};

    // 2. 清空所有锁定（含默认 outfit 锁、分支锁、模块化锁）
    s.locks = {};

    // 3. 清空全局覆盖项与快捷预设（保留当前画幅 s.ratio）
    s.extra = "";
    s.layout = "normal";
    s.textmode = "none";
    s.anti = true;
    s.quickPreset215 = "";

    // 4. 清理散落在 s.values 中的各版本隐性开关
    delete s.values.beach219Active;
    delete s.values.pxMode213;
    for (const k of Object.keys(s.values)) {
      if (k.startsWith("v220_module_") || k.startsWith("dw216mode_")) delete s.values[k];
    }

    // 5. 重置盲盒状态（清空融合、变异、种子，保留 recent 去重、隐藏预览与权重）
    s.values._bb221 = {
      mode: toDirector ? "open" : oldBB.mode || "open",
      wow: Number.isFinite(+oldBB.wow) ? +oldBB.wow : 25,
      rare: Number.isFinite(+oldBB.rare) ? +oldBB.rare : 5,
      tier: "auto",
      secret: !!oldBB.secret,
      seed: null,
      recent: Array.isArray(oldBB.recent) ? oldBB.recent.slice(0, 20) : [],
      fusion: "",
      facets: ["lighting"],
      anchor: "",
      mutation: false,
    };

    // 6. 重置模块化画风（恢复使用角色区所选人物，清除 C/D 旧残留）
    s.values._modules223 = { identity: "@selected" };

    // 7. 重置棱光瞬影、视觉导演（清空所有画风的旧锁与预设，保留防漂移 guard）、v3.04 专属参数与标题
    s.values._cine223 = { values: {}, locks: {} };
    s.values._visual228 = {
      byStyle: {},
      auto: !!oldVis.auto,
      guard: typeof oldVis.guard === "boolean" ? oldVis.guard : true,
    };
    s.values._style303 = {};
    delete s.values._stylePools41;
    delete s.values._traits42;

    // 8. 复位质量控制（关闭容易沿用旧图的「光影锁定」与「局部修复」）
    s.values._quality225 = [true, true, true, true, true, false, false];

    // 9. 重置无限情景导演（清空旧事件卡与题材筛选，保留 recent 去重）
    s.values._director227 = {
      on: toDirector ? true : oldDir.on !== false,
      theme: "all",
      outfit: outfit || pref.outfit || "adaptive",
      presenceAuthorized: s.style === PRESENCE3081_ID && !!pref.presenceAuthorized,
      freedom: "directed",
      recent: Array.isArray(oldDir.recent) ? oldDir.recent.slice(0, 20) : [],
      card: null,
    };

    // 10. 保留本插件的用户选项
    s.values._fresh305 = {
      outfit: pref.outfit,
      presenceAuthorized: !!pref.presenceAuthorized,
      randomVisual: !!pref.randomVisual,
      randomStyle: !!pref.randomStyle,
      antiCarryover: !!pref.antiCarryover,
    };

    if (toDirector) setMode221("open");
    return clearedCount;
  }

  function pickCompatibleRandomStyle() {
    const count = roles().length;
    const singleOnly = new Set(["chekiDraw", "crimsonCalligraphy", "candyDecora"]);
    const pool = styleLibrary.pool();
    const compatible = pool.filter(st => count <= 1 || !(st.hard303 || singleOnly.has(st.id)));
    const others = compatible.filter(st => st.id !== s.style);
    const choices = others.length ? others : compatible;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  $("drawStyle").onclick = () => {
    const picked = pickCompatibleRandomStyle();
    if (!picked) {
      $("libraryNotice").textContent = t("当前人数没有匹配的收藏画风。");
      return;
    }
    s.style = picked.id;
    $("libraryNotice").textContent = "✦ " + tStyleName(picked);
    if (s.mode === "create") {
      normalize();
      specialPreset();
      roll();
    } else render();
  };

  function clearOnlyAction() {
    if (s.mode !== "create") {
      if (s.mode === "meta") Object.assign(s, metaOptions());
      else {
        const { fidelity, colorStrategy, extraNote } = workbenchOptions();
        Object.assign(s, { fidelity, colorStrategy, extraNote });
      }
      render();
      flushPersist();
      return;
    }
    const pref = prefState();
    const cleared = resetCreativeState({ toDirector: false, outfit: pref.outfit });
    normalize();
    render();
    flushPersist();
    status(`↺ 已清空本轮设定（清理 ${cleared} 项锁定/附加残留），保留当前角色、画风、画幅与去重历史。`);
  }

  function freshStartAndRoll() {
    if (s.mode !== "create") return;
    const pref = prefState();
    const switchedStyle = pref.randomStyle && pickCompatibleRandomStyle();
    if (pref.randomStyle && !switchedStyle && $("favoritesOnly").checked)
      return status(t("当前人数没有匹配的收藏画风。"));
    const cleared = resetCreativeState({ toDirector: true, outfit: pref.outfit });
    if (switchedStyle) {
      s.style = switchedStyle.id;
      if (switchedStyle.stylePools?.length) specialPreset();
    }

    // 对齐并刷新原生参数池（优先 scene → light → 其余），避免之后切回混搭/复现模式残留旧选项
    normalize();
    const fs = fields();
    const ordered = [
      ...fs.filter((x) => x[0] === "scene"),
      ...fs.filter((x) => x[0] === "light"),
      ...fs.filter((x) => !["scene", "light"].includes(x[0])),
    ];
    for (const [k, , p] of ordered) {
      if (!s.locks[k]) {
        try {
          pick(k, p);
        } catch (e) {}
      }
    }

    // 若勾选「视觉配方随机」且视觉导演自身 auto 未开启，主动随机一套视觉配方
    if (pref.randomVisual && window.__visual228 && !s.values._visual228.auto) {
      try {
        window.__visual228.randomGroup();
      } catch (e) {}
    }

    // 走完整补丁链的 roll()：依次联动 style304 → visual228 → director227 → 写入历史 → render()
    roll();
    flushPersist();

    if (s.styles.find((x) => x.id === s.style)?.stylePools?.length) {
      status("已清空旧设定并重新抽取画风专属模块。");
      return;
    }
    const hidden = !!s.values._bb221?.secret;
    const cardTitle = window.__director227?.current?.()?.title?.[0] || "";
    const stName = switchedStyle ? ` · 画风已切换为「${switchedStyle.name}」` : "";
    const sceneInfo = hidden ? "（预览已隐藏）" : cardTitle ? ` · 新情景「${cardTitle}」` : "";
    const st = s.styles.find((x) => x.id === s.style);
    const conflictTip =
      st?.hard303 && roles().length !== 1 ? "（提示：当前画风仅限单人，请调整角色数）" : "";
    status(`✦ 已开启全新创作：清空 ${cleared} 项旧锁与残留${stName}${sceneInfo}${conflictTip}`);
  }

  function ensureUI() {
    // 1. 右侧粘性「提示词预览」面板顶部常驻快捷区
    const previewPanel = $("prompt")?.closest(".panel");
    if (previewPanel && !$("freshBar305")) {
      const box = el("div", null, "fresh-bar305");
      box.id = "freshBar305";
      box.innerHTML = `
      <div class="actions">
        <button type="button" id="freshStartBtn305" class="primary fill">✦ 开启全新创作（清空并全随机）</button>
        <button type="button" id="freshClearBtn305" class="small" title="清空所有锁定、额外要求、视觉导演与隐藏残留，暂不抽卡">↺ 仅清空设定</button>
      </div>
      <div class="fresh-opts305">
        <label class="fresh-opt305">换装
          <select id="freshOutfit305" aria-label="全新创作默认服装权限">
            <option value="adaptive">情景适配</option>
            <option value="creative">原创款式</option>
            <option value="classic">经典原装</option>
          </select>
        </label>
        <label class="fresh-opt305"><input type="checkbox" id="freshVisual305"> 视觉配方随机</label>
        <label class="fresh-opt305"><input type="checkbox" id="freshStyle305"> 连画风随机</label>
        <label class="fresh-opt305"><input type="checkbox" id="freshAnti305"> 防沿用声明</label>
      </div>
      <div class="muted fresh-tip305" id="freshHint305"></div>
    `;
      const head = $("workbenchModes");
      if (head) head.after(box);
      else previewPanel.prepend(box);

      $("freshStartBtn305").onclick = freshStartAndRoll;
      $("freshClearBtn305").onclick = clearOnlyAction;
      $("metaReset").onclick = clearOnlyAction;
      $("freshOutfit305").onchange = (e) => {
        const f = prefState();
        f.outfit = e.target.value;
        if (s.style === PRESENCE3081_ID) f.presenceAuthorized = true;
        persist();
      };
      $("freshVisual305").onchange = (e) => {
        prefState().randomVisual = e.target.checked;
        persist();
      };
      $("freshStyle305").onchange = (e) => {
        prefState().randomStyle = e.target.checked;
        persist();
      };
      $("freshAnti305").onchange = (e) => {
        prefState().antiCarryover = e.target.checked;
        render();
      };
    }

    // 2. 在「03 随机参数」的「全部抽卡」旁同步加一个入口
    const rerollBtn = $("reroll");
    if (rerollBtn && !$("freshStartAlt305")) {
      const head = rerollBtn.parentElement;
      let wrap = head.querySelector(".actions");
      if (!wrap) {
        wrap = el("div", null, "actions");
        head.append(wrap);
        wrap.append(rerollBtn);
      }
      const alt = btn("✦ 开启全新创作", freshStartAndRoll, "small fresh-alt305");
      alt.id = "freshStartAlt305";
      alt.title = "一键清空上一轮锁定与隐藏残留，并启用情景导演全随机";
      wrap.append(alt);
    }
  }

  render = function () {
    prev.render();
    ensureUI();
    const pref = prefState();
    if ($("freshOutfit305")) $("freshOutfit305").value = pref.outfit;
    if ($("freshVisual305")) $("freshVisual305").checked = !!pref.randomVisual;
    if ($("freshStyle305")) $("freshStyle305").checked = !!pref.randomStyle;
    if ($("freshAnti305")) $("freshAnti305").checked = !!pref.antiCarryover;
    const sticky = countStickyItems();
    if ($("freshHint305")) {
      $("freshHint305").textContent =
        sticky > 0
          ? `当前有 ${sticky} 项锁定/附加设定；点「开启全新创作」可一键清零并全随机（保留角色、画风、画幅与去重历史）。`
          : "当前无锁定/附加残留；点「开启全新创作」可直接用情景导演全随机。跨大题材建议在 ChatGPT 新开对话。";
    }

    persist();
  };

  window.__freshStart305 = {
    resetCreativeState,
    freshStartAndRoll,
    clearOnlyAction,
    countStickyItems,
    prefState,
  };
})();
