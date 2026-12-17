(() => {
  "use strict";
  const D = JSON.parse(document.getElementById("rq10-data").textContent),
    C = JSON.parse(document.getElementById("rq10c-data").textContent),
    W = createRQWardrobe(window.AtelierRQ10, D, C, window.AtelierD05.sha),
    $ = (k) => document.getElementById("rq10c-" + k),
    make = (tag, t) => {
      let e = document.createElement(tag);
      if (t !== undefined) e.textContent = t;
      return e;
    },
    R = ["mido", "elumi"],
    labels = {
      roles: "角色及画面顺序",
      scene: "场景",
      pose: "姿态",
      event: "共同事件",
      camera: "机位",
      aspect: "画幅",
      frame: "画面占比",
      morphology: "造型模块",
    };
  let current = null,
    last = null,
    m;
  window.AtelierRQ10C = W;
  const fresh = () => ({ version: 1, custom: [], recent: [], favorites: [], settings: {} });
  function state() {
    if (!s._rq10c) s._rq10c = fresh();
    return s._rq10c;
  }
  function save() {
    persist();
  }
  function status(x) {
    $("status").textContent = x;
  }
  function fail(e) {
    current = null;
    $("output").value = "";
    $("result").textContent = "未生成，不保留旧词。";
    status(e.message);
  }
  function select(e, values, blank = true) {
    e.replaceChildren();
    if (blank) {
      let o = make("option", "随机 / 未锁定");
      o.value = "";
      e.append(o);
    }
    for (let [v, label] of values) {
      let o = make("option", label);
      o.value = v;
      e.append(o);
    }
  }
  for (let [k, vs] of Object.entries(W.fields)) {
    let l = make("label", labels[k]);
    l.className = "wc-field";
    let sel = make("select");
    sel.id = "rq10c-f-" + k;
    select(
      sel,
      vs.map((v) => [v, window.AtelierRQ10.scenes[v]?.name || v]),
    );
    l.append(sel);
    $("fields").append(l);
  }
  function settings() {
    let locks = {};
    for (let k of Object.keys(W.fields)) {
      let v = $("f-" + k).value;
      if (v) locks[k] = v;
    }
    for (let r of R) if ($(r).value) locks[r] = $(r).value;
    return {
      locks,
      config: {
        auth: Object.fromEntries(R.map((r) => [r, $("auth-" + r).checked])),
        theme: $("theme").checked,
        palette: $("palette").value,
        experimental: $("exp").checked,
      },
      seed: $("seed").value,
      avoid: $("avoid").checked,
    };
  }
  function keep() {
    state().settings = settings();
    save();
  }
  function info() {
    for (let r of R) {
      let a = m.get($(r).value);
      $("info-" + r).textContent = a
        ? `${a.category} · ${a.pockets ? "有明确口袋" : "未确认口袋"} · ${a.random ? "可随机" : "仅手动"}\n来源：${a.sources.slice(0, 5).join("、")}${a.sources.length > 5 ? " 等" : ""}\n${a.note || ""}`
        : "未锁定；按授权、场景、姿态及主题联动抽取。";
    }
  }
  function refresh(wanted) {
    let locks = wanted || Object.fromEntries(R.map((r) => [r, $(r).value]));
    m = W.catalog(s.pools, s.roles, state().custom);
    let q = $("search").value.trim().toLowerCase();
    for (let r of R) {
      let list = [...m.values()].filter(
        (a) =>
          a.kind === "garment" &&
          (a.scope === "both" || a.scope === r) &&
          (a.id === locks[r] ||
            a.id === "classic" ||
            !q ||
            [a.name, a.description, a.category, ...a.sources].join(" ").toLowerCase().includes(q)),
      );
      select(
        $(r),
        list.map((a) => [a.id, `${a.name}${a.random ? "" : " · 手动"}`]),
      );
      if (locks[r] && !list.some((a) => a.id === locks[r])) {
        let o = make("option", "原锁衣装已缺失或归属冲突");
        o.value = locks[r];
        $(r).append(o);
      }
      $(r).value = locks[r] || "";
    }
    let arr = [...m.values()];
    $("count").textContent =
      `当前 ${arr.length} 项记录：${arr.filter((a) => a.kind === "garment").length} 个可选衣装；${arr.filter((a) => a.random).length} 个随机候选（授权与动作筛选前）。原始145条名称/来源完整保留。`;
    info();
    renderCustom();
  }
  function restore(v) {
    v = v || {};
    let l = v.locks || {};
    for (let k of Object.keys(W.fields)) $("f-" + k).value = l[k] || "";
    for (let r of R) $("auth-" + r).checked = !!v.config?.auth?.[r];
    $("theme").checked = !!v.config?.theme;
    $("palette").value = v.config?.palette === "signature" ? "signature" : "source";
    $("exp").checked = !!v.config?.experimental;
    $("avoid").checked = v.avoid !== false;
    $("seed").value = v.seed || "RQ10C-" + Date.now();
    $("search").value = "";
    refresh(l);
  }
  function show(r) {
    current = r;
    last = r;
    $("output").value = r.prompt;
    $("result").textContent =
      r.path +
      "\n" +
      JSON.stringify(r.plan, null, 2) +
      "\n" +
      r.wardrobes
        .map((a) => a.role + "：" + a.name + " / " + a.sources.slice(0, 3).join("、"))
        .join("\n") +
      "\nSHA256 " +
      r.sha256 +
      (r.seed ? "\n种子 " + r.seed + " · 兼容结构数 " + r.eligible : "");
    status("已生成；新衣装与导演组合尚未生图验收。");
  }
  function commit(r) {
    show(r);
    let a = state();
    a.recent = [r.fingerprint, ...a.recent.filter((x) => x !== r.fingerprint)].slice(0, 20);
    keep();
  }
  function run(draw, redress = false) {
    try {
      let v = settings();
      refresh(v.locks);
      let l = { ...v.locks };
      if (redress) {
        if (!last?.plan) throw Error("请先生成一份导演方案");
        for (let k of Object.keys(W.fields)) {
          if (l[k] && l[k] !== last.plan[k]) throw Error("当前导演锁与上一方案冲突：" + k);
          l[k] = last.plan[k];
        }
      }
      let r = draw
        ? W.draw(v.seed, l, v.config, m, v.avoid ? state().recent : [])
        : W.compile({ morphology: "A", ...l }, v.config, m);
      commit(r);
    } catch (e) {
      fail(e);
    }
  }
  $("draw").onclick = () => run(true);
  $("compile").onclick = () => run(false);
  $("redress").onclick = () => run(true, true);
  $("lock").onclick = () => {
    if (!current) return status("请先生成");
    let v = settings();
    v.locks = current.plan;
    restore(v);
    keep();
    status("全部参数已锁定；清除任一衣装即可独立重抽。");
  };
  $("unlock").onclick = () => {
    let v = settings();
    v.locks = {};
    restore(v);
    keep();
    status("已释放锁；换装授权保留。");
  };
  $("seed-new").onclick = () => {
    $("seed").value = "RQ10C-" + Date.now() + "-" + Math.floor(Math.random() * 1e6);
    keep();
  };
  $("clear").onclick = () => {
    state().recent = [];
    save();
    status("近期去重已清除");
  };
  $("search").oninput = () => refresh();
  for (let r of R)
    $(r).onchange = () => {
      info();
      keep();
    };
  $("refresh").onclick = () => {
    refresh();
    status("已刷新现有衣装池与米朵/艾露米角色档案");
  };
  function renderCustom() {
    let box = $("custom-list");
    box.replaceChildren();
    for (let a of state().custom) {
      let d = make("div", a.name + " · " + a.scope + " "),
        b = make("button", "删除");
      b.onclick = () => {
        if (R.some((r) => $(r).value === a.id)) return status("先解除该衣装锁");
        if (state().favorites.some((f) => Object.values(f.plan).includes(a.id)))
          return status("该衣装用于收藏，先删除相关收藏");
        state().custom = state().custom.filter((x) => x.id !== a.id);
        save();
        refresh();
        status("已删除RQ自定义衣装");
      };
      d.append(b);
      box.append(d);
    }
  }
  $("add").onclick = () => {
    try {
      let a = W.customEntry(
        $("custom-scope").value,
        $("custom-name").value,
        $("custom-desc").value,
        $("custom-pocket").checked,
      );
      if (state().custom.some((x) => x.id === a.id)) throw Error("衣装已存在");
      if (state().custom.length >= 100) throw Error("自定义衣装上限100");
      state().custom.push(a);
      save();
      refresh();
      $("custom-name").value = "";
      $("custom-desc").value = "";
      $("custom-pocket").checked = false;
      status("已保存自定义衣装；可手动选择。");
    } catch (e) {
      status(e.message);
    }
  };
  $("copy").onclick = async () =>
    status(
      current
        ? (await copyText(current.prompt))
          ? "已复制完整词"
          : "复制失败，请下载或手动复制"
        : "没有可复制的提示词",
    );
  $("txt").onclick = () =>
    current
      ? download("RQ10C_" + current.fingerprint.slice(0, 12) + ".txt", current.prompt)
      : status("没有完整词");
  function renderFav() {
    let box = $("favs");
    box.replaceChildren();
    state().favorites.forEach((f, i) => {
      let row = make("div"),
        b = make("button", f.label),
        del = make("button", "删除");
      b.onclick = () => {
        try {
          let v = settings();
          let auth = v.config.auth;
          if ((f.config.auth.mido && !auth.mido) || (f.config.auth.elumi && !auth.elumi))
            throw Error("请先授权对应角色换装");
          if (f.config.experimental && !v.config.experimental) throw Error("请先开启实验");
          let r = W.compile(f.plan, { ...f.config, auth }, m);
          if (r.sha256 !== f.sha256) throw Error("原衣装或编译版本有变化，收藏哈希不符；不静默替换");
          restore({ ...v, locks: r.plan, config: r.config });
          show(r);
          keep();
        } catch (e) {
          fail(e);
        }
      };
      del.onclick = () => {
        state().favorites.splice(i, 1);
        save();
        renderFav();
      };
      row.append(b, del);
      box.append(row);
    });
  }
  $("fav").onclick = () => {
    if (!current) return status("先生成完整词");
    let f = {
      plan: current.plan,
      config: current.config,
      sha256: current.sha256,
      label: current.wardrobes.map((x) => x.role + "·" + x.name).join(" / "),
    };
    if (state().favorites.some((x) => x.sha256 === f.sha256)) return status("已经收藏");
    if (state().favorites.length >= 20) return status("收藏已满20");
    state().favorites.unshift(f);
    save();
    renderFav();
    status("已收藏");
  };
  function valid(x) {
    if (
      !x ||
      x.version !== 1 ||
      !Array.isArray(x.custom) ||
      x.custom.length > 100 ||
      !Array.isArray(x.recent) ||
      x.recent.length > 20 ||
      x.recent.some((v) => typeof v !== "string" || !/^[a-f0-9]{64}$/.test(v)) ||
      !Array.isArray(x.favorites) ||
      x.favorites.length > 20 ||
      !x.settings ||
      typeof x.settings !== "object"
    )
      return false;
    try {
      let l = x.settings.locks || {};
      if (!l || typeof l !== "object" || Array.isArray(l)) return false;
      for (let [k, v] of Object.entries(l)) {
        if (R.includes(k)) {
          if (typeof v !== "string" || !v) return false;
        } else if (!W.fields[k]?.includes(v)) return false;
      }
      if (x.settings.config) {
        let c = x.settings.config;
        if (
          typeof c.auth?.mido !== "boolean" ||
          typeof c.auth?.elumi !== "boolean" ||
          typeof c.theme !== "boolean" ||
          !["source", "signature"].includes(c.palette) ||
          typeof c.experimental !== "boolean"
        )
          return false;
      }
      if (
        x.settings.seed !== undefined &&
        (typeof x.settings.seed !== "string" || x.settings.seed.length > 300)
      )
        return false;
      W.catalog(s.pools, s.roles, x.custom);
      let ids = new Set(x.custom.map((a) => a.id));
      return (
        ids.size === x.custom.length &&
        x.favorites.every(
          (f) =>
            f &&
            f.plan &&
            f.config &&
            typeof f.label === "string" &&
            typeof f.sha256 === "string" &&
            /^[a-f0-9]{64}$/.test(f.sha256),
        )
      );
    } catch (e) {
      return false;
    }
  }
  $("export").onclick = () => {
    keep();
    download("Atelier_RQ10C_Backup.json", JSON.stringify(state(), null, 2), "application/json");
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async () => {
    try {
      let f = $("file").files[0];
      if (!f) return;
      let v = JSON.parse(await f.text());
      if (!valid(v)) throw Error("备份格式或衣装结构错误");
      if (AtelierI18n.confirm("仅覆盖RQ10C工作台数据，继续？")) {
        s._rq10c = v;
        restore(v.settings);
        renderFav();
        current = last = null;
        $("output").value = "";
        $("result").textContent = "";
        save();
        status("已恢复衣装工作台；收藏将在调用时重新核对哈希。");
      }
    } catch (e) {
      status(e.message);
    } finally {
      $("file").value = "";
    }
  };
  function open() {
    try {
      if (!valid(state())) throw Error("RQ10C本地数据异常；请先备份，不自动覆盖");
      restore(state().settings);
      renderFav();
      current = last = null;
      $("output").value = "";
      $("result").textContent = "";
      status("衣装联动候选；保留原始固定DNA。");
      $("dialog").showModal();
    } catch (e) {
      AtelierI18n.alert(e.message);
    }
  }
  $("close").onclick = () => {
    keep();
    $("dialog").close();
  };
  $("dialog").addEventListener("cancel", keep);
  let b = make("button", "✦ RQ10C 全局衣装联动");
  b.id = "rq10c-launch";
  b.className = "primary";
  b.style.margin = "8px 4px";
  b.onclick = open;
  document.querySelector("header").append(b);
  let b2 = make("button", "打开全局衣装联动（先关闭原RQ窗口）");
  b2.id = "rq10c-from-rq";
  b2.onclick = () => {
    document.getElementById("rq10-close").click();
    open();
  };
  document.getElementById("rq10-fields").before(b2);
  $("audit").textContent = C.entries
    .filter((a) => a.kind !== "garment")
    .map((a) => a.name + "：" + a.restriction)
    .join("\n");
  $("audit").style.whiteSpace = "pre-wrap";
})();
