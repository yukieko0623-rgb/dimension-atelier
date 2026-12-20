(() => {
  "use strict";
  const D = JSON.parse(document.getElementById("rq10-data").textContent),
    E = createRQ(D, window.AtelierD05.sha),
    $ = (id) => document.getElementById("rq10-" + id),
    make = (tag, t) => {
      const e = document.createElement(tag);
      if (t !== undefined) e.textContent = t;
      return e;
    };
  window.AtelierRQ10 = E;
  const labels = {
    roles: "角色及画面顺序",
    scene: "场景",
    clothes: "服装",
    pose: "姿态",
    event: "共同事件",
    camera: "机位",
    aspect: "画幅",
    frame: "画面占比",
    morphology: "造型模块",
  };
  let current = null;
  function validState(x) {
    if (
      !x ||
      x.version !== 1 ||
      !Array.isArray(x.recent) ||
      !Array.isArray(x.favorites) ||
      x.recent.length > 20 ||
      x.favorites.length > 20 ||
      x.recent.some((z) => typeof z !== "string" || !/^[a-f0-9]{64}$/.test(z))
    )
      return false;
    try {
      for (let f of x.favorites) {
        if (f.kind === "replay") E.replay(f.id);
        else if (f.kind === "compile") E.compile(f.plan, !!f.authorization, !!f.experimental);
        else return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
  function st() {
    if (!validState(s._rq10)) s._rq10 = { version: 1, recent: [], favorites: [], settings: {} };
    return s._rq10;
  }
  function save() {
    persist();
  }
  function status(x) {
    $("status").textContent = x;
  }
  function setOpts(e, values, blank = true) {
    e.replaceChildren();
    if (blank) {
      let o = make("option", "随机 / 未锁定");
      o.value = "";
      e.append(o);
    }
    for (let v of values) {
      let o = make("option", E.scenes[v]?.name || v);
      o.value = v;
      e.append(o);
    }
  }
  const fields = $("fields");
  for (let k of Object.keys(E.fields)) {
    let l = make("label", labels[k]);
    let sel = make("select");
    sel.id = "rq10-f-" + k;
    setOpts(sel, E.fields[k]);
    l.append(sel);
    fields.append(l);
  }
  setOpts(
    $("replay"),
    D.replay.map((r) => r.id),
    false,
  );
  for (let r of D.replay) {
    let o = [...$("replay").options].find((o) => o.value === r.id);
    o.textContent = r.id + " · " + r.evidence;
  }
  function locks() {
    let x = {};
    for (let k of Object.keys(E.fields)) {
      let v = $("f-" + k).value;
      if (v) x[k] = v;
    }
    return x;
  }
  function settings() {
    return {
      locks: locks(),
      allow: $("allow").checked,
      experimental: $("experimental").checked,
      seed: $("seed").value,
      avoid: $("avoid").checked,
    };
  }
  function restore(v) {
    v = v || {};
    for (let k of Object.keys(E.fields))
      $("f-" + k).value = E.fields[k].includes(v.locks?.[k]) ? v.locks[k] : "";
    $("allow").checked = !!v.allow;
    $("experimental").checked = !!v.experimental;
    $("seed").value = typeof v.seed === "string" ? v.seed : "RQ-" + Date.now();
    $("avoid").checked = v.avoid !== false;
  }
  function keep() {
    st().settings = settings();
    save();
  }
  function show(r) {
    current = r;
    $("output").value = r.prompt;
    $("result").textContent =
      r.path +
      "\n" +
      (r.plan ? JSON.stringify(r.plan, null, 2) : r.id + " · " + r.evidence) +
      "\nSHA256 " +
      r.sha256 +
      (r.seed ? "\n种子 " + r.seed + " · 兼容候选 " + r.eligible : "");
    status("已生成完整词；" + (r.plan ? "新组合尚未生图验收。" : "历史原词未改动。"));
  }
  function fail(e) {
    status(e.message);
    current = null;
    $("output").value = "";
    $("result").textContent = "未生成，不会保留旧结果冒充新结果。";
  }
  function replay(id) {
    let r = D.replay.find((x) => x.id === id);
    if (r.clothes === "主题睡衣" && !$("allow").checked)
      throw Error("该历史配方包含睡衣，请先明确授权换装。");
    if (r.tier === "experimental" && !$("experimental").checked)
      throw Error("此历史配方为实验级，请先允许实验配方。");
    show(E.replay(id));
  }
  $("runReplay").onclick = () => {
    try {
      replay($("replay").value);
      keep();
    } catch (e) {
      fail(e);
    }
  };
  $("draw").onclick = () => {
    try {
      let v = settings();
      let r = E.draw(v.seed, v.locks, v.allow, v.experimental, v.avoid ? st().recent : []);
      show(r);
      st().recent = [r.fingerprint, ...st().recent.filter((x) => x !== r.fingerprint)].slice(0, 20);
      keep();
    } catch (e) {
      fail(e);
    }
  };
  $("compile").onclick = () => {
    try {
      let v = settings();
      show(E.compile({ morphology: "A", ...v.locks }, v.allow, v.experimental));
      keep();
    } catch (e) {
      fail(e);
    }
  };
  $("lockResult").onclick = () => {
    if (!current?.plan) return status("请先生成新导演方案。");
    for (let [k, v] of Object.entries(current.plan)) $("f-" + k).value = v;
    keep();
    status("已锁定本次所有参数；清除任一选择即可只重抽该项。");
  };
  $("unlock").onclick = () => {
    for (let k of Object.keys(E.fields)) $("f-" + k).value = "";
    keep();
    status("已释放参数锁，授权开关保留。");
  };
  $("newSeed").onclick = () => {
    $("seed").value = "RQ-" + Date.now() + "-" + Math.floor(Math.random() * 1e6);
    keep();
  };
  $("clearRecent").onclick = () => {
    st().recent = [];
    save();
    status("已清除近期去重。");
  };
  $("copy").onclick = async () => {
    if (!current) return status("没有完整提示词。");
    status((await copyText(current.prompt)) ? "已复制完整提示词。" : "复制失败，请手动复制或下载。");
  };
  $("download").onclick = () => {
    if (current)
      download("RQ10_" + (current.id || current.fingerprint.slice(0, 12)) + ".txt", current.prompt);
    else status("没有完整提示词。");
  };
  function renderFav() {
    let box = $("favorites");
    box.replaceChildren();
    st().favorites.forEach((f, i) => {
      let row = make("div");
      let b = make(
        "button",
        f.kind === "replay" ? f.id : f.plan.scene + " · " + f.plan.roles + " · " + f.plan.event,
      );
      b.onclick = () => {
        try {
          if (f.kind === "replay") replay(f.id);
          else {
            if (f.authorization && !$("allow").checked) throw Error("请先授权睡衣");
            if (f.experimental && !$("experimental").checked) throw Error("请先允许实验");
            show(E.compile(f.plan, $("allow").checked, $("experimental").checked));
            for (let [k, v] of Object.entries(f.plan)) $("f-" + k).value = v;
          }
          keep();
        } catch (e) {
          fail(e);
        }
      };
      let del = make("button", "删除");
      del.onclick = () => {
        st().favorites.splice(i, 1);
        save();
        renderFav();
      };
      row.append(b, del);
      box.append(row);
    });
  }
  $("favorite").onclick = () => {
    if (!current) return status("没有可收藏的结果。");
    let f = current.plan
      ? {
          kind: "compile",
          plan: current.plan,
          authorization: current.authorization,
          experimental: current.experimental,
        }
      : { kind: "replay", id: current.id };
    if (st().favorites.some((x) => JSON.stringify(x) === JSON.stringify(f)))
      return status("已经收藏。");
    if (st().favorites.length >= 20) return status("收藏已满（20）。");
    st().favorites.unshift(f);
    save();
    renderFav();
    status("已收藏。");
  };
  $("export").onclick = () => {
    keep();
    download("Atelier_RQ10_Backup.json", JSON.stringify(st(), null, 2), "application/json");
  };
  $("import").onclick = () => $("file").click();
  $("file").onchange = async () => {
    try {
      let f = $("file").files[0];
      if (!f) return;
      let v = JSON.parse(await f.text());
      if (!validState(v)) throw Error("RQ 备份结构或方案错误");
      if (AtelierI18n.confirm("仅覆盖 RQ 工作台数据，继续？")) {
        s._rq10 = v;
        restore(v.settings);
        renderFav();
        current = null;
        $("output").value = "";
        $("result").textContent = "";
        save();
        status("RQ备份恢复完成。");
      }
    } catch (e) {
      status(e.message);
    } finally {
      $("file").value = "";
    }
  };
  const gallery = $("gallery");
  D.images.forEach((r, i) => {
    if (!paths[r.data]) return;
    let fig = make("figure"),
      im = make("img");
    im.loading = "lazy";
    im.addEventListener("error", () => im.remove());
    im.src = paths[r.data];
    im.alt = "RQ 实验原图 " + (i + 1);
    let cap = make(
      "figcaption",
      (i < 3 ? "RQ-09.2" : i < 6 ? "RQ-09.2a" : "RQ-09.3") +
        " · " +
        (i < 6 ? ["A1", "A2", "A3"] : ["A", "B", "C"])[i % 3],
    );
    fig.append(im, cap);
    gallery.append(fig);
  });
  function open() {
    restore(st().settings);
    renderFav();
    current = null;
    $("output").value = "";
    $("result").textContent = "";
    status("回放是原词；新编译为未生图验收的开放组合。");
    $("dialog").showModal();
  }
  $("close").onclick = () => {
    keep();
    $("dialog").close();
  };
  $("dialog").addEventListener("cancel", keep);
  let b = make("button", "✦ RQ 现实融合型Q版 · 导演工作台");
  b.id = "rq10-launch";
  b.className = "primary";
  b.style.margin = "8px 4px";
  b.onclick = open;
  document.querySelector("header").append(b);
  let b2 = make("button", "进入 RQ 融合配方工作台");
  b2.className = "small";
  b2.onclick = open;
  document.getElementById("styleNote").before(b2);
})();
