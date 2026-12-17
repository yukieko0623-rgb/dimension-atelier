/* D05 browser port. No dependencies or network. D04 sources remain archived. */
(() => {
  "use strict";
  const data = JSON.parse(document.getElementById("d05-data").textContent),
    C = data.core,
    R = data.rules,
    CAT = data.catalog;
  const cp = (x) => JSON.parse(JSON.stringify(x)),
    own = (x, k) => Object.prototype.hasOwnProperty.call(x, k),
    keys = Object.keys,
    eq = (a, b) => canonical(a) === canonical(b),
    uniq = (x) => [...new Set(x)],
    subset = (a, b) => a.every((x) => b.includes(x)),
    intersection = (a, b) => a.filter((x) => b.includes(x)),
    by = (a, k) => Object.fromEntries(a.map((x) => [x[k], x])),
    overlap = (a, b) => a === b || a.startsWith(b + ".") || b.startsWith(a + ".");
  function canonical(x) {
    if (x === null || typeof x !== "object") return JSON.stringify(x);
    if (Array.isArray(x)) return "[" + x.map(canonical).join(",") + "]";
    return (
      "{" +
      keys(x)
        .sort()
        .map((k) => JSON.stringify(k) + ":" + canonical(x[k]))
        .join(",") +
      "}"
    );
  }
  // SHA-256, synchronous, UTF-8, suitable for file:// and offline browsers.
  function sha(s) {
    const b = new TextEncoder().encode(s),
      n = b.length,
      len = Math.ceil((n + 9) / 64) * 64,
      buf = new Uint8Array(len);
    buf.set(b);
    buf[n] = 128;
    const dv = new DataView(buf.buffer);
    dv.setUint32(len - 8, Math.floor(n / 0x20000000));
    dv.setUint32(len - 4, (n * 8) >>> 0);
    let H = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
    ];
    const K = [
        0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
        0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
        0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
        0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
        0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
        0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
        0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
        0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
      ],
      rr = (v, x) => (v >>> x) | (v << (32 - x)),
      w = new Uint32Array(64);
    for (let off = 0; off < len; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + 4 * i);
      for (let i = 16; i < 64; i++) {
        let a = w[i - 15],
          b = w[i - 2];
        w[i] =
          (w[i - 16] +
            (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) +
            w[i - 7] +
            (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10))) >>>
          0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        let t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0,
          t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
      }
      H = H.map((v, i) => (v + [a, b, c, d, e, f, g, h][i]) >>> 0);
    }
    return H.map((v) => v.toString(16).padStart(8, "0")).join("");
  }
  const digest = (x) => sha(canonical(x));
  function get(o, p) {
    if (typeof p !== "string" || !p) throw Error("空路径");
    for (const k of p.split(".")) {
      if (
        !k ||
        ["__proto__", "prototype", "constructor"].includes(k) ||
        o === null ||
        typeof o !== "object" ||
        (Array.isArray(o) && !/^(0|[1-9]\d*)$/.test(k)) ||
        !own(o, k)
      )
        throw Error("无效路径：" + p);
      o = o[k];
    }
    return o;
  }
  function put(o, p, v) {
    get(o, p);
    const i = p.lastIndexOf(".");
    get(o, p.slice(0, i))[p.slice(i + 1)] = cp(v);
  }
  function schema(v, s, p = "", out = []) {
    const add = (m) => out.push({ rule: "SCHEMA", path: p, message: m });
    if (s.anyOf && !s.anyOf.some((t) => schema(v, t, p, []).length === 0)) {
      add("不符合任一结构");
      return out;
    }
    if (own(s, "const") && !eq(v, s.const)) add("固定值不符");
    if (s.enum && !s.enum.some((x) => eq(v, x))) add("不在允许枚举内");
    let t = Array.isArray(v) ? "array" : v === null ? "null" : typeof v;
    if (s.type && ![s.type].flat().some((x) => x === t || (x === "integer" && Number.isInteger(v)))) {
      add("类型应为 " + s.type);
      return out;
    }
    if (t === "number") {
      if (!Number.isFinite(v)) add("非有限数值");
      if (own(s, "minimum") && v < s.minimum) add("小于最小值");
      if (own(s, "maximum") && v > s.maximum) add("大于最大值");
      if (own(s, "exclusiveMinimum") && v <= s.exclusiveMinimum) add("不大于下限");
      if (own(s, "exclusiveMaximum") && v >= s.exclusiveMaximum) add("不小于上限");
    }
    if (t === "string") {
      let n = [...v].length;
      if (s.minLength !== undefined && n < s.minLength) add("字符串过短");
      if (s.maxLength !== undefined && n > s.maxLength) add("字符串过长");
      if (s.pattern && !new RegExp(s.pattern).test(v)) add("格式不符");
    }
    if (t === "array") {
      if (s.minItems !== undefined && v.length < s.minItems) add("数组过短");
      if (s.maxItems !== undefined && v.length > s.maxItems) add("数组过长");
      if (s.uniqueItems && uniq(v.map(canonical)).length !== v.length) add("数组重复");
      if (s.items) v.forEach((x, i) => schema(x, s.items, p + "." + i, out));
    }
    if (t === "object") {
      for (let k of s.required || []) if (!own(v, k)) add("缺字段 " + k);
      for (let k of keys(v)) {
        if (["__proto__", "constructor", "prototype"].includes(k)) {
          add("非法键");
          continue;
        }
        if (s.properties && own(s.properties, k)) schema(v[k], s.properties[k], p + "." + k, out);
        else if (s.additionalProperties === false) add("未知字段 " + k);
        else if (typeof s.additionalProperties === "object")
          schema(v[k], s.additionalProperties, p + "." + k, out);
      }
    }
    return out;
  }
  function verify() {
    if (
      digest(C.style.core_modules) !== C.style.core_sha256 ||
      C.style.core_sha256 !== data.expectedCore ||
      Object.values(C.style.core_modules).some((m) => !m.locked)
    )
      throw Error("固定画风DNA哈希不符");
  }
  function validate02(p) {
    let errors = schema(p, data.planSchema),
      warnings = [];
    const err = (m) => errors.push({ rule: "D02", message: m, path: "" }),
      warn = (m) => warnings.push({ rule: "D02", message: m, path: "" });
    if (errors.length) return { errors, warnings };
    try {
      verify();
    } catch (e) {
      err(e.message);
    }
    const O = by(p.objects, "id"),
      A = by(p.actors, "id"),
      users = {};
    if (keys(O).length !== p.objects.length || keys(A).length !== p.actors.length || !p.actors.length)
      err("重复ID或无角色");
    for (const a of p.actors) {
      let role = C.roles[a.role_id];
      if (!role) {
        err("未知角色");
        continue;
      }
      if (a.costume !== "classic") err("仅支持经典服装");
      if (a.temperament !== null && !own(role.temperament_locks, a.temperament)) err("未知角色气质锁");
      if (!eq(a.hands.map((h) => h.side).sort(), ["left", "right"])) err("须有独立左右手");
      if (!a.support.length || a.support.some((x) => O[x]?.kind !== "support")) err("支撑对象无效");
      for (const h of a.hands) {
        let t = h.target;
        if (t && !own(O, t) && !t.startsWith("self:")) err("接触目标不存在 " + t);
        if (
          t.startsWith("self:") &&
          ![
            "left_knee",
            "right_knee",
            "left_thigh",
            "right_thigh",
            "left_skirt",
            "right_skirt",
            "hair",
          ].includes(t.slice(5))
        )
          err("未知身体接触目标");
        if (["rest", "touch", "hold"].includes(h.action) && (!t || h.contact === "none"))
          err("接触动作缺目标");
        if (h.action === "free" && (t || h.contact !== "none")) err("自由动作与接触冲突");
        if (h.action === "hold" && own(O, t)) {
          if (O[t].kind !== "prop") err("握持对象非道具");
          (users[t] ||= new Set()).add(a.id);
        }
      }
      if (a.gaze.startsWith("actor:") && !own(A, a.gaze.slice(6))) err("视线对象不存在");
      const m = a.motion_phase;
      if (m?.kind === "walk") {
        if (
          m.support_leg === m.swing_leg ||
          m.support_foot !== "full_contact" ||
          m.swing_foot !== "forward_low_clearance" ||
          !subset(["feet", "ground"], p.camera.visible)
        )
          err("步态或镜头冲突");
        if (p.risk_policy === "stable") err("稳定优先不接受实验步态");
        warn("动态人体与手部需视觉复核");
      }
    }
    if (Object.values(users).some((x) => x.size > 1)) err("多人共同握持未实现");
    if (p.actors.length > 1) warn("多人视线遮挡需复核");
    let lights = [p.lighting.primary, ...p.lighting.secondary];
    if (uniq(lights.map((l) => l.id)).length !== lights.length) err("光源ID重复");
    for (let l of lights) {
      if (O[l.object_id]?.kind !== "light") err("光源对象无效");
      if (l.occluders.some((x) => O[x]?.kind !== "occluder")) err("遮挡对象无效");
    }
    if (
      p.lighting.primary.relative_strength !== "dominant" ||
      p.lighting.secondary.some((x) => x.relative_strength === "dominant")
    )
      err("主光贡献冲突");
    if (
      p.lighting.dappled &&
      !lights.some((l) => l.occluders.some((x) => ["foliage", "perforated"].includes(O[x]?.material)))
    )
      err("斑驳光缺实际遮挡物");
    for (let l of p.locks)
      try {
        get(p, l);
      } catch (e) {
        err(e.message);
      }
    if (!p.camera.visible.includes("hands")) warn("手部非完整可见");
    if (!p.camera.visible.includes("feet")) warn("足部不可严格验收");
    if (p.reference_required) err("要求纯文字独立复现");
    return { errors, warnings };
  }
  function validate(env) {
    let errors = schema(env, data.envelopeSchema),
      warnings = [],
      actor_risk = {};
    const err = (rule, message, path = "") => errors.push({ rule, message, path }),
      warn = (rule, message, path = "") => warnings.push({ rule, message, path }),
      result = () => ({
        status: errors.length ? "rejected" : "static_pass_not_image_validated",
        errors,
        warnings,
        actor_risk,
        scope: "静态规则与粗略几何；无成图验证",
      });
    if (errors.length) return result();
    const p = env.plan,
      d = env.director,
      ph = d.photography,
      cam = d.camera,
      I = d.interaction,
      L = p.lighting,
      K = L.primary;
    let v = validate02(p);
    errors.push(...v.errors);
    warnings.push(...v.warnings);
    if (errors.length) return result();
    let O = by(p.objects, "id"),
      A = by(p.actors, "id"),
      X = by(d.actors, "actor_id"),
      N = by(d.anchors, "id");
    if (
      keys(X).length !== d.actors.length ||
      !eq(keys(X).sort(), keys(A).sort()) ||
      intersection(keys(O), keys(A)).length ||
      uniq(p.actors.map((a) => a.role_id)).length !== p.actors.length
    )
      err("E01", "角色重复或归属不匹配");
    if (keys(N).length !== d.anchors.length) err("A02", "锚点ID重复");
    if (errors.length) return result();
    let lp = R.light_profiles[ph.profile];
    if (!lp) {
      err("P01", "未知光源配置");
      return result();
    }
    if (
      !lp.d02_kinds.includes(K.kind) ||
      !lp.source_shapes.includes(ph.source_shape) ||
      !lp.dayparts.includes(ph.daypart) ||
      !lp.edges.includes(ph.edge)
    )
      err("P01", "主光类型/形态/时段/边缘不兼容");
    if (["distant_sun", "sky_dome"].includes(ph.source_shape) && ph.distance_m !== null)
      err("P01", "远距光源不可用近距参数");
    if (!["distant_sun", "sky_dome"].includes(ph.source_shape) && ph.distance_m === null)
      warn("P01", "光源距离未声明");
    if (ph.daypart === "night" && K.kind === "directional_sun") err("P01", "夜间不能使用直射太阳");
    const requiredMat = {
      aquarium_transmission: "glass_water",
      window_diffuse: "glass",
      overcast_sky: "sky",
    }[ph.profile];
    if (requiredMat && O[K.object_id].material !== requiredMat) err("P01", "主光关联材质错误");
    if (ph.profile === "sun_edge" && !K.occluders.length) err("P02", "建筑遮阴缺遮挡");
    if (ph.profile === "sun_canopy" && !K.occluders.some((x) => O[x].material === "foliage"))
      err("P02", "树冠缺叶片遮挡");
    if (ph.profile === "direct_window" && !K.occluders.some((x) => O[x].material === "perforated"))
      err("P02", "窗格缺遮挡");
    if (K.screen_direction === "front") warn("P04", "正面光暗面需复核");
    if (ph.fill === "scene_reflection_only" && L.secondary.length) err("P04", "仅反射模式与辅助光冲突");
    let E = by(ph.effect_sources, "effect");
    if (
      keys(E).length !== ph.effect_sources.length ||
      !eq(keys(E).sort(), uniq(ph.effects).sort()) ||
      Boolean(intersection(ph.effects, ["foliage_dapple", "frame_shadow"]).length) !== L.dappled
    )
      err("P02", "光效来源或斑驳声明冲突");
    for (let e of ph.effects) {
      let spec = R.effects[e],
        o = O[E[e]?.object_id];
      if (!lp.effects.includes(e) || !o || !spec) {
        err("P02", "光效不兼容或无来源");
        continue;
      }
      if (
        spec.requires_occluder &&
        (!K.occluders.includes(o.id) || o.material !== spec.requires_occluder)
      )
        err("P02", "光效缺主光遮挡");
      if (spec.requires_material && (o.material !== spec.requires_material || o.id !== K.object_id))
        err("P02", "水纹缺实际水体来源");
      if (spec.requires_material) warn("P02", "水纹光路需视觉复核");
    }
    if (
      I.shared_event !== p.event ||
      !eq(uniq(I.participants).sort(), keys(A).sort()) ||
      (p.actors.length === 1) !== (I.mode === "solo")
    )
      err("E01", "共同事件或参与角色冲突");
    if (p.actors.length > 1 && uniq(d.actors.map((a) => a.light_zone)).length === 1)
      warn("P03", "同受光区的个体差异需复核");
    let owners = by(I.prop_owners, "object_id");
    if (keys(owners).length !== I.prop_owners.length) err("E01", "道具归属重复");
    for (const o of I.prop_owners)
      if (O[o.object_id]?.kind !== "prop" || !own(A, o.actor_id)) err("E01", "道具或角色无效");
    if (I.mode === "response" && !d.actors.some((a) => a.responds_to)) err("E01", "缺回应对象");
    for (const a of d.actors)
      if (a.responds_to !== null && (!own(A, a.responds_to) || a.responds_to === a.actor_id))
        err("E01", "回应对象无效");
    if (
      (cam.require_complete_hands && !p.camera.visible.includes("hands")) ||
      (cam.require_complete_feet && !subset(["feet", "ground"], p.camera.visible)) ||
      (cam.shot === "full" && !subset(["head", "hands", "feet", "ground"], p.camera.visible)) ||
      (cam.shot === "close" && cam.require_complete_feet)
    )
      err("C01", "景别与可见性冲突");
    if (!cam.require_complete_feet) warn("C01", "足部不可严格验收");
    for (let an of d.anchors) {
      let t = an.target,
        o = O[t];
      if (an.owner !== null && !own(A, an.owner)) err("A02", "锚点角色不存在");
      if (an.kind === "body") {
        if (!t.startsWith("self:") || !own(A, an.owner)) err("A02", "身体锚点归属错误");
      } else if (!o) err("A02", "锚点物体不存在");
      else if (
        (an.kind === "prop" && o.kind !== "prop") ||
        (["floor", "seat", "surface"].includes(an.kind) && o.kind !== "support")
      )
        err("A01", "锚点类型错误");
      if (an.kind === "prop" && an.owner !== owners[t]?.actor_id) err("E01", "道具锚点归属不一致");
    }
    if (errors.length) return result();
    let counts = {};
    const count = (k) => (counts[k] = (counts[k] || 0) + 1);
    for (let a of p.actors) {
      let aid = a.id,
        ex = X[aid],
        pose = R.pose_profiles[ex.pose],
        view = R.camera_profiles[ex.view],
        m = a.motion_phase,
        H = by(a.hands, "side"),
        HX = by(ex.hands, "side");
      let risk = pose.risk;
      if (keys(HX).length !== 2 || !eq(keys(HX).sort(), keys(H).sort())) {
        err("A02", "独立左右手声明缺失");
        continue;
      }
      if (
        !subset(ex.occluders, K.occluders) ||
        (["sun_edge", "sun_canopy", "direct_window"].includes(ph.profile) &&
          ["shade", "edge"].includes(ex.light_zone) &&
          !ex.occluders.length) ||
        !lp.zones.includes(ex.light_zone) ||
        (["side", "edge", "open"].includes(ex.light_zone) && !ex.lit_parts.length) ||
        intersection(ex.lit_parts, ex.shadow_parts).length
      )
        err("P03", "角色受光及遮挡冲突");
      if (ex.light_zone === "shade" && ex.lit_parts.length) warn("P03", "核对遮阴角色反射受光");
      if ((ex.pose === "walking") !== Boolean(m)) err("A04", "动作模板与步态冲突");
      let parts = by(ex.support_contacts, "body_part");
      if (keys(parts).length !== ex.support_contacts.length) err("A01", "重复支撑部位");
      if (Object.values(parts).some((x) => !own(N, x.anchor))) {
        err("A01", "支撑锚点不存在");
        continue;
      }
      if (
        !subset(
          pose.required_support,
          Object.values(parts).map((x) => N[x.anchor].kind),
        )
      )
        err("A01", "姿态缺承托面");
      for (let [part, x] of Object.entries(parts)) {
        let an = N[x.anchor];
        count(an.id);
        if (
          !a.support.includes(an.target) ||
          ![null, aid].includes(an.owner) ||
          an.kind !== (part === "pelvis" ? "seat" : "floor") ||
          an.position[1] > ex.center[1]
        )
          err("A01", "身体支撑或归属冲突");
      }
      let expected =
        ex.pose === "seated"
          ? ["pelvis", "left_foot", "right_foot"]
          : ex.pose !== "walking"
            ? ["left_foot", "right_foot"]
            : m
              ? [m.support_leg + "_foot"]
              : [];
      if (!eq(keys(parts).sort(), expected.sort())) err("A04", "承重腿与支撑部位不匹配");
      let feet = Object.entries(parts)
        .filter(([k]) => k.endsWith("foot"))
        .map(([, x]) => N[x.anchor].position);
      if (
        feet.length &&
        [0, 2].some(
          (i) => Math.abs(ex.center[i] - feet.reduce((s, x) => s + x[i], 0) / feet.length) > 0.5,
        )
      )
        warn("A01", "重心需人工复核");
      if (
        feet.length === 2 &&
        Math.abs(feet[0][1] - feet[1][1]) > R.coordinate_contract.floor_tolerance_m
      )
        err("A01", "双脚高度不一致");
      if (ex.pose === "walking" && m && parts[m.support_leg + "_foot"]) {
        let foot = N[parts[m.support_leg + "_foot"].anchor].position,
          swing = ex.swing_foot_point,
          t = ex.travel_direction_xz;
        if (!swing || !t || Math.hypot(...t) < 0.001) err("A04", "步态缺前进向量");
        else {
          let h = swing[1] - foot[1],
            along = ((swing[0] - foot[0]) * t[0] + (swing[2] - foot[2]) * t[1]) / Math.hypot(...t);
          if (h < 0.005 || h > 0.18 || along <= 0.02) err("A04", "摆动脚高度或方向不符");
        }
      } else if (ex.swing_foot_point !== null || ex.travel_direction_xz !== null)
        err("A04", "非步行保留步态字段");
      if (ex.pose === "walking" && cam.shot !== "full") err("C01", "步态须全身");
      for (let [side, h] of Object.entries(H)) {
        let x = HX[side],
          ar = R.action_profiles[h.action],
          an = N[x.anchor],
          natural = view.map === "normal" ? (side === "left" ? "right" : "left") : side;
        risk = Math.max(risk, ar.risk);
        if (
          !ar.contacts.includes(h.contact) ||
          (h.contact === "light_support" && an && !["seat", "surface", "floor"].includes(an.kind))
        )
          err("A02", "动作接触类型冲突");
        let dx = x.shoulder[0] - ex.center[0];
        if (
          view.map !== "ambiguous" &&
          (Math.abs(dx) <= 0.04 || (dx > 0 ? "right" : "left") !== natural)
        )
          err("C01", "肩部解剖侧与镜头冲突");
        if (h.action === "free") {
          if (x.anchor !== null) err("A02", "自由手绑定接触");
          if (x.palm !== "relaxed") warn("A02", "自由手掌朝向待复核");
          if (ex.pose === "walking") {
            risk = 3;
            warn("A02", "步行自由摆手已知风险");
          }
          continue;
        }
        if (!an) {
          err("A02", "接触手缺锚点");
          continue;
        }
        count(an.id);
        let k = ["seat", "surface", "floor"].includes(an.kind) ? "surface" : an.kind;
        if (!ar.targets.includes(k) || an.target !== h.target || ![null, aid].includes(an.owner))
          err("A02", "接触目标类型或归属冲突");
        if (
          h.action === "hold" &&
          (owners[h.target]?.actor_id !== aid ||
            x.palm !== "around_handle" ||
            !["neutral", "natural_grip"].includes(x.wrist))
        )
          err("A02", "握持掌腕/归属冲突");
        if (["rest", "touch"].includes(h.action) && x.palm === "around_handle")
          err("A02", "轻触不能握持");
        let dist = Math.hypot(...x.shoulder.map((v, i) => v - an.position[i]));
        if (dist > x.max_reach_m + R.coordinate_contract.reach_tolerance_m)
          err("A03", "手部目标超出声明触及范围");
        dx = an.position[0] - ex.center[0];
        let projected =
          Math.abs(dx) <= R.coordinate_contract.center_tolerance_m
            ? "center"
            : dx > 0
              ? "right"
              : "left";
        if (
          projected !== h.screen_side ||
          (view.map !== "ambiguous" && ![natural, "center"].includes(projected) && !x.cross_body)
        )
          err("C01", "手部投影或跨身声明冲突");
        if (view.map === "ambiguous") warn("C01", "侧面透视需人工复核");
        if (x.cross_body) {
          risk = Math.max(risk, 2);
          warn("A03", "跨身碰撞未求解");
        }
      }
      if (HX.left.anchor && HX.left.anchor === HX.right.anchor) err("A02", "双手同一锚点");
      if (ex.pose === "walking") {
        risk = 3;
        warn("A04", "实验性步态；未求解真实质心");
      }
      actor_risk[aid] = risk;
      if (risk > R.risk_policies[p.risk_policy].max) err("A04", "超过风险策略");
      else if (risk >= 3) warn("A04", "实验性动态风险");
    }
    for (let [k, n] of Object.entries(counts))
      if (n > N[k].contact_capacity) err("A02", "锚点容量超限");
    let ov = by(d.material_overrides, "object_id");
    if (keys(ov).length !== d.material_overrides.length) err("M01", "材质覆盖重复");
    for (let [k, x] of Object.entries(ov))
      if (!own(O, k) || (own(R.material_profiles, O[k].material) && x.profile !== O[k].material))
        err("M01", "材质覆盖冲突");
    for (let o of p.objects)
      if (!own(R.material_profiles, o.material) && !own(ov, o.id)) warn("M01", "未登记材质");
    for (let l of [...d.locks, ...p.locks.map((x) => "plan." + x)])
      try {
        get(env, l);
      } catch (e) {
        err("L01", e.message);
      }
    warn("V01", "仅结构化检查，实际光照、人体、自然语言需人工审阅");
    return result();
  }
  function ensure(r) {
    if (r.errors.length) throw Error(r.errors.map((x) => x.rule + " " + x.message).join("；"));
    return r;
  }
  const sec = (t, a) => "【" + t + "】\n\n" + a.join("\n\n");
  function compile02(p) {
    ensure(validate02(p));
    const pairs = p.actors.map((a) => [a, C.roles[a.role_id]]),
      rt = (k) => pairs.map(([a, r]) => r.name + "：" + r[k]).join("\n"),
      L = p.lighting,
      K = L.primary,
      O = by(p.objects, "id"),
      names = Object.fromEntries(pairs.map(([a, r]) => [a.id, r.name])),
      desc = (t) =>
        t.startsWith("self:")
          ? {
              left_knee: "自身左膝",
              right_knee: "自身右膝",
              left_thigh: "自身左大腿",
              right_thigh: "自身右大腿",
              left_skirt: "自身左侧裙摆",
              right_skirt: "自身右侧裙摆",
              hair: "自身头发",
            }[t.slice(5)]
          : t.startsWith("actor:")
            ? names[t.slice(6)]
            : (O[t]?.name ?? t),
      dl = (l) =>
        [
          O[l.object_id].name,
          l.placement,
          "画面方位：" + l.screen_direction,
          "光色：" + l.color,
          "照明范围：" + l.coverage,
          "贡献：" + l.contribution,
          "阴影：" + l.shadow,
          "遮挡：" + (l.occluders.map(desc).join("、") || "未指定额外遮挡物"),
          l.shape_response,
        ].join("；"),
      slots = {
        actor_tone_rules: rt("tone"),
        hair_tone_rules: rt("hair_tone"),
        hair_shape_rules: rt("hair_shape"),
        primary_geometry: dl(K),
        primary_coverage: K.coverage + "；" + K.shadow,
        secondary_contribution: L.secondary.map(dl).join("；") || "环境自然反射，未另设强光源",
        contrast_rule: L.contrast_rule,
        source_shape_response: K.shape_response,
        moment_goal: p.goal,
      };
    const module = (id) => {
      let m = C.style.core_modules[id];
      return sec(
        m.title,
        m.paragraphs.map((x) =>
          x.text.replace(/\{([a-z_]+)\}/g, (_, k) => {
            if (!own(slots, k)) throw Error("缺模板字段 " + k);
            return slots[k];
          }),
        ),
      );
    };
    let out = [
      "visual_language",
      "physical_light",
      "environment_fusion",
      "camera_presence",
      "director_contract",
    ].map(module);
    for (let [a, r] of pairs) {
      out.push(sec("角色身份｜" + r.name, [r.identity_text]));
      if (a.temperament)
        out.push(
          sec("角色气质锁｜" + r.name + " " + a.temperament, [r.temperament_locks[a.temperament].text]),
        );
    }
    let s = p.scene;
    out.push(
      sec("场景与共同事件", [
        s.place + "；" + s.time + "；" + s.weather + "。" + s.description,
        p.event,
        ...p.objects.map((o) => "物体：" + o.name + "；" + o.geometry),
      ]),
    );
    out.push(
      sec("角色位置、视线及人体动作规划", [
        "先共同事件再分配动作；角色左右为自身解剖学方向，画面左右为观察者方位，近远侧由镜头和实际姿势决定。每只手一根拇指与四根手指，允许真实遮挡，不固定拇指画面方位；肩—肘—腕—掌连续，关节自然，衣料厚度与接触真实；不得以隐藏四肢来冒充解剖通过。",
        ...pairs.map(([a, r]) =>
          [
            r.name +
              "：" +
              a.position +
              "；" +
              a.facing +
              "；" +
              a.pose +
              "；视线：" +
              desc(a.gaze) +
              "；表情：" +
              a.expression +
              "；支撑：" +
              a.support.map(desc).join("、"),
            ...a.hands.map(
              (h) =>
                `自身${h.side === "left" ? "左" : "右"}手（角色局部投影${{ left: "左", right: "右", center: "中央" }[h.screen_side]}侧）：${h.detail} 接触目标：${desc(h.target) || "无"}。`,
            ),
            a.motion_phase ? a.motion_phase.detail : "姿势服从重力和接触；足部如在画外仍保持合理支撑。",
          ].join("\n"),
        ),
      ]),
    );
    let cam = p.camera;
    out.push(
      sec("镜头与构图", [
        cam.aspect_ratio + "；" + cam.shot + "；" + cam.position + "；" + cam.framing,
        cam.projection,
        cam.dof,
      ]),
      sec("现场光照与曝光", [
        dl(K),
        ...L.secondary.map(dl),
        L.subject_zone,
        L.exposure,
        L.contrast_rule,
        "所有受光面、遮挡阴影、反射和接触阴影均对应实际存在的光源与物体。",
      ]),
      ...["deep_shadows", "light_geometry", "hair"].map(module),
      sec("场景与角色材质", [
        ...p.materials,
        rt("classic_materials"),
        "皮肤、头发、织物、金属、玻璃及当前实际存在的材质分别处理；光学反射服从同一现场光照，接触影来自实际接触关系。",
      ]),
      module("goal"),
      sec("输出要求", [
        cam.aspect_ratio + "，" + pairs.length + "位指定角色，独立单图，无额外文字，无水印，无边框。",
        "仅根据这份纯文字完整绘制；不依赖历史对话或参考图。",
      ]),
      module("negative"),
    );
    return out.join("\n\n") + "\n";
  }
  const EXP = {
    protect_highlights: "优先保留直接受光与发光体边缘细节，人物暗面仍可读。",
    environment_metered: "按现场明亮与阴影区域共同组织自然曝光，不强制人物和背景等亮。",
    window_highlights: "保留窗外或发光窗口的明部层次，室内人物暗面不由正面补光抹平。",
    low_light_balanced: "保留夜间真实低亮度环境与局部主光，不用全图压暗或全局提亮代替层次。",
  };
  function compile03(env) {
    let report = ensure(validate(env)),
      p = env.plan,
      d = env.director,
      ph = d.photography,
      lp = R.light_profiles[ph.profile],
      O = by(p.objects, "id"),
      A = by(p.actors, "id"),
      names = Object.fromEntries(p.actors.map((a) => [a.id, C.roles[a.role_id].name]));
    let text = compile02(p);
    const insert = (heading, title, lines) => {
      let m = "【" + heading + "】";
      if (text.split(m).length !== 2) throw Error("编译定位冲突 " + heading);
      text = text.replace(m, () => sec(title, lines) + "\n\n" + m);
    };
    let photo = [
      lp.directive,
      EXP[ph.exposure],
      "主光方向以画面" +
        {
          left: "左侧",
          right: "右侧",
          front: "正前方",
          back: "后方",
          left_back: "左后方",
          right_back: "右后方",
          overhead: "上方",
        }[p.lighting.primary.screen_direction] +
        "为准；主辅光与实际遮挡关系共享。",
      "只用实际场景反射及已列辅助光，不添加专用美容补光。",
    ];
    if (ph.distance_m !== null)
      photo.push(
        "主光入射窗口或发光面到角色所在区域的近似距离为" +
          (Number.isInteger(ph.distance_m) ? ph.distance_m.toFixed(1) : String(ph.distance_m)) +
          "米；不据此虚构精确照度。",
      );
    for (let a of d.actors)
      photo.push(
        names[a.actor_id] +
          "：" +
          { side: "侧光区", edge: "明暗边界", shade: "遮阴区", open: "开阔受光区" }[a.light_zone] +
          "；受光部位：" +
          (a.lit_parts.join("、") || "以环境漫射及反射为主") +
          "；暗面：" +
          a.shadow_parts.join("、") +
          "；主光遮挡：" +
          (a.occluders.map((x) => O[x].name).join("、") || "无额外声明") +
          "。",
      );
    if (ph.effects.length) photo.push(...ph.effects.map((e) => R.effects[e].directive), ph.effect_note);
    else photo.push("不额外添加树影、窗格投影、水纹等未启用光效。");
    let lines = [
      "共同事件：" +
        d.interaction.shared_event +
        "。先事件再分配角色动作；所有角色位于同一实际空间，不生成重复角色。",
    ];
    for (let ex of d.actors) {
      let aid = ex.actor_id,
        a = A[aid],
        HH = by(a.hands, "side");
      lines.push(
        names[aid] +
          "：" +
          ex.beat +
          "。" +
          (ex.responds_to ? "回应" + names[ex.responds_to] + "。" : ""),
        R.pose_profiles[ex.pose].directive,
        R.camera_profiles[ex.view].directive,
      );
      for (let h of ex.hands) {
        let bh = HH[h.side],
          side = h.side === "left" ? "左" : "右",
          wrist = {
            neutral: "腕与前臂自然连续",
            slight_flex: "腕部轻屈",
            slight_extend: "腕部轻伸",
            natural_grip: "握持时腕自然连续",
          }[h.wrist],
          palm = {
            down: "掌面自然朝下",
            toward_target: "掌面朝接触目标",
            around_handle: "掌指自然环绕握持部位",
            relaxed: "掌面自然放松",
          }[h.palm],
          elbow = {
            relaxed_bent: "肘放松自然弯曲",
            slight_bend: "肘轻屈",
            comfortable_extension: "肘舒适伸展",
          }[h.elbow];
        lines.push(
          names[aid] +
            "自身" +
            side +
            "手：" +
            elbow +
            "，" +
            wrist +
            "，" +
            palm +
            "。" +
            R.action_profiles[bh.action].directive +
            (h.cross_body ? "跨身接触保持肩肘腕连续、避免穿过躯干。" : ""),
        );
      }
    }
    for (let o of d.interaction.prop_owners)
      lines.push(
        O[o.object_id].name +
          "归" +
          names[o.actor_id] +
          "按已声明的握持或接触动作操作，不跨角色复制或交换。",
      );
    let ov = by(d.material_overrides, "object_id"),
      mat = [];
    for (let o of p.objects) {
      let spec = R.material_profiles[ov[o.id]?.profile ?? o.material];
      if (spec) mat.push(o.name + "：" + spec);
    }
    mat.push(
      ...R.role_material_profiles
        .filter((x) => x !== "gem" || p.actors.some((a) => a.role_id === "mido"))
        .map((x) => R.material_profiles[x]),
    );
    let camera = [
      "保持原导演机位与视角；左右手由解剖身份、角色姿态及相机关系确定，不能单纯镜像。",
      d.camera.require_complete_hands
        ? "双手完整入画且可检查接触。"
        : "手部可见性服从所选景别，不把裁切当作结构通过。",
      d.camera.require_complete_feet
        ? "双脚与脚下地面完整入画，体现实际支撑。"
        : "足部可在画外，但支撑姿势仍应合理。",
    ];
    insert("角色位置、视线及人体动作规划", "D03事件与人体联动", lines);
    insert("镜头与构图", "D03镜头约束", camera);
    insert("现场光照与曝光", "D03摄影导演适配", photo);
    insert("场景与角色材质", "D03物体材质响应", mat);
    return { prompt: text, validation: report };
  }
  function replay(id) {
    verify();
    if (!own(data.replays, id)) throw Error("完整历史原词缺失，不允许伪回放");
    let r = data.replays[id];
    if (sha(r.text) !== r.sha256) throw Error("历史配方哈希不符");
    return cp(r);
  }
  function build(c, event, roles, aspect, shot, action, policy) {
    let x = cp(c.plan),
      p = x.plan,
      d = x.director,
      actors = p.actors;
    p.event = event.event;
    p.goal = event.goal;
    d.interaction.shared_event = p.event;
    actors.forEach((a, i) => {
      a.gaze = event.gazes[i];
      a.expression = event.expressions[i];
      d.actors[i].beat = event.beats[i];
    });
    for (let [id, v] of Object.entries(event.object_updates))
      Object.assign(
        p.objects.find((o) => o.id === id),
        v,
      );
    if (action !== "base") {
      let a = actors[0],
        ex = d.actors[0],
        side = action === "both_thighs" ? "right" : "left",
        h = a.hands.find((z) => z.side === side),
        hh = ex.hands.find((z) => z.side === side),
        an = d.anchors.find((z) => z.id === hh.anchor);
      if (action === "both_thighs") {
        Object.assign(h, {
          action: "rest",
          target: "self:right_thigh",
          contact: "light_contact",
          detail: "右手自然搭自身右腿裙面，手背朝上，不抓捏。",
        });
        Object.assign(an, {
          target: h.target,
          kind: "body",
          owner: a.id,
          position: [-0.14, 0.65, 1.55],
        });
        Object.assign(hh, { palm: "down", wrist: "neutral" });
        ex.beat = "保持坐姿，双手自然分置自身两腿裙面；" + p.event;
        ex.lit_parts = ["近窗发束与脸颊", "实际光线可达的衣袖和手部"];
      } else if (action === "free_left") {
        Object.assign(h, {
          action: "free",
          target: "",
          contact: "none",
          detail: "左手自然放松，手腕顺着前臂，手指轻微自然弯曲，不抓握或接触裙摆。",
        });
        d.anchors.splice(d.anchors.indexOf(an), 1);
        Object.assign(hh, { anchor: null, palm: "relaxed", wrist: "neutral" });
        ex.beat = "右手保持原持物任务，左手自由放松；" + p.event;
        if (a.motion_phase)
          a.motion_phase.detail =
            "单腿支撑瞬间，右脚鞋底承重，左腿低幅向前摆动；骨盆髋膝踝协调，右臂持物减小摆幅，左臂自然小幅协调摆动。发丝与裙摆按正常步速轻微滞后。";
      } else throw Error("未知动作");
    }
    let old = actors.map((a) => C.roles[a.role_id].name),
      neu = roles.map((r) => C.roles[r].name);
    function swap(v) {
      if (typeof v === "string") {
        old.forEach((a, i) => (v = v.split(a).join("\0ROLE" + i + "\0")));
        neu.forEach((a, i) => (v = v.split("\0ROLE" + i + "\0").join(a)));
        return v;
      }
      if (Array.isArray(v)) return v.map(swap);
      if (v && typeof v === "object")
        return Object.fromEntries(Object.entries(v).map(([k, z]) => [k, swap(z)]));
      return v;
    }
    x = swap(x);
    p = x.plan;
    d = x.director;
    p.actors.forEach((a, i) => {
      let r = roles[i];
      Object.assign(a, { role_id: r, temperament: r === "mido" ? "r1.1" : null });
      a.expression = a.expression
        .replaceAll("俏皮或温柔", r === "mido" ? "俏皮" : "温柔")
        .replaceAll("俏皮或温和", r === "mido" ? "俏皮" : "温和");
      if (r === "elumi") a.expression = a.expression.replaceAll("俏皮", "温柔");
    });
    p.camera.aspect_ratio = aspect;
    p.risk_policy = policy;
    if (shot !== d.camera.shot) {
      if (shot === "full") {
        Object.assign(p.camera, {
          shot: roles.length === 1 ? "完整全身" : "双人完整全身",
          framing: "保持相机方向，扩大取景范围；头饰、所有手、脚、地面和实际接触道具完整入画。",
          visible: ["head", "hands", "knees", "feet", "ground"],
        });
        Object.assign(d.camera, { shot: "full", require_complete_feet: true });
      } else if (shot === "medium") {
        Object.assign(p.camera, {
          shot: "中近景",
          framing: "保留原相机方向；头饰、双手及实际接触道具完整可见，足部可在画外。",
          visible: ["head", "hands", "knees"],
        });
        Object.assign(d.camera, { shot: "medium", require_complete_feet: false });
      } else throw Error("未知景别");
    }
    p.id = "d04_" + c.id + "_" + event.id;
    p.locks = [];
    d.locks = [];
    return x;
  }
  function options(req) {
    let out = [];
    for (let c of CAT.recipes) {
      if (
        (req.recipes && !req.recipes.includes(c.id)) ||
        (req.profile && c.plan.director.photography.profile !== req.profile)
      )
        continue;
      let n = c.plan.plan.actors.length;
      if ((req.roles && req.roles.length !== n) || (req.count && n !== req.count)) continue;
      let rs = req.roles
        ? [req.roles]
        : n === 1
          ? CAT.roles.map((r) => [r])
          : CAT.roles.flatMap((r) => CAT.roles.filter((v) => v !== r).map((v) => [r, v]));
      let shots = c.id === "old_street" ? ["full"] : ["medium", "full"];
      for (let e of c.events)
        for (let roles of rs)
          for (let aspect of req.aspect ? [req.aspect] : CAT.aspects)
            for (let shot of shots)
              for (let action of c.actions) {
                if (
                  (req.event && e.id !== req.event) ||
                  (req.shot && shot !== req.shot) ||
                  (req.action && action !== req.action)
                )
                  continue;
                let risk = Math.max(
                  R.pose_profiles[c.plan.director.actors[0].pose].risk,
                  ...c.plan.plan.actors.flatMap((a) =>
                    a.hands.map((h) => R.action_profiles[h.action].risk),
                  ),
                );
                if (action === "free_left") risk = Math.max(risk, 2);
                let weight = c.weight * CAT.risk_weights[req.risk][String(risk)];
                if (weight) out.push({ c, e, roles, aspect, shot, action, weight });
              }
    }
    return out;
  }
  class SeedStream {
    constructor(seed) {
      this.seed = seed;
      this.counter = 0;
    }
    below(n) {
      if (n < 1) throw Error("空候选");
      let N = BigInt(n),
        lim = ((1n << 256n) / N) * N;
      for (;;) {
        let v = BigInt("0x" + sha(canonical(["0.1.0", this.seed, this.counter++])));
        if (v < lim) return Number(v % N);
      }
    }
  }
  function draw(pool, rng) {
    let n = rng.below(pool.reduce((s, x) => s + x.weight, 0));
    for (let i = 0; i < pool.length; i++) {
      if (n < pool[i].weight) return pool.splice(i, 1)[0];
      n -= pool[i].weight;
    }
    throw Error("抽取异常");
  }
  const blocked = ["plan.id", "plan.status", "plan.locks", "director.locks"];
  function safePath(path) {
    if (
      (!path.startsWith("plan.") && !path.startsWith("director.")) ||
      blocked.some((x) => overlap(path, x))
    )
      throw Error("内部路径不可操作 " + path);
  }
  function pathGuard(x, p) {
    let out = [];
    for (let k of p.split(".")) {
      let arr = Array.isArray(x);
      x = get(x, k);
      if (arr && x && typeof x === "object")
        out.push(
          Object.fromEntries(
            ["id", "actor_id", "side", "body_part", "role_id"]
              .filter((k) => own(x, k) && !(k === "role_id" && p.endsWith(".role_id")))
              .map((k) => [k, x[k]]),
          ),
        );
    }
    return out;
  }
  const inherited = (b) => [...b.plan.locks.map((x) => "plan." + x), ...b.director.locks];
  function lockValues(req) {
    let b = req.baseline,
      explicit = req.lock_paths || [],
      release = req.release_locks || [],
      out = {};
    if (!b) {
      if (explicit.length || release.length) throw Error("锁定需要基准方案");
      return out;
    }
    ensure(validate(b));
    let inh = inherited(b);
    if (release.some((x) => !inh.includes(x))) throw Error("只能释放已存在的锁");
    for (let p of uniq([...inh.filter((x) => !release.includes(x)), ...explicit]).sort()) {
      safePath(p);
      out[p] = [cp(get(b, p)), pathGuard(b, p)];
    }
    return out;
  }
  function sameLocks(x, locks) {
    return keys(locks).filter((p) => {
      try {
        return !eq(get(x, p), locks[p][0]) || !eq(pathGuard(x, p), locks[p][1]);
      } catch (e) {
        return true;
      }
    });
  }
  function fingerprint(x) {
    let y = cp(x);
    for (let k of ["id", "status", "locks", "risk_policy"]) delete y.plan[k];
    delete y.director.locks;
    let h = digest(y);
    return data.fingerprintMap[h] || h;
  }
  function selectors(x, req) {
    let p = x.plan,
      d = x.director,
      out = [];
    for (let [k, v] of Object.entries({
      roles: p.actors.map((a) => a.role_id),
      count: p.actors.length,
      aspect: p.camera.aspect_ratio,
      profile: d.photography.profile,
      shot: d.camera.shot,
      risk: p.risk_policy,
    }))
      if (own(req, k) && !eq(req[k], v)) out.push(k);
    for (let [k, v] of Object.entries(req.constraints || {}))
      try {
        if (!eq(get(x, k), v)) out.push(k);
      } catch (e) {
        out.push(k);
      }
    return out;
  }
  function finalize(x, locks, req) {
    let paths = new Set(keys(locks));
    x.plan.actors.forEach((a, i) =>
      ["role_id", "costume", "temperament"].forEach((k) => paths.add("plan.actors." + i + "." + k)),
    );
    paths.add("plan.camera.aspect_ratio");
    for (let k of keys(req.constraints || {})) paths.add(k);
    for (let k of keys(req.set || {})) paths.add(k);
    if (req.profile) paths.add("director.photography.profile");
    if (req.shot) paths.add("director.camera.shot");
    x.plan.locks = [...paths]
      .filter((x) => x.startsWith("plan."))
      .map((x) => x.slice(5))
      .sort();
    x.director.locks = [...paths].filter((x) => x.startsWith("director.")).sort();
  }
  function patch(env, changes) {
    ensure(validate(env));
    let x = cp(env),
      paths = keys(changes),
      locks = ["version", ...blocked, ...inherited(env)];
    if (!paths.length) throw Error("补丁为空");
    for (let [i, k] of paths.entries()) {
      safePath(k);
      if (locks.some((l) => overlap(k, l)) || paths.slice(0, i).some((l) => overlap(k, l)))
        throw Error("锁定或补丁重叠 " + k);
      put(x, k, changes[k]);
    }
    let changed = (k) => paths.some((l) => overlap(k, l));
    if (
      ["plan.camera.position", "plan.camera.projection", "director.camera.view_basis"].some(changed) &&
      !["director.actors", "director.anchors", "plan.lighting"].every(changed)
    )
      throw Error("机位变更须同时复核角色/锚点及光源方位");
    ensure(validate(x));
    return x;
  }
  function generate(request) {
    verify();
    const finite = (x) =>
      typeof x === "number"
        ? Number.isFinite(x)
        : Array.isArray(x)
          ? x.every(finite)
          : x && typeof x === "object"
            ? Object.values(x).every(finite)
            : true;
    if (!finite(request))
      return { status: "rejected", code: "REQUEST_SCHEMA", message: "非有限数值", attempts: [] };
    let req = cp(request),
      errors = schema(req, data.requestSchema),
      fail = (code, message, extra = {}) => ({
        status: "rejected",
        code,
        message,
        attempts: [],
        ...extra,
      });
    if (errors.length)
      return fail("REQUEST_SCHEMA", errors.map((x) => x.path + " " + x.message).join("；"));
    req.risk ??= req.baseline?.plan?.risk_policy || "balanced";
    req.max_attempts ??= 32;
    req.mode ??= "random";
    if (req.baseline && !req.allow_roster_change) {
      let n = req.baseline?.plan?.actors?.length;
      if (!n) return fail("REQUEST_SCHEMA", "基准缺角色");
      if (req.count && req.count !== n)
        return fail("ROSTER_LOCK", "基准人数锁定；显式释放相关身份锁并允许人数变更");
      req.count = n;
    }
    if (
      req.recipes?.some((x) => !CAT.recipes.some((c) => c.id === x)) ||
      (req.profile && !own(R.light_profiles, req.profile)) ||
      (req.roles && req.count && req.roles.length !== req.count)
    )
      return fail("REQUEST_SELECTOR", "未知或冲突筛选条件");
    if (
      req.mode === "custom" &&
      ((!req.baseline && req.recipes?.length !== 1) ||
        (req.baseline && ["recipes", "event", "action"].some((k) => own(req, k))))
    )
      return fail("REQUEST_SELECTOR", "无基准定制需一场景；有基准定制使用set/constraints");
    let locks;
    try {
      locks = lockValues(req);
      for (let k of [...keys(req.set || {}), ...keys(req.constraints || {})]) safePath(k);
      for (let k of keys(req.set || {}))
        if (keys(locks).some((l) => overlap(k, l))) throw Error("显式编辑与锁重叠 " + k);
    } catch (e) {
      return fail("LOCK_OR_PATH", e.message);
    }
    let custom = req.mode === "custom" && !!req.baseline,
      pool = custom ? [{ weight: 1 }] : options(req),
      size = pool.length,
      rng = new SeedStream(req.seed),
      attempts = [],
      history = new Set(req.exclude_fingerprints || []);
    if (!size) return fail("NO_CANDIDATES", "当前筛选组合无候选；请明确放宽条件", { pool_size: 0 });
    while (pool.length && attempts.length < req.max_attempts) {
      let item = draw(pool, rng),
        x,
        desc;
      if (custom) {
        x = cp(req.baseline);
        x.plan.locks = [];
        x.director.locks = [];
        x.plan.risk_policy = req.risk;
        desc = { recipe: "baseline" };
      } else {
        let { c, e, roles, aspect, shot, action } = item;
        desc = { recipe: c.id, event: e.id, roles, aspect, shot, action };
        x = build(c, e, roles, aspect, shot, action, req.risk);
      }
      let reject = (code, details) => attempts.push({ candidate: desc, code, details });
      let bad = sameLocks(x, locks);
      if (bad.length) {
        reject("LOCK_MISMATCH", bad);
        continue;
      }
      try {
        if (keys(req.set || {}).length) {
          let before = cp(x);
          x = patch(x, req.set);
          let identity = (z) => z.plan.actors.map((a) => [a.id, a.role_id, a.costume, a.temperament]);
          if (!eq(identity(x), identity(before))) {
            reject("IDENTITY_EDIT_CONFLICT", ["通过新配方角色筛选更换身份"]);
            continue;
          }
          if (!custom) {
            let pinned = [];
            if (req.event) pinned.push("plan.event", "director.interaction.shared_event");
            if (req.action) pinned.push(...x.plan.actors.map((a, i) => "plan.actors." + i + ".hands"));
            if (req.recipes) pinned.push("plan.scene.place");
            let changed = pinned.filter((k) => !eq(get(before, k), get(x, k)));
            if (changed.length) {
              reject("SELECTOR_EDIT_CONFLICT", changed);
              continue;
            }
          }
        }
        bad = sameLocks(x, locks);
        if (bad.length) {
          reject("LOCK_MISMATCH", bad);
          continue;
        }
        bad = selectors(x, req);
        if (bad.length) {
          reject("CONSTRAINT_MISMATCH", bad);
          continue;
        }
        let report = validate(x);
        if (report.errors.length) {
          reject("D03_REJECTED", report.errors);
          continue;
        }
        let fp = fingerprint(x);
        if (history.has(fp)) {
          reject("RECENT_DUPLICATE", [fp]);
          continue;
        }
        finalize(x, locks, req);
        let { prompt, validation } = compile03(x);
        return {
          status: "static_pass_not_image_validated",
          seed: req.seed,
          protocol: "0.1.0",
          browser_protocol: "d05-js-r01",
          catalog_sha256: data.catalogHash,
          base_zip_sha256: data.baseZipHash,
          request_sha256: digest(req),
          candidate: desc,
          pool_size: size,
          attempt_count: attempts.length + 1,
          attempts,
          fingerprint: fp,
          prompt_sha256: sha(prompt),
          envelope: x,
          validation,
          prompt,
          scope: "离线有限联动配方；静态通过不代表成图通过。",
        };
      } catch (e) {
        reject("PATCH_OR_COMPILE", [e.message]);
      }
    }
    return fail(
      pool.length ? "ATTEMPT_LIMIT" : "POOL_EXHAUSTED",
      "未找到满足全部约束的候选；没有擅自解除锁定。",
      {
        attempts,
        attempt_count: attempts.length,
        pool_size: size,
        remaining: pool.length,
        seed: req.seed,
      },
    );
  }
  verify();
  window.AtelierD05 = Object.freeze({
    generate,
    validate,
    validate02,
    compile02,
    compile03,
    replay,
    patch,
    sha,
    canonical,
    seedVector: (seed, n, count) => {
      let s = new SeedStream(seed);
      return Array.from({ length: count }, () => s.below(n));
    },
    options: (req) =>
      options(req).map(({ c, e, roles, aspect, shot, action, weight }) => ({
        recipe: c.id,
        event: e.id,
        roles,
        aspect,
        shot,
        action,
        weight,
      })),
    build: (desc, risk) => {
      let c = CAT.recipes.find((c) => c.id === desc.recipe);
      return build(
        c,
        c.events.find((e) => e.id === desc.event),
        desc.roles,
        desc.aspect,
        desc.shot,
        desc.action,
        risk,
      );
    },
    fingerprint,
    catalog: () => cp(CAT),
    cases: () => cp(C.cases),
    profiles: () => keys(R.light_profiles),
    locks: inherited,
    coreHash: C.style.core_sha256,
  });
})();
