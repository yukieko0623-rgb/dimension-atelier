(function () {
  const oldRender = render;
  const isNew = () => DW222.styles.some((x) => x.id === s.style);
  const mode = () => s.values._bb221?.mode;
  function moduleArchive223(st) {
    const m = DW223.modules[st.id];
    if (!m)
      return {
        modules: {
          A: {
            styleId: st.id,
            zh: st.z,
            en: st.e,
            negative: { zh: st.negativeZh || st.neg, en: st.neg },
          },
          B: { source: "角色数据库 / character database" },
          C: { source: "原生画风专用参数与场景、构图、动作池 / native style-specific parameters" },
          D: { source: "原生道具、装饰与材质参数 / native props, decoration and material controls" },
        },
        audit: "pending_visual_review",
      };
    return {
      modules: {
        A: { styleId: st.id, zh: st.z, en: st.e, negative: { zh: st.negativeZh, en: st.neg } },
        B: { identity: m.identity },
        C: { scene: m.scene, composition: m.composition, action: m.action },
        D: { prop: m.prop, decor: m.decor },
      },
      example: st.example,
    };
  }
  function portableCard(st, lang) {
    let en = lang === "en";
    return [
      en ? "[Standalone visual style]" : "【独立视觉定义】",
      en ? st.en || st.name : st.name,
      en ? st.e : st.z,
      en ? "[Negative constraints]" : "【负面约束】",
      (en ? st.neg : st.negativeZh || st.neg) || "",
      en
        ? "Use the supplied character description and reference image as identity authority. Preserve signature clothing unless explicitly changed. Style name is only a label; follow the concrete visual definition."
        : "角色身份以实际提供的角色描述与参考图为准；除非明确换装，保留标志性服饰。画风名称仅是标签，以具体视觉定义为准。",
    ]
      .filter(Boolean)
      .join("\n");
  }

  function setup() {
    if ($("portable222Panel")) return;
    let p = el("div", null, "panel");
    p.id = "portable222Panel";
    p.innerHTML =
      '<div class="sectionhead"><h2>独立画风档案 · v2.26</h2><span class="pill">跨 GPT 可迁移</span></div><p class="muted">完整提示词含画风、角色、参数与内联红线。独立画风卡只导出风格，不绑定角色；另附参考图可提高复现一致性。</p><div class="actions spaced"><button id="styleCopy222" class="small">复制独立画风卡</button><button id="styleArchive222" class="small">导出全部画风档案 JSON</button></div><p class="muted spaced">自定义历史画风保留原始描述；英文模式中用户未翻译的内容仍保留原文。提示词不保证跨模型像素一致。</p>';
    $("styleNote").parentElement.after(p);
    $("styleCopy222").onclick = async () => {
      let st = s.styles.find((x) => x.id === s.style);
      status(
        (await copyText(portableCard(st, s.lang)))
          ? "已复制独立画风定义。"
          : "复制失败，可导出全部画风档案。",
      );
    };
    $("styleArchive222").onclick = () =>
      download(
        "Atelier_v226_Style_Archive.json",
        JSON.stringify(
          {
            version: "2.26",
            styles: s.styles.map((st) => ({
              id: st.id,
              name: st.name,
              en: st.en,
              zh: portableCard(st, "zh"),
              english: portableCard(st, "en"),
              branches: BRANCH_DATA[st.id] || [],
              ...moduleArchive223(st),
            })),
          },
          null,
          2,
        ),
        "application/json",
      );
  }
  function updateExample223() {
    const st = s.styles.find((item) => item.id === s.style);
    let box = $("example223");
    if (!box) {
      box = el("details", null, "spaced");
      box.id = "example223";
      const summary = el("summary", "完整示例提示词");
      const input = el("textarea");
      input.id = "example223Text";
      input.readOnly = true;
      input.rows = 8;
      input.setAttribute("aria-label", "当前语言的完整示例提示词");
      const copy = btn(
        "复制示例",
        async () => {
          if (await copyStylePrompt(input.value)) status("已复制完整示例。");
          else {
            input.focus();
            input.select();
            status("已选中示例，可手动复制。");
          }
        },
        "small",
      );
      box.append(summary, input, copy);
      $("portable222Panel").append(box);
    }
    box.hidden = !st?.example || !DW223.modules[st.id];
    if (!box.hidden) $("example223Text").value = s.lang === "en" ? st.example.e : st.example.z;
  }
  render = function () {
    oldRender();
    setup();
    updateExample223();
  };
})();
