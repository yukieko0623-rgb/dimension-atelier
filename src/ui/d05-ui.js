/* D05 independent workbench; legacy 3.081 render/build and backup paths remain intact. */
(() => {
  "use strict";
  const E = window.AtelierD05,
    cat = E.catalog(),
    $d = (id) => document.getElementById("d05-" + id),
    make = (tag, text) => {
      let el = document.createElement(tag);
      if (text !== undefined) el.textContent = text;
      return el;
    },
    J = (x) => JSON.stringify(x, null, 2),
    clone = (x) => JSON.parse(JSON.stringify(x)),
    limit = 20;
  const labels = {
      laundry: "夜间自助洗衣店",
      train: "郊外电车",
      tram: "沿河有轨电车",
      park: "午后公园",
      garden: "植物园花圃",
      bakery: "雨日面包房",
      cafe: "雨日咖啡馆",
      reading: "夜间阅读角",
      library: "午后图书馆",
      night_shop: "夜间便利店外",
      old_street: "傍晚旧街（实验步态）",
      aquarium: "双人水族馆",
      museum: "双人博物馆",
    },
    profiles = {
      near_area: "近距面积光",
      window_diffuse: "漫射窗光",
      sun_edge: "建筑遮阴夕阳",
      sun_canopy: "树冠日光",
      overcast_sky: "阴雨漫射光",
      aquarium_transmission: "水族窗透射光",
      shop_spill: "店面外溢光",
      local_fixture: "局部实际灯具",
      direct_window: "窗格直射光",
    };
  const dialog = make("dialog");
  dialog.id = "d05-dialog";
  dialog.setAttribute("aria-labelledby", "d05-title");
  dialog.innerHTML = `<div class="d05-head"><div><div class="d05-kicker">DIMENSION ATELIER / D05</div><h2 id="d05-title">冷影晴光 · 高级导演工作台</h2></div><button id="d05-close">关闭 ×</button></div><p class="d05-muted">独立中文长词引擎 · 旧工坊四种模式仍可照常使用。完整画风 DNA 冻结；本工作台只支持当前米朵、艾露米经典衣装及有限联动目录，不自动调用生图。</p><div class="d05-note">静态校验 ≠ 视觉验收。动态步态、多人接触及光照复现仍需独立生图测试。新版编译词不是历史成功原词。</div><div class="d05-grid" id="d05-params"><label>角色 / 人数<select id="d05-roles"><option value="mido">米朵 · r1.1</option><option value="elumi">艾露米</option><option value="mido,elumi">米朵 + 艾露米</option><option value="elumi,mido">艾露米 + 米朵（交换槽位）</option><option value="any">不限角色 / 人数</option></select></label><label>画幅<select id="d05-aspect"><option>9:16</option><option>2:3</option><option>3:2</option><option>16:9</option><option value="">随机</option></select></label><label>场景<select id="d05-scene"></select></label><label>生活事件<select id="d05-event"></select></label><label>摄影主光<select id="d05-profile"></select></label><label>景别<select id="d05-shot"><option value="">联动 / 随机</option><option value="medium">中近景</option><option value="full">完整全身</option></select></label><label>动作方案<select id="d05-action"><option value="">联动 / 随机</option><option value="base">场景原动作</option><option value="both_thighs">双手搭腿（适用坐姿）</option><option value="free_left">左手自由（实验风险）</option></select></label><label>风险策略<select id="d05-risk"><option value="stable">稳定优先</option><option value="balanced" selected>均衡</option><option value="free">自由导演</option></select></label><label>种子<input id="d05-seed" maxlength="256" value="Atelier-3081-001"></label><label>最大尝试次数<input id="d05-max" type="number" min="1" max="256" value="32"></label></div><div class="d05-actions"><button id="d05-newseed">换新种子</button><label class="d05-inline"><input id="d05-dedupe" type="checkbox" checked>排除近期重复</label><label class="d05-inline"><input id="d05-inherit" type="checkbox" checked>继承上次方案与锁</label></div><details id="d05-lockarea"><summary>跨轮锁定与解除（基于当前方案）</summary><p class="d05-muted">先生成一次，再锁定具体字段。取消勾选已有锁将显式释放；角色、气质、服装及画幅会在成功结果中重新保护。选择新的角色/场景若与锁冲突，程序会拒绝，不悄悄覆盖。</p><div id="d05-locks" class="d05-lockgrid"></div><label>额外锁定路径（每行一项，D04 完整字段路径）<textarea id="d05-extraLocks" rows="2" placeholder="plan.actors.0.hands.0"></textarea></label><button id="d05-clearbase">开始独立新轮（不继承基准）</button></details><div class="d05-actions d05-primary"><button id="d05-random" class="primary">🎲 随机导演 / 重抽</button><button id="d05-custom">按场景定制</button><button id="d05-request">构建请求 JSON</button></div><details id="d05-advanced"><summary>高级 JSON 定制 · 完整 D04 请求协议</summary><p class="d05-muted">可修改请求中的 set、constraints、lock_paths、release_locks、baseline 等；任意结构仍需 Schema 与静态规则通过。自由描述无法自动验证其物理语义。</p><textarea id="d05-requestJSON" rows="10" spellcheck="false" placeholder="点击构建请求，或粘贴D04请求JSON"></textarea><div class="d05-actions"><button id="d05-runJSON" class="primary">执行请求 JSON</button><button id="d05-exportReq">下载请求 JSON</button></div></details><div id="d05-status" role="status" aria-live="polite" class="d05-status">尚未生成导演方案。</div><div id="d05-summary" class="d05-summary"></div><details><summary>导演方案 JSON / 独立编译输入</summary><p class="d05-muted">D-02 接受 plan 或完整 envelope；D-03 接受完整 envelope。此处直接编译不改动 D04 当前基准或锁定状态。</p><textarea id="d05-envelope" rows="12" spellcheck="false"></textarea><div class="d05-actions"><button id="d05-compile02">D-02 直接编译</button><button id="d05-compile03">D-03 直接编译</button><button id="d05-exportPlan">下载方案 JSON</button></div></details><details><summary>历史配方原样回放 · 不替换原词</summary><select id="d05-replay"></select><p id="d05-caseNote" class="d05-muted"></p><button id="d05-replayRun">输出历史原文</button></details><h3>完整自包含提示词 <span id="d05-path" class="d05-kicker"></span></h3><textarea id="d05-output" rows="16" readonly spellcheck="false" placeholder="完整提示词将显示于此（含负面约束）"></textarea><div class="d05-actions"><button id="d05-copy" class="primary">复制完整提示词</button><button id="d05-txt">下载 TXT</button><button id="d05-result">下载结果及校验 JSON</button><button id="d05-favorite">收藏当前方案</button></div><details><summary>规则报告与失败解释</summary><pre id="d05-report"></pre></details><details><summary>导演收藏 / 最近去重记录</summary><div id="d05-favorites"></div><div class="d05-actions"><button id="d05-clearRecent">清除近期去重</button><button id="d05-exportOwn">导出导演独立备份</button><button id="d05-importOwn">导入导演独立备份</button><input type="file" accept="application/json,.json" id="d05-file" hidden></div><p class="d05-muted">本工作台数据也随工坊原有完整 JSON 备份保存。不同浏览器或文件路径可能不共享本地存储。</p></details>`;
  document.body.append(dialog);
  let css = make("style");
  css.textContent = `#d05-dialog{width:min(900px,calc(100% - 20px));max-width:900px;max-height:94dvh;overflow:auto;padding:20px;color:var(--ink);background:var(--paper);border:1px solid var(--line);border-radius:16px;margin:auto;box-shadow:0 12px 40px #0003}#d05-dialog::backdrop{background:#211d2aa8}#d05-dialog *{box-sizing:border-box}#d05-dialog h2{font-size:21px;margin:0}#d05-dialog h3{margin:20px 0 8px}#d05-dialog .d05-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}#d05-dialog .d05-head button{flex:none}#d05-dialog .d05-kicker{font-size:11px;letter-spacing:.05em;color:var(--muted);font-weight:600}#d05-dialog .d05-muted{color:var(--muted);font-size:12px;margin:8px 0}#d05-dialog .d05-note{padding:10px;border-left:3px solid var(--accent);background:var(--soft);font-size:13px;margin:12px 0}#d05-dialog .d05-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:14px 0}#d05-dialog label:not(.d05-inline){display:block;font-weight:600;font-size:13px}#d05-dialog select,#d05-dialog input:not([type=checkbox]),#d05-dialog textarea{display:block;width:100%;max-width:100%;margin-top:4px;font-size:14px}#d05-dialog .d05-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0}#d05-dialog .d05-inline{display:inline-flex;align-items:center;gap:5px;font-size:13px}#d05-dialog .d05-inline input,#d05-dialog .d05-lockgrid input{width:auto;flex:none}#d05-dialog details{padding:12px;border:1px solid var(--line);border-radius:9px;margin:12px 0}#d05-dialog summary{cursor:pointer;font-weight:600}#d05-dialog .d05-lockgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:10px 0}#d05-dialog .d05-lockgrid label{display:flex;gap:6px;align-items:center;overflow-wrap:anywhere;font-weight:normal}#d05-dialog .d05-status{padding:10px;border-radius:8px;background:var(--soft);font-weight:600;white-space:pre-wrap;overflow-wrap:anywhere}#d05-dialog .d05-summary{white-space:pre-wrap;margin:12px 0;font-size:13px}#d05-dialog pre{max-height:350px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}#d05-dialog .d05-record{display:flex;justify-content:space-between;gap:10px;align-items:center;border-bottom:1px solid var(--line);padding:8px 0}#d05-dialog textarea{resize:vertical;line-height:1.5}#d05-dialog .d05-primary button{flex:1}#d05-dialog [disabled]{opacity:.5;cursor:not-allowed}@media(max-width:540px){#d05-dialog{padding:12px;width:calc(100% - 12px)}#d05-dialog .d05-grid{gap:8px}#d05-dialog .d05-lockgrid{grid-template-columns:1fr}#d05-dialog .d05-primary button{flex:1 1 100%}#d05-dialog h2{font-size:18px}}`;
  document.head.append(css);
  const launch = make("button", "✦ 冷影晴光 · 高级导演 D05");
  launch.id = "d05-launch";
  launch.className = "primary";
  launch.style.margin = "8px 0";
  document.querySelector("header").append(launch);
  let inline = make("button", "进入 D05 高级导演工作台");
  inline.id = "d05-inlineLaunch";
  inline.className = "small";
  document.getElementById("styleNote").before(inline);
  let baseline = null,
    last = null,
    display = null,
    sourceRequest = null,
    checkMap = new Map();
  function validState(v) {
    if (
      !v ||
      v.version !== 1 ||
      !Array.isArray(v.recent) ||
      !Array.isArray(v.favorites) ||
      v.recent.length > limit ||
      v.favorites.length > limit ||
      v.recent.some((x) => typeof x !== "string" || !/^[0-9a-f]{64}$/.test(x))
    )
      return false;
    try {
      if (v.last && E.validate(v.last.envelope).errors.length) return false;
      for (let f of v.favorites)
        if (typeof f.label !== "string" || E.validate(f.envelope).errors.length) return false;
    } catch (e) {
      return false;
    }
    return true;
  }
  function state() {
    if (!validState(s._d05)) {
      if (s._d05 !== undefined) {
        // Do not discard a bad import silently; preserve in the main backup.
        s._d05Rejected = clone(s._d05);
      }
      s._d05 = { version: 1, last: null, recent: [], favorites: [], settings: {} };
    }
    return s._d05;
  }
  function saveState() {
    persist();
  }
  function setOptions(id, items, value) {
    let e = $d(id);
    e.replaceChildren(
      ...items.map(([v, n]) => {
        let o = make("option", n);
        o.value = v;
        return o;
      }),
    );
    if (items.some(([v]) => v === value)) e.value = value;
  }
  function refreshEvents(keep = "") {
    let c = cat.recipes.find((x) => x.id === $d("scene").value);
    let list = c ? [c] : cat.recipes;
    setOptions(
      "event",
      [
        ["", "联动 / 随机"],
        ...list.flatMap((x) =>
          x.events.map((e) => [e.id, (c ? "" : (labels[x.id] || x.id) + " · ") + e.event]),
        ),
      ],
      keep,
    );
  }
  function refreshScene(keep = "") {
    let v = $d("roles").value,
      n = v === "any" ? 0 : v.split(",").length;
    setOptions(
      "scene",
      [
        ["", "联动 / 随机"],
        ...cat.recipes
          .filter((c) => !n || c.plan.plan.actors.length === n)
          .map((c) => [c.id, labels[c.id] || c.plan.plan.scene.place]),
      ],
      keep,
    );
    refreshEvents();
  }
  setOptions("profile", [["", "随场景联动"], ...E.profiles().map((x) => [x, profiles[x] || x])], "");
  setOptions(
    "replay",
    E.cases().map((c) => [c.case, c.case + " · " + (c.replay_available ? "可回放" : "完整词缺失")]),
    "G6-original",
  );
  function caseNote() {
    let c = E.cases().find((x) => x.case === $d("replay").value);
    $d("caseNote").textContent = c ? J(c) : "";
  }
  $d("replay").onchange = caseNote;
  caseNote();
  function readSettings() {
    return Object.fromEntries(
      ["roles", "aspect", "scene", "event", "profile", "shot", "action", "risk", "seed", "max"]
        .map((k) => [k, $d(k).value])
        .concat([
          ["dedupe", $d("dedupe").checked],
          ["inherit", $d("inherit").checked],
        ]),
    );
  }
  function restoreSettings(v = {}) {
    v = {
      roles: "mido",
      aspect: "9:16",
      scene: "",
      event: "",
      profile: "",
      shot: "",
      action: "",
      risk: "balanced",
      seed: "Atelier-3081-001",
      max: "32",
      dedupe: true,
      inherit: true,
      ...v,
    };
    for (let k of ["roles", "aspect", "profile", "shot", "action", "risk", "seed", "max"])
      if (
        v[k] !== undefined &&
        ([...($d(k).options || [])].length === 0 || [...$d(k).options].some((o) => o.value === v[k]))
      )
        $d(k).value = v[k];
    refreshScene(v.scene || "");
    refreshEvents(v.event || "");
    $d("dedupe").checked = v.dedupe !== false;
    $d("inherit").checked = v.inherit !== false;
  }
  function refreshLocks() {
    checkMap = new Map();
    $d("extraLocks").value = "";
    let box = $d("locks");
    box.replaceChildren();
    if (!baseline) {
      box.append(make("p", "尚无基准方案。"));
      return;
    }
    let ls = E.locks(baseline),
      paths = new Map([
        ["plan.scene.place", "场景名称"],
        ["plan.scene.time", "时段"],
        ["plan.scene.weather", "天气"],
        ["plan.event", "事件正文"],
        ["director.interaction.shared_event", "共同事件"],
        ["director.photography.profile", "摄影方案"],
        ["plan.lighting", "完整现场光照"],
        ["director.camera.shot", "景别"],
        ["plan.camera.aspect_ratio", "画幅"],
        ["plan.camera.position", "机位"],
      ]);
    baseline.plan.actors.forEach((a, i) => {
      let name = a.role_id === "mido" ? "米朵" : "艾露米";
      for (let [k, l] of [
        ["role_id", "身份"],
        ["costume", "服装"],
        ["temperament", "气质"],
        ["hands", "双手任务"],
        ["gaze", "视线"],
      ])
        paths.set(`plan.actors.${i}.${k}`, name + " · " + l);
    });
    for (let l of ls) if (!paths.has(l)) paths.set(l, l);
    for (let [p, label] of paths) {
      let e = make("label"),
        cb = make("input");
      cb.type = "checkbox";
      cb.checked = ls.includes(p);
      cb.dataset.path = p;
      e.append(cb, document.createTextNode(label));
      box.append(e);
      checkMap.set(p, cb);
    }
  }
  function currentRequest(mode) {
    let v = readSettings(),
      r = { seed: v.seed.trim(), mode, risk: v.risk, max_attempts: Number(v.max) };
    if (v.roles !== "any") r.roles = v.roles.split(",");
    for (let k of ["aspect", "profile", "event", "shot", "action"]) if (v[k]) r[k] = v[k];
    if (v.scene) r.recipes = [v.scene];
    if (mode === "custom" && !v.scene)
      throw Error("场景定制需要指定一个场景；自由JSON基准编辑请使用高级入口。");
    if (baseline && v.inherit && mode === "random") {
      r.baseline = clone(baseline);
      let old = E.locks(baseline),
        extra = $d("extraLocks")
          .value.split("\n")
          .map((x) => x.trim())
          .filter(Boolean);
      r.lock_paths = [
        ...new Set(
          [...checkMap]
            .filter(([p, cb]) => cb.checked && !old.includes(p))
            .map(([p]) => p)
            .concat(extra),
        ),
      ];
      r.release_locks = [...checkMap]
        .filter(([p, cb]) => !cb.checked && old.includes(p))
        .map(([p]) => p);
      if (r.roles && r.roles.length !== baseline.plan.actors.length) r.allow_roster_change = true;
    }
    // Scene custom is a fresh candidate with explicit filters; do not pretend to inherit a baseline.
    if (mode === "custom" && baseline && v.inherit)
      throw Error(
        "场景定制会建立新基准；请先取消“继承上次方案与锁”。若想编辑已锁定方案，请用高级 JSON 的 custom + baseline + set。",
      );
    if (v.dedupe) r.exclude_fingerprints = state().recent.slice();
    return r;
  }
  function status(msg) {
    $d("status").textContent = msg;
  }
  function showResult(r, path) {
    display = r;
    $d("path").textContent = path;
    $d("output").value = r.prompt || r.text || "";
    $d("report").textContent = J({ ...r, prompt: undefined, text: undefined, envelope: undefined });
    if (r.envelope) $d("envelope").value = J(r.envelope);
    $d("summary").textContent = r.envelope
      ? `${r.envelope.plan.scene.place} · ${r.envelope.plan.scene.time}\n${r.envelope.plan.event}\n角色：${r.envelope.plan.actors.map((a) => (a.role_id === "mido" ? "米朵" : "艾露米")).join("、")} ｜ ${r.envelope.plan.camera.aspect_ratio}\n光源：${profiles[r.envelope.director.photography.profile] || r.envelope.director.photography.profile} ｜ 景别：${r.envelope.director.camera.shot}\n${r.attempt_count ? "尝试 " + r.attempt_count + " 次；候选 " + r.pool_size + " 个。" : ""}`
      : "";
  }
  function failure(e) {
    display = null;
    $d("output").value = "";
    $d("path").textContent = "";
    $d("summary").textContent = "";
    $d("report").textContent = typeof e === "string" ? e : J(e);
    status(typeof e === "string" ? "拒绝：" + e : "拒绝：" + e.code + " · " + e.message);
  }
  function execute(r) {
    sourceRequest = clone(r);
    $d("requestJSON").value = J(r);
    try {
      let out = E.generate(r);
      if (out.status === "rejected") {
        failure(out);
        return;
      }
      last = out;
      baseline = clone(out.envelope);
      let st = state();
      st.last = {
        envelope: clone(out.envelope),
        candidate: out.candidate,
        seed: out.seed,
        fingerprint: out.fingerprint,
        prompt_sha256: out.prompt_sha256,
        request: clone(r),
      };
      st.recent = [out.fingerprint, ...st.recent.filter((x) => x !== out.fingerprint)].slice(0, limit);
      st.settings = readSettings();
      saveState();
      refreshLocks();
      renderFavorites();
      showResult(out, "D04 · 导演编译");
      status("静态通过（尚未生图验收） · " + out.prompt.length + " 字符");
    } catch (e) {
      failure(e.message);
    }
  }
  function runMode(m) {
    try {
      execute(currentRequest(m));
    } catch (e) {
      failure(e.message);
    }
  }
  $d("roles").onchange = () => refreshScene($d("scene").value);
  $d("scene").onchange = () => refreshEvents();
  $d("newseed").onclick = () => {
    $d("seed").value = Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  };
  $d("clearbase").onclick = () => {
    $d("inherit").checked = false;
    status("下一轮将不继承旧锁。旧基准与收藏仍保留。");
  };
  $d("random").onclick = () => runMode("random");
  $d("custom").onclick = () => runMode("custom");
  $d("request").onclick = () => {
    try {
      $d("requestJSON").value = J(currentRequest("random"));
      $d("advanced").open = true;
      status("已构造请求，未执行。");
    } catch (e) {
      failure(e.message);
    }
  };
  $d("runJSON").onclick = () => {
    try {
      execute(JSON.parse($d("requestJSON").value));
    } catch (e) {
      failure(e.message);
    }
  };
  function direct(which) {
    try {
      let x = JSON.parse($d("envelope").value),
        env = x.plan ? x : null,
        p = env ? env.plan : x;
      if (which === "D02") {
        let prompt = E.compile02(p);
        showResult(
          {
            prompt,
            validation: E.validate02(p),
            ...(env ? { envelope: env } : { plan: p }),
            prompt_sha256: E.sha(prompt),
          },
          "D02 · 独立编译",
        );
      } else {
        let r = E.compile03(x);
        showResult({ ...r, envelope: x, prompt_sha256: E.sha(r.prompt) }, "D03 · 独立编译");
      }
      status(which + " 编译通过；不改变D04基准。");
    } catch (e) {
      failure(e.message);
    }
  }
  $d("compile02").onclick = () => direct("D02");
  $d("compile03").onclick = () => direct("D03");
  $d("replayRun").onclick = () => {
    try {
      let r = E.replay($d("replay").value);
      showResult({ ...r, prompt: r.text }, "历史原文 · " + $d("replay").value);
      status("原文哈希通过 · " + r.kind);
    } catch (e) {
      failure(e.message);
    }
  };
  $d("copy").onclick = async () => {
    if (!$d("output").value) {
      status("没有可复制的输出。");
      return;
    }
    try {
      let ok = await copyText($d("output").value);
      status(ok ? "已复制完整提示词" : "复制未成功，请手动复制。");
    } catch (e) {
      status("复制未成功，请手动复制。");
    }
  };
  $d("txt").onclick = () => {
    if ($d("output").value) download("Atelier_D05_prompt.txt", $d("output").value);
  };
  $d("result").onclick = () => {
    if (display) download("Atelier_D05_result.json", J(display), "application/json");
  };
  $d("exportReq").onclick = () => {
    try {
      let r = JSON.parse($d("requestJSON").value);
      download("Atelier_D05_request.json", J(r), "application/json");
    } catch (e) {
      status("请求JSON无效。");
    }
  };
  $d("exportPlan").onclick = () => {
    try {
      let p = JSON.parse($d("envelope").value);
      download("Atelier_D05_plan.json", J(p), "application/json");
    } catch (e) {
      status("方案JSON无效。");
    }
  };
  function renderFavorites() {
    let st = state(),
      box = $d("favorites");
    box.replaceChildren(
      make(
        "p",
        "近期去重：" +
          st.recent.length +
          " / " +
          limit +
          "；导演收藏：" +
          st.favorites.length +
          " / " +
          limit,
      ),
    );
    for (let [i, f] of st.favorites.entries()) {
      let row = make("div");
      row.className = "d05-record";
      row.append(make("span", f.label));
      let actions = make("div");
      for (let [label, fn] of [
        [
          "恢复",
          () => {
            try {
              let r = f.path?.startsWith("D02")
                ? { prompt: E.compile02(f.envelope.plan), validation: E.validate02(f.envelope.plan) }
                : E.compile03(f.envelope);
              baseline = clone(f.envelope);
              last = {
                ...r,
                envelope: baseline,
                fingerprint: E.fingerprint(baseline),
                candidate: f.candidate,
                seed: f.seed,
              };
              st.last = { ...f, prompt_sha256: E.sha(r.prompt) };
              saveState();
              refreshLocks();
              showResult(last, (f.path?.startsWith("D02") ? "D02" : "D03") + " · 收藏恢复");
              status("已恢复导演收藏和锁定。");
            } catch (e) {
              failure(e.message);
            }
          },
        ],
        [
          "删除",
          () => {
            st.favorites.splice(i, 1);
            saveState();
            renderFavorites();
          },
        ],
      ]) {
        let b = make("button", label);
        b.onclick = fn;
        actions.append(b);
      }
      row.append(actions);
      box.append(row);
    }
  }
  $d("favorite").onclick = () => {
    if (!display?.envelope || !display.prompt) {
      status("请先生成或编译可校验的完整导演方案。历史原文可单独下载。");
      return;
    }
    try {
      let env = display.envelope;
      let validation = E.validate(env);
      if (validation.errors.length) throw Error("完整导演方案未通过D03校验；只能下载当前D02提示词。");
      let fp = E.fingerprint(env);
      let st = state();
      if (
        st.favorites.some(
          (x) =>
            x.fingerprint === fp &&
            Boolean(x.path?.startsWith("D02")) === Boolean($d("path").textContent.startsWith("D02")),
        )
      ) {
        status("该结构已收藏。");
        return;
      }
      if (st.favorites.length >= limit) {
        status("收藏已满，请先删除一条。");
        return;
      }
      st.favorites.unshift({
        label: env.plan.scene.place + " · " + env.plan.event,
        envelope: clone(env),
        fingerprint: fp,
        seed: display.seed || "",
        candidate: display.candidate || null,
        path: $d("path").textContent,
        prompt_sha256: E.sha(display.prompt),
      });
      saveState();
      renderFavorites();
      status("已收藏导演方案及锁定。");
    } catch (e) {
      failure(e.message);
    }
  };
  $d("clearRecent").onclick = () => {
    state().recent = [];
    saveState();
    renderFavorites();
    status("已清除近期去重，不影响收藏。");
  };
  $d("exportOwn").onclick = () =>
    download("Atelier_D05_Director_Backup.json", J(state()), "application/json");
  $d("importOwn").onclick = () => $d("file").click();
  $d("file").onchange = async () => {
    try {
      let f = $d("file").files[0];
      if (!f) return;
      let v = JSON.parse(await f.text());
      if (!validState(v)) throw Error("备份结构或方案校验失败");
      if (AtelierI18n.confirm("导入只覆盖高级导演数据，保留原工坊数据。继续？")) {
        s._d05 = v;
        saveState();
        loadState();
        status("导演备份导入完成。");
      }
    } catch (e) {
      failure(e.message);
    } finally {
      $d("file").value = "";
    }
  };
  function loadState() {
    let st = state();
    restoreSettings(st.settings || {});
    baseline = st.last ? clone(st.last.envelope) : null;
    last = null;
    display = null;
    sourceRequest = null;
    $d("output").value = "";
    $d("summary").textContent = "";
    $d("report").textContent = "";
    $d("envelope").value = "";
    $d("requestJSON").value = "";
    $d("path").textContent = "";
    refreshLocks();
    renderFavorites();
    if (baseline) {
      try {
        let r = st.last.path?.startsWith("D02")
          ? { prompt: E.compile02(baseline.plan), validation: E.validate02(baseline.plan) }
          : E.compile03(baseline);
        last = {
          ...r,
          envelope: baseline,
          candidate: st.last.candidate,
          seed: st.last.seed,
          fingerprint: st.last.fingerprint,
          prompt_sha256: E.sha(r.prompt),
        };
        showResult(last, (st.last.path?.startsWith("D02") ? "D02" : "D03") + " · 上次方案恢复");
        if (st.last.request) $d("requestJSON").value = J(st.last.request);
        status("已恢复上次方案；静态通过，未生图验收。");
      } catch (e) {
        failure(e.message);
      }
    } else status("请选择场景、角色或直接抽卡。");
  }
  function open() {
    loadState();
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  launch.onclick = inline.onclick = open;
  $d("close").onclick = () => {
    state().settings = readSettings();
    saveState();
    if (dialog.close) dialog.close();
    else dialog.removeAttribute("open");
  };
  dialog.addEventListener("cancel", () => {
    state().settings = readSettings();
    saveState();
  });
  // Preserve original state shape, existing upgrade and backup handler. New data resides in s._d05 only.
  window.AtelierD05UI = Object.freeze({ open, loadState });
})();
