function createRQ(D, sha) {
  "use strict";
  const ver = D.version,
    rolesets = ["米朵", "艾露米", "米朵+艾露米", "艾露米+米朵"],
    aspects = ["9:20", "9:16", "2:3", "4:5"],
    cameras = ["低机位广角", "自然平视中等广角", "轻微斜侧平视"],
    frames = ["人物环境均衡", "环境优先", "人物突出（仍完整全身）"];
  const scenes = {
    station: {
      name: "夜间站台",
      place: "真实夜间电车站台；角色位于安全候车区，远离轨道与盲道，不阻塞通行。",
      prop: "顶棚、玻璃、长椅、轨道远景",
      light: "顶棚实际长条灯为主光，玻璃和地面仅合理反射；站台远处光源不作人物补光。",
      target: "远处电车到站方向",
      outfits: ["经典原设", "主题睡衣"],
      poses: ["自然站姿", "插袋站姿"],
    },
    laundry: {
      name: "深夜洗衣房",
      place: "真实深夜自助洗衣房；角色位于机器前安全平坦地面，远离开启范围与通行路线。",
      prop: "关闭的滚筒洗衣机、金属外壳、玻璃门、地砖",
      light: "天花板实际长条照明灯为主光，金属、玻璃和地砖合理反射，屏幕非主光。",
      target: "关闭的滚筒洗衣机玻璃舱门",
      outfits: ["经典原设", "主题睡衣"],
      poses: ["自然站姿", "插袋站姿"],
    },
    park: {
      name: "午后公园",
      place: "真实午后城市公园；角色位于树荫下平坦步道旁。坐姿使用足够宽的木质长椅。",
      prop: "木质长椅、树冠、步道、远处绿植",
      light: "午后斜向日光穿过树冠，按真实遮挡呈现叶片投影，天空环境光与地面反射参与暗面。",
      target: "树冠间的日光",
      outfits: ["经典原设"],
      poses: ["自然站姿", "长椅坐姿"],
    },
    bakery: {
      name: "雨后面包店",
      place: "真实雨后傍晚面包店橱窗外的安全平坦门廊；角色面向橱窗但不阻塞通行，手不接触橱窗。",
      prop: "固定玻璃橱窗、甜点陈列、湿润街道",
      light: "橱窗内真实暖色陈列灯为主光，阴天傍晚余光为环境光，玻璃与湿路面仅合理反射。",
      target: "玻璃后的甜点陈列",
      outfits: ["经典原设"],
      poses: ["自然站姿"],
    },
  };
  const fields = {
    roles: rolesets,
    scene: Object.keys(scenes),
    clothes: ["经典原设", "主题睡衣"],
    pose: ["自然站姿", "插袋站姿", "长椅坐姿"],
    event: ["观察现场", "共同观察", "泡泡糖互动", "自然相视"],
    camera: cameras,
    aspect: aspects,
    frame: frames,
    morphology: ["A", "B", "C"],
  };
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    assert = (p, m) => {
      if (!p) throw Error(m);
    };
  const check = (t) => {
    D.frozen.forEach((f, i) => {
      assert(sha(f) === D.hashes[i], "固定模块源哈希不符");
      assert(t.split(f).length === 2, "固定模块出现次数不符 " + i);
    });
    return t;
  };
  function replay(id) {
    const r = D.replay.find((x) => x.id === id);
    assert(r, "未知原词");
    assert(sha(r.prompt) === r.sha256, "历史原词哈希错误");
    return {
      prompt: check(r.prompt),
      id: r.id,
      sha256: r.sha256,
      evidence: r.evidence,
      path: "历史原词回放",
    };
  }
  function validate(p, allow = false, experimental = false) {
    let err = [];
    if (!p || typeof p !== "object") return ["方案不是对象"];
    for (const k of Object.keys(fields))
      if (!fields[k].includes(p[k])) err.push("未知或缺失参数：" + k);
    if (err.length) return err;
    if (Object.keys(p).some((k) => !own(fields, k))) err.push("未知参数");
    let sc = scenes[p.scene],
      rs = p.roles.split("+");
    if (!sc.outfits.includes(p.clothes)) err.push("场景与服装不兼容");
    if (p.clothes === "主题睡衣" && !allow) err.push("主题睡衣需要授权");
    if (!sc.poses.includes(p.pose)) err.push("场景缺少对应姿态支撑");
    if (p.pose === "插袋站姿" && p.clothes !== "主题睡衣") err.push("经典衣装不能假定存在口袋");
    if ((p.event === "共同观察" || p.event === "自然相视") && rs.length !== 2)
      err.push("共同事件要求双人");
    if (p.event === "观察现场" && rs.length !== 1) err.push("双人请选择共同观察或自然相视");
    if (p.event === "泡泡糖互动" && (!rs.includes("米朵") || !["station", "laundry"].includes(p.scene)))
      err.push("泡泡糖配方需要米朵和对应场景");
    if (p.morphology !== "A" && rs.length !== 1) err.push("B/C 未验收双人，不应用");
    if (p.morphology === "C" && (!experimental || rs[0] !== "米朵")) err.push("C 仅米朵实验模式");
    return err;
  }
  const outfits = {
    米朵: "深灰紫与酒红主题长袖睡衣、金边、白荷叶袖口、实际左右上衣口袋、长裤、拖鞋及睡眠眼罩；保留黑金大蝴蝶结与深红玫瑰。",
    艾露米:
      "奶油白与浅蓝主题长袖睡衣、金星装饰、荷叶袖口、实际左右上衣口袋、长裤、拖鞋及睡眠眼罩；保留金色星环、蓝蝴蝶结与白花。",
  };
  function compile(p, allow = false, experimental = false) {
    let err = validate(p, allow, experimental);
    assert(!err.length, err.join("；"));
    let rs = p.roles.split("+"),
      sc = scenes[p.scene],
      dual = rs.length === 2,
      n = dual ? "两名角色" : "单名角色",
      where = dual
        ? `${rs[0]}在画面左侧，${rs[1]}在画面右侧；两人保留自然间距、各自轮廓与同一纵深。`
        : `${rs[0]}为唯一角色，位置按构图自然安排。`,
      cl = rs
        .map(
          (r) =>
            r +
            "：" +
            (p.clothes === "主题睡衣"
              ? outfits[r]
              : "严格保留B角色身份所述经典原设衣装及标志性配件，不加入睡衣眼罩或拖鞋。"),
        )
        .join("\n");
    let event =
      p.event === "泡泡糖互动"
        ? dual
          ? "米朵慵懒半睁眼吹一个粉色泡泡糖，艾露米好奇观察并温柔闭口浅笑；米朵察觉，以自然侧目回应。"
          : "米朵慵懒半睁眼吹一个粉色泡泡糖，随意观察现场。"
        : p.event === "自然相视"
          ? `${rs[0]}自然侧目关注同行者，${rs[1]}察觉并以符合其气质的浅笑回应；不增加接触或手持道具。`
          : `${dual ? "两人共同关注" : rs[0] + "自然观察"}${sc.target}，米朵（若在场）保持慵懒半睁眼与俏皮闭口浅笑，艾露米（若在场）保持温柔好奇与闭口浅笑。`.replace(
              "米朵（若在场）保持慵懒半睁眼与俏皮闭口浅笑，艾露米（若在场）保持温柔好奇与闭口浅笑。",
              rs
                .map(
                  (r) => r + (r === "米朵" ? "保持慵懒半睁眼与俏皮闭口浅笑" : "保持温柔好奇与闭口浅笑"),
                )
                .join("；") + "。",
            );
    let pose =
      p.pose === "插袋站姿"
        ? "各自双手进入自己上衣两侧实际口袋，袖口、腕部和袋口连续；被遮挡手指不强行绘出。双脚自然着地。"
        : p.pose === "长椅坐姿"
          ? "每名角色臀部由真实座面支撑，各自左右手轻放自己同侧膝上，双脚自然着地；裙摆、长发顺重力落在座面外，不穿透座面。"
          : "每名角色自然站立，各自双手沿身体两侧自然放松下垂，不碰触外部道具或他人；双脚自然着地、重心合理。";
    let t =
      D.frozen[0] +
      "\n\n【B 角色身份】\n\n主角人数 " +
      rs.length +
      "\n\n" +
      rs.map((r) => D.roles[r]).join("\n\n") +
      "\n\n【C 场景与构图】\n\n" +
      sc.place +
      "\n" +
      where +
      "\n构图：" +
      p.frame +
      "；保留完整全身、鞋底及支撑关系。\n\n【D 道具与随机装饰】\n\n" +
      sc.prop +
      "；只保留当前场景实际存在的物件，不继承旧配方。\n\n" +
      D.frozen.slice(1).join("\n\n") +
      "\n\n【RQ10A 本次共同导演输入】\n\n" +
      cl +
      "\n\n" +
      event +
      "\n\n" +
      pose +
      "\n\n主光：" +
      sc.light +
      " 每名角色依据自身位置形成受光、有色暗面、独立接触阴影；面部固有色自然可读。星环与虹膜星辉不是额外照明光源。\n\n摄影：" +
      p.camera +
      "，" +
      n +
      "完整全身，" +
      p.frame +
      "，共享相机透视和地面；不因构图而改变角色头身比例。\n\n检查角色自身左右与画面左右映射，袖管、手腕、支撑和遮挡；饰品各自归属，星环与头发、头饰的前后遮挡清楚。\n\n画幅 " +
      p.aspect +
      "，全新独立单图，无额外文字。主画风优先，完整冷影晴光描述仅辅助光影。\n";
    if (p.morphology !== "A") t += D.suffixB;
    if (p.morphology === "C") t += D.suffixC;
    check(t);
    return {
      path: "新导演编译（静态验证，未生图）",
      plan: { ...p },
      prompt: t,
      sha256: sha(t),
      fingerprint: sha(JSON.stringify(Object.keys(fields).map((k) => p[k]))),
      authorization: allow,
      experimental,
    };
  }
  function options(locks = {}, allow = false, experimental = false) {
    assert(locks && typeof locks === "object" && !Array.isArray(locks), "锁定格式错误");
    for (const k of Object.keys(locks))
      assert(own(fields, k) && fields[k].includes(locks[k]), "未知锁定：" + k);
    let res = [];
    for (let roles of rolesets)
      for (let scene of fields.scene)
        for (let clothes of scenes[scene].outfits)
          for (let pose of scenes[scene].poses)
            for (let event of fields.event)
              for (let camera of cameras)
                for (let aspect of aspects)
                  for (let frame of frames)
                    for (let morphology of fields.morphology) {
                      let p = { roles, scene, clothes, pose, event, camera, aspect, frame, morphology };
                      if (
                        Object.keys(locks).every((k) => p[k] === locks[k]) &&
                        !validate(p, allow, experimental).length
                      )
                        res.push(p);
                    }
    return res;
  }
  function draw(seed, locks = {}, allow = false, experimental = false, exclude = []) {
    assert(typeof seed === "string" && seed.length > 0, "种子必须为非空字符串");
    assert(Array.isArray(exclude), "近期排除格式错误");
    let opts = options({ ...locks, morphology: locks.morphology || "A" }, allow, experimental);
    let ranked = opts
      .map((p) => {
        let fp = sha(JSON.stringify(Object.keys(fields).map((k) => p[k])));
        return { p, fp, rank: sha(JSON.stringify([ver, seed, fp])) };
      })
      .filter((x) => !exclude.includes(x.fp));
    assert(ranked.length, "没有兼容组合：检查锁定、换装授权、动作、人数或近期排除；不会静默放宽。");
    ranked.sort((a, b) => a.rank.localeCompare(b.rank) || a.fp.localeCompare(b.fp));
    return {
      ...compile(ranked[0].p, allow, experimental),
      seed,
      locks: { ...locks },
      eligible: ranked.length,
    };
  }
  return { version: ver, fields, scenes, replay, validate, compile, options, draw, check };
}
if (typeof module !== "undefined") module.exports = createRQ;
