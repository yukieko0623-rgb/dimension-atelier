(function () {
  const defs = [
      [
        "画风方向",
        "Style direction",
        [
          ["粉霞冷影", "Slate-blue shadows, pink-white backlight, airy youthful mood"],
          ["鎏金风迹", "Olive-gray shadows, champagne gold backlight, fragmented reflection"],
          ["幻日夜刃", "Deep indigo, readable silhouette, concentrated dramatic light"],
          ["祭夜浮灯", "Deep blue night, warm lanterns, festival reflections"],
        ],
      ],
      [
        "风动强度",
        "Wind strength",
        [
          ["无风", "Still air"],
          ["微风", "Gentle breeze"],
          ["持续风", "Steady wind"],
          ["强风", "Dramatic wind"],
        ],
      ],
      [
        "主光源",
        "Light source",
        [
          ["夕阳", "Setting sun"],
          ["窗户", "Window"],
          ["灯箱", "Shop lightbox"],
          ["灯笼", "Lantern"],
          ["月光", "Moonlight"],
          ["烟花", "Fireworks"],
          ["奇幻天象", "Surreal celestial light"],
        ],
      ],
      [
        "主光位置",
        "Light position",
        [
          ["正后方", "Direct backlight"],
          ["左后方", "Rear left"],
          ["右后方", "Rear right"],
          ["顶部", "Overhead"],
          ["画面外侧", "Off-frame"],
        ],
      ],
      [
        "明暗分配",
        "Value balance",
        [
          ["人物暗背景亮", "Shadow-dominant character, luminous background"],
          ["均衡照明", "Balanced exposure"],
          ["强剪影", "Readable strong silhouette"],
          ["人物明亮", "Bright character"],
        ],
      ],
      [
        "反光介质",
        "Reflection medium",
        [
          ["水面", "Water"],
          ["玻璃", "Glass"],
          ["湿地", "Wet pavement"],
          ["金属", "Metal"],
          ["积雪", "Snow"],
          ["丝缎", "Satin"],
        ],
      ],
      [
        "环境磨损",
        "Surface wear",
        [
          ["崭新", "Pristine"],
          ["生活痕迹", "Lived-in wear"],
          ["复古磨损", "Vintage wear"],
          ["工业锈蚀", "Industrial rust"],
        ],
      ],
      [
        "前景框架",
        "Foreground framing",
        [
          ["花枝", "Flowering branches"],
          ["窗框", "Window frame"],
          ["书架", "Bookshelves"],
          ["护栏", "Railings"],
          ["建筑", "Architecture"],
        ],
      ],
      [
        "幻想程度",
        "Fantasy level",
        [
          ["纯日常", "Everyday reality"],
          ["轻微异想", "Subtle wonder"],
          ["现实幻想融合", "Reality-fantasy blend"],
          ["超现实天象", "Surreal celestial event"],
        ],
      ],
    ],
    oldRender = render;
  IRSources.cinema = defs;

  const active = () => s.style === "cinematicPrism223";
  function cfg() {
    let x = s.values._cine223;
    if (!x || typeof x !== "object" || !x.values || !x.locks)
      s.values._cine223 = { values: {}, locks: {} };
    return s.values._cine223;
  }
  function get(i) {
    let a = cfg().values[i];
    return defs[i][2].some((v) => v[0] === a) ? a : "";
  }
  function panel() {
    if ($("cinePanel223")) return $("cinePanel223");
    let p = el("div", null, "panel");
    p.id = "cinePanel223";
    p.innerHTML =
      '<h2>棱光瞬影 · 独立视觉模块</h2><p class="muted">开放盲盒与实验模式只携带锁定项；联动与混搭模式携带所有非自动选项。随机组合通过提示词要求模型协调；不保证每种组合都适配。</p><button id="cineDraw223" class="small">重抽未锁定视觉参数</button><div id="cineFields223" class="fields spaced"></div>';
    $("styleNote").parentElement.after(p);
    $("cineDraw223").onclick = () => {
      defs.forEach((d, i) => {
        if (!cfg().locks[i])
          cfg().values[i] = ["", ...d[2].map((v) => v[0])][
            Math.floor(Math.random() * (d[2].length + 1))
          ];
      });
      render();
    };
    return p;
  }
  render = function () {
    oldRender();
    let p = panel();
    p.hidden = !active();
    if (!active()) return;
    $("cineFields223").replaceChildren(
      ...defs.map((d, i) => {
        let a = el("div"),
          sel = el("select");
        for (let v of [["", "自动（随场景）"], ...d[2].map((x) => [x[0], x[0]])]) {
          let o = el("option", v[1]);
          o.value = v[0];
          sel.append(o);
        }
        sel.value = get(i);
        sel.onchange = () => {
          cfg().values[i] = sel.value;
          cfg().locks[i] = !!sel.value;
          render();
        };
        a.append(
          el("label", d[0]),
          sel,
          btn(
            cfg().locks[i] ? "已锁定" : "锁定",
            () => {
              cfg().locks[i] = !cfg().locks[i];
              render();
            },
            "small",
          ),
        );
        return a;
      }),
    );
    persist();
  };
})();
