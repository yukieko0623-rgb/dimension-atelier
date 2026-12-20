(() => {
  const $3 = (id) => document.getElementById(id);
  const rolePanel = $3("roleRecords").closest(".panel");
  const section = document.createElement("section");
  section.id = "characters30";
  section.className = "tab hidden";
  section.append(rolePanel);
  $3("library").before(section);
  const avatar = document.createElement("section");
  avatar.id = "avatar30";
  avatar.className = "tab hidden";
  avatar.innerHTML = `<div class="layout"><div class="panel"><h2>头像工坊 · Portrait Atelier</h2><p class="muted">独立头像参数，共享角色与画风，不改变插画控制台。</p><div id="avFields30" class="fields spaced"></div><div class="actions spaced"><button id="avRoll30">随机未锁定项</button><button id="avRefs30">下载角色参考图</button></div></div><div class="panel"><h2>头像提示词</h2><textarea id="avPrompt30" rows="17" readonly></textarea><div class="actions spaced"><button class="primary" id="avCopy30">复制</button><button id="avExport30">导出 TXT</button></div><p id="avStatus30" class="status"></p></div></div>`;
  section.before(avatar);
  const nav = $3("nav"),
    top = el("nav");
  top.id = "workshops30";
  nav.before(top);
  const tabs = [
    ["studio", "画风工坊"],
    ["avatar30", "头像工坊"],
    ["characters30", "角色工坊"],
  ];
  for (const [id, label] of tabs) {
    const b = btn(label, () => tab(id));
    b.dataset.workshop = id;
    top.append(b);
  }
  const oldTab = tab;
  tab = function (t) {
    oldTab(t);
    let group = t === "avatar30" ? t : t === "characters30" ? t : "studio";
    nav.hidden = group !== "studio";
    top
      .querySelectorAll("button")
      .forEach((b) => b.classList.toggle("active", b.dataset.workshop === group));
    if (t === "characters30") {
      renderLibrary();
      refreshImport();
    }
    if (t === "avatar30") avatarRender();
  };
  $3("quickNewRole").onclick = () => {
    tab("characters30");
    edit("role");
  };
  const baseControls = [
    ["crop", "景别", ["头肩特写", "脸部特写", "胸像"]],
    ["expression", "表情", ["安静微笑", "微羞侧目", "俏皮眨眼", "冷淡凝视", "元气笑容"]],
    ["angle", "角度", ["平视正面", "四分之三侧面", "轻微俯视", "回眸"]],
    ["bg", "背景", ["简洁纯色", "柔和环境散景", "画风适配背景"]],
    ["light", "光线", ["柔和自然光", "冷暖侧光", "清晰轮廓光"]],
    ["outfit", "服装", ["经典原设", "甜酷街头装", "简洁日常装"]],
    ["series", "系列", ["单张头像", "统一系列：保持构图光线背景，仅改变表情"]],
    ["ratio", "画幅", ["1:1", "4:5", "3:4"]],
  ];
  function controlsFor() {
    let a = av(),
      r = s.roles.find((x) => x.id === a.role),
      pool = (k) => (s.pools[k] || []).map((x) => x.z).filter(Boolean),
      unique = (x) => [...new Set(x)];
    let map = {
      expression: unique([
        ...pool(r?.id === "mido" ? "exprM" : r?.id === "elumi" ? "exprE" : "expr"),
        ...pool("expr"),
      ]),
      outfit: unique([
        ...pool("outfit"),
        ...(r?.wardrobe30 || []).map((x) => x.description || x.name).filter(Boolean),
      ]),
      light: pool("light"),
    };
    return [
      ...baseControls.map(([k, l, o]) => [
        k,
        l,
        unique([
          ...o,
          ...(map[k] || []),
          ...(k === "crop"
            ? ["眼部特写", "肩上近摄", "半身头像", "圆形裁切头像"]
            : k === "angle"
              ? ["低机位仰视", "侧脸剪影", "斜侧近摄", "轻微倾斜镜头"]
              : k === "bg"
                ? ["纯白留白", "渐变色块", "室内窗边", "城市夜景散景", "花卉图形", "星空图形"]
                : []),
        ]),
      ]),
      [
        "pose",
        "头像姿势",
        unique([
          "自然放松",
          "单手轻触发饰",
          "双手自然靠近胸前",
          "手持小道具",
          "回头看镜头",
          ...pool("pose"),
        ]),
      ],
      ["mood", "氛围", unique(["自然亲切", ...pool("mood")])],
      ["composition", "头像构图", ["居中圆形安全区", "偏置留白", "对角线构图", "近景框景", "对称图鉴"]],
      [
        "accessory",
        "头像装饰",
        ["保留标志配件", "无额外装饰", "少量星点", "花卉点缀", "几何图形", "手绘情绪符号"],
      ],
    ];
  }
  function av() {
    return s.avatar30 || (s.avatar30 = { role: s.selected[0], style: s.style, values: {}, locks: {} });
  }
  function avatarRender() {
    const a = av(),
      root = $3("avFields30");
    root.replaceChildren();
    function field(k, label, opts, lock) {
      let d = el("div", null, "field"),
        sel = el("select");
      d.append(el("label", label));
      for (const [v, n] of opts) {
        let o = el("option", n);
        o.value = v;
        sel.append(o);
      }
      let val = lock ? a.values[k] : a[k];
      sel.value = opts.some((x) => x[0] === val) ? val : opts[0][0];
      if (lock) a.values[k] = sel.value;
      else a[k] = sel.value;
      sel.onchange = () => {
        if (lock) {
          a.values[k] = sel.value;
          a.locks[k] = true;
        } else a[k] = sel.value;
        avatarRender();
      };
      let bar = el("div", null, "control");
      bar.append(sel);
      if (lock)
        bar.append(
          btn(a.locks[k] ? "已锁" : "锁定", () => {
            a.locks[k] = !a.locks[k];
            avatarRender();
          }),
        );
      d.append(bar);
      root.append(d);
    }
    field(
      "role",
      "角色",
      s.roles.map((r) => [r.id, r.name]),
      false,
    );
    field(
      "style",
      "画风",
      s.styles.map((r) => [r.id, r.name]),
      false,
    );
    for (const [k, l, o] of controlsFor())
      field(
        k,
        l,
        o.map((x) => [x, x]),
        true,
      );
    let r = s.roles.find((r) => r.id === a.role),
      st = s.styles.find((r) => r.id === a.style);
    $3("avPrompt30").value = [
      "【头像专用画风】",
      pure303(st, "zh"),
      hard303(st, "zh"),
      "仅继承视觉语言，不继承原画风的全身构图、多人或海报版式。若共享姿势与头像裁切冲突，保留表情与可见上半身动作。",
      "【角色身份】",
      r.name + "：" + r.z,
      "【头像构图】",
      ...controlsFor().map(([k, l]) => l + "：" + a.values[k]),
      "独立单图，单人，面部清晰，圆形裁切安全区内保留眼睛与标志性头饰；背景不抢焦点。明确换装仅覆盖衣物。无文字、水印；正确人体结构。",
      "【负面约束】",
      st.negativeZh || st.neg || "",
    ].join("\n");
    persist();
  }
  $3("avRoll30").onclick = () => {
    let a = av();
    for (const [k, l, o] of controlsFor())
      if (!a.locks[k]) {
        let choices = o.filter((x) => x !== a.values[k]);
        a.values[k] = choices[Math.floor(Math.random() * choices.length)] || o[0];
      }
    avatarRender();
  };
  $3("avCopy30").onclick = async () => {
    $3("avStatus30").textContent = (await copyText($3("avPrompt30").value)) ? "已复制" : "请手动复制";
  };
  $3("avExport30").onclick = () => download("头像提示词.txt", $3("avPrompt30").value);
  $3("avRefs30").onclick = () => {
    let r = s.roles.find((r) => r.id === av().role);
    const ref = roleReference4(r);
    if (ref) savePhoto(ref, r.name + "-参考图");
    else AtelierI18n.alert("该角色尚无参考图");
  };
  const imp = el("div", null, "panel");
  imp.innerHTML = `<h2>三视图导入与角色档案</h2><p class="muted">可上传一张合并三视图，或分别上传正面、侧面、背面。可直接填写描述保存，图片可选。离线不自动识图；可复制分析指令到 ChatGPT，上传原图后粘贴自然语言描述。JSON 仅用于档案迁移。</p><div class="fields spaced"><div><label>目标角色（新增或补充）</label><select id="charTarget30"></select></div><div><label>角色名称</label><input id="charName30"></div></div><div id="charImages30" class="fields spaced"></div><div class="actions spaced"><button id="charAnalyze30">复制 AI 分析指令</button><button id="charLoad30">载入现有档案</button></div><label>角色形象描述（直接输入或粘贴）</label><textarea id="charDesc301" rows="8" placeholder="发型、瞳色、经典服装、标志配件、气质等"></textarea><details><summary>高级编辑 / JSON 导入（可选）</summary><textarea id="charJSON30" rows="8" placeholder="粘贴角色档案 JSON"></textarea><button id="charImport301">读取 JSON 到编辑器</button></details><div class="actions spaced"><button class="primary" id="charSave30">保存角色 / 更新</button><button id="charExport30">导出角色档案</button></div><p id="charStatus30" class="status"></p>`;
  section.prepend(imp);
  let refs = {},
    pending = 0;
  const views = [
    ["original", "角色原画"],
    ["extra", "补充参考"],
    ["sheet", "合并三视图"],
    ["front", "正面"],
    ["side", "侧面"],
    ["back", "背面"],
  ];
  for (const [k, l] of views) {
    let d = el("div"),
      f = el("input"),
      im = picture("");
    im.className = "preview";
    im.hidden = true;
    im.id = "charImg30" + k;
    f.type = "file";
    f.accept = "image/*";
    f.onchange = async () => {
      if (!f.files[0]) return;
      pending++;
      try {
        let image = new Image(),
          url = URL.createObjectURL(f.files[0]);
        try {
          image.src = url;
          await image.decode();
          let c = document.createElement("canvas"),
            scale = Math.min(1, 1200 / Math.max(image.width, image.height));
          c.width = Math.round(image.width * scale);
          c.height = Math.round(image.height * scale);
          c.getContext("2d").drawImage(image, 0, 0, c.width, c.height);
          refs[k] = c.toDataURL("image/webp", 0.82);
          im.src = refs[k];
          im.hidden = false;
        } finally {
          URL.revokeObjectURL(url);
        }
      } catch (e) {
        AtelierI18n.alert("图片读取失败");
      } finally {
        pending--;
      }
    };
    d.append(
      el("label", l),
      f,
      im,
      btn("移除", () => {
        delete refs[k];
        im.hidden = true;
        f.value = "";
      }),
      btn("下载", () => {
        if (refs[k]) savePhoto(refs[k], l);
      }),
    );
    $3("charImages30").append(d);
  }
  function refreshImport() {
    let sel = $3("charTarget30"),
      v = sel.value;
    sel.replaceChildren();
    let o = el("option", "新增角色");
    o.value = "";
    sel.append(o);
    for (let r of s.roles) {
      let o = el("option", r.name);
      o.value = r.id;
      sel.append(o);
    }
    sel.value = s.roles.some((r) => r.id === v) ? v : "";
  }
  function loadChar() {
    let r = s.roles.find((r) => r.id === $3("charTarget30").value);
    refs = { ...(r?.references30 || {}) };
    $3("charName30").value = r?.name || "";
    $3("charDesc301").value = r?.z || "";
    if (r && uploadedPortrait4(r) && !Object.keys(refs).length) refs.original = r.img;
    $3("charJSON30").value = r
      ? JSON.stringify(
          {
            name: r.name,
            en: r.en,
            z: r.z,
            e: r.e,
            identity: r.identity30 || {},
            wardrobe: r.wardrobe30 || [],
            accessories: r.accessories30 || [],
          },
          null,
          2,
        )
      : "";
    for (const [k] of views) {
      let im = $3("charImg30" + k);
      im.alt = tRoleName(r);
      im.hidden = !isPictureSource(refs[k]);
      if (!im.hidden) im.src = refs[k];
      else im.removeAttribute("src");
    }
  }
  $3("charLoad30").onclick = loadChar;
  $3("charTarget30").onchange = loadChar;
  $3("charAnalyze30").onclick = async () => {
    $3("charStatus30").textContent = (await copyText(
      "请分析我上传的角色参考图，只依据可见特征，输出一段可直接粘贴的中文角色形象描述。包括发型、瞳色、五官、体型、经典服装、标志配件及可见气质。区分固定身份与可替换服装，未知项不猜测，不绑定画风、姿势或背景。",
    ))
      ? "已复制，请同时上传参考图"
      : "复制失败";
  };
  let imported = null;
  const oldLoad = loadChar;
  function resetLoad() {
    imported = null;
    oldLoad();
  }
  $3("charLoad30").onclick = resetLoad;
  $3("charTarget30").onchange = resetLoad;
  $3("charImport301").onclick = () => {
    try {
      let d = JSON.parse($3("charJSON30").value);
      if (typeof d.name !== "string" || typeof d.z !== "string") throw Error("需要 name 与 z");
      imported = d;
      $3("charName30").value = d.name;
      $3("charDesc301").value = d.z;
      for (const [k] of views) {
        let v = (d.references30 || {})[k] || (k === "original" ? d.img : "");
        if (typeof v === "string" && /^data:image\/(jpeg|png|webp|gif);base64,/.test(v)) {
          refs[k] = v;
          let im = $3("charImg30" + k);
          im.src = v;
          im.hidden = false;
        }
      }
      $3("charStatus30").textContent = "已读取，确认描述后保存";
    } catch (e) {
      $3("charStatus30").textContent = e.message;
    }
  };
  $3("charSave30").onclick = () => {
    if (pending) return AtelierI18n.alert("请等待图片读取完成");
    try {
      let existing = s.roles.find((r) => r.id === $3("charTarget30").value),
        d = { ...(imported || {}), z: $3("charDesc301").value.trim() },
        name = $3("charName30").value.trim();
      if (existing && !imported) {
        d.en = existing.en;
        d.e = existing.z === d.z ? existing.e : d.z;
        d.identity = existing.identity30;
        d.wardrobe = existing.wardrobe30;
        d.accessories = existing.accessories30;
      }
      if (typeof name !== "string" || !name.trim() || typeof d.z !== "string" || !d.z.trim())
        throw Error("需要名称与中文描述");
      let r = s.roles.find((r) => r.id === $3("charTarget30").value);
      if (r && !AtelierI18n.confirm("更新 " + r.name + " 的档案？")) return;
      let data = {
        name: name.trim(),
        en: (typeof d.en === "string" && d.en) || name,
        z: d.z,
        e: (typeof d.e === "string" && d.e) || d.z,
        identity30: d.identity || d.identity30 || {},
        wardrobe30: Array.isArray(d.wardrobe || d.wardrobe30) ? d.wardrobe || d.wardrobe30 : [],
        accessories30: Array.isArray(d.accessories || d.accessories30)
          ? d.accessories || d.accessories30
          : [],
        references30: { ...refs },
        img:
          refs.original ||
          refs.front ||
          (existing && uploadedPortrait4(existing)) ||
          refs.sheet ||
          refs.side ||
          refs.back ||
          refs.extra ||
          "",
      };
      if (r && builtInPortrait4(r)) {
        data.customPortrait = !!(refs.original || refs.front || uploadedPortrait4(r));
      }
      if (r) Object.assign(r, data);
      else {
        r = { id: uid(), ...data };
        s.roles.push(r);
      }
      render();
      renderLibrary();
      refreshImport();
      $3("charTarget30").value = r.id;
      imported = null;
      flushPersist();
      $3("charStatus30").textContent = "已写入共享角色库；建议导出完整备份。";
    } catch (e) {
      $3("charStatus30").textContent = "导入失败：" + e.message;
    }
  };
  $3("charExport30").onclick = () => {
    let r = s.roles.find((r) => r.id === $3("charTarget30").value);
    if (r) download(r.name + "-角色档案.json", JSON.stringify(r, null, 2), "application/json");
    else AtelierI18n.alert("请先保存角色");
  };
  nav.querySelector("[data-tab=library]").textContent = "画风管理";
  tab("studio");

  // v3.02 paired portrait extension
  const pairPanel = el("div", null, "panel");
  pairPanel.innerHTML = `<h2>双人配对头像 · 双生映像</h2><p class="muted">共享角色库；双人独立参数。合图由外部生图模型生成，本地裁切不调用 AI。</p><div id="pairFields302" class="fields spaced"></div><div class="actions spaced"><button id="pairRoll302">随机未锁定项</button><button id="pairCopy302">复制配方</button><button id="pairExport302">导出 TXT</button><button id="pairRefs302">下载双人参考图</button></div><textarea id="pairPrompt302" rows="18" readonly></textarea><p id="pairStatus302" class="status"></p><hr><h3>合图裁切</h3><input id="pairFile302" type="file" accept="image/*"><label>分割位置（%）</label><input id="pairSplit302" type="range" min="25" max="75" value="50"><div class="fields spaced"><div><canvas id="pairCanvasA302" style="width:100%;max-width:260px"></canvas><button id="pairSaveA302">保存 A</button></div><div><canvas id="pairCanvasB302" style="width:100%;max-width:260px"></canvas><button id="pairSaveB302">保存 B</button></div></div><label><input type="checkbox" id="pairCircle302">圆形预览（导出仍为方图）</label>`;
  const modebar = el("div", null, "actions spaced");
  const singleLayout = avatar.firstElementChild;
  modebar.append(
    btn("单人头像", () => switchPair(false)),
    btn("双人配对 / 同框", () => switchPair(true)),
  );
  avatar.prepend(modebar);
  avatar.append(pairPanel);
  pairPanel.hidden = true;
  function pairState() {
    return s.pair302 || (s.pair302 = { v: {}, locks: {}, active: false });
  }
  function switchPair(on) {
    pairState().active = on;
    singleLayout.hidden = on;
    singleLayout.style.display = on ? "none" : "";
    pairPanel.hidden = !on;
    pairPanel.style.display = on ? "" : "none";
    if (on) pairRender();
    persist();
  }
  function pairOptions(role) {
    let old = av().role;
    try {
      av().role = role;
      return controlsFor();
    } finally {
      av().role = old;
    }
  }
  function pairRender() {
    let p = pairState(),
      v = p.v,
      root = $3("pairFields302");
    root.replaceChildren();
    let fields = [];
    function field(k, l, opts, lock = true) {
      if (!opts.length) return;
      let d = el("div", null, "field"),
        sel = el("select");
      d.append(el("label", l));
      for (let [id, n] of opts) {
        let o = el("option", n);
        o.value = id;
        sel.append(o);
      }
      if (!opts.some((x) => x[0] === v[k])) v[k] = opts[0][0];
      sel.value = v[k];
      sel.onchange = () => {
        v[k] = sel.value;
        if (lock) p.locks[k] = true;
        pairRender();
      };
      let bar = el("div", null, "control");
      bar.append(sel);
      if (lock) {
        bar.append(
          btn(p.locks[k] ? "已锁" : "锁定", () => {
            p.locks[k] = !p.locks[k];
            pairRender();
          }),
        );
      }
      d.append(bar);
      root.append(d);
      if (lock) fields.push([k, opts]);
    }
    let options = (x) => x.map((t) => [t, t]);
    let roles = s.roles.map((r) => [r.id, r.name]);
    field("a", "角色 A", roles, false);
    if (!v.b && roles.length > 1) v.b = roles[1][0];
    field("b", "角色 B", roles, false);
    field(
      "style",
      "共享画风",
      s.styles.map((r) => [r.id, r.name]),
      false,
    );
    field("relation", "关系氛围", options(["闺蜜", "情侣", "姐妹", "搭档", "挚友", "自由"]));
    field(
      "mode",
      "配对构图",
      options(["相向呼应", "跨图互动", "镜像构图", "互补主题", "表情反差", "同场景分镜"]),
    );
    field("output", "输出方式", options(["2:1 横向合图", "两张独立 1:1", "1:1 双人同框"]), false);
    field(
      "theme",
      "主题",
      options(["共享甜品", "共伞", "共享耳机", "日月呼应", "冷暖对照", "碰杯", "自由主题"]),
    );
    for (let side of ["a", "b"])
      for (let [k, l, o] of pairOptions(v[side]))
        if (["expression", "outfit", "pose", "angle", "accessory", "crop"].includes(k))
          field(side + k, side.toUpperCase() + " · " + l, options(o));
    for (let [k, l, o] of pairOptions(v.a))
      if (["bg", "light", "mood", "composition"].includes(k)) field(k, l, options(o));
    let a = s.roles.find((r) => r.id === v.a),
      b = s.roles.find((r) => r.id === v.b),
      st = s.styles.find((r) => r.id === v.style);
    let describe = (r, side) =>
      [
        r?.name + "：" + r?.z,
        ...pairOptions(v[side])
          .filter(([k]) => ["expression", "outfit", "pose", "angle", "accessory", "crop"].includes(k))
          .map(([k, l]) => l + "：" + v[side + k]),
      ].join("\n");
    let common = [
      "【共享画风】",
      pure303(st, "zh"),
      hard303(st, "zh"),
      "仅继承视觉语言，不继承不相容的原版式。",
      "【配对导演】",
      v.relation + " / " + v.mode + " / " + v.theme,
      "背景：" + v.bg + "；光线：" + v.light + "；氛围：" + v.mood + "；构图：" + v.composition,
      "两个角色独立锁定身份与配件，明确换装仅替换衣物；互动道具与手部接触合理，面部与头饰处于各自圆形安全区。无文字、水印、额外人物。",
      st?.negativeZh || st?.neg || "",
    ].join("\n");
    let output =
      v.output === "两张独立 1:1"
        ? [
            common +
              "\n【本次仅生成 A】\n" +
              describe(a, "a") +
              "\n1:1 单图，配对另一张的视线、色彩、比例和光线。",
            common + "\n【本次仅生成 B】\n" + describe(b, "b") + "\n1:1 单图，与 A 图参考保持一致。",
          ].join("\n\n—— 分别提交两段提示词 ——\n\n")
        : common +
          "\n【角色 A】\n" +
          describe(a, "a") +
          "\n【角色 B】\n" +
          describe(b, "b") +
          "\n" +
          (v.output === "2:1 横向合图"
            ? "2:1 横图，左 A 右 B，各占精确一半，各自完整 1:1 头像；中线不加边框，跨图互动可在边界呼应但不遮脸。"
            : "1:1 双人同框，两个角色清晰可辨。");
    if (st?.hard303 && v.output !== "两张独立 1:1")
      output =
        "【无法生成：版式冲突】此画风只允许一个角色实例；请选择两张独立 1:1，分别生成，或选择其他画风。";
    $3("pairPrompt302").value = output;
    $3("pairStatus302").textContent =
      v.a === v.b ? "当前选择同一角色两次，请确认是否有意使用同角色配对。" : "";
    $3("pairRoll302").onclick = () => {
      for (let [k, o] of fields)
        if (!p.locks[k]) {
          let q = o.filter((x) => x[0] !== v[k]);
          if (q.length) v[k] = q[Math.floor(Math.random() * q.length)][0];
        }
      pairRender();
    };
    persist();
  }
  $3("pairCopy302").onclick = async () => {
    $3("pairStatus302").textContent = (await copyText($3("pairPrompt302").value))
      ? "已复制"
      : "请手动复制";
  };
  $3("pairExport302").onclick = () => download("双人配对头像.txt", $3("pairPrompt302").value);
  $3("pairRefs302").onclick = () => {
    for (let k of ["a", "b"]) {
      let r = s.roles.find((r) => r.id === pairState().v[k]);
      const ref = roleReference4(r);
      if (ref) savePhoto(ref, k + "-" + r.name);
    }
  };
  let pairImage = null;
  function cropPair() {
    if (!pairImage) return;
    let w = pairImage.naturalWidth,
      h = pairImage.naturalHeight,
      split = Math.round((w * Number($3("pairSplit302").value)) / 100);
    for (let [id, x, width] of [
      ["A", 0, split],
      ["B", split, w - split],
    ]) {
      let c = $3("pairCanvas" + id + "302"),
        n = Math.min(width, h);
      c.width = c.height = n;
      c.getContext("2d").drawImage(pairImage, x + (width - n) / 2, (h - n) / 2, n, n, 0, 0, n, n);
    }
  }
  $3("pairFile302").onchange = async () => {
    let f = $3("pairFile302").files[0];
    if (!f) return;
    let u = URL.createObjectURL(f);
    try {
      let im = new Image();
      im.src = u;
      await im.decode();
      pairImage = im;
      cropPair();
    } catch (e) {
      $3("pairStatus302").textContent = "图片读取失败";
    } finally {
      URL.revokeObjectURL(u);
    }
  };
  $3("pairSplit302").oninput = cropPair;
  $3("pairCircle302").onchange = () => {
    for (let k of ["A", "B"])
      $3("pairCanvas" + k + "302").style.borderRadius = $3("pairCircle302").checked ? "50%" : "0";
  };
  for (let k of ["A", "B"])
    $3("pairSave" + k + "302").onclick = () => {
      if (!pairImage) return;
      let a = document.createElement("a");
      a.href = $3("pairCanvas" + k + "302").toDataURL("image/png");
      a.download = "头像-" + k + ".png";
      a.click();
    };
  const pairOldTab = tab;
  tab = function (t) {
    pairOldTab(t);
    if (t === "avatar30") switchPair(pairState().active);
  };
  switchPair(false);
})();
