(() => {
  "use strict";
  const before = { render, roll, normalize, applyPreset };
  const isPresence = () => s.style === PRESENCE3081_ID;

  let lastAudit = {};

  const sceneInfo = [
    [
      /便利店|convenience store/i,
      "使用店内真实天花板照明；只有靠近冷柜时才使用冷柜灯与玻璃反射。",
      "Use actual ceiling fixtures; refrigerator light and glass reflections only near a refrigerator.",
    ],
    [
      /书店|bookstore/i,
      "使用实际存在的书架灯、窗光或室内照明；书脊与金属层板表现真实材质。",
      "Use actual shelf, window or indoor lights; render realistic book spines and metal shelving.",
    ],
    [
      /电车车厢|train carriage/i,
      "窗外日光或夜景与车厢照明共同作用；车窗、座椅、金属及窗外运动景符合真实交通空间。",
      "Combine outdoor window light or night scenery with carriage fixtures; realistic windows, seats, metal and moving scenery.",
    ],
    [
      /铁路道口|railway crossing/i,
      "人物留在安全人行区域，铁路设施与道路有真实尺度及磨损。采用日光时保留有色暗面及同方向投影。",
      "Stay in the safe pedestrian area; credible railway scale and wear. In daylight preserve colored shadows and consistent cast-shadow direction.",
    ],
    [
      /雨夜|rainy night/i,
      "真实路灯、店铺照明和湿地反射；雨伞仅在事件需要时出现，雨珠、透射及伞骨结构可信。",
      "Use real street and shop lights and wet-ground reflections; umbrellas only if the event needs them, with believable ribs, raindrops and transmission.",
    ],
    [
      /公园|park|lawn|草坪|树荫/i,
      "真实植被、草地与树皮质感，树叶遮光仅在树冠与光源确实存在时使用；坐姿交代身体支撑。",
      "Real vegetation, grass and bark; dappled shadows only with an actual canopy and light source; define physical support for seated poses.",
    ],
    [
      /水族馆|aquarium/i,
      "真实水槽玻璃、室内低照度与局部水面反射；不要添加无来源魔法辉光。",
      "Real tank glass, low indoor light and localized water reflections; no unmotivated magical glow.",
    ],
    [
      /海滨|海岸|seaside|coastal/i,
      "海岸自然曝光、空气透视与合理水面反射；头发只随真实微风与动作变化。",
      "Natural coastal exposure, aerial perspective and credible water reflections; hair responds only to actual wind and motion.",
    ],
    [
      /用餐|咖啡|dining|cafe|kitchen|厨房/i,
      "真实桌椅与食物材质，手、餐具和桌面接触可信；照明根据室内光源与窗光决定。",
      "Real furniture and food textures, credible hand/utensil/table contact; lighting follows actual indoor sources and windows.",
    ],
  ];
  IRSources.presence = { sceneInfo, audit: (a) => (lastAudit = a) };

  function showAudit() {
    let panel = $("presence3081Audit");
    if (!panel) {
      panel = el("details", null, "hint spaced");
      panel.id = "presence3081Audit";
      $("prompt").closest(".panel").append(panel);
    }
    panel.hidden = !isPresence();
    if (!isPresence()) return;
    let a = lastAudit;
    panel.replaceChildren(
      el("summary", "v3.08.1 · 母版保真 / 提示词溯源"),
      el(
        "p",
        "固定母版 r1.4-F r1.0 · 中文原文冻结；本画风仅抽取独立兼容参数。英文为翻译，待生图验收。",
        "muted",
      ),
    );
    let text = el("pre");
    text.style.whiteSpace = "pre-wrap";
    text.textContent = [
      "已输出：" + (a.used || []).join(" / "),
      "服装：" +
        ({ classic: "经典原设", adaptive: "已授权情景换装", creative: "已授权原创换装" }[a.wardrobe] ||
          ""),
      ...(a.skipped || []).map((x) => "已隔离：" + x),
      ...(a.warnings || []).map((x) => "注意：" + x),
      ...Object.entries(s._presence3081Rejected || {}).map(
        ([k, v]) => "迁移时隔离旧参数 " + k + "：" + v,
      ),
      s._presence3081Previous?.length
        ? "检测到旧母版，已恢复验收版；旧描述保留在 JSON 备份的 _presence3081Previous 中。"
        : "",
    ]
      .filter(Boolean)
      .join("\n");
    panel.append(
      text,
      btn("复制溯源记录", async () => {
        status((await copyText(text.textContent)) ? "已复制溯源记录" : "请手动复制");
      }),
    );
  }
  render = function () {
    before.render();
    updatePreview4();
    if (isPresence()) {
      const d = window.__director227?.state();
      if (d && !d.presenceAuthorized && $("d227Outfit")) $("d227Outfit").value = "classic";
    }
    showAudit();
  };
  // Explicit UI wardrobe selection is the only non-event authorization. Random single-field draws do not grant authorization.
  const origPick = pick;
  pick = function (k, p) {
    if (isPresence() && k === "outfit" && !s.locks.outfit) {
      s.values.outfit = PRESENCE3081_NATIVE.outfit[0].z;
      return;
    }
    return origPick(k, p);
  };

  window.__presence3081 = {
    compile: build,
    get audit() {
      return lastAudit;
    },
    id: PRESENCE3081_ID,
  };
})();
