(function () {
  const q = [
    [
      "人体结构",
      "Anatomy",
      "肢体与手部姿态松弛协调，无多余肢体。",
      "Natural, relaxed limbs and hands, no extra limbs.",
    ],
    [
      "场景空间",
      "Spatial coherence",
      "保持地面连续、消失点一致、物体接触和投影合理。",
      "Maintain continuous ground, consistent vanishing points, contact and shadows.",
    ],
    [
      "道具连续",
      "Prop continuity",
      "检查花茎、吸管及握持遮挡，保持道具连续。",
      "Check stems, straws and grip occlusion; keep props continuous.",
    ],
    [
      "角色身份",
      "Identity",
      "分别锁定每个角色发型、瞳色、服装和饰品，不串扰。",
      "Lock each character hairstyle, eyes, outfit and accessories separately.",
    ],
    [
      "参考隔离",
      "Reference separation",
      "角色图仅用于身份；画风图仅用于视觉语言；构图图仅用于空间动作。",
      "Identity references supply identity only; style references supply rendering only; composition references supply layout and action only.",
    ],
    [
      "光影锁定",
      "Lighting lock",
      "局部修复时保持原光晕、色温、曝光与阴影。",
      "During local edits preserve original glow, color temperature, exposure and shadows.",
    ],
    [
      "局部修复",
      "Local edit",
      "仅修改用户指定区域，保留其余画面。",
      "Edit only the user-specified region; preserve the rest.",
    ],
  ];
  const orr = render;
  function state() {
    return (s.values._quality225 ||= [true, true, true, true, true, false, false]);
  }
  render = function () {
    orr();
    let p = $("quality225Panel");
    if (!p) {
      p = el("div", null, "panel");
      p.id = "quality225Panel";
      $("styleNote").parentElement.after(p);
    }
    p.replaceChildren(
      el("h2", "v2.26 · 质量控制"),
      el("p", "提示词约束，不是自动图像检测或修复。", "muted"),
    );
    q.forEach((x, i) => {
      let l = el("label"),
        c = document.createElement("input");
      c.type = "checkbox";
      c.checked = !!state()[i];
      c.onchange = () => {
        state()[i] = c.checked;
        render();
      };
      l.append(c, document.createTextNode(" " + x[s.lang === "en" ? 1 : 0]));
      p.append(l, document.createElement("br"));
    });
    persist();
  };
})();
