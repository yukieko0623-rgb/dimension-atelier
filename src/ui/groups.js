(function () {
  const oldRender = render;
  function category(k, l, p) {
    if (/装饰|饰品|道具|边框|材质|纹理|颜色|色彩|特效|花卉|光效|配色|图案|文字/.test(l)) return "D";
    return "C";
  }
  function panel() {
    let n = $("groups224Panel");
    if (!n) {
      n = el("div", null, "panel");
      n.id = "groups224Panel";
      $("styleNote").parentElement.after(n);
    }
    return n;
  }
  render = function () {
    oldRender();
    let n = panel(),
      st = s.styles.find((x) => x.id === s.style);
    n.hidden = !!DW223.modules[s.style];
    if (n.hidden) return;
    let rows = fields().filter(([k]) => k !== branchKey27());
    n.replaceChildren(
      el("h2", "通用 A/B/C/D 模块 · 原生参数兼容"),
      el("p", "原生参数按场景与视觉细节分组，可整组锁定或重抽。", "muted spaced"),
      el("p", "A · " + st.name + "（固定画风）", "spaced"),
      el(
        "p",
        "B · " +
          roles()
            .map((r) => r.name)
            .join("＋") +
          "（角色区选择）",
        "spaced",
      ),
    );
    for (const g of ["C", "D"]) {
      let fs = rows.filter(([k, l, p]) => category(k, l, p) === g),
        block = el("div", null, "spaced");
      block.append(el("h3", g === "C" ? "C · 场景、构图、动作及镜头" : "D · 道具与装饰"));
      if (!fs.length) {
        block.append(el("p", "当前画风无对应独立选项，保留原生构图。", "muted"));
        n.append(block);
        continue;
      }
      let tools = el("div", null, "actions spaced"),
        all = fs.every(([k]) => s.locks[k]);
      tools.append(
        btn(
          all ? "整组解锁" : "整组锁定",
          () => {
            for (const [k] of fs) s.locks[k] = !all;
            render();
          },
          "small",
        ),
        btn(
          "整组重抽",
          () => {
            for (const [k, , p] of fs) if (!s.locks[k]) pick(k, p);
            s.history.unshift(makeRecord());
            s.history = s.history.slice(0, 30);
            render();
          },
          "small",
        ),
      );
      block.append(tools, el("p", fs.map((x) => x[1]).join(" · "), "muted"));
      n.append(block);
    }
  };
})();
