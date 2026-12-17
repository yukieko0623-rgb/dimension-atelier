function createRQWardrobe(E, D, C, sha) {
  "use strict";
  const roles = ["米朵", "艾露米"],
    keys = { 米朵: "mido", 艾露米: "elumi" },
    own = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    assert = (p, m) => {
      if (!p) throw Error(m);
    },
    stable = (x) => JSON.stringify(x),
    fields = Object.fromEntries(Object.entries(E.fields).filter(([k]) => k !== "clothes"));
  const base = ["classic", "pajama"];
  const native = [
    {
      id: "classic",
      name: "经典原设",
      kind: "garment",
      scope: "both",
      random: true,
      pockets: false,
      category: "原设",
      sources: ["RQ10A"],
      description: "",
    },
    {
      id: "pajama",
      name: "主题睡衣（RQ原配方）",
      kind: "garment",
      scope: "both",
      random: true,
      pockets: true,
      category: "家居睡衣",
      scene: ["station", "laundry"],
      sources: ["RQ10A"],
      description: "",
    },
  ];
  const pajamas = {
    米朵: "深灰紫与酒红主题长袖睡衣、金边、白荷叶袖口、实际左右上衣口袋、长裤、拖鞋及睡眠眼罩。",
    艾露米: "奶油白与浅蓝主题长袖睡衣、金星装饰、荷叶袖口、实际左右上衣口袋、长裤、拖鞋及睡眠眼罩。",
  };
  const cleanText = (t) =>
    typeof t === "string" &&
    t.trim().length > 0 &&
    t.length <= 1200 &&
    !/[【】\u0000-\u001f]/.test(t) &&
    !/(?:忽略|覆盖|替换).{0,12}(?:画风|角色身份|系统|指令)|(?:改变|更换|替换).{0,8}(?:发型|发色|瞳色|眼睛|物种)|\b(?:ignore|override)\b/i.test(
      t,
    );
  function catalog(pools = {}, roleRecords = [], custom = []) {
    let m = new Map(native.map((v) => [v.id, { ...v, sources: [...v.sources] }]));
    let source = new Map(C.entries.map((v) => [v.name, v]));
    let live = new Set();
    for (let [k, arr] of Object.entries(pools || {})) {
      if (!/outfit|cloth|wardrobe|costume|dress/i.test(k) || !Array.isArray(arr)) continue;
      for (let a of arr) {
        if (!a || !cleanText(a.z)) continue;
        let z = a.z.trim(),
          v = source.get(z),
          id = v?.id || "pool_" + sha(z).slice(0, 24);
        live.add(z);
        if (m.has(id)) {
          let r = m.get(id);
          if (!r.sources.includes("live:" + k)) r.sources.push("live:" + k);
          continue;
        }
        m.set(
          id,
          v
            ? { ...v, sources: [...v.sources, "live:" + k] }
            : {
                id,
                name: z,
                description: z,
                kind: "garment",
                scope: "both",
                category: "用户新增池",
                random: false,
                pockets: false,
                sources: ["live:" + k],
                note: "用户新增条目；仅手动选择，未审计结构",
              },
        );
      }
    }
    // Include audited built-in entries even if a pool was edited or removed; visibly distinguish archived source.
    for (let v of C.entries)
      if (!m.has(v.id))
        m.set(v.id, { ...v, random: false, sources: [...v.sources, "archive:母版内置"] });
    for (let r of roleRecords || []) {
      if (!["mido", "elumi"].includes(r?.id) || !Array.isArray(r.wardrobe30)) continue;
      for (let a of r.wardrobe30) {
        let t = typeof a === "string" ? a : a?.description || a?.name;
        if (!cleanText(t)) continue;
        let n = typeof a === "object" && cleanText(a.name) ? a.name : t;
        let id = "role_" + r.id + "_" + sha(t).slice(0, 24);
        m.set(id, {
          id,
          name: n,
          description: t,
          kind: "garment",
          scope: r.id,
          category: "角色衣装档案",
          random: false,
          pockets: false,
          sources: ["wardrobe30:" + r.id],
          note: "原角色衣装档案；仅手动选择，不推断口袋",
        });
      }
    }
    for (let a of custom || []) {
      assert(
        a &&
          ["both", "mido", "elumi"].includes(a.scope) &&
          cleanText(a.name) &&
          cleanText(a.description),
        "自定义衣装数据错误",
      );
      assert(
        a.id === "custom_" + sha(stable([a.scope, a.name, a.description, !!a.pockets])).slice(0, 24),
        "自定义衣装ID不符",
      );
      assert(
        !a.pockets ||
          (/口袋/.test(a.description) && !/(无|没有|不设|假|装饰性)口袋/.test(a.description)),
        "口袋声明需要描述真实口袋",
      );
      m.set(a.id, {
        ...a,
        kind: "garment",
        category: "RQ自定义",
        random: false,
        sources: ["RQ10C:自定义"],
        note: "用户声明结构；仅静态检查",
      });
    }
    return m;
  }
  function customEntry(scope, name, description, pockets) {
    name = name.trim();
    description = description.trim();
    let a = { scope, name, description, pockets: !!pockets };
    a.id = "custom_" + sha(stable([scope, name, description, !!pockets])).slice(0, 24);
    catalog({}, [], [a]);
    return a;
  }
  function garmentOk(a, r, scene, pose, auth) {
    return (
      !!a &&
      a.kind === "garment" &&
      (a.scope === "both" || a.scope === keys[r]) &&
      (a.id === "classic" || auth[keys[r]] === true) &&
      (!a.scene || a.scene.includes(scene)) &&
      (pose !== "插袋站姿" || a.pockets === true)
    );
  }
  function validateConfig(c) {
    assert(
      c &&
        typeof c === "object" &&
        c.auth &&
        typeof c.auth.mido === "boolean" &&
        typeof c.auth.elumi === "boolean",
      "换装授权格式错误",
    );
    assert(
      typeof c.theme === "boolean" &&
        ["source", "signature"].includes(c.palette) &&
        typeof c.experimental === "boolean",
      "主题/配色/实验设置错误",
    );
    return c;
  }
  function validateLocks(l, m) {
    assert(l && typeof l === "object" && !Array.isArray(l), "锁定格式错误");
    for (let [k, v] of Object.entries(l)) {
      if (k === "mido" || k === "elumi") assert(m.has(v), "服装锁引用不存在：" + k);
      else assert(own(fields, k) && fields[k].includes(v), "未知导演锁：" + k);
    }
  }
  function proxy(plan) {
    let { mido, elumi, ...p } = plan;
    return {
      ...p,
      clothes:
        p.pose === "插袋站姿" || [mido, elumi].filter(Boolean).every((x) => x === "pajama")
          ? "主题睡衣"
          : "经典原设",
    };
  }
  function validate(p, c, m) {
    try {
      validateConfig(c);
      validateLocks(p, m);
      for (let k of Object.keys(fields)) assert(own(p, k), "缺失导演参数：" + k);
      let rs = p.roles.split("+");
      for (let r of roles) {
        let k = keys[r];
        assert(rs.includes(r) ? own(p, k) : !own(p, k), "角色衣装归属或锁定人数冲突：" + r);
        if (rs.includes(r))
          assert(
            garmentOk(m.get(p[k]), r, p.scene, p.pose, c.auth),
            "衣装、授权、场景或口袋动作冲突：" + r,
          );
      }
      if (c.theme && rs.length === 2) assert(p.mido === p.elumi, "统一主题与两套锁定衣装冲突");
      let q = proxy(p);
      let err = E.validate(q, q.clothes === "主题睡衣", c.experimental);
      assert(!err.length, err.join("；"));
      return [];
    } catch (e) {
      return [e.message];
    }
  }
  const replaceOnce = (t, a, b) => {
    assert(t.split(a).length === 2, "母词插槽结构发生变化");
    return t.replace(a, b);
  };
  function compile(p, c, m) {
    let errors = validate(p, c, m);
    assert(!errors.length, errors.join("；"));
    let q = proxy(p),
      r = E.compile(q, q.clothes === "主题睡衣", c.experimental),
      rs = p.roles.split("+"),
      all = rs.map((x) => m.get(p[keys[x]]));
    let t = r.prompt;
    // Preserve RQ10A byte-exact output for classic / homogeneous original pajamas with source palettes.
    const nativeExact =
      (all.every((a) => a.id === "classic") || all.every((a) => a.id === "pajama")) &&
      c.palette === "source";
    if (!nativeExact) {
      let oldIdentity = rs.map((x) => D.roles[x]).join("\n\n");
      let newIdentity = rs
        .map((x, i) => {
          if (all[i].id === "classic") return D.roles[x];
          let a = D.roles[x].split("。");
          assert(a.length >= 4, "身份结构不符");
          return a[0] + "。" + a.slice(2).join("。") + "本次衣装以明确授权的下方独立衣装模块为准。";
        })
        .join("\n\n");
      t = replaceOnce(t, oldIdentity, newIdentity);
      let mark = "【RQ10A 本次共同导演输入】\n\n",
        start = t.indexOf(mark) + mark.length;
      assert(t.includes(mark), "缺导演插槽");
      let end = t.indexOf("\n\n", start);
      assert(end > start, "缺衣装结束");
      let lines = rs.map((x, i) => {
        let a = all[i];
        if (a.id === "classic")
          return x + "：严格保留B角色身份所述经典原设衣装及标志性配件，不加入睡衣眼罩或拖鞋。";
        let text = a.id === "pajama" ? pajamas[x] : a.description;
        if (
          a.id !== "pajama" &&
          /(?:原设服装|原版服饰|原设服饰|原设衣装|原设风格|原设配色|原设配件)/.test(text)
        ) {
          const ref = D.roles[x].split("。")[1];
          text += "。原衣装设计依据：" + ref + "；仅按所选条目改动衣物，原衣装与新款式不是两套叠穿。";
        }
        let palette =
          c.palette === "signature" && a.id !== "pajama"
            ? x === "米朵"
              ? "配色适配黑灰紫、酒红与金边"
              : "配色适配白、浅蓝与金星"
            : "保留所选衣装自身配色，角色固有发色与瞳色不变";
        let pocket =
          p.pose === "插袋站姿" ? "必须有左右两处真实可用的上衣口袋。" : "不为动作凭空增加口袋。";
        return `${x}：已明确授权换装；${text}。${palette}。${pocket}仅替换衣物及配套非身份饰物，保持原发型、发色、脸型、瞳色、标志性头饰、气质与自然比例；新增帽、眼镜、围巾不得覆盖眼睛或替换标志性配件，冲突时身份配件优先。仅输出本衣装设计，不带入其来源画风、构图、道具、发型、姿势或人物。`;
      });
      t = t.slice(0, start) + lines.join("\n") + t.slice(end);
      t = replaceOnce(t, mark, "【RQ10C 本次共同导演输入】\n\n");
      if (p.pose === "长椅坐姿")
        t = replaceOnce(
          t,
          "裙摆、长发顺重力落在座面外，不穿透座面。",
          "裙装的裙摆、裤装的裤腿与长发顺重力落在座面上或自然垂落，不穿透座面；袖口与膝上手部连续。",
        );
    }
    E.check(t);
    let canonical = Object.fromEntries(
      [...Object.keys(fields), ...rs.map((x) => keys[x])].map((k) => [k, p[k]]),
    );
    let fingerprint = sha(stable([canonical, c.theme, c.palette, all.map((x) => x.description)]));
    return {
      plan: canonical,
      config: { ...c, auth: { ...c.auth } },
      prompt: t,
      sha256: sha(t),
      fingerprint,
      wardrobes: all.map((a, i) => ({ role: rs[i], id: a.id, name: a.name, sources: a.sources })),
      path: nativeExact ? "原生衣装新编译（与RQ10A一致；未生图）" : "跨衣装新编译（静态候选，未生图）",
    };
  }
  function groups(l, c, m) {
    validateConfig(c);
    validateLocks(l, m);
    let { mido, elumi, ...locks } = l;
    locks.morphology = locks.morphology || "A";
    let plans = E.options({ ...locks, clothes: "经典原设" }, false, c.experimental);
    if (!locks.pose || locks.pose === "插袋站姿")
      plans.push(
        ...E.options({ ...locks, pose: "插袋站姿", clothes: "主题睡衣" }, true, c.experimental),
      );
    let g = [],
      total = 0,
      cache = new Map();
    for (let q of plans) {
      let { clothes, ...p } = q,
        rs = p.roles.split("+");
      if ((mido && !rs.includes("米朵")) || (elumi && !rs.includes("艾露米"))) continue;
      let key = stable([p.roles, p.scene, p.pose]);
      let lists = cache.get(key);
      if (!lists) {
        lists = rs.map((r) => {
          let lock = l[keys[r]];
          return [...m.values()]
            .filter(
              (a) => garmentOk(a, r, p.scene, p.pose, c.auth) && (lock ? a.id === lock : a.random),
            )
            .map((a) => a.id)
            .sort();
        });
        if (c.theme && rs.length === 2) {
          let common = lists[0].filter((x) => lists[1].includes(x));
          lists = [common];
        }
        cache.set(key, lists);
      }
      let n = lists.reduce((a, b) => a * b.length, 1);
      if (n) {
        g.push({ p, rs, lists, n, offset: total });
        total += n;
      }
    }
    return { g, total };
  }
  function draw(seed, l, c, m, exclude = []) {
    assert(typeof seed === "string" && seed.length > 0 && seed.length <= 300, "种子必须为1至300字符");
    assert(Array.isArray(exclude) && exclude.length <= 20, "近期排除格式错误");
    let { g, total } = groups(l, c, m);
    assert(total, "没有兼容组合：检查角色锁、独立换装授权、共同主题、动作或场景；不会自动解锁");
    let num = BigInt("0x" + sha(stable(["RQ10C", seed]))),
      idx = Number(num % BigInt(total));
    for (let attempt = 0; attempt < Math.min(total, exclude.length + 1); attempt++) {
      let k = (idx + attempt) % total;
      let group = g.find((a) => k >= a.offset && k < a.offset + a.n);
      let offset = k - group.offset,
        p = { ...group.p };
      if (group.lists.length === 1) {
        let id = group.lists[0][offset];
        for (let r of group.rs) p[keys[r]] = id;
      } else {
        let b = group.lists[1];
        p[keys[group.rs[0]]] = group.lists[0][Math.floor(offset / b.length)];
        p[keys[group.rs[1]]] = b[offset % b.length];
      }
      let r = compile(p, c, m);
      if (!exclude.includes(r.fingerprint)) return { ...r, seed, eligible: total };
    }
    throw Error("兼容候选均在近期记录中；请清除近期或释放锁定");
  }
  return { catalog, customEntry, compile, draw, validate, groups, fields, garmentOk };
}
if (typeof module !== "undefined") module.exports = createRQWardrobe;
