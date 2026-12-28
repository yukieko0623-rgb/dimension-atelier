function roleEditor(root, draft) {
  const r = normalizeRole(draft),
    inputs = {};
  root.append(
    el(
      "p",
      "完整描述保留供旧档案使用。生成时分别读取下列字段，身份栏只填外貌与标志性配饰。",
      "wide muted",
    ),
  );
  for (const [k, name] of Object.entries({
    identity: "身份锚点",
    classicOutfit: "原设服装",
    chibiIdentity: "简化身份（Q版 / 像素）",
    signatureProp: "标志道具",
  })) {
    inputs[k] = {};
    for (const side of ["z", "e"]) {
      const box = el("div"),
        i = el("textarea");
      i.rows = 3;
      i.id = k + "-" + side;
      i.value = r[k]?.[side] || "";
      const label = el("label", name + (side === "z" ? " · 中文" : " · English"), "label");
      label.htmlFor = i.id;
      inputs[k][side] = i;
      box.append(label, i);
      root.append(box);
    }
  }
  const sleeve = el("input"),
    lab = el("label", null, "wide checkboxline");
  sleeve.type = "checkbox";
  sleeve.checked = r.longSleeveClassic === true;
  lab.append(sleeve, document.createTextNode("原设为长袖，可启用遮腕提示"));
  root.append(lab);
  return () => {
    draft.longSleeveClassic = sleeve.checked;
    for (const [k, { z, e }] of Object.entries(inputs))
      draft[k] = irPair(z.value.trim(), e.value.trim());
    draft.z ||= draft.identity.z;
    draft.e ||= draft.identity.e;
    if (!draft.identity.z) draft.identity = irPair(draft.z, draft.e || draft.z);
    if (!draft.chibiIdentity.z) draft.chibiIdentity = { ...draft.identity };
  };
}
function zoneFilter42(st) {
  const zone = $("zones42").dataset.zone || "all";
  return zone === "all" || zone42(st) === zone;
}
function zones42() {
  const bar = $("zones42");
  for (const b of bar.querySelectorAll("button")) {
    const z = b.dataset.zone;
    b.setAttribute("aria-pressed", String(!styleLibrary.ids && z === bar.dataset.zone));
    b.querySelector("span").textContent = s.styles.filter(
      (st) => z === "all" || zone42(st) === z,
    ).length;
    b.onclick = () => {
      sectionBrowser.reset();
      bar.dataset.zone = z;
      renderStyleChoices();
      $("styles").scrollTop = 0;
    };
  }
}
function badge42(b, x) {
  b.dataset.zone = zone42(x);
  b.dataset.styleId = x.id;
  if (zone42(x) === "kit" || enhanced42(x))
    b.append(el("span", zone42(x) === "kit" ? "精装模块" : "微创增强", "badge42"));
}
function drawTrait42(st, t) {
  const data = traitData42(st);
  if (data.locks[t.id]) return;
  const prev = data.values[t.id] || t.defaultId,
    others = t.options.filter((o) => o.id !== prev);
  if (others.length) data.values[t.id] = others[Math.floor(Math.random() * others.length)].id;
}
function traitData42(st) {
  const all = (s.values._traits42 ??= {});
  return (all[st.id] ??= { values: {}, locks: {} });
}
function panel42() {
  const st = s.styles.find((x) => x.id === s.style),
    box = $("traits42");
  box.hidden = !st?.styleTraits?.length || zone42(st) !== "director";
  box.replaceChildren();
  if (box.hidden) return;
  $("extra").value = s.extra || "";
  const data = traitData42(st);
  const head = el("div", null, "p41head");
  head.append(el("h3", "画风微调"));
  if (isOpenIR(s.values._bb221?.mode)) {
    const bb = s.values._bb221;
    const preview = btn(
      bb.secret ? "显示提示词" : "隐藏提示词",
      () => {
        bb.secret = !bb.secret;
        render();
      },
      "small",
    );
    preview.id = "preview42";
    preview.setAttribute("aria-pressed", String(!bb.secret));
    head.append(preview);
  }
  head.append(el("span", "自由导演区", "pill"));
  box.append(head);
  const items = selectedTraits42(st, s);
  st.styleTraits.forEach((t, i) => {
    const active = items[i],
      locked = !!data.locks[t.id],
      line = el("div", null, "traitLine42");
    const label = el("label", t.label),
      sel = el("select");
    label.htmlFor = sel.id = "trait42-" + t.id;
    for (const o of t.options) {
      const opt = el("option", o.label);
      opt.value = o.id;
      sel.append(opt);
    }
    sel.value = active.id;
    const refresh = (id) => {
      render();
      $(id)?.focus({ preventScroll: true });
    };
    sel.onchange = () => {
      data.values[t.id] = sel.value;
      data.locks[t.id] = true;
      refresh(sel.id);
    };
    const dice = btn(
      "🎲 随缘",
      () => {
        drawTrait42(st, t);
        refresh(dice.id);
      },
      "small",
    );
    dice.disabled = locked;
    dice.id = "draw42-" + t.id;
    const lock = btn(
      locked ? "🔒 已锁定" : "🔓 锁定",
      () => {
        data.locks[t.id] = !locked;
        refresh(lock.id);
      },
      "small",
    );
    lock.setAttribute("aria-pressed", String(locked));
    lock.id = "lock42-" + t.id;
    lock.setAttribute("aria-label", t.label + (locked ? "解锁" : "锁定"));
    line.append(label, sel, dice, lock);
    box.append(line);
    if (active.cameraHintZh)
      box.append(
        el(
          "p",
          s.locks.camera ? "已沿用手动机位 · " + s.values.camera : "建议机位 · " + active.cameraHintZh,
          "muted",
        ),
      );
  });
  box.append(el("small", "手选自动锁定。解锁后，抽取新组合时也会重抽此项。", "muted"));
  $("fields").closest(".panel").querySelector(".sectionhead").after(box);
  $("decouple303Status").textContent = "微调只改变当前画风。场景、服装和动作沿用通用导演设置。";
}
function unlock42(head, st, data) {
  const label = el("label", null, "unlock42"),
    toggle = el("input");
  toggle.type = "checkbox";
  toggle.id = "unlock42";
  toggle.checked = !!data.unlocked;
  label.append(toggle, document.createTextNode("🔓 解锁自由导演（允许叠加通用场景/换装/视觉配方）"));
  head.append(label);
  toggle.onchange = () => {
    data.unlocked = toggle.checked;
    render();
    $("unlock42")?.focus({ preventScroll: true });
  };
  if (!data.unlocked) return;
  $("layout").parentElement.hidden = $("textmode").parentElement.hidden = false;
  $("decouple303Status").textContent =
    "自由混搭已开启。通用场景与视觉配方参与生成，手动锁定的机位和换装优先。";
}

for (const st of styles0) {
  builtins.set(st.id, st);
  if (st.meta?.fidelityMode === "strict_raw") rawLibrary.set(st.id, Object.freeze(irPair(st.z, st.e)));
}
roles0.forEach((r) => Object.assign(r, normalizeRole(r)));
// Legacy defaults are retained solely as migration fingerprints.
const legacyRoles4 = new Map(roles0.map((r) => [r.id, r]));
const reality4 = styles0.find((x) => x.id === "reality"),
  oldReality4 = irPair(reality4.z, reality4.e);
const ROLES_V4 = official.filter((r) => r.id !== "customrole");
const shortLooks4 = [
  ["深紫黑金边披肩与酒红蕾丝背心裙", "Dark plum capelet and burgundy lace pinafore"],
  ["白蓝金四角星芒圣女长裙", "White and blue saint gown with gold four-point stars"],
  ["象牙白与深蓝金边圣女礼裙", "Ivory and navy clerical gown with gold trim"],
  [
    "宽檐星纹魔女帽、暖酒红魔导长外套与象牙白百褶短裙",
    "Starred witch hat, burgundy mage coat and ivory pleated skirt",
  ],
  [
    "森林墨绿鎏金学者短外套与象牙白及膝裙，腰间挂怀表",
    "Gold-trimmed forest-green scholar jacket, ivory skirt and pocket watch",
  ],
  [
    "焦糖深棕魔术师燕尾短装、青色领结和暖橘南瓜短裤",
    "Brown magician tailcoat, turquoise bow tie and orange pumpkin shorts",
  ],
  [
    "绯红短披肩、象牙白七分袖衬衫、腰裙与深棕短裤",
    "Crimson capelet, ivory three-quarter sleeves, overskirt and brown shorts",
  ],
  [
    "梅紫盘扣短袖与炭灰炼金围裙，腰侧挂紫色药剂瓶",
    "Short-sleeve plum frog-button top and charcoal alchemy apron with purple vials",
  ],
  ["浅蓝白菱格扑克爱丽丝洋装与条纹蝴蝶结", "Blue and white argyle Alice dress with striped bows"],
];
const concise4 = [
  [
    "粉色长直姬发、平切鬓角、红瞳、左侧深红玫瑰黑金蝴蝶结",
    "Pink hime cut, blunt sidelocks, red eyes, striped dark bow with a crimson rose on the left",
  ],
  [
    "银白宽束波浪长发、深蓝星空瞳带金色四角星芒、右侧蓝蝴蝶结与白花",
    "Broad silver-white waves, deep blue eyes with golden four-point glints, right-side blue bow and white flower",
  ],
  [
    "浅冰蓝对称双低马尾、翡翠绿瞳、白花金十字圣女贝雷帽",
    "Ice-blue low twin-tails, emerald eyes and saint beret with white flower and gold cross",
  ],
  [
    "暖栗棕中长发、深红丝带半扎星结、石榴红瞳",
    "Chestnut hair half tied with a crimson ribbon, garnet eyes",
  ],
  [
    "暖金低盘编发、金叶簪、精灵尖耳、冰蓝瞳与金丝圆眼镜",
    "Blonde braided low bun, leaf pin, elf ears, icy blue eyes and round gold glasses",
  ],
  [
    "暖橘短波波头、橘色猫耳猫尾、绿松石青瞳、右侧迷你礼帽",
    "Orange bob, cat ears and tail, turquoise eyes, tilted miniature top hat on the right",
  ],
  [
    "绯红高马尾、脑后白色大蝴蝶结、星芒紫瞳",
    "Crimson high ponytail, large white bow and violet starry eyes",
  ],
  [
    "梅子紫双丸子头、流苏紫晶花饰、额前黄铜护目镜、紫水晶瞳",
    "Plum double buns, crystal flowers and tassels, brass forehead goggles and amethyst eyes",
  ],
  [
    "银白冰蓝齐肩短卷波波头，披散至锁骨上方，发尾外翘、雪白猫耳与蓝尾尖、灰蓝瞳、右耳旁浅冰蓝小礼帽（画面左上方）",
    "Loose silver-white curly bob above the collarbone with outward ice-blue tips, white cat ears and blue-tipped tail, misty ice-blue eyes, tiny ice-blue top hat by her right ear (upper-left of frame)",
  ],
];
const sheetKeys4 = new Map();
for (const [i, r] of ROLES_V4.entries()) {
  const sheet = paths[r.img] || "";
  Object.assign(r, {
    img: sheet,
    references30: { sheet },
    z: r.id === "flatwhite" ? r.z : r.identity.z + "。" + r.classicOutfit.z,
    e: r.identity.e + ". " + r.classicOutfit.e,
  });
  if (sheet) sheetKeys4.set(sheet, "atelier:sheet:" + r.id);
  atoms[r.id] = [
    r.identity,
    r.classicOutfit,
    r.chibiIdentity,
    irPair(...shortLooks4[i]),
    irPair(...concise4[i]),
  ];
}
roles0.splice(
  0,
  roles0.length,
  ...ROLES_V4,
  official.find((r) => r.id === "customrole"),
);
// Legacy img values can be old thumbnails or whole sheets. Only explicit uploads
// override a built-in portrait. New and custom roles keep their own image.
function builtInPortrait4(role) {
  return Object.hasOwn(ATELIER.avatars, role.id) ? ATELIER.avatars[role.id] : "";
}
function uploadedPortrait4(role) {
  if (!isPictureSource(role.img)) return "";
  if (!builtInPortrait4(role)) return role.img;
  return role.customPortrait === true && role.img.startsWith("data:") &&
    role.img !== role.references30?.sheet && !sheetKeys4.has(role.img) ? role.img : "";
}
function roleReference4(role) {
  if (!role) return "";
  return uploadedPortrait4(role) || role.references30?.sheet || "";
}
function portrait4(role) {
  const original = builtInPortrait4(role);
  const src = uploadedPortrait4(role) || original;
  if (!src) return null;
  const box = el("span", null, "face4");
  box.dataset.original = "";
  box.dataset.roleId = role.id;
  const img = el("img");
  img.alt = tRoleName(role);
  img.loading = "eager";
  img.decoding = "async";
  img.addEventListener("error", () => {
    if (original) {
      // An invalid override must not replace an official face with an initial.
      if (img.getAttribute("src") !== original) img.src = original;
      else img.remove();
    } else {
      box.classList.add("initial");
      box.textContent = Array.from(tRoleName(role))[0] || "·";
    }
  });
  img.src = src;
  box.append(img);
  return box;
}
document.addEventListener("atelier:locale", () => {
  for (const box of document.querySelectorAll(".face4[data-role-id]")) {
    const role = s.roles.find(r => r.id === box.dataset.roleId);
    if (!role) continue;
    const name = tRoleName(role);
    if (box.firstElementChild) box.firstElementChild.alt = name;
    else if (box.classList.contains("initial")) box.textContent = Array.from(name)[0] || "·";
  }
});
function storeValue4(k, v) {
  return (k === "img" || k === "sheet") && sheetKeys4.has(v) ? sheetKeys4.get(v) : v;
}
function loadValue4(k, v) {
  if ((k === "img" || k === "sheet") && typeof v === "string" && v.startsWith("atelier:sheet:"))
    return ROLES_V4.find((x) => "atelier:sheet:" + x.id === v)?.img ?? v;
  return v;
}
function migrateRoster4(p) {
  if (!["gpt", "nanobanana", "mj"].includes(p.targetPlatform)) p.targetPlatform = "gpt";
  p.useSignatureProp ??= false;
  if (p.rosterVersion >= 4) return;
  const reality = p.styles.find((x) => x.id === "reality");
  if (reality) for (const k of ["z", "e"]) if (reality[k] === oldReality4[k]) reality[k] = reality4[k];
  for (const base of roles0) {
    const r = p.roles.find((x) => x.id === base.id),
      old = legacyRoles4.get(base.id);
    if (!r) {
      p.roles.push(clone(base));
      continue;
    }
    if (!old || base.id === "customrole" || old.z !== r.z || old.e !== r.e) continue;
    for (const k of ["identity", "classicOutfit", "chibiIdentity"]) {
      const v = r[k],
        matches = (t) => t && v?.z === t.z && v?.e === t.e;
      if (!v || matches(old[k]) || (k === "identity" && matches(identity309[r.id])))
        r[k] = { ...v, ...base[k] };
    }
    r.z = base.z;
    r.e = base.e;
    r.longSleeveClassic ??= base.longSleeveClassic;
    r.signatureProp ??= clone(base.signatureProp);
    if (r.img === old.img || r.img == null) r.img = base.img;
    r.references30 ??= {};
    r.references30.sheet ??= base.img;
  }
  const rank = (id) => roles0.findIndex((x) => x.id === id);
  p.roles.sort((a, b) => (rank(a.id) < 0 ? 99 : rank(a.id)) - (rank(b.id) < 0 ? 99 : rank(b.id)));
  p.rosterVersion = 4;
}
function workbenchOptions(config = {}) {
  const mode = ["transfer", "meta"].includes(config.mode) ? config.mode : "create";
  return {
    mode,
    fidelity: config.fidelity === "reshape" ? "reshape" : "strict",
    colorStrategy: config.colorStrategy === "target" ? "target" : "original",
    extraNote: typeof config.extraNote === "string" ? config.extraNote.replace(/[\r\n]+/g, " ") : "",
    ...metaOptions(config),
    createStyle: mode === "create" ? undefined : config.createStyle || config.style,
    transferStyle: mode === "transfer" ? undefined : config.transferStyle,
    metaStyle: mode === "meta" ? undefined : config.metaStyle,
  };
}
function prepareStyle(st) {
  if (st.id === "ligne") {
    const current = byId.get(st.id);
    if (st.name === "法式清线漫画") st.name = current.name;
    if (st.en === "French Ligne Claire") st.en = current.en;
  }
  // Upgrade the previous built-in prompts independently, preserving user edits.
  if (st.id === "chibi_photo_overlay") {
    const current = byId.get(st.id);
    const previousZh = current.z.replace(
      /鼻梁留白。睁眼时，.*?平直克制。/,
      "鼻梁留白，平直微粗的上睫毛轻轻下斜，慵懒半睁的眼睛透着呆萌感。饱满椭圆瞳孔呈低饱和、上深下浅的通透渐变，高光克制，眼角微露眼白，",
    );
    const previousEn = current.e.replace(
      /A minimalist lazy,.*?relaxed charm\. /,
      "Minimalist face featuring sleepy half-lidded eyes with gently sloped thick upper lashes, large plump rounded oval irises with soft vertical gradient (deeper upper tone, softly translucent lower tone), a small peek of white sclera at the corners, soft pink cheek blush, and a tiny cat-like mouth. ",
    );
    if (st.z === previousZh) st.z = current.z;
    if (st.e === previousEn) st.e = current.e;
  }
  if (st.id === laceId421 && !st.laceVersion) upgradeLace421(st);
  st.zone = zone42(st);
  st.meta = getStyleMeta(st);
}
// Stored selections use Chinese labels, including locked fields and saved recipes.
function migratePovHands(p) {
  const current = byId.get("glossy_luminous_pov");
  const style = p.styles.find(st => st.id === current.id);
  // Only upgrade intact factory text from either previous POV template.
  const compositions = [
    "The composition features a steep downward wide-angle first-person POV where the viewer's own outstretched hand enters the frame (such as petting the character's head or gesturing in the foreground) with soft, creamy optical foreground lens blur, creating intimate POV immersion.",
    "The composition features a steep downward wide-angle first-person female POV where the viewer's own slender, delicate feminine outstretched hand with graceful fingers and a soft sleeve cuff enters the frame (such as gently petting the character's head or gesturing in the foreground) with soft, creamy optical foreground lens blur, creating intimate, tender girl-to-girl POV immersion.",
    "The composition features a steep downward wide-angle first-person female POV where the viewer's own anatomically accurate, slender, delicate feminine outstretched hand with graceful fingers and a soft sleeve cuff enters naturally from the matching side of the frame (with the thumb oriented inward toward the viewer's centerline), gently petting the character's head or gesturing in soft, creamy optical foreground lens blur, creating intimate, tender girl-to-girl POV immersion.",
  ];
  if (style && compositions.some(line => style.e === current.e.replace(/The composition features .*?immersion\./, line)))
    style.e = current.e;

  const camera = {
    z: "贴脸广角第一人称手部虚化",
    anchors: [
      "close-up high-angle first-person POV shot with softly blurred foreground hand",
      "close-up high-angle first-person female POV shot with a softly blurred slender feminine foreground hand",
      "close-up high-angle first-person female POV shot with a softly blurred, anatomically accurate slender feminine foreground hand entering from the matching side with thumb oriented inward",
    ],
  };
  const action = {
    z: "第一人称揉头杀（手部前置虚焦）",
    anchors: [
      "first-person POV headpatting gesture ruffling her hair with foreground soft blur",
      "first-person female POV headpatting gesture with a delicate slender feminine hand gently ruffling her hair in soft foreground blur",
      "first-person female POV headpatting gesture with an anatomically accurate, delicate slender feminine hand entering from the matching side (thumb oriented inward) gently ruffling her hair in soft foreground blur",
    ],
  };
  const configs = [p, ...(p.history || []).map(r => r.config), ...(p.favorites || []).map(r => r.config)];
  for (const key of ["camera", "mido", "elumi", "single"]) {
    const field = key === "camera" ? "camera" : "action";
    const old = field === "camera" ? camera : action;
    const label = current.profile[field];
    const pool = p.pools[key];
    const row = pool.find(item => item.z === label) || pool.find(item => item.z === old.z);
    if (row) {
      row.z = label;
      if (old.anchors.includes(row.e)) row.e = defaults[key].find(item => item.z === label).e;
    }
    if (style?.profile?.[field] === old.z) style.profile[field] = label;
    for (const config of configs)
      if (config?.values?.[key] === old.z) config.values[key] = label;
  }
}
function migrateIR(p) {
  Object.assign(p, workbenchOptions(p));
  for (const st of upgradeStyles)
    if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
  p.hasCharRef ??= true;
  p.hairHandSafe ??= true;
  migrateRoster4(p);
  // Version 4 saves predate Flat White. Keep existing records and their order intact.
  if (p.rosterVersion < 5) {
    if (!p.roles.some(r => r.id === "flatwhite")) {
      const index = p.roles.findIndex(r => r.id === "customrole");
      p.roles.splice(index < 0 ? p.roles.length : index, 0, clone(ROLES_V4.find(r => r.id === "flatwhite")));
    }
    p.rosterVersion = 5;
  }
  for (const r of p.roles) {
    const file = "assets/roles/" + r.id + ".webp";
    const token = "atelier:sheet:" + r.id;
    if (builtInPortrait4(r)) {
      const base = ROLES_V4.find(x => x.id === r.id);
      // Upgrade only matching factory values, preserving edited fields and uploaded sheets.
      if (r.id === "flatwhite") {
        const oldZh = "银白色发梢与内层浅冰蓝渐变的及肩微卷中长发配轻盈齐刘海，头顶雪白蓬松猫耳（淡粉内耳）与尾尖渐变为浅冰蓝的蓬松雪白猫尾（靠近尾尖处系黑白条纹丝带蝴蝶结）；冰雾灰蓝色瞳孔；右侧偏戴迷你浅冰蓝丝带礼帽";
        const oldEn = "Silver-white shoulder-length wavy hair fading to pale ice-blue at the inner layers and tips with wispy straight bangs, fluffy snow-white cat ears with pale pink inner ears, and a fluffy snow-white cat tail fading to pale ice-blue at the tip tied with a black-and-white striped ribbon bow near the tip; misty ice-gray-blue eyes; a miniature pale ice-blue ribbon top hat worn tilted on her right side";
        const prior = { z: oldZh + "。" + base.classicOutfit.z, e: oldEn + ". " + base.classicOutfit.e };
        if (r.z === prior.z && r.e === prior.e) {
          r.z = base.z;
          r.e = base.e;
          if (r.description === prior.z) r.description = base.description;
          if (r.descriptionEn === prior.e) r.descriptionEn = base.descriptionEn;
          if (r.identity?.z === oldZh && r.identity.e === oldEn) r.identity = clone(base.identity);
          if (r.chibiIdentity?.z === "银白冰蓝卷发、雪白猫耳与蓝尾尖、灰蓝瞳、右侧浅冰蓝小礼帽" &&
              r.chibiIdentity.e === "Silver curls with ice-blue tips, white cat ears and a blue-tipped tail, gray-blue eyes and a tiny ice-blue top hat on the right")
            r.chibiIdentity = clone(base.chibiIdentity);
        }
      }
      // Only backfill an untouched appearance. An explicitly empty translation is intentional.
      if (typeof r.descriptionEn !== "string" && r.z === base.z && r.e === base.e)
        r.descriptionEn = base.descriptionEn;
      // Restore missing or obsolete sheet links across editions. Leave uploads intact.
      const sheet = paths[file] || "";
      if (r.img === file || r.img === token) r.img = sheet;
      const saved = r.references30?.sheet;
      if (saved !== sheet && !(isPictureSource(saved) && saved.startsWith("data:"))) {
        r.references30 ??= {};
        r.references30.sheet = sheet;
      }
    }
    if (typeof r.descriptionEn !== "string") delete r.descriptionEn;
    Object.assign(r, normalizeRole(r));
  }
  p.styles.forEach(prepareStyle);
  for (const [k, items] of Object.entries(defaults))
    if (!Array.isArray(p.pools[k]) || !p.pools[k].length) p.pools[k] = clone(items);
  // Pool indices are catalog keys. Append only the new rows once, keeping user edits and deletions.
  if (!p.dailyShotsAdded) {
    const ranges = {
      scene: [324, 7],
      camera: [128, 4],
      light: [177, 4],
      pose: [78, 1],
      composition: [157, 5],
    };
    for (const [key, [start, count]] of Object.entries(ranges)) {
      const pool = p.pools[key];
      for (const item of defaults[key].slice(start, start + count))
        if (!pool.some((x) => x.z === item.z)) pool.push(clone(item));
    }
    p.dailyShotsAdded = true;
  }
  migratePovHands(p);
  // Saved libraries may already include the earlier daily-shot rows.
  if (!p.directorElementsAdded) {
    const starts = {
      camera: 132, scene: 331, mido: 223, elumi: 223, single: 212,
      exprM: 101, exprE: 100, expr: 99,
    };
    for (const [key, start] of Object.entries(starts)) {
      const pool = p.pools[key];
      for (const item of defaults[key].slice(start))
        if (!pool.some(x => x.z === item.z)) pool.push(clone(item));
    }
    p.directorElementsAdded = true;
  }
  for (const rec of [...(p.history || []), ...(p.favorites || [])])
    if (rec.config) {
      Object.assign(rec.config, workbenchOptions(rec.config));
      rec.config.targetPlatform ??= "gpt";
      rec.config.useSignatureProp ??= false;
      rec.config.hasCharRef ??= true;
      rec.config.hairHandSafe ??= true;
    }
  return p;
}
const platforms4 = {
  gpt: ["ChatGPT", "负面词单独参考，复制时仅包含正文和画风红线。"],
  nanobanana: ["Nano Banana", "Nano Banana 已将约束内化为正面物理描述，无需负面词"],
  mj: ["MJ V9", "MJ V9 固定纯英文长句 + 标准参数"],
};
let preview4 = null;
function renderStyleWorkbench() {
  if (!s.styles.some((x) => x.id === s.style)) s.style = s.styles[0].id;
  renderStyleChoices();
  if (s.mode === "transfer")
    for (const key of ["fidelity", "colorStrategy", "extraNote"]) $(key).value = s[key];
  updatePreview4();
  status("");
  persist();
  renderRecords();
}
for (const button of $("workbenchModes").querySelectorAll("button")) {
  button.onclick = () => {
    const mode = button.dataset.mode;
    if (mode === s.mode) return;
    // s.style is the active selection. A first visit inherits it, later visits restore it.
    s[s.mode + "Style"] = s.style;
    const saved = s[mode + "Style"];
    if (s.styles.some((style) => style.id === saved)) s.style = saved;
    s[mode + "Style"] = undefined;
    s.mode = mode;
    render();
  };
}
for (const key of ["fidelity", "colorStrategy", "extraNote", "metaSeed"]) {
  $(key).addEventListener(["extraNote", "metaSeed"].includes(key) ? "input" : "change", (event) => {
    s[key] = event.target.value;
    updatePreview4();
    persist();
  });
}
$("metaDraw").onclick = () => {
  const choices = metaSeeds.filter((item) => item.z !== s.metaSeed && item.e !== s.metaSeed);
  const item = choices[Math.floor(Math.random() * choices.length)];
  s.metaSeed = s.lang === "en" ? item.e : item.z;
  updatePreview4();
  persist();
};
for (const button of $("metaFocus").querySelectorAll("button")) {
  button.onclick = () => {
    const key = button.dataset.focus;
    s.metaFocus = s.metaFocus.includes(key) ? s.metaFocus.filter((x) => x !== key) : [...s.metaFocus, key];
    updatePreview4();
    persist();
  };
}
$("metaFreedom").onchange = (event) => {
  s.metaFreedom = event.target.value;
  updatePreview4();
  persist();
};
function updatePreview4(reuse = false) {
  if (!reuse || !preview4) {
    const ctx = resolveContext(s);
    preview4 = { ctx, ir: arbitrateAndBuildIR(ctx) };
  }
  const p = s.targetPlatform,
    mj = p === "mj",
    gpt = p === "gpt",
    meta = s.mode === "meta",
    result = PromptEngine.compile(p, s.lang, preview4);
  const [name, hint] = platforms4[p];
  const transfer = s.mode === "transfer";
  $("studio").classList.toggle("transfer", transfer);
  $("studio").classList.toggle("meta", meta);
  for (const b of $("workbenchModes").querySelectorAll("button"))
    b.setAttribute("aria-pressed", String(b.dataset.mode === s.mode));
  $("transferControls").hidden = !transfer;
  $("metaControls").hidden = !meta;
  if (meta) {
    const seed = metaSeedText(s.metaSeed, s.lang);
    if ($("metaSeed").value !== seed) $("metaSeed").value = seed;
    for (const button of $("metaFocus").querySelectorAll("button"))
      button.setAttribute("aria-pressed", String(s.metaFocus.includes(button.dataset.focus)));
    for (const radio of $("metaFreedom").querySelectorAll("input"))
      radio.checked = radio.value === s.metaFreedom;
  }
  $("layoutHint").hidden = !transfer || !preview4.ir.curated;
  $("imagePromptHint").hidden = !transfer || !mj;
  $("platformHint").hidden = transfer || meta;
  $("prompt").value = mj ? result : result.positive;
  $("negative").value = gpt ? result.negative : "";
  $("negative").parentElement.hidden = transfer || meta || !gpt;
  $("outputLabel").hidden = $("outputAuto").hidden = $("zh").hidden = $("en").hidden = mj && !meta;
  $("chat").hidden = !gpt || meta;
  if ($("bbGo221")) $("bbGo221").hidden = !gpt;
  $("copy").textContent = meta ? "复制元提示词" : "复制 " + name + " 提示词";
  $("platformHint").textContent =
    hint + (mj && /[\u3400-\u9fff]/.test(result) ? "。冻结原文、指定文字或自定义内容按原文保留。" : "");
  for (const b of $("platforms4").querySelectorAll("button")) {
    b.setAttribute("aria-pressed", String(b.dataset.platform === p));
  }
  for (const lang of ["zh", "en"]) {
    $(lang).classList.toggle("active", s.lang === lang);
    $(lang).setAttribute("aria-pressed", String(s.lang === lang));
  }
}
for (const b of $("platforms4").querySelectorAll("button"))
  b.onclick = () => {
    s.targetPlatform = b.dataset.platform;
    updatePreview4(true);
    persist();
  };
function recordPrompts4() {
  const ctx = resolveContext(s),
    ir = arbitrateAndBuildIR(ctx),
    p = s.targetPlatform;
  const run = (lang) =>
    p === "mj" ? { positive: compileMJ(ir, lang), negative: "" } : COMPILERS[p](ir, lang);
  return { zh: run("zh"), en: run("en") };
}
const featuredStyleId = "rqRealityFusionStreetSnap";
function fresh() {
  return {
    ...workbenchOptions(),
    rosterVersion: 5,
    targetPlatform: "gpt",
    useSignatureProp: false,
    hairHandSafe: true,
    hasCharRef: true,
    roles: clone(roles0),
    styles: clone(styles0),
    pools: clone(defaults),
    dailyShotsAdded: true,
    directorElementsAdded: true,
    selected: ["mido", "elumi"],
    style: featuredStyleId,
    values: {
      scene: defaults.scene[0].z,
      camera: defaults.camera[0].z,
      shot: "全身",
      light: defaults.light[1].z,
      duo: defaults.duo[1].z,
      mood: defaults.mood[0].z,
      outfit: defaults.outfit[0].z,
      "expr:mido": defaults.exprM[0].z,
      "expr:elumi": defaults.exprE[0].z,
    },
    locks: { outfit: true },
    ratio: "9:16",
    layout: "normal",
    extra: "",
    anti: true,
    lang: "zh",
    history: [],
    favorites: [],
    gallery: [],
    textmode: "none",
    version: 2,
  };
}
function migrate224(p) {
  if (!p || !Array.isArray(p.styles)) return p;
  const old = "retroMaximalZakka223",
    next = "retroMaximalistZakka223";
  const prior = [
    {
      id: "cinematicPrism223",
      name: "棱光瞬影·电影感映画",
      en: "Prismatic Cinematic Anime",
      ratio: "9:20",
      category: "电影感与光学幻想",
      z: "日系二维电影插画，精细彩色细线，强光处轮廓局部消隐；硬边赛璐璐与块面厚涂，完整大阴影、不规则碎色反光、克制渐变。低饱和冷或中性底色，暖白、香槟金、杏桃粉高光，小面积角色代表色。人物正面较深阴影但五官可读，环境明亮，明确逆光、发丝透光、纤细轮廓光与合理投影。具象二维绘景，准确透视，按需描绘剥落油漆、木纹、针织、金属、玻璃、水面碎反光；前中后景、引导线、非对称留白、克制辉光与景深。风动和粒子按场景选择。诗意、怀旧，兼容日常与幻想。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。",
      e: "Japanese 2D cinematic anime, delicate colored lineart with lost edges in strong light; hard-edged cel shading and selective painterly planes, coherent shadow masses, irregular broken-color reflected patches, restrained gradients. Muted cool or neutral base, ivory, champagne gold and peach highlights, small signature-color accents. Shadow-dominant readable face against luminous surroundings; directional backlight, translucent hair edges, thin rim light and coherent cast shadows. Representational painted environments, accurate perspective, material-specific chipped paint, wood, knit, metal, glass, water and fragmented reflection where appropriate. Foreground-midground-background, leading lines, asymmetry, intentional negative space, controlled bloom and depth of field. Scene-motivated wind and particles, poetic nostalgia, everyday or surreal settings. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.",
      neg: "photographic background, CGI, thick outlines, airbrush shading, crushed shadows, excessive bloom, neon pollution, distorted anatomy, watermark, signature, social media UI",
      img: "",
      source: "v2.23 参考归纳预览",
      raw: "日系二维电影插画，精细彩色细线，强光处轮廓局部消隐；硬边赛璐璐与块面厚涂，完整大阴影、不规则碎色反光、克制渐变。低饱和冷或中性底色，暖白、香槟金、杏桃粉高光，小面积角色代表色。人物正面较深阴影但五官可读，环境明亮，明确逆光、发丝透光、纤细轮廓光与合理投影。具象二维绘景，准确透视，按需描绘剥落油漆、木纹、针织、金属、玻璃、水面碎反光；前中后景、引导线、非对称留白、克制辉光与景深。风动和粒子按场景选择。诗意、怀旧，兼容日常与幻想。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。\n\nJapanese 2D cinematic anime, delicate colored lineart with lost edges in strong light; hard-edged cel shading and selective painterly planes, coherent shadow masses, irregular broken-color reflected patches, restrained gradients. Muted cool or neutral base, ivory, champagne gold and peach highlights, small signature-color accents. Shadow-dominant readable face against luminous surroundings; directional backlight, translucent hair edges, thin rim light and coherent cast shadows. Representational painted environments, accurate perspective, material-specific chipped paint, wood, knit, metal, glass, water and fragmented reflection where appropriate. Foreground-midground-background, leading lines, asymmetry, intentional negative space, controlled bloom and depth of field. Scene-motivated wind and particles, poetic nostalgia, everyday or surreal settings. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.\nNegative: photographic background, CGI, thick outlines, airbrush shading, crushed shadows, excessive bloom, neon pollution, distorted anatomy, watermark, signature, social media UI",
    },
    {
      id: "amberSoft223",
      name: "暮光蜜色·柔光映画",
      en: "Amber Softlight Anime",
      ratio: "2:3",
      category: "电影绘景与复古叙事",
      z: "精致日系二维近摄，流畅深褐细线和轻重变化，柔和脸型、精细睫毛、通透虹膜、克制高光和自然红晕。精细赛璐璐结合局部柔和过渡，清晰发束明暗与片状高光、衣物褶皱及丝缎反光；暖光与低饱和冷影、自然反射光、纤细轮廓光。半写实绘画环境、准确透视、摄影式景深与柔和散景，中近景优先而非强制。宁静浪漫生活瞬间。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。",
      e: "Refined Japanese 2D anime portrait, delicate flowing dark-brown or color-coordinated outlines and subtle line weight, soft facial shapes, fine lashes, translucent irises, restrained highlights and natural blush. Precise cel shading with selective soft transitions, coherent hair masses, irregular highlights, fabric folds and satin reflections. Warm directional light against muted cool shadows, reflected illumination and delicate rim lighting. Semi-realistic painted environment, coherent perspective, photographic depth of field and gentle bokeh; intimate medium-close framing optional. Calm nostalgic everyday mood. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.",
      neg: "photorealistic character, photo collage, CGI, plastic gloss, coarse outlines, excessive flare, distorted anatomy, watermark, signature, social media UI",
      img: "",
      source: "v2.23 参考归纳预览",
      raw: "精致日系二维近摄，流畅深褐细线和轻重变化，柔和脸型、精细睫毛、通透虹膜、克制高光和自然红晕。精细赛璐璐结合局部柔和过渡，清晰发束明暗与片状高光、衣物褶皱及丝缎反光；暖光与低饱和冷影、自然反射光、纤细轮廓光。半写实绘画环境、准确透视、摄影式景深与柔和散景，中近景优先而非强制。宁静浪漫生活瞬间。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。\n\nRefined Japanese 2D anime portrait, delicate flowing dark-brown or color-coordinated outlines and subtle line weight, soft facial shapes, fine lashes, translucent irises, restrained highlights and natural blush. Precise cel shading with selective soft transitions, coherent hair masses, irregular highlights, fabric folds and satin reflections. Warm directional light against muted cool shadows, reflected illumination and delicate rim lighting. Semi-realistic painted environment, coherent perspective, photographic depth of field and gentle bokeh; intimate medium-close framing optional. Calm nostalgic everyday mood. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.\nNegative: photorealistic character, photo collage, CGI, plastic gloss, coarse outlines, excessive flare, distorted anatomy, watermark, signature, social media UI",
    },
    {
      id: "vintageRoseGothic223",
      name: "复古玫瑰哥特",
      en: "Vintage Rose Gothic",
      ratio: "3:4",
      category: "绘本与手作",
      z: "暗黑童话、古董水彩印刷插画，细致深棕紫手绘线，优雅人偶般日系五官。褪色玫瑰粉、酒红、古董金、奶油棕、墨绿与柔暗阴影，清晰色块、局部水彩晕染和干笔旧纸纹。玫瑰、蕾丝、古董织物家具及巴洛克花纹按需选择，装饰有序不遮脸。柔暖局部光与深沉环境色，怀旧静谧。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。",
      e: "Dark fairy-tale Japanese illustration with antique watercolor-print character, fine variable-weight plum-brown hand-drawn lines, elegant doll-like anime features. Faded rose, burgundy, antique gold, creamy brown, muted forest green and soft dark values; defined color planes with selective watercolor washes, dry-brush traces and aged-paper grain. Scene-appropriate roses, lace, antique textiles and baroque ornament, ordered layers without obscuring face. Warm local lighting and deep ambient colors, nostalgic quiet elegance. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.",
      neg: "photorealism, CGI, plastic gloss, neon, smooth vector line, overwhelming decoration, distorted anatomy, watermark, signature, social media UI",
      img: "",
      source: "v2.23 参考归纳预览",
      raw: "暗黑童话、古董水彩印刷插画，细致深棕紫手绘线，优雅人偶般日系五官。褪色玫瑰粉、酒红、古董金、奶油棕、墨绿与柔暗阴影，清晰色块、局部水彩晕染和干笔旧纸纹。玫瑰、蕾丝、古董织物家具及巴洛克花纹按需选择，装饰有序不遮脸。柔暖局部光与深沉环境色，怀旧静谧。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。\n\nDark fairy-tale Japanese illustration with antique watercolor-print character, fine variable-weight plum-brown hand-drawn lines, elegant doll-like anime features. Faded rose, burgundy, antique gold, creamy brown, muted forest green and soft dark values; defined color planes with selective watercolor washes, dry-brush traces and aged-paper grain. Scene-appropriate roses, lace, antique textiles and baroque ornament, ordered layers without obscuring face. Warm local lighting and deep ambient colors, nostalgic quiet elegance. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.\nNegative: photorealism, CGI, plastic gloss, neon, smooth vector line, overwhelming decoration, distorted anatomy, watermark, signature, social media UI",
    },
    {
      id: "retroMaximalZakka223",
      name: "复古极繁杂货",
      en: "Retro Maximalist Zakka",
      ratio: "3:4",
      category: "绘本与手作",
      z: "日系地下流行插画与90年代卡通手绘极繁漫画。中等粗细深葡萄紫褐轮廓线，蜡笔炭笔毛刺、断粒与粗细变化；杏桃粉、奶油黄、复古红、孔雀青、墨绿、冷紫灰化糖果色不透明平涂，硬边色块，少量干擦浅色短线，不使用体积光、渐变或光滑反射。全幅哑光纸纹与旧漫画油墨噪点。长腿半Q版、圆润大头、浓睫毛、微垂半睁眼、克制高光、极简口鼻红腮。二维简化透视，以大小疏密轮廓组织极繁杂货，少量四角星标点。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。",
      e: "Japanese underground pop illustration and 1990s hand-drawn maximalist cartoon manga. Medium dark plum-brown contours, crayon or charcoal fraying, broken grain and varied line weight. Opaque muted retro candy colors: apricot pink, cream yellow, vintage red, peacock teal, forest green and cool violet; crisp flat color boundaries, sparse dry rubs and pale short marks, no volumetric light, gradients or glossy reflections. Matte paper grain and fine vintage comic ink noise. Long-legged semi-chibi, rounded oversized head, dense lashes, half-lidded eyes, restrained highlights, minimal nose and mouth, blush. Simplified 2D perspective, dense objects ordered by varied scale, spacing and silhouette, sparse four-point star punctuation. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.",
      neg: "pure black vector outline, gradients, volumetric shading, CGI, photographic depth of field, neon bloom, uniform-size clutter, obscured face, distorted anatomy, watermark, signature, social media UI",
      img: "",
      source: "v2.23 参考归纳预览",
      raw: "日系地下流行插画与90年代卡通手绘极繁漫画。中等粗细深葡萄紫褐轮廓线，蜡笔炭笔毛刺、断粒与粗细变化；杏桃粉、奶油黄、复古红、孔雀青、墨绿、冷紫灰化糖果色不透明平涂，硬边色块，少量干擦浅色短线，不使用体积光、渐变或光滑反射。全幅哑光纸纹与旧漫画油墨噪点。长腿半Q版、圆润大头、浓睫毛、微垂半睁眼、克制高光、极简口鼻红腮。二维简化透视，以大小疏密轮廓组织极繁杂货，少量四角星标点。 角色身份、服装、动作、场景独立，保留原设发型、瞳色、饰品，除明确换装外保留原装，不复制参考人物。\n\nJapanese underground pop illustration and 1990s hand-drawn maximalist cartoon manga. Medium dark plum-brown contours, crayon or charcoal fraying, broken grain and varied line weight. Opaque muted retro candy colors: apricot pink, cream yellow, vintage red, peacock teal, forest green and cool violet; crisp flat color boundaries, sparse dry rubs and pale short marks, no volumetric light, gradients or glossy reflections. Matte paper grain and fine vintage comic ink noise. Long-legged semi-chibi, rounded oversized head, dense lashes, half-lidded eyes, restrained highlights, minimal nose and mouth, blush. Simplified 2D perspective, dense objects ordered by varied scale, spacing and silhouette, sparse four-point star punctuation. Identity, wardrobe, pose and setting are independent. Preserve signature hairstyle, eye color and accessories, original clothing unless explicitly changed. Never copy reference subjects.\nNegative: pure black vector outline, gradients, volumetric shading, CGI, photographic depth of field, neon bloom, uniform-size clutter, obscured face, distorted anatomy, watermark, signature, social media UI",
    },
  ];
  const remap = (id) => (id === old ? next : id);
  function config(q) {
    if (!q || typeof q !== "object") return;
    q.style = remap(q.style);
    for (const o of [q.values, q.locks, q.pools]) {
      if (o && Object.hasOwn(o, "branch_" + old)) {
        if (!Object.hasOwn(o, "branch_" + next)) o["branch_" + next] = o["branch_" + old];
        delete o["branch_" + old];
      }
    }
    if (q.values?._bb221) q.values._bb221.fusion = remap(q.values._bb221.fusion);
  }
  config(p);
  for (const r of [...(p.history || []), ...(p.favorites || [])]) config(r.config);
  for (const g of p.gallery || []) g.style = remap(g.style);
  for (const st of p.styles) {
    let prev = prior.find((x) => x.id === st.id);
    st.id = remap(st.id);
    let target = DW223.styles.find((x) => x.id === st.id);
    if (!target) continue;
    if (prev && st.z === prev.z && st.e === prev.e && st.neg === prev.neg && st.name === prev.name) {
      let savedImg = st.img;
      Object.assign(st, JSON.parse(JSON.stringify(target)));
      if (savedImg) st.img = savedImg;
    } else {
      for (const k of ["example", "negativeZh", "raw", "category"])
        if (st[k] == null) st[k] = target[k];
    }
  }
  let seen = new Set();
  for (const st of p.styles) {
    if (seen.has(st.id)) {
      st.id = st.id + "_custom_" + Math.random().toString(36).slice(2, 8);
      st.name += "（合并保留副本）";
    }
    seen.add(st.id);
  }
  return p;
}
function upgrade(p) {
  p = migrate224(p);
  if (!p || !Array.isArray(p.roles) || !Array.isArray(p.styles) || !p.pools) return p;
  if (p.version !== 2) {
    for (const r of roles0) if (!p.roles.some((x) => x.id === r.id)) p.roles.push(clone(r));
    for (const st of styles0) if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
    for (const k of Object.keys(defaults)) {
      if (!Array.isArray(p.pools[k]) || !p.pools[k].length) p.pools[k] = clone(defaults[k]);
      else
        for (const x of defaults[k])
          if (!p.pools[k].some((v) => v.z === x.z)) p.pools[k].push(clone(x));
    }
    for (const st of p.styles) {
      let base = styles0.find((x) => x.id === st.id);
      if (base) {
        st.profile = st.profile || base.profile;
        st.category = st.category || base.category;
        st.source = st.source || base.source;
      }
    }
    p.version = 2;
  }
  for (const st of styles0.filter((x) =>
    ["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(x.id),
  ))
    if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
  for (const k of [
    "chekiDecor",
    "chekiColor",
    "chekiPose",
    "chekiText",
    "candyBg",
    "candyAct",
    "candyAccessories",
    "candyOutfit",
    "candyShot",
  ])
    if (!Array.isArray(p.pools[k]) || !p.pools[k].length) p.pools[k] = clone(defaults[k]);
  for (const st of STUDY_STYLES) if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
  for (const [k, items] of Object.entries(STUDY_POOLS)) {
    if (!Array.isArray(p.pools[k])) p.pools[k] = clone(defaults[k]);
    else
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
  }
  for (const st of TEN_STYLES) if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
  for (const [k, items] of Object.entries(TEN_POOLS)) {
    if (!Array.isArray(p.pools[k])) p.pools[k] = clone(defaults[k]);
    else
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
  }
  for (const [k, items] of Object.entries(V26_POOLS)) {
    if (!Array.isArray(p.pools[k])) p.pools[k] = clone(defaults[k]);
    else
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
  }
  for (const st of BRANCH_STYLES) if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone(st));
  for (const [k, items] of Object.entries(BRANCH_POOLS)) {
    if (!Array.isArray(p.pools[k]) || !p.pools[k].length) p.pools[k] = clone(defaults[k]);
    else
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
  }
  {
    let st = p.styles.find((x) => x.id === "seasideCinema220");
    if (st && st.z === prismOriginal221.z && st.e === prismOriginal221.e)
      Object.assign(st, prismMerged221);
    else if (st && st.name === prismOriginal221.name) st.name = prismMerged221.name;
  }
  p.gallery = Array.isArray(p.gallery) ? p.gallery : [];
  p.textmode = ["none", "theme", "exact"].includes(p.textmode) ? p.textmode : "none";
  return protectPresence3081(migrateIR(p));
}
function protectPresence3081(p) {
  const st = p?.styles?.find((x) => x.id === PRESENCE3081_ID);
  if (!st) return p;
  for (const [k, rows] of Object.entries(PRESENCE3081_NATIVE)) {
    const key = "presence3081_" + k;
    const pool = (p.pools[key] ||= []);
    for (const row of rows) if (!pool.some((x) => x.z === row.z)) pool.push(clone(row));
  }
  if (["z", "e", "neg", "negativeZh"].some((k) => st[k] !== style308[k])) {
    p._presence3081Previous ||= [];
    if (
      !p._presence3081Previous.some(
        (x) => x.z === st.z && x.e === st.e && x.neg === st.neg && x.negativeZh === st.negativeZh,
      )
    )
      p._presence3081Previous.push(clone(st));
    Object.assign(st, {
      z: style308.z,
      e: style308.e,
      neg: style308.neg,
      negativeZh: style308.negativeZh,
      raw: style308.raw,
      source: style308.source,
    });
  }
  return p;
}
let unreadableState = false;
let s = fresh();
try {
  let a = localStorage.getItem(key) || localStorage.getItem("dimension-atelier-v1");
  if (a) {
    let p = upgrade(JSON.parse(a, loadValue4));
    if (valid(p)) s = p;
    else throw Error("无法识别旧版数据");
  }
} catch (e) {
  unreadableState = true;
  console.warn("无法读取本地配置", e);
}
protectPresence3081(s);
// Startup registers the legacy creation panels in stages. Initialize them with their own style.
const pendingWorkbench = s.mode === "create" ? null : { mode: s.mode, style: s.style };
if (pendingWorkbench) {
  s.style = s.createStyle;
  s.mode = "create";
}
let storageWarn = false;
function valid(p) {
  return (
    p &&
    Array.isArray(p.roles) &&
    p.roles.length &&
    p.roles.every((r) => r.id && r.name && typeof r.z === "string" && typeof r.e === "string") &&
    Array.isArray(p.styles) &&
    p.styles.length &&
    p.styles.every((r) => r.id && r.name && typeof r.z === "string" && typeof r.e === "string") &&
    p.pools &&
    Object.keys(defaults).every(
      (k) =>
        Array.isArray(p.pools[k]) &&
        p.pools[k].length &&
        p.pools[k].every((v) => typeof v.z === "string" && typeof v.e === "string"),
    ) &&
    Array.isArray(p.selected) &&
    p.values &&
    p.locks &&
    Array.isArray(p.history) &&
    Array.isArray(p.favorites)
  );
}
function persistNow(state = s) {
  if (unreadableState) {
    status("旧数据暂时无法读取，已保留原始存档。请导出备份后检查。");
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(state, storeValue4));
    storageWarn = false;
    return true;
  } catch (e) {
    storageWarn = true;
    status("浏览器无法保存或空间不足，请导出 JSON 备份。");
  }
}
var persistTimer = 0;
function persist() {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(function () {
    persistTimer = 0;
    persistNow();
  }, 300);
}
function flushPersist() {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = 0;
    persistNow();
  }
}
addEventListener("pagehide", flushPersist);
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState === "hidden") flushPersist();
});
function status(t) {
  $("status").textContent = [t, PromptEngine.notice].filter(Boolean).join(" ");
}
function el(tag, txt, cls) {
  let n = document.createElement(tag);
  if (txt != null) n.textContent = txt;
  if (cls) n.className = cls;
  return n;
}
function btn(txt, fn, cls = "small") {
  let n = el("button", txt, cls);
  n.onclick = fn;
  return n;
}
function placeholder(name) {
  const card = el("div", null, "placeholder public-swatch");
  card.style.setProperty(
    "--tone",
    [...name].reduce((h, c) => (h * 31 + c.codePointAt(0)) % 360, 0),
  );
  card.append(el("span", name), el("small", "封面待补"));
  return card;
}
function isPictureSource(src) {
  return typeof src === "string" &&
    /^(?:data:image\/(?:jpeg|png|webp|gif);base64,[a-zA-Z0-9+/]|assets\/(?:covers|gallery|roles)\/[\w.-]+\.webp$)/.test(src);
}
function picture(src) {
  const im = el("img");
  im.loading = "lazy";
  im.decoding = "async";
  im.alt = "";
  if (isPictureSource(src) || coverCards.local(src)) im.src = src;
  im.onerror = () => {
    if (coverCards.local(src)) im.remove();
    else if (!im.id) im.replaceWith(placeholder("图片暂缺"));
    else {
      im.hidden = true;
      im.removeAttribute("src");
    }
  };
  return im;
}
function renderStudies(filter, q) {
  const root = $("textStudies"),
    rows = notes.filter((x) => {
      const st = byId.get(x.style);
      return (
        (filter === "all" || filter === x.style || (filter === "orphan" && !st)) &&
        [x.title, st?.name, st?.en, tStyleName(st), x.analysis, x.suggestion].join(" ").toLowerCase().includes(q)
      );
    });
  root.parentNode.querySelector("summary").textContent =
    "文字画风分析与复现建议 · " + rows.length + " 条";
  root.replaceChildren(
    ...rows.map((x) => {
      const d = el("details");
      d.append(el("summary", (byId.get(x.style)?.name || "归档") + " · " + x.title));
      for (const v of [x.analysis, x.suggestion, x.raw]) if (v) d.append(el("p", v));
      return d;
    }),
  );
}

function roles() {
  return s.selected.map((id) => s.roles.find((r) => r.id === id)).filter(Boolean);
}
function fields() {
  if (s.style === "candyDecora")
    return [
      ["candyBg", "纯色背景", "candyBg"],
      ["candyAct", "食物 / 动作", "candyAct"],
      ["candyAccessories", "糖果饰品", "candyAccessories"],
      ["candyOutfit", "潮流服装", "candyOutfit"],
      ["candyShot", "特写镜头", "candyShot"],
    ];
  if (s.style === "chekiDraw")
    return [
      ["chekiDecor", "手绘装饰", "chekiDecor"],
      ["chekiColor", "留言颜色", "chekiColor"],
      ["chekiPose", "偶像动作", "chekiPose"],
      ["chekiText", "留言 / 无字", "chekiText"],
    ];
  if (s.style === "crimsonCalligraphy") return [];
  let rr = roles();
  let a =
    rr.length === 1
      ? rr[0].id === "mido"
        ? "mido"
        : rr[0].id === "elumi"
          ? "elumi"
          : "single"
      : rr.length === 2
        ? "duo"
        : "group";
  return [
    ["scene", "场景", "scene"],
    ["camera", "镜头机位", "camera"],
    ["shot", "景别", "shot"],
    [a, "动作 / 互动", a],
    ...rr.map((r) => [
      "expr:" + r.id,
      r.name + " · 表情",
      r.id === "mido" ? "exprM" : r.id === "elumi" ? "exprE" : "expr",
    ]),
    ["light", "时间 / 天气 / 光线", "light"],
    ["mood", "氛围", "mood"],
    ["pose", "身体姿势", "pose"],
    ["composition", "构图排版", "composition"],
    ["outfit", "服装", "outfit"],
  ];
}
// Keep the native family controls in sync on mode changes, style switches and restore.
function syncFamily221(mode, style = s.style) {
  if (mode !== "mix" && mode !== "guided") return;
  const value = mode === "mix" ? "free" : "guided";
  if (style === "retroPixelLife") s.values.pxMode213 = value;
  if (Object.prototype.hasOwnProperty.call(DW216.branches, style))
    s.values["dw216mode_" + style] = value;
}
function setMode221(mode, style = s.style) {
  s.values._bb221.mode = mode;
  syncFamily221(mode, style);
}
function normalize() {
  for (const st of s.styles) st.zone = zone42(st);
  protectPresence3081(s);
  if (s.style === PRESENCE3081_ID) {
    const m = (s.values._modules223 ||= { identity: "@selected" });
    const aliases = {
      scene: {
        乡间铁路道口: "乡间铁路道口旁安全人行区域",
        "电车车厢 / 窗边座位": "普通电车车厢",
        "雨夜街道 / 透明雨伞": "雨夜城市人行道",
        现实生活空间: "由情景导演原创",
      },
      composition: { 按事件自由构图: "按事件自然构图", 自然生活抓拍: "非对称生活抓拍" },
      action: {
        由角色性格与情景决定: "根据角色性格与现场事件安排自然动作",
        自然观察: "自然观察周围环境",
        轻松互动: "与同行者轻松交流",
      },
      prop: { 与场景相符的道具: "仅使用事件所需的真实道具" },
      decor: {
        依照画风的装饰: "仅保留现场自然存在的装饰",
        克制装饰: "仅保留现场自然存在的装饰",
        无边框: "无额外图形装饰",
      },
    };
    for (const [k, rows] of Object.entries(DW223.modules[PRESENCE3081_ID])) {
      if (k === "identity") {
        if (m.identity && !["@selected", ...s.roles.map((r) => "@role:" + r.id)].includes(m.identity)) {
          s._presence3081Rejected ||= {};
          s._presence3081Rejected.identity = m.identity;
          m.identity = "@selected";
        }
        continue;
      }
      if (m[k] && !rows.some((r) => r.z === m[k])) {
        s._presence3081Rejected ||= {};
        s._presence3081Rejected[k] = m[k];
        if (aliases[k]?.[m[k]]) m[k] = aliases[k][m[k]];
        else {
          delete m[k];
          delete s.locks["mod223_" + k];
        }
      }
    }
    for (const [k, rows] of Object.entries(PRESENCE3081_NATIVE)) {
      if (s.values[k] && !rows.some((r) => r.z === s.values[k])) {
        s._presence3081Rejected ||= {};
        s._presence3081Rejected["native " + k] = s.values[k];
        delete s.locks[k];
        s.values[k] = rows[0].z;
      }
    }
  }
  s.selected = s.selected.filter((id) => s.roles.some((r) => r.id === id));
  if (!s.selected.length) s.selected = [s.roles[0].id];
  if (!s.styles.some((x) => x.id === s.style)) s.style = s.styles[0].id;
  syncFamily221(s.values._bb221?.mode);
  if (["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(s.style) && s.selected.length > 1)
    s.selected = [s.selected[0]];
  for (let [k, l, p] of fields())
    if (!s.pools[p].some((x) => x.z === s.values[k])) {
      let a = TEN_CURATED[s.style]?.[p];
      s.values[k] = (s.pools[p].find((x) => a?.includes(x.z)) || s.pools[p][0]).z;
    }
  if (!["none", "theme", "exact"].includes(s.textmode)) s.textmode = "none";
  if (s.layout === "lock" && !["9:16", "9:20", "3:4", "4:5"].includes(s.ratio)) s.ratio = "9:16";
}
function trans(k, p, lang) {
  let x = s.pools[p].find((a) => a.z === s.values[k]);
  return x ? (lang === "en" ? x.e : x.z) : "";
}
function compatible(p, v) {
  let sc = s.values.scene || "",
    light = s.values.light || "",
    act = v.z;
  let indoors = /内部|车厢|咖啡馆|甜品店|书店|水族馆|商场|电影院|漫展|面包店|餐厅|游戏厅|旅馆/.test(sc),
    snow = /雪/.test(sc + " " + light),
    rain = /雨/.test(sc + " " + light),
    summer = /夏日|沙滩|樱花|花田/.test(sc);
  if (p === "light") {
    if (/雪夜/.test(sc)) return /冬夜|夜晚/.test(act);
    if (/雨夜/.test(sc)) return /雨夜|夜晚/.test(act);
    if (/夜市/.test(sc)) return /夜|蓝调/.test(act);
    if (indoors && /雪|雨夜|街灯|薄雾/.test(act)) return false;
    if (!indoors && /室内/.test(act)) return false;
    if (summer && /冬夜/.test(act)) return false;
  }
  if (["mido", "elumi", "single", "duo", "group"].includes(p)) {
    if (/雪花|雪地/.test(act) && (!snow || indoors)) return false;
    if (/撑伞/.test(act) && (!rain || indoors)) return false;
    if (/电车窗/.test(act) && !/车厢/.test(sc)) return false;
    if (/等待电车/.test(act) && !/站台|铁路/.test(sc)) return false;
    if (/自动售货机/.test(act) && !/售货机|街|巷|住宅|站台|便利店/.test(sc)) return false;
    if (/长椅/.test(act) && !/长椅|公园|河岸|海边|站台|商场/.test(sc)) return false;
    if (/烟花/.test(act) && !/祭典|海边|夜市|公园/.test(sc)) return false;
    if (/菜单/.test(act) && !/咖啡|甜品|餐厅|面包|夜市/.test(sc)) return false;
    if (/靠在栏杆/.test(act) && indoors && !/商场/.test(sc)) return false;
  }
  return true;
}
function conflicts() {
  let arr = [];
  for (let [k, l, p] of fields()) {
    let v = s.pools[p].find((x) => x.z === s.values[k]);
    if (v && !compatible(p, v)) arr.push(l);
  }
  return arr;
}
function pick(k, p) {
  let cur = TEN_CURATED[s.style]?.[p];
  if (cur) {
    let a = s.pools[p].filter((v) => cur.includes(v.z));
    if (a.length) {
      a = safeDrawPool(k, a);
      let b = a.filter((v) => v.z !== s.values[k]);
      if (b.length) a = b;
      s.values[k] = a[Math.floor(Math.random() * a.length)].z;
      return;
    }
  }
  let a = s.pools[p].filter((v) => compatible(p, v));
  let st = s.styles.find((x) => x.id === s.style),
    pr = st?.profile || {};
  let format = [
    "papercraft",
    "sticker",
    "sheet",
    "idcard",
    "merch",
    "woodblock",
    "sketch",
    "gyaru",
    "rock",
    "bubble",
    "summer",
    "doodle",
  ].includes(s.style);
  if (p === "scene" && !format) {
    let sets = {
      blueOrangeEditorial: /工业|街|巷|停车|天桥/,
      minimalFashionBlocks: /暖白极简|纯白|潮流杂志|摄影棚/,
      vintageWardrobeEditorial: /暖米色复古杂志|杂志|摄影棚|书店/,
      mechanicalFairytale: /象牙白机械|魔法学院|纯白|未来实验室/,
      industrialPoetry: /废旧机械|未来实验室|工业|工坊|地下停车/,
      reality:
        /街|巷|住宅|便利|车|咖啡|店|海|公园|森林|参道|祭典|夜市|游乐|水族|天桥|售货|集市|长椅|商场|大厅|漫展|河岸|花田|餐厅|游戏厅|旅馆|缆车|秋日|停车|走廊|音乐房|杂货房|训练馆|博物馆|温室|露台|野餐|办公|雪地/,
      retroStreet: /街|巷|售货|天桥|站台|便利|书店|咖啡/,
      cos: /漫展|商场|大厅|天桥|街|训练馆|摄影棚|公园|走廊/,
      mecha: /街|巷|住宅|便利|车|咖啡|餐厅|海|公园|站台|商场|游戏厅|办公|停车|展馆|摄影棚/,
      tech: /霓虹摄影棚|涂鸦街巷|雨夜商业街|地下停车场|古典肖像摄影棚/,
      xmas: /圣诞集市|雪夜住宅区|复古杂货房|咖啡馆|雪地/,
      arcane: /星空奥术神殿|魔法学院|古堡花园|月夜森林|太空站/,
      zakka: /复古杂货房|书店|咖啡|面包店|古董手稿|温室花园/,
      tokyo: /街|巷|天桥|车站|商场|游戏厅|便利/,
      graffiti: /涂鸦|巷|街|停车|天桥|走廊/,
      lofi: /黑胶音乐房|咖啡|书店|旅馆|公寓|办公/,
      indie: /街|巷|咖啡|店|公园|训练馆|车站|办公|走廊|音乐房/,
      watercolor: /秋日|公园|花田|温室|森林|河岸|海边|湖边|草地|咖啡|老街/,
      cyber: /未来实验室|太空站|霓虹摄影棚|游戏厅/,
      spaceCandy: /糖果星系|太空站|星空奥术神殿/,
      aquatic: /水下玻璃花园|水族馆|海边堤坝|温室花园/,
      polaroid: /街|巷|咖啡|公园|车|海边|花田|祭典|便利/,
      cctv: /停车场|公寓走廊|地下通道|城市天桥|走廊|办公/,
      dessert: /巨型甜点王国|甜品店|面包店|草地野餐/,
      military: /简洁角色立绘背景|古典肖像摄影棚|古堡花园|魔法学院/,
      bridal: /古典肖像摄影棚|温室花园|古堡花园|花田/,
      vintageMag: /复古杂货房|古典肖像摄影棚|咖啡|书店|旅馆|古董手稿/,
      story: /雪地|森林|花田|公园|湖边|草地|温室|纯白|巨型甜点/,
      gothic: /古堡花园|月夜森林|古典肖像摄影棚|古典花卉|古董手稿|温室|神殿/,
      pop: /街机贴纸海报|潮流杂志封面|涂鸦街巷|游戏厅|漫展|白色手账|纯白|糖果星系/,
    };
    let rx = sets[s.style];
    if (rx) {
      let preferred = a.filter((v) => rx.test(v.z));
      if (preferred.length) a = preferred;
    }
  }
  if (
    p === "light" &&
    pr.light &&
    ![
      "reality",
      "retroStreet",
      "cos",
      "mecha",
      "polaroid",
      "tokyo",
      "indie",
      "watercolor",
      "graffiti",
    ].includes(s.style)
  ) {
    let preferred = a.filter((v) => v.z === pr.light);
    if (preferred.length) a = preferred;
  }
  if (format && ["scene", "camera", "shot"].includes(p) && pr[p]) {
    let preferred = a.filter((v) => v.z === pr[p]);
    if (preferred.length) a = preferred;
  }
  if (
    format &&
    ["mido", "elumi", "single", "duo", "group"].includes(p) &&
    ["sheet", "idcard", "merch", "papercraft"].includes(s.style)
  ) {
    let preferred = a.filter((v) => /展示|站姿|站立|合影/.test(v.z));
    if (preferred.length) a = preferred;
  }
  if (!a.length) a = s.pools[p];
  a = safeDrawPool(k, a);
  let b = a.filter((v) => v.z !== s.values[k]);
  if (b.length) a = b;
  s.values[k] = a[Math.floor(Math.random() * a.length)].z;
}
function snapshot() {
  return clone({
    ...workbenchOptions(s),
    targetPlatform: s.targetPlatform,
    useSignatureProp: s.useSignatureProp,
    hairHandSafe: s.hairHandSafe,
    hasCharRef: s.hasCharRef,
    explicitClassic: s.explicitClassic || false,
    phoneGirlPreset212: s.phoneGirlPreset212,
    quickPreset215: s.quickPreset215,
    selected: s.selected,
    style: s.style,
    values: s.values,
    locks: s.locks,
    ratio: s.ratio,
    layout: s.layout,
    extra: s.extra,
    anti: s.anti,
    lang: s.lang,
    textmode: s.textmode,
  });
}
function makeRecord() {
  return {
    id: uid(),
    date: new Date().toISOString(),
    label:
      roles()
        .map((r) => r.name)
        .join("＋") +
      " · " +
      s.values.scene,
    config: snapshot(),
    ...recordPrompts4(),
  };
}
function roll(one) {
  let fs = fields();
  if (one) {
    let f = fs.find((x) => x[0] === one);
    if (f && !s.locks[one]) pick(f[0], f[2]);
  } else {
    for (let f of [
      ...fs.filter((x) => x[0] === "scene"),
      ...fs.filter((x) => x[0] === "light"),
      ...fs.filter((x) => !["scene", "light"].includes(x[0])),
    ])
      if (!s.locks[f[0]]) pick(f[0], f[2]);
  }
  s.history.unshift(makeRecord());
  s.history = s.history.slice(0, 30);
  render();
}
function build(lang) {
  return PromptEngine.compile("gpt", lang);
}
function full(p) {
  return p.positive;
}
function mjPromptText() {
  return PromptEngine.compile("mj", "en");
}

function styleCategory(st) {
  return st.category || styleCats[st.id] || "自定义";
}
function allGallery() {
  return [...GALLERY, ...(s.gallery || [])];
}
function gallerySrc(g) {
  if (Object.hasOwn(GALLERY_ASSETS, g.id)) return GALLERY_ASSETS[g.id] || "";
  if (ATELIER.mode === "lite" && byId.has(g.style) && g.kind !== "自定义例图") return "";
  return isPictureSource(g.img) ? g.img : "";
}
function examples(id) {
  return allGallery().filter((g) => g.style === id);
}
const failedUploads = new WeakMap();
function styleCover(st) {
  // Old backups may contain embedded covers. Only the pack supplies Lite's built-in previews.
  const externalOnly = ATELIER.mode === "lite" && byId.has(st.id);
  if (!externalOnly && isPictureSource(st.img) && st.img !== failedUploads.get(st)) {
    if (st.img.startsWith("data:")) return st.img;
    if (paths[st.img]) return paths[st.img];
  }
  return coverCards.mounted.get(st.id) || paths[assets.covers[st.id]] || "";
}
function renderStyleChoices() {
  let category = $("styleCategory"),
    old = category.value;
  let cats = ["全部分类", ...new Set(s.styles.map(styleCategory))];
  category.replaceChildren(
    ...cats.map((x) => {
      let o = el("option", x);
      o.value = x;
      return o;
    }),
  );
  category.value = cats.includes(old) ? old : "全部分类";
  let q = $("styleSearch").value.trim().toLowerCase();
  const ids = styleLibrary.ids;
  let list = s.styles.filter(
    (st) =>
      (!ids || ids.includes(st.id)) &&
      zoneFilter42(st) && sectionBrowser.matches(st) &&
      (category.value === "全部分类" || styleCategory(st) === category.value) &&
      (!q ||
        [
          st.name,
          st.en,
          tStyleName(st),
          AtelierI18n.display((byId.get(st.id)?.display ?? ATELIER.directorDetails[st.id])?.tags),
          AtelierI18n.display((byId.get(st.id)?.display ?? ATELIER.directorDetails[st.id])?.description),
          tCategory(styleCategory(st)),
          st.z,
          st.id,
          st.source,
          st.coverTitle,
          styleCategory(st),
          ...(BRANCH_DATA[st.id] || []).map((x) => x.name),
        ]
          .join(" ")
          .toLowerCase()
          .includes(q)),
  );
  zones42();
  sectionBrowser.update();
  const priority = (x) => (x.id === featuredStyleId ? 3 : zone42(x) === "kit" ? 2 : enhanced42(x) ? 1 : 0);
  const covers = new Map(list.map((st) => [st, styleCover(st)]));
  const coverCount = list.filter((st) => covers.get(st)).length;
  $("count42").textContent = list.length + " 套 · " + coverCount + " 张封面";
  list.sort((a, b) => {
    if (ids) return ids.indexOf(a.id) - ids.indexOf(b.id);
    if (a.id === "custom" || b.id === "custom") return Number(a.id === "custom") - Number(b.id === "custom");
    if (Boolean(covers.get(a)) !== Boolean(covers.get(b))) return covers.get(a) ? -1 : 1;
    return priority(b) - priority(a);
  });
  $("styles").replaceChildren(
    ...list.map((x, index) => {
      const b = el("div", null, "choice" + (s.style === x.id ? " active" : ""));
      const pickStyle = el("button", null, "style-pick");
      pickStyle.ariaLabel = tStyleName(x);
      pickStyle.ariaPressed = s.style === x.id;
      b.onclick = () => {
        s.style = x.id;
        if (s.mode === "create") specialPreset();
        render();
      };
      const frame = coverCards.preview(x, covers.get(x), index < 9);
      frame.append(pickStyle, styleLibrary.star(x));
      b.append(frame);
      if (x.id === laceId421) b.classList.add("lace421");
      if (x.stylePools) {
        b.classList.add("cover41");
        b.dataset.style41 = x.id;
      }
      let label = el(
        "span",
        (x.stylePools ? (x.source || "精装").split(" · ").pop() + " " : "") + x.name,
        "name",
      );
      const subtitle = byId.get(x.id)?.display?.tags ?? ATELIER.directorDetails[x.id]?.subtitle ?? styleCategory(x);
      const sub = el("span", subtitle + " · " + examples(x.id).length + "图", "sub");
      if (x.id === "custom") sub.textContent = "让您的模型自由发挥！";
      else if (byId.has(x.id)) sub.dataset.i18nSubtitle = x.id;
      label.append(sub);
      badge42(b, x);
      b.append(label);
      return b;
    }),
  );
  if (!list.length) $("styles").append(el("p", styleLibrary.empty(), "muted"));
  let st = s.styles.find((x) => x.id === s.style);
  $("copySourcePrompt").hidden = !st.raw;
  $("copySourcePrompt").textContent = [...STUDY_STYLES, ...TEN_STYLES, ...BRANCH_STYLES].some(
    (x) => x.id === st.id,
  )
    ? "复制归纳提示词"
    : "复制原始提示词";
  $("styleNote").textContent =
    "当前：" +
    st.name +
    " · " +
    examples(st.id).length +
    " 张例图";
  const info = byId.get(st.id)?.display ?? ATELIER.directorDetails[st.id];
  if (info?.description) $("styleNote").append(el("span", info.description, "style-description"));
  if (info?.variants) {
    const label = el("label", "鱼眼场景");
    const select = el("select");
    select.id = "fisheyeScene";
    for (const item of info.variants) select.add(new Option(item.label, item.id));
    select.value = s.values.fisheyeScene || "default";
    select.onchange = () => {
      const variant = info.variants[select.selectedIndex];
      s.values.fisheyeScene = variant.id;
      for (const key of ["scene", "light"]) {
        const value = variant[key] || st.profile?.[key];
        if (!s.locks[key] && s.pools[key].some(row => row.z === value)) s.values[key] = value;
      }
      render();
    };
    label.append(select);
    $("styleNote").append(label);
  }
  if (info?.tags) $("styleNote").append(el("span", info.tags, "style-tags"));
}
function specialPreset() {
  const st = s.styles.find((x) => x.id === s.style);
  if (ATELIER.directorDetails[s.style] && st?.ratio && st.profile) {
    s.ratio = st.ratio;
    s.layout = "normal";
    s.textmode = "none";
    const variant = ATELIER.directorDetails[st.id].variants?.find(x => x.id === s.values.fisheyeScene);
    for (const [key, , pool] of fields()) {
      if (s.locks[key]) continue;
      const field = key.startsWith("expr:") ? "expression" :
        ["mido", "elumi", "single"].includes(pool) ? "action" : key;
      const value = variant?.[field] ?? st.profile[field];
      if (value && s.pools[pool]?.some((item) => item.z === value)) s.values[key] = value;
    }
    return;
  }
  let ts = TEN_STYLES.find((x) => x.id === s.style);
  if (ts) {
    s.ratio = ts.ratio;
    s.layout = "normal";
    s.textmode = "none";
    for (const [k, l, p] of fields()) {
      if (s.locks[k]) continue;
      let a = TEN_CURATED[s.style]?.[p];
      if (a) {
        let v = s.pools[p].find((x) => x.z === a[0]) || s.pools[p].find((x) => a.includes(x.z));
        if (v) s.values[k] = v.z;
      }
    }
    return;
  }
  if (s.style === "candyDecora") {
    s.ratio = "2:3";
    s.layout = "normal";
    s.textmode = "none";
    for (let k of ["candyBg", "candyAct", "candyAccessories", "candyOutfit", "candyShot"])
      if (!s.locks[k] && !s.values[k]) s.values[k] = s.pools[k][0].z;
  }
  if (s.style === "chekiDraw") {
    s.ratio = "3:4";
    s.layout = "normal";
    s.textmode = "theme";
  }
  if (s.style === "crimsonCalligraphy") {
    s.ratio = "16:9";
    s.layout = "normal";
    s.textmode = "exact";
  }
}
const fixedComposition221 = {
  papercraft: "完整跨页产品构图",
  sheet: "三视图网格",
  idcard: "平面拼贴版式",
  merch: "完整跨页产品构图",
  sticker: "平面拼贴版式",
  woodblock: "中心人物构图",
  sketch: "中心人物构图",
};
function applyPreset() {
  if (TEN_CURATED[s.style] || (ATELIER.directorDetails[s.style] && byId.get(s.style)?.ratio)) {
    specialPreset();
    render();
    status("已应用本画风推荐参数；锁定项保持不变。");
    return;
  }
  if (["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(s.style)) {
    specialPreset();
    render();
    status("已应用专用构图参数。");
    return;
  }
  let st = s.styles.find((x) => x.id === s.style),
    pr = st.profile || {};
  for (const [k, v] of Object.entries(pr)) {
    if (s.locks[k] || !s.pools[k]?.some((x) => x.z === v)) continue;
    s.values[k] = v;
  }
  if (
    ["papercraft", "sheet", "idcard", "merch", "sticker", "woodblock", "sketch"].includes(st.id) &&
    !s.locks.composition
  ) {
    s.values.composition = fixedComposition221[st.id];
  }
  if (STUDY_STYLES.some((x) => x.id === st.id)) {
    s.ratio = "9:16";
    s.layout = "normal";
    s.textmode = "none";
  }
  if (!s.locks.pose) s.values.pose = st.id === "sheet" ? "标准三视图站姿" : "随动作自然决定";
  if (st.id === "sheet") {
    let a = fields().find((x) => x[1] === "动作 / 互动");
    if (a && !s.locks[a[0]]) {
      let v = s.pools[a[2]].find((x) => /站姿|展示/.test(x.z));
      if (v) s.values[a[0]] = v.z;
    }
  } else if (["papercraft", "idcard", "merch"].includes(st.id)) {
    let a = fields().find((x) => x[1] === "动作 / 互动");
    if (a && !s.locks[a[0]]) {
      let v = s.pools[a[2]].find((x) => /展示|自然站立/.test(x.z));
      if (v) s.values[a[0]] = v.z;
    }
  }
  render();
  status("已应用推荐参数；锁定项目保持不变。可自行调整画幅、服装和文字。");
}
function renderRoleChoices() {
  $("roles").replaceChildren(
    ...s.roles.map((r) => {
      let b = btn(
        "",
        () => {
          if (["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(s.style)) {
            s.selected = [r.id];
            render();
            return;
          }
          if (s.selected.includes(r.id)) {
            if (s.selected.length === 1) return;
            s.selected = s.selected.filter((x) => x !== r.id);
          } else s.selected.push(r.id);
          render();
        },
        "role" + (s.selected.includes(r.id) ? " active" : ""),
      );
      const portrait = portrait4(r);
      if (portrait) b.append(portrait);
      b.append(el("span", r.name));
      b.setAttribute("aria-pressed", s.selected.includes(r.id));
      return b;
    }),
  );
}
function render() {
  normalize();
  $("hasCharRef").checked = s.hasCharRef !== false;
  renderStyleChoices();
  let special = ["chekiDraw", "crimsonCalligraphy", "candyDecora"].includes(s.style);
  $("layout").parentElement.hidden = special;
  $("textmode").parentElement.hidden = special;
  $("reroll").disabled = s.style === "crimsonCalligraphy";
  renderRoleChoices();
  $("fields").replaceChildren(
    ...fields().map(([k, l, p]) => {
      let d = el("div", null, "field"),
        lab = el("label", l);
      let sel = el("select");
      sel.id = "f-" + k;
      lab.htmlFor = sel.id;
      s.pools[p].forEach((v,i) => {
        let o = el("option", v.z);
        if (defaults[p]?.[i]?.z === v.z) o.dataset.poolKey = p+"."+i;
        o.value = v.z;
        sel.append(o);
      });
      sel.value = s.values[k];
      sel.onchange = () => {
        s.values[k] = sel.value;
        if (k === "outfit") s.explicitClassic = sel.value === "经典原设服装";
        s.locks[k] = true;
        render();
      };
      let ctr = el("div", null, "control");
      let locked = !!s.locks[k];
      let b = btn(locked ? "🔒" : "🔓", () => {
        s.locks[k] = !s.locks[k];
        if (k === "outfit") s.explicitClassic = s.locks[k] && s.values[k] === "经典原设服装";
        render();
      });
      b.title = locked ? "解除锁定" : "锁定";
      b.setAttribute("aria-label", l + b.title);
      let r = btn("⟳", () => roll(k));
      r.title = "单项重抽";
      r.disabled = locked;
      ctr.append(sel, b, r);
      d.append(lab, ctr);
      return d;
    }),
  );
  for (let k of ["ratio", "layout", "extra", "textmode"]) $(k).value = s[k] || "none";
  $("anti").checked = s.anti;
  $("useSignatureProp").checked = !!s.useSignatureProp;
  $("hairHandSafe").checked = s.hairHandSafe;
  $("zh").classList.toggle("active", s.lang === "zh");
  $("en").classList.toggle("active", s.lang === "en");
  $("summary").textContent = roles().length + "人 · " + s.ratio;
  let c = conflicts();
  status(c.length ? "有潜在冲突：" + c.join("、") + "。可解锁重抽或手动调整。" : "");
  persist();
  renderRecords();
}
function download(name, contents, type = "text/plain") {
  let blob = new Blob([contents], { type });
  let u = URL.createObjectURL(blob),
    a = el("a");
  a.href = u;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
}
async function copyText(t) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(t);
      return true;
    }
  } catch (e) {}
  let ta = el("textarea");
  ta.value = t;
  ta.style.cssText = "position:fixed;left:0;top:0;opacity:0";
  document.body.append(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {}
  ta.remove();
  return ok;
}
$("useSignatureProp").onchange = (e) => {
  s.useSignatureProp = e.target.checked;
  render();
};
$("hairHandSafe").onchange = (e) => {
  s.hairHandSafe = e.target.checked;
  render();
};
$("hasCharRef").onchange = (e) => {
  s.hasCharRef = e.target.checked;
  render();
};
$("copy").onclick = async () => {
  let ok = await copyStylePrompt($("prompt").value);
  status(
    ok
      ? s.mode === "meta" ? "已复制元提示词。" : "已复制 " + platforms4[s.targetPlatform][0] + " 提示词。"
      : "自动复制不可用，请手动选择并复制文本。",
  );
};
$("chat").onclick = async () => {
  let w = window.open("https://chatgpt.com/", "_blank", "noopener");
  let ok = await copyStylePrompt($("prompt").value);
  status(
    ok ? "已复制提示词，请在 ChatGPT 粘贴并上传参考图。" : "已尝试打开 ChatGPT；请手动复制提示词。",
  );
};
$("txt").onclick = () => {
  if (s.mode === "meta") return download("Atelier-Meta-" + s.targetPlatform + ".txt", $("prompt").value);
  download(
    "次元工坊-" +
      roles()
        .map((r) => r.name)
        .join("-") +
      ".txt",
    $("prompt").value,
  );
};
$("save").onclick = () => {
  const record = s.mode !== "create" ? {
    id: uid(),
    date: new Date().toISOString(),
    label: (s.mode === "meta" ? "元提示词" : "画风转译") + " · " + s.styles.find((x) => x.id === s.style).name,
    config: snapshot(),
    ...recordPrompts4(),
  } : makeRecord();
  s.favorites.unshift(record);
  render();
  status("已收藏当前组合。");
};
$("reroll").onclick = () => roll();
$("randomRole").onclick = () => {
  let a = s.roles.filter((r) => s.selected.length !== 1 || r.id !== s.selected[0]);
  s.selected = [(a.length ? a : s.roles)[Math.floor(Math.random() * (a.length || s.roles.length))].id];
  render();
  roll();
};
for (let k of ["ratio", "layout", "textmode"])
  $(k).onchange = () => {
    s[k] = $(k).value;
    render();
  };
$("extra").oninput = () => {
  s.extra = $("extra").value;
  updatePreview4();
  persist();
};
$("anti").onchange = () => {
  s.anti = $("anti").checked;
  render();
};
for (let k of ["zh", "en"])
  $(k).onclick = () => {
    AtelierI18n.outputPreference(k);
  };
function tab(t) {
  document.querySelectorAll(".tab").forEach((n) => n.classList.toggle("hidden", n.id !== t));
  document
    .querySelectorAll("#nav button")
    .forEach((n) => n.classList.toggle("active", n.dataset.tab === t));
  if (t === "settings") showBuiltins();
  if (t === "library") renderLibrary();
  if (t === "pools") renderPools();
  if (t === "history") renderRecords();
  if (t === "gallery") renderGallery();
}
document.querySelectorAll("#nav button").forEach((n) => (n.onclick = () => tab(n.dataset.tab)));
function renderRecords() {
  for (let [arr, id] of [
    [s.favorites, "favorites"],
    [s.history, "hist"],
  ]) {
    let target = $(id);
    target.replaceChildren();
    if (!arr.length) target.append(el("div", "暂时没有记录", "empty"));
    arr.forEach((rec) => {
      let d = el("div", null, "record"),
        info = el("div");
      info.append(el("p", rec.label), el("small", new Date(rec.date).toLocaleString()));
      let controls = el("div", null, "actions");
      controls.append(
        btn("恢复", () => {
          Object.assign(
            s,
            {
              ...workbenchOptions(),
              targetPlatform: "gpt",
              useSignatureProp: false,
              hairHandSafe: true,
              hasCharRef: true,
              explicitClassic: false,
            },
            clone(rec.config),
          );
          render();
          tab("studio");
          status("已恢复参数；若数据库后来有修改，提示词将按当前数据库更新。");
        }),
        btn("复制原词", async () => {
          let ok = await copyStylePrompt(full(rec[s.lang]), rec.config?.style ?? null);
          if (!ok) AtelierI18n.alert("复制失败，请恢复后手动复制。");
        }),
        btn("删除", () => {
          arr.splice(arr.indexOf(rec), 1);
          render();
        }),
      );
      d.append(info, controls);
      target.append(d);
    });
  }
  $("favCount").textContent = s.favorites.length + " 条";
}
$("clearHist").onclick = () => {
  if (AtelierI18n.confirm("清空抽卡历史？收藏不受影响。")) {
    s.history = [];
    render();
  }
};
function renderLibrary() {
  for (let type of ["role", "style"]) {
    let arr = type === "role" ? s.roles : s.styles,
      target = $(type + "Records");
    target.replaceChildren();
    for (let r of arr) {
      let d = el("div", null, "record"),
        info = el("div", null, "role");
      let cover = type === "style" ? styleCover(r) : roleReference4(r);
      const image = type === "role" ? portrait4(r) : cover && coverCards.visible(cover) && picture(cover);
      if (image) info.append(image);
      info.append(el("span", r.name));
      let controls = el("div", null, "actions");
      controls.append(btn("编辑", () => edit(type, r.id)));
      if (type === "style" && examples(r.id).length)
        controls.append(
          btn("例图库", () => {
            tab("gallery");
            $("galleryFilter").value = r.id;
            renderGallery();
          }),
        );
      if (type === "role" && r.references30?.sheet)
        controls.append(btn("合并三视图", () => savePhoto(r.references30.sheet, r.name + "-三视图")));
      if (cover && r.references30?.sheet !== cover && (type !== "style" || coverCards.visible(cover)))
        controls.append(btn("参考图", () => savePhoto(cover, r.name + "-参考图")));
      controls.append(
        btn("删除", () => {
          if (arr.length === 1) return AtelierI18n.alert("至少保留一个条目。");
          if (AtelierI18n.confirm("删除 " + r.name + "？")) {
            arr.splice(arr.indexOf(r), 1);
            render();
            renderLibrary();
          }
        }),
      );
      d.append(info, controls);
      target.append(d);
    }
  }
}
function filePicker(input) {
  const label = el("label", null, "file-picker");
  const status = el("span", "未选择文件", "muted");
  status.setAttribute("aria-live", "polite");
  input.addEventListener("change", () => {
    const name = input.files[0]?.name;
    status.toggleAttribute("data-original", !!name);
    status.textContent = name || "未选择文件";
  });
  label.append(input, el("span", "选择文件", "file-button"), status);
  return label;
}
function clearFile(input) {
  input.value = "";
  input.dispatchEvent(new Event("change"));
}
function edit(type, id) {
  let arr = type === "role" ? s.roles : s.styles,
    r = arr.find((x) => x.id === id),
    draft = r ? clone(r) : { id: uid(), name: "", en: "", z: "", e: "", img: "", neg: "" };
  let root = $(type + "Editor");
  root.replaceChildren();
  let h = el("h3", r ? "编辑 " + r.name : "新增" + (type === "role" ? "角色" : "画风"), "wide");
  root.append(h);
  let inputs = {};
  for (let [k, l, m] of [
    ["name", "中文名称", false],
    ["en", "英文名称", false],
    ["z", "中文完整描述", true],
    ["e", "英文完整描述", true],
    ...(type === "role" ? [["descriptionEn", "英文描述", true]] : []),
    ...(type === "style"
      ? DW223.modules[draft.id]
        ? [
            ["negativeZh", "中文负面提示词", true],
            ["neg", "英文负面提示词", true],
          ]
        : [["neg", "负面提示词", true]]
      : []),
  ]) {
    let box = el("div", null, m ? "wide" : ""),
      lab = el("label", l, "label"),
      i = el(m ? "textarea" : "input");
    i.value = draft[k] || "";
    inputs[k] = i;
    box.append(lab, i);
    root.append(box);
  }
  const atoms = type === "role" ? roleEditor(root, draft) : null;
  let imagebox = el("div", null, "wide"),
    preview = picture(type === "role" ? roleReference4(draft) :
      ATELIER.mode === "lite" && byId.has(id) ? "" : draft.img);
  preview.className = "preview";
  if (!preview.hasAttribute("src")) preview.hidden = true;
  if (type === "role") preview.alt = draft.name;
  let fi = el("input");
  fi.type = "file";
  fi.accept = "image/*";
  fi.onchange = () => {
    let f = fi.files[0];
    if (!f) return;
    let reader = new FileReader();
    reader.onload = () => {
      let im = new Image();
      im.onload = () => {
        let c = document.createElement("canvas"),
          scale = Math.min(1, 800 / Math.max(im.width, im.height));
        c.width = Math.round(im.width * scale);
        c.height = Math.round(im.height * scale);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        draft.img = c.toDataURL("image/jpeg", 0.86);
        if (type === "role" && builtInPortrait4(draft)) draft.customPortrait = true;
        preview.src = draft.img;
        preview.hidden = false;
      };
      im.onerror = () => AtelierI18n.alert("无法读取此图片");
      im.src = reader.result;
    };
    reader.readAsDataURL(f);
  };
  imagebox.append(
    el("label", "上传或替换参考图（本地压缩存储）", "label"),
    preview,
    filePicker(fi),
    btn("移除参考图", () => {
      draft.img = "";
      if (type === "role") delete draft.customPortrait;
      preview.hidden = true;
      clearFile(fi);
    }),
  );
  root.append(imagebox);
  let actions = el("div", null, "wide actions");
  actions.append(
    btn(
      "保存",
      () => {
        for (let k in inputs) draft[k] = inputs[k].value.trim();
        if (atoms) atoms();
        if (!draft.name || !draft.z) return AtelierI18n.alert("请填写名称及中文描述。");
        draft.en = draft.en || draft.name;
        draft.e = draft.e || draft.z;
        if (type === "role") Object.assign(draft, normalizeRole(draft), { description: draft.z });
        else draft.meta = getStyleMeta(draft);
        if (r) arr[arr.indexOf(r)] = draft;
        else arr.push(draft);
        root.replaceChildren();
        render();
        renderLibrary();
      },
      "primary",
    ),
    btn("取消", () => root.replaceChildren()),
  );
  root.append(actions);
}
$("newRole").onclick = () => edit("role");
$("newStyle").onclick = () => edit("style");
const labels = {
  candyBg: "糖果波普 · 背景色",
  candyAct: "糖果波普 · 食物与动作",
  candyAccessories: "糖果波普 · 配饰",
  candyOutfit: "糖果波普 · 服装",
  candyShot: "糖果波普 · 特写构图",
  chekiDecor: "拍立得 · 手绘装饰",
  chekiColor: "拍立得 · 留言颜色",
  chekiPose: "拍立得 · 偶像动作",
  chekiText: "拍立得 · 留言策略",
  scene: "场景",
  camera: "镜头机位",
  shot: "景别",
  light: "时间 / 天气 / 光线",
  mido: "米朵动作",
  elumi: "艾露米动作",
  single: "其他单人动作",
  duo: "双人互动",
  group: "多人互动",
  exprM: "米朵表情",
  exprE: "艾露米表情",
  expr: "其他角色表情",
  mood: "氛围",
  outfit: "服装",
  pose: "身体姿势",
  composition: "构图排版",
};
function renderPools() {
  let root = $("poolEditors");
  root.replaceChildren();
  for (let k in defaults) {
    let d = el("details");
    let su = el("summary", labels[k] + " · " + s.pools[k].length + "项");
    let t = el("textarea");
    t.id = "pool-" + k;
    t.rows = 8;
    t.value = s.pools[k].map((x) => x.z + " | " + x.e).join("\n");
    d.append(su, t);
    root.append(d);
  }
}
$("savePools").onclick = () => {
  let a = {};
  for (let k in defaults) {
    a[k] = parse($("pool-" + k).value);
    if (!a[k].length) {
      $("poolStatus").textContent = labels[k] + "不能为空。";
      return;
    }
  }
  s.pools = a;
  render();
  renderPools();
  $("poolStatus").textContent = "已保存选项池。";
};
$("resetPools").onclick = () => {
  if (AtelierI18n.confirm("恢复默认选项池？自定义选项将被覆盖。")) {
    s.pools = clone(defaults);
    render();
    renderPools();
  }
};
// Match by stable ID only. Renamed originals and same-name user entries are both valid.
function missingBuiltins() {
  const missing = (defaults, rows) => {
    const ids = new Set(rows.map(row => row.id));
    return defaults.filter(row => !ids.has(row.id));
  };
  return { styles: missing(styles0, s.styles), roles: missing(ROLES_V4, s.roles) };
}
function showBuiltins(message = "", counts = {}) {
  const { styles, roles } = missingBuiltins();
  $("builtinCounts").textContent = unreadableState ? "" : AtelierI18n.t(
    "内置画风 {styles}/{totalStyles} · 内置角色 {roles}/{totalRoles}", {
      styles: styles0.length - styles.length, totalStyles: styles0.length,
      roles: ROLES_V4.length - roles.length, totalRoles: ROLES_V4.length,
    });
  if (unreadableState) message = "旧数据暂时无法读取，已保留原始存档。请导出备份后检查。";
  $("builtinStatus").textContent = message ? AtelierI18n.t(message, counts) : "";
}
document.addEventListener("atelier:locale", () => showBuiltins());
$("restoreBuiltins").onclick = () => {
  if (unreadableState) return showBuiltins();
  const { styles, roles } = clone(missingBuiltins());
  if (!styles.length && !roles.length) return showBuiltins("内置画风和角色已齐全。");
  styles.forEach(prepareStyle);
  // Commit both lists together before updating the live collections.
  if (!persistNow({ ...s, styles: s.styles.concat(styles), roles: s.roles.concat(roles) }))
    return showBuiltins("未能保存，未补齐任何内容。请先导出 JSON 备份，再检查浏览器存储空间。");
  s.styles.push(...styles);
  s.roles.push(...roles);
  if (styles.length) renderStyleChoices();
  if (roles.length) renderRoleChoices();
  showBuiltins("已补回 {styles} 套画风、{roles} 位角色。", { styles: styles.length, roles: roles.length });
};
$("backup").onclick = () =>
  download("Atelier_v490_Backup.json", JSON.stringify(s), "application/json");
$("restore").onclick = () => $("importFile").click();
$("importFile").onchange = async () => {
  let f = $("importFile").files[0];
  if (!f) return;
  try {
    let p = upgrade(JSON.parse(await f.text()));
    if (!valid(p)) throw Error("文件结构不符合本工具格式");
    if (AtelierI18n.confirm("导入将覆盖当前配置、选项池和收藏，继续？")) {
      unreadableState = false;
      s = p;
      render();
      $("backupStatus").textContent = "已导入备份。";
      showBuiltins();
    }
  } catch (e) {
    $("backupStatus").textContent = "导入失败：" + e.message;
  }
  $("importFile").value = "";
};
$("resetAll").onclick = () => {
  if (AtelierI18n.confirm("恢复默认设置将删除自定义角色、画风、收藏与历史，是否继续？")) {
    unreadableState = false;
    styleLibrary.clear();
    s = fresh();
    render();
    tab("studio");
  }
};

function savePhoto(src, title) {
  let a = el("a");
  a.href = src;
  a.download =
    title.replace(/[\\/:*?"<>|]/g, "_") +
    (src.startsWith("data:image/png")
      ? ".png"
      : src.startsWith("data:image/webp") || src.endsWith(".webp") || src.startsWith("blob:")
        ? ".webp"
        : ".jpg");
  document.body.append(a);
  a.click();
  a.remove();
}
let currentGallery = null;
$("bigImage").addEventListener("error", () => {
  $("bigImage").hidden = $("downloadImage").hidden = true;
  $("bigImage").removeAttribute("src");
});
function showImage(g) {
  currentGallery = g;
  $("imageTitle").textContent = g.title;
  const src = gallerySrc(g);
  $("bigImage").hidden = $("downloadImage").hidden = !src;
  if (src) $("bigImage").src = src;
  else $("bigImage").removeAttribute("src");
  $("studyNotes").hidden = !g.analysis;
  $("studyAnalysis").textContent = g.analysis || "";
  $("studySuggestion").textContent = g.suggestion || "";
  $("copyExamplePrompt").hidden = !g.raw;
  $("copyExamplePrompt").textContent = "复制本图中英文提示词";
  let d = $("imageDialog");
  if (d.showModal) d.showModal();
  else d.setAttribute("open", "");
}
$("copyExamplePrompt").onclick = async () => {
  if (currentGallery?.raw) {
    const ok = await copyStylePrompt(currentGallery.raw, currentGallery.style);
    $("copyExamplePrompt").textContent = ok ? "已复制本图提示词" : "复制失败，请手动复制下方文本";
    if (!ok) AtelierI18n.prompt("本图提示词", currentGallery.raw);
  }
};
function closeImage() {
  let d = $("imageDialog");
  if (d.close) d.close();
  else d.removeAttribute("open");
}
function useGallery(g, preset = false) {
  if (!s.styles.some((x) => x.id === g.style)) {
    AtelierI18n.alert("此画风已删除，可先重新添加。");
    return;
  }
  s.style = g.style;
  specialPreset();
  closeImage();
  tab("studio");
  sectionBrowser.reset();
  $("styleSearch").value = "";
  $("styleCategory").value = "全部分类";
  if (preset) applyPreset();
  else render();
}
function renderGallery() {
  let filter = $("galleryFilter"),
    prev = filter.value;
  let opts = [["all", "全部画风"], ...s.styles.map((x) => [x.id, x.name]), ["orphan", "未归类"]];
  filter.replaceChildren(
    ...opts.map(([id, name]) => {
      let o = el("option", name);
      o.value = id;
      return o;
    }),
  );
  filter.value = opts.some((x) => x[0] === prev) ? prev : "all";
  let q = $("gallerySearch").value.trim().toLowerCase(),
    g = allGallery(),
    list = g.filter((x) => {
      let st = s.styles.find((y) => y.id === x.style);
      return (
        (filter.value === "all" || filter.value === x.style || (filter.value === "orphan" && !st)) &&
        (!q ||
          [x.title, x.kind, st?.name, st?.en, tStyleName(st), x.branch, x.visual228, x.source_file]
            .join(" ")
            .toLowerCase()
            .includes(q))
      );
    });
  renderStudies(filter.value, q);
  $("galleryStats").textContent =
    `${s.styles.length} 种画风 · ${g.length} 张例图（当前显示 ${list.length} 张）`;
  $("galleryGrid").replaceChildren(
    ...list.map((x) => {
      let d = el("article", null, "galleryItem"),
        p = btn("", () => showImage(x), "photo");
      const st = s.styles.find(y => y.id === x.style), src = gallerySrc(x);
      if (src) {
        const im = picture(src);
        im.alt = x.title;
        p.append(im);
      } else p.append(coverCards.typography(st || {name:x.title}));
      let meta = el("div", null, "meta");
      meta.append(el("p", x.title), el("small", (st?.name || "未归类") + " · " + x.kind));
      let controls = el("div", null, "actions");
      controls.append(btn("套用", () => useGallery(x, true)));
      if (src) controls.append(btn("保存图", () => savePhoto(src, x.title)));
      if (x.img)
        controls.append(
          btn("删除", () => {
            if (AtelierI18n.confirm("删除这张自定义例图？")) {
              s.gallery = s.gallery.filter((y) => y.id !== x.id);
              persist();
              renderGallery();
            }
          }),
        );
      meta.append(controls);
      d.append(p, meta);
      return d;
    }),
  );
  if (!list.length) $("galleryGrid").append(el("div", "此画风暂无例图，可自行添加。", "empty"));
}
$("copySourcePrompt").onclick = async () => {
  let st = s.styles.find((x) => x.id === s.style);
  if (st.raw)
    status(
      (await copyStylePrompt(st.raw))
        ? STUDY_STYLES.some((x) => x.id === st.id)
          ? "已复制归纳提示词与复现建议。"
          : "已复制原始提示词与选项。"
        : "复制失败，请从画风描述手动复制。",
    );
};
$("styleSearch").oninput = () => {
  if (!styleLibrary.ids) sectionBrowser.reset();
  $("zones42").dataset.zone = "all";
  $("styleCategory").selectedIndex = 0;
  renderStyleChoices();
  $("styles").scrollTop = 0;
};
$("styleCategory").onchange = renderStyleChoices;
$("stylePreset").onclick = applyPreset;
$("viewStyleGallery").onclick = () => {
  tab("gallery");
  $("galleryFilter").value = s.style;
  renderGallery();
};
document.addEventListener("atelier:locale", () => {
  $("galleryHelp").textContent = AtelierI18n.t("例图是历史作品或你提供的参考；点击可放大，套用画风只会切换提示词，旧画风提示词为归纳；拍立得与绯红海报保留原提示词；新增五张参考图可点开放大，查看画风拆解及复现建议。");
});
$("gallerySearch").oninput = renderGallery;
$("galleryFilter").onchange = renderGallery;
$("closeImage").onclick = closeImage;
$("applyImageStyle").onclick = () => {
  if (currentGallery) useGallery(currentGallery, true);
};
$("downloadImage").onclick = () => {
  if (currentGallery) savePhoto(gallerySrc(currentGallery), currentGallery.title);
};
$("quickNewRole").onclick = () => {
  tab("library");
  edit("role");
  $("roleEditor").scrollIntoView({ behavior: "smooth" });
};
$("galleryUpload").onclick = () => $("galleryFile").click();
$("galleryFile").onchange = () => {
  let f = $("galleryFile").files[0];
  if (!f) return;
  let style = $("galleryFilter").value;
  if (!s.styles.some((x) => x.id === style)) style = s.style;
  let st = s.styles.find((x) => x.id === style);
  let title = AtelierI18n.prompt("例图名称（归入：" + st.name + "）", f.name.replace(/\.[^.]+$/, ""));
  if (title === null) {
    $("galleryFile").value = "";
    return;
  }
  let reader = new FileReader();
  reader.onload = () => {
    let im = new Image();
    im.onload = () => {
      let c = document.createElement("canvas"),
        scale = Math.min(1, 900 / Math.max(im.width, im.height));
      c.width = Math.round(im.width * scale);
      c.height = Math.round(im.height * scale);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      s.gallery.push({
        id: uid(),
        style,
        title: title || f.name,
        kind: "自定义例图",
        img: c.toDataURL("image/jpeg", 0.78),
      });
      persist();
      renderGallery();
      if (storageWarn) AtelierI18n.alert("浏览器存储不足，建议导出 JSON 备份。");
    };
    im.onerror = () => AtelierI18n.alert("图片无法读取");
    im.src = reader.result;
  };
  reader.readAsDataURL(f);
  $("galleryFile").value = "";
};

// [11 補丁：波普分支（v2.6）]

const oldFields = fields,
  oldPick = pick,
  oldSpecialPreset = specialPreset,
  oldApplyPreset = applyPreset,
  oldRoll = roll,
  oldUseGallery = useGallery,
  oldNormalize = normalize,
  oldRender = render;
Object.assign(labels, {
  popVariant: "漫画波普 · 细分方向",
  popTheme: "天使恶魔 · 配色角色主题",
  popDecor: "潮流饰品",
  popLetter: "气泡字 / 漫画标题",
  spotAccent: "留色颜色",
  spotArea: "留色区域",
});
function activeBranch() {
  return s.style === "pop" ? POP_BRANCHES[s.values.popVariant] : null;
}
function choices26(k, p) {
  if (s.style === "pop" && p === "popTheme")
    return roles().length === 1 ? s.pools[p].slice(0, 2) : s.pools[p].slice(2, 3);
  let a = activeBranch()?.[p];
  if (a) {
    if (p === "composition")
      a = a.filter((x) => (roles().length === 1 ? !x.includes("双人") : !x.includes("前景斜构图")));
    if (p === "pose")
      a = a.filter((x) => (roles().length === 1 ? !x.includes("双人") : !x.includes("前倾屈膝")));
    if (p === "scene" && roles().length === 1) a = a.filter((x) => !x.includes("撕纸"));
    if (p === "popLetter" && roles().length === 1) a = a.filter((x) => !x.includes("Angel & Devil"));
    let v = s.pools[p].filter((x) => a.includes(x.z));
    if (v.length) return v;
  }
  return null;
}
fields = function () {
  let f = oldFields();
  if (s.style === "pop") {
    f.unshift(["popVariant", "漫画波普 · 细分方向", "popVariant"]);
    if (s.values.popVariant === POP_VARIANTS[1])
      f.push(["popTheme", "配色 / 天使恶魔主题", "popTheme"]);
    if (activeBranch())
      f.push(["popDecor", "潮流饰品", "popDecor"], ["popLetter", "气泡字 / 漫画标题", "popLetter"]);
  }
  if (s.style === "spotColorFashion")
    f.push(["spotAccent", "留色颜色", "spotAccent"], ["spotArea", "留色区域", "spotArea"]);
  return f;
};
normalize = function () {
  oldNormalize();
  if (s.style === "pop" && activeBranch()) {
    for (const [k, l, p] of fields()) {
      let a = choices26(k, p);
      if (a && !a.some((x) => x.z === s.values[k]) && (!s.locks[k] || p === "popTheme"))
        s.values[k] = a[0].z;
    }
  }
};
pick = function (k, p) {
  let a = choices26(k, p);
  if (a?.length) {
    a = safeDrawPool(k, a);
    let b = a.filter((x) => x.z !== s.values[k]);
    if (b.length) a = b;
    s.values[k] = a[Math.floor(Math.random() * a.length)].z;
    return;
  }
  oldPick(k, p);
};
function popPreset() {
  if (!activeBranch()) return;
  for (const [k, l, p] of fields()) {
    if (s.locks[k] && p !== "popTheme") continue;
    let a = choices26(k, p);
    if (a?.length) s.values[k] = a[0].z;
  }
  s.ratio = s.values.popVariant === POP_VARIANTS[1] ? "2:3" : "9:16";
  s.layout = "normal";
  s.textmode = "none";
}
specialPreset = function () {
  oldSpecialPreset();
  if (s.style === "pop") popPreset();
};
applyPreset = function () {
  if (activeBranch()) {
    popPreset();
    render();
    status("已应用波普分支推荐参数，锁定项保持不变。");
    return;
  }
  oldApplyPreset();
};
roll = function (one) {
  if (s.style === "pop" && !one) {
    if (!s.locks.popVariant) {
      let prev = s.values.popVariant;
      oldPick("popVariant", "popVariant");
      if (prev !== s.values.popVariant && activeBranch()) popPreset();
    }
    normalize();
  }
  if (one === "popVariant") {
    if (!s.locks.popVariant) {
      oldPick("popVariant", "popVariant");
      popPreset();
    }
    render();
    return;
  }
  if (!one && s.style === "pop") {
    let fs = fields();
    for (const [k, l, p] of fs.filter((x) => x[0] !== "popVariant")) if (!s.locks[k]) pick(k, p);
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
    return;
  }
  oldRoll(one);
};
const popExtraZ = {};
Object.assign(popExtraZ, {
  "苏打天使 · 青蓝白黄":
    "苏打青蓝、冰白与柠檬黄限定色盘，深蓝轮廓线；可选天使光环与白羽翼作为服装道具，不改变原角色发型及标志性头饰。",
  "草莓恶魔 · 红粉墨黑":
    "草莓红、糖果粉与墨黑限定色盘，深墨轮廓；可选小角、蝙蝠翼、爱心尾巴作为服装道具，不改变原角色发型及标志性头饰。",
  "天使×恶魔 · 冷暖双人":
    "冷蓝与暖红分区，双人互补主题。若包含艾露米和米朵，艾露米为天使、米朵为恶魔；其他角色按辨识度分配。仅装扮改变，不复制背景人物。",
});

// Limit the branch-specific controls in the UI while preserving explicitly locked selections.
render = function () {
  oldRender();
  if (s.style === "pop") {
    for (const [k, l, p] of fields()) {
      const sel = $("f-" + k);
      if (!sel) continue;
      const a = choices26(k, p);
      if (a) {
        for (const opt of [...sel.options])
          if (!a.some((x) => x.z === opt.value) && opt.value !== s.values[k]) opt.remove();
      }
      if (k === "popVariant") {
        sel.onchange = () => {
          s.values[k] = sel.value;
          s.locks[k] = true;
          if (s.values._bb221?.mode !== "mix") popPreset();
          render();
        };
      }
    }
  }
};
useGallery = function (g, preset = false) {
  if (!g.preset) {
    oldUseGallery(g, preset);
    return;
  }
  s.style = g.style;
  if (g.preset.popVariant) s.values.popVariant = g.preset.popVariant;
  oldUseGallery(g, false);
  if (preset) {
    for (const [k, v] of Object.entries(g.preset))
      if (!s.locks[k] && s.pools[k]?.some((x) => x.z === v)) s.values[k] = v;
    let af = fields().find((x) => x[1] === "动作 / 互动");
    if (af && !s.locks[af[0]]) {
      let v = g.preset[af[0]];
      if (v) s.values[af[0]] = v;
    }
    s.ratio = g.ratio;
    s.layout = "normal";
    s.textmode = "none";
    normalize();
    render();
    status(AtelierI18n.t("已套用例图参数；保持当前角色与锁定项。参考图为") + g.count);
  }
};

// [12 補丁：分支與鎖定（v2.7）]

// v2.7: shared style families, branch-scoped suggestions and lock-aware migration.
const v26 = {
  fields,
  normalize,
  pick,
  roll,
  specialPreset,
  applyPreset,
  render,
  useGallery,
  compatible,
};
const branchKey27 = () => "branch_" + s.style;
const branch27 = () =>
  BRANCH_DATA[s.style]?.find((b) => b.name === s.values[branchKey27()]) || BRANCH_DATA[s.style]?.[0];
const type27 = (k, p) =>
  k.startsWith("expr:") ? "expression" : ["mido", "elumi", "single"].includes(p) ? "action" : p;
function options27(k, p) {
  let b = branch27();
  if (!b) return null;
  let opts = k === branchKey27() ? BRANCH_DATA[s.style].map((v) => v.name) : b.options[type27(k, p)];
  if (!opts) return null;
  let a = (s.pools[p] || []).filter((v) => opts.includes(v.z));
  return a.length ? a : null;
}
function profile27(b, ratio = true) {
  if (!b) return;
  for (const [k, l, p] of fields()) {
    if (k === branchKey27() || s.locks[k]) continue;
    let type = type27(k, p),
      a = options27(k, p),
      val = b.profile[type];
    if (a?.some((x) => x.z === val)) s.values[k] = val;
    else if (a?.length) s.values[k] = a[0].z;
  }
  if (ratio) {
    s.ratio = b.ratio;
    s.layout = "normal";
    s.textmode = "none";
  }
}
function choose27(name) {
  let b = BRANCH_DATA[s.style]?.find((x) => x.name === name);
  if (!b) return;
  s.values[branchKey27()] = b.name;
  profile27(b);
}
for (const st of BRANCH_STYLES) labels["branch_" + st.id] = "细分分支 · " + st.name;
fields = function () {
  let f = v26.fields();
  if (BRANCH_DATA[s.style]?.length) f.unshift([branchKey27(), "画风细分分支", branchKey27()]);
  return f;
};
normalize = function () {
  let b = branch27(),
    old = { ...s.values };
  v26.normalize();
  if (!b) return;
  let bk = branchKey27();
  if (!BRANCH_DATA[s.style].some((x) => x.name === s.values[bk])) s.values[bk] = b.name;
  if (s.values._bb221?.mode === "mix") return;
  for (const [k, l, p] of fields()) {
    if (k === bk || s.locks[k]) continue;
    let a = options27(k, p);
    if (a && !a.some((x) => x.z === old[k])) s.values[k] = a[0].z;
  }
};
compatible = function (p, v) {
  if (branch27()?.options[type27(p, p)]?.includes(v.z)) return true;
  return v26.compatible(p, v);
};
pick = function (k, p) {
  if (s.locks[k]) return;
  let b = branch27();
  if (b) {
    let a = options27(k, p);
    if (a?.length) {
      a = safeDrawPool(k, a);
      let choices = a.filter((x) => x.z !== s.values[k]);
      let v = (choices.length ? choices : a)[Math.floor(Math.random() * (choices.length || a.length))];
      if (k === branchKey27()) choose27(v.z);
      else s.values[k] = v.z;
      return;
    }
    return v26.pick(k, p);
  } // Keep newly added branch-only items out of unrelated random draws; manual selection remains available.
  let prev = s.pools[p],
    filtered = prev?.filter((x) => !BRANCH_ONLY[p]?.includes(x.z));
  if (filtered?.length) {
    s.pools[p] = filtered;
    try {
      return v26.pick(k, p);
    } finally {
      s.pools[p] = prev;
    }
  }
  return v26.pick(k, p);
};
specialPreset = function () {
  if (branch27()) {
    profile27(branch27());
    return;
  }
  return v26.specialPreset();
};
applyPreset = function () {
  if (branch27()) {
    profile27(branch27());
    render();
    status("已应用当前分支推荐参数；锁定项保持不变。");
    return;
  }
  return v26.applyPreset();
};
roll = function (one) {
  if (!branch27()) return v26.roll(one);
  if (one) {
    let f = fields().find((x) => x[0] === one);
    if (f && !s.locks[one]) pick(f[0], f[2]);
  } else {
    let k = branchKey27();
    if (!s.locks[k]) pick(k, k);
    for (const [key, l, p] of fields()) if (key !== k && !s.locks[key]) pick(key, p);
  }
  s.history.unshift(makeRecord());
  s.history = s.history.slice(0, 30);
  render();
};

render = function () {
  v26.render();
  let b = branch27();
  if (!b) return;
  for (const [k, l, p] of fields()) {
    let sel = $("f-" + k);
    if (!sel) continue;
    let a = options27(k, p);
    if (a) {
      for (let opt of sel.options)
        if (a.some((x) => x.z === opt.value)) opt.textContent = "★ " + opt.value;
    }
    if (k === branchKey27())
      sel.onchange = () => {
        if (s.values._bb221?.mode === "mix") s.values[k] = sel.value;
        else choose27(sel.value);
        s.locks[k] = true;
        render();
      };
  }
  let note = $("styleNote");
  note.textContent += " · " + b.name + "（★ 为分支推荐，可手动选择其他选项）";
};
useGallery = function (g, preset = false) {
  if (!g.branch || !BRANCH_DATA[g.style]) return v26.useGallery(g, preset);
  if (!s.styles.some((x) => x.id === g.style)) {
    AtelierI18n.alert("此画风已删除，可先重新添加。");
    return;
  }
  s.style = g.style;
  let k = branchKey27();
  if (preset && (!s.locks[k] || s.values[k] === g.branch)) choose27(g.branch);
  else if (preset) profile27(branch27());
  closeImage();
  tab("studio");
  sectionBrowser.reset();
  $("styleSearch").value = "";
  $("styleCategory").value = "全部分类";
  render();
  status(
    preset && s.locks[k] && s.values[k] !== g.branch
      ? "分支已锁定，未覆盖；请解锁后重新套用例图。"
      : AtelierI18n.t("已套用参考图分支，角色和其他锁定项保持不变。"),
  );
};

// [13 補丁：獨立細節選項（v2.9）]

// v2.9: independently editable family details. Uses existing values/locks/snapshot/export data model.
const v29 = { fields, render, normalize, choose27, options27, profile27, pick };
for (const [sid, slots] of Object.entries(DETAIL29))
  for (const [slot, key] of Object.entries(slots)) labels[key] = DETAIL_LABEL29[slot];
const details29 = () => DETAIL29[s.style];
const detailFields29 = () =>
  Object.entries(details29() || {}).map(([slot, key]) => [key, DETAIL_LABEL29[slot], key]);
fields = function () {
  let fs = v29.fields();
  return [...fs, ...detailFields29()];
};
// The v2.7 branch option helper already filters the new keys via each branch's options object.
// If manually selected from another branch and locked, preserve the user's selection.
const detailValue29 = (slot, lang) => {
  let key = details29()?.[slot];
  return key ? trans(key, key, lang) : "";
};
const isFamilyOutfit29 = () =>
  BRANCH_DATA[s.style]?.some((b) => b.options.outfit?.includes(s.values.outfit));
function lockConflict29() {
  let b = branch27();
  if (!details29() || !b) return [];
  return detailFields29()
    .filter(([k, l, p]) => s.locks[k] && !b.options[p]?.includes(s.values[k]))
    .map((x) => x[1]);
}

render = function () {
  v29.render();
  if (!details29()) return;
  const note = $("styleNote");
  if (note) note.textContent += " · v2.9 四项独立子选项";
  for (const [k, l, p] of detailFields29()) {
    let sel = $("f-" + k);
    if (!sel) continue;
    const recommended = new Set(branch27()?.options[p] || []);
    for (const opt of sel.options) {
      if (s.values._bb221?.mode !== "mix" && !recommended.has(opt.value) && opt.value !== s.values[k])
        opt.hidden = true;
    }
  }
  const c = lockConflict29();
  if (c.length) status("跨分支锁定保留：" + c.join("、") + "。如需完全匹配当前分支，请解锁后重抽。");
};

$("stylePreset").onclick = applyPreset;
render();

// [14 補丁：手機跳出 Y2K（v2.10）]

// v2.10: phone-portal Y2K popup family.

(function () {
  // 1) Register style, branches and gallery assets.
  if (!styles0.some((x) => x.id === V210_STYLE.id)) styles0.push(clone(V210_STYLE));
  if (!s.styles.some((x) => x.id === V210_STYLE.id)) s.styles.push(clone(V210_STYLE));
  if (!BRANCH_STYLES.some((x) => x.id === V210_STYLE.id)) BRANCH_STYLES.push(clone(V210_STYLE));
  BRANCH_DATA[V210_STYLE.id] = V210_BRANCHES;
  labels["branch_" + V210_STYLE.id] = "细分分支 · " + V210_STYLE.name;

  // 2) Merge pools and mark branch-only generic values to avoid unrelated random draws.
  const genericKeys210 = new Set([
    "scene",
    "camera",
    "light",
    "mood",
    "pose",
    "composition",
    "outfit",
    "single",
    "mido",
    "elumi",
    "expr",
    "exprM",
    "exprE",
  ]);
  for (const [k, items] of Object.entries(POOLS210)) {
    defaults[k] ||= [];
    s.pools[k] ||= [];
    if (genericKeys210.has(k)) BRANCH_ONLY[k] ||= [];
    for (const item of items) {
      if (!defaults[k].some((v) => v.z === item.z)) {
        defaults[k].push(clone(item));
        if (genericKeys210.has(k)) BRANCH_ONLY[k].push(item.z);
      }
      if (!s.pools[k].some((v) => v.z === item.z)) s.pools[k].push(clone(item));
    }
  }

  // 3) Upgrade hook for imported old backups.
  const oldUpgrade210 = upgrade;
  upgrade = function (p) {
    p = oldUpgrade210(p);
    if (!p) return p;
    if (!p.styles.some((x) => x.id === V210_STYLE.id)) p.styles.push(clone(V210_STYLE));
    for (const [k, items] of Object.entries(POOLS210)) {
      if (!Array.isArray(p.pools[k])) p.pools[k] = [];
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
    }
    return p;
  };

  // 4) Independent sub-options, appended after existing v2.9 controls.
  const v210 = { fields, render };
  for (const [sid, slots] of Object.entries(DETAIL210))
    for (const [slot, key] of Object.entries(slots)) labels[key] = DETAIL_LABEL210[slot];
  const details210 = () => DETAIL210[s.style];
  const detailFields210 = () =>
    Object.entries(details210() || {}).map(([slot, key]) => [key, DETAIL_LABEL210[slot], key]);
  fields = function () {
    return [...v210.fields(), ...detailFields210()];
  };
  const detailValue210 = (slot, lang) => {
    let key = details210()?.[slot];
    return key ? trans(key, key, lang) : "";
  };

  render = function () {
    v210.render();
    if (!details210()) return;
    const note = $("styleNote");
    if (note) note.textContent += " · v2.10 手机门户分支与五项子选项";
    for (const [k, l, p] of detailFields210()) {
      const sel = $("f-" + k);
      if (!sel) continue;
      const recommended = new Set(branch27()?.options[p] || []);
      for (const opt of sel.options) {
        if (s.values._bb221?.mode !== "mix" && !recommended.has(opt.value) && opt.value !== s.values[k])
          opt.hidden = true;
      }
    }
  };

  renderStyleChoices();
})();

// [15 補丁：女孩版子家族（v2.11）]

// v2.11: girl-only subfamilies for phone portal Y2K.
(function () {
  if (!styles0.some((x) => x.id === V211_STYLE.id)) styles0.push(clone(V211_STYLE));
  if (!s.styles.some((x) => x.id === V211_STYLE.id)) s.styles.push(clone(V211_STYLE));
  if (!BRANCH_STYLES.some((x) => x.id === V211_STYLE.id)) BRANCH_STYLES.push(clone(V211_STYLE));
  BRANCH_DATA[V211_STYLE.id] = V211_BRANCHES;
  labels["branch_" + V211_STYLE.id] = "细分分支 · " + V211_STYLE.name;

  const branchKeys211 = new Set([
    "scene",
    "camera",
    "light",
    "mood",
    "pose",
    "composition",
    "outfit",
    "single",
    "mido",
    "elumi",
    "expr",
    "exprM",
    "exprE",
  ]);
  for (const [k, items] of Object.entries(POOLS211)) {
    defaults[k] ||= [];
    s.pools[k] ||= [];
    if (branchKeys211.has(k)) BRANCH_ONLY[k] ||= [];
    for (const item of items) {
      if (!defaults[k].some((v) => v.z === item.z)) {
        defaults[k].push(clone(item));
        if (branchKeys211.has(k)) BRANCH_ONLY[k].push(item.z);
      }
      if (!s.pools[k].some((v) => v.z === item.z)) s.pools[k].push(clone(item));
    }
  }

  const prevUpgrade211 = upgrade;
  upgrade = function (p) {
    p = prevUpgrade211(p);
    if (!p) return p;
    if (!p.styles.some((x) => x.id === V211_STYLE.id)) p.styles.push(clone(V211_STYLE));
    for (const [k, items] of Object.entries(POOLS211)) {
      if (!Array.isArray(p.pools[k])) p.pools[k] = [];
      for (const item of items)
        if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone(item));
    }
    return p;
  };

  const v211 = { fields, render };
  for (const [sid, slots] of Object.entries(DETAIL211))
    for (const [slot, key] of Object.entries(slots)) labels[key] = DETAIL_LABEL211[slot];
  const details211 = () => DETAIL211[s.style];
  const detailFields211 = () =>
    Object.entries(details211() || {}).map(([slot, key]) => [key, DETAIL_LABEL211[slot], key]);
  fields = function () {
    return [...v211.fields(), ...detailFields211()];
  };
  const detailValue211 = (slot, lang) => {
    let key = details211()?.[slot];
    return key ? trans(key, key, lang) : "";
  };

  render = function () {
    v211.render();
    if (!details211()) return;
    const note = $("styleNote");
    if (note) note.textContent += " · v2.11 女孩版子家族";
    for (const [k, l, p] of detailFields211()) {
      const sel = $("f-" + k);
      if (!sel) continue;
      const recommended = new Set(branch27()?.options[p] || []);
      for (const opt of sel.options) {
        if (s.values._bb221?.mode !== "mix" && !recommended.has(opt.value) && opt.value !== s.values[k])
          opt.hidden = true;
      }
    }
  };

  renderStyleChoices();
})();

// [16 補丁：細緻範本（v2.12）]

// v2.12: fine template presets for phonePortalGirls
const PHONE_GIRL_PRESETS_212 = [
  {
    id: "pg_school_blue",
    name: "蓝白水手跃出",
    sub: "清爽校园 / 水手服 / 冰蓝液晶",
    desc: "适合清爽女高中生、蓝白水手服、冰蓝系统窗口、正面伸手互动。",
    values: {
      branch_phonePortalGirls: "清爽校园跃出",
      detail211_phonePortalGirls_subfamily: "女生向·清爽校园",
      detail211_phonePortalGirls_palette: "冰蓝白液晶配色",
      detail211_phonePortalGirls_ui: "复古系统窗口叠层",
      detail211_phonePortalGirls_gesture: "向镜头伸手邀约",
      detail211_phonePortalGirls_costume: "冰蓝水手制服",
      detail211_phonePortalGirls_portal: "白底透明手机门户",
      scene: "白底冰蓝液晶系统窗口背景",
      camera: "正面低角度互动视角",
      shot: "全身",
      light: "高亮电子屏冷光与糖霜反射",
      composition: "主体突破屏幕前伸手构图",
      pose: "跃出屏幕的悬空半蹲姿",
      outfit: "蓝白水手服",
      mood: "甜酷社交弹窗感",
    },
  },
  {
    id: "pg_school_navy",
    name: "深蓝校园前冲",
    sub: "清爽校园 / 深蓝发 / 前冲互动",
    desc: "适合深蓝发或黑蓝发少女，前冲感更强，像从聊天界面里跳出来。",
    values: {
      branch_phonePortalGirls: "清爽校园跃出",
      detail211_phonePortalGirls_subfamily: "女生向·清爽校园",
      detail211_phonePortalGirls_palette: "糖果粉蓝Y2K配色",
      detail211_phonePortalGirls_ui: "像素光标与警告符号",
      detail211_phonePortalGirls_gesture: "向镜头伸手邀约",
      detail211_phonePortalGirls_costume: "冰蓝水手制服",
      detail211_phonePortalGirls_portal: "蓝色手机斜置突破画面",
      scene: "粉蓝Y2K手机桌面弹窗背景",
      camera: "广角前冲透视",
      shot: "全身",
      light: "高亮电子屏冷光与糖霜反射",
      composition: "巨型斜置手机门户构图",
      pose: "一手扶手机边框前冲",
      outfit: "蓝白水手服",
      mood: "电子心动Y2K",
    },
  },
  {
    id: "pg_idol_pink",
    name: "粉白偶像邀约",
    sub: "偶像甜妹 / 粉白蓬裙 / 邀请镜头",
    desc: "适合甜系偶像、双马尾、蓬蓬裙，一只手朝镜头伸出，像偶像开屏海报。",
    values: {
      branch_phonePortalGirls: "粉白偶像前冲",
      detail211_phonePortalGirls_subfamily: "女生向·偶像甜妹",
      detail211_phonePortalGirls_palette: "糖果粉蓝Y2K配色",
      detail211_phonePortalGirls_ui: "复古系统窗口叠层",
      detail211_phonePortalGirls_gesture: "向镜头伸手邀约",
      detail211_phonePortalGirls_costume: "粉白甜酷蓬蓬裙",
      detail211_phonePortalGirls_portal: "白底透明手机门户",
      scene: "粉蓝Y2K手机桌面弹窗背景",
      camera: "正面低角度互动视角",
      shot: "全身",
      light: "粉蓝环境辉光与屏幕补光",
      composition: "主体突破屏幕前伸手构图",
      pose: "身体前倾从屏幕里探出",
      outfit: "粉白甜酷蓬裙",
      mood: "甜酷社交弹窗感",
    },
  },
  {
    id: "pg_idol_blackpink",
    name: "粉黑双马尾邀约",
    sub: "偶像甜妹 / 粉黑系 / 洋娃娃视线",
    desc: "适合黑发双马尾少女、粉黑偶像裙、画面偏甜辣和精致。",
    values: {
      branch_phonePortalGirls: "偶像甜妹邀约",
      detail211_phonePortalGirls_subfamily: "女生向·偶像甜妹",
      detail211_phonePortalGirls_palette: "糖果粉蓝Y2K配色",
      detail211_phonePortalGirls_ui: "眼部特写窗口与粉色界面",
      detail211_phonePortalGirls_gesture: "向镜头伸手邀约",
      detail211_phonePortalGirls_costume: "粉黑偶像蕾丝短裙",
      detail211_phonePortalGirls_portal: "粉色手机与多窗口拼贴",
      scene: "粉蓝Y2K手机桌面弹窗背景",
      camera: "广角前冲透视",
      shot: "全身",
      light: "粉蓝环境辉光与屏幕补光",
      composition: "手机与系统窗口叠层构图",
      pose: "身体前倾从屏幕里探出",
      outfit: "粉色双马尾偶像蕾丝裙",
      mood: "甜酷社交弹窗感",
    },
  },
  {
    id: "pg_y2k_soft",
    name: "轻糖Y2K V手势",
    sub: "轻糖Y2K / 休闲短T / 前景 V 字",
    desc: "适合淡粉、浅发双马尾、Y2K 休闲短T 或迷你裙，前景大 V 手势很出片。",
    values: {
      branch_phonePortalGirls: "轻糖Y2K双马尾",
      detail211_phonePortalGirls_subfamily: "女生向·轻糖Y2K",
      detail211_phonePortalGirls_palette: "糖果粉蓝Y2K配色",
      detail211_phonePortalGirls_ui: "像素光标与警告符号",
      detail211_phonePortalGirls_gesture: "前伸V字手势",
      detail211_phonePortalGirls_costume: "淡粉Y2K露指套休闲装",
      detail211_phonePortalGirls_portal: "白底透明手机门户",
      scene: "粉蓝Y2K手机桌面弹窗背景",
      camera: "广角前冲透视",
      shot: "全身",
      light: "高亮电子屏冷光与糖霜反射",
      composition: "巨型斜置手机门户构图",
      pose: "跃出屏幕的悬空半蹲姿",
      outfit: "淡粉Y2K短T与迷你裙",
      mood: "电子心动Y2K",
    },
  },
  {
    id: "pg_yandere",
    name: "病娇聊天前冲",
    sub: "病娇向 / 聊天窗口 / 隐藏危险感",
    desc: "适合病娇、黑粉聊天框、危险暧昧视线，可带小刀但也能只保留气氛。",
    values: {
      branch_phonePortalGirls: "危险聊天病娇",
      detail211_phonePortalGirls_subfamily: "病娇向·危险聊天",
      detail211_phonePortalGirls_palette: "黑粉危险聊天配色",
      detail211_phonePortalGirls_ui: "聊天框与头像列表",
      detail211_phonePortalGirls_gesture: "侧藏小刀的危险前冲",
      detail211_phonePortalGirls_costume: "蓝灰病娇学院装",
      detail211_phonePortalGirls_portal: "黑底霓虹粉手机门户",
      scene: "蓝紫聊天窗口与系统弹窗背景",
      camera: "广角前冲透视",
      shot: "全身",
      light: "黑底霓虹像素辉光",
      composition: "巨型斜置手机门户构图",
      pose: "一手扶手机边框前冲",
      outfit: "蓝灰学院西装背心领带",
      mood: "黑粉危险暧昧",
    },
  },
  {
    id: "pg_strawberry",
    name: "草莓甜点跃出",
    sub: "甜点向 / 草莓巧克力 / 粉黑糖分",
    desc: "适合甜品主题洛丽塔、草莓、巧克力、像素爱心和商品页窗口。",
    values: {
      branch_phonePortalGirls: "草莓甜点手机跃出",
      detail211_phonePortalGirls_subfamily: "甜点向·草莓糖分",
      detail211_phonePortalGirls_palette: "草莓甜点粉棕配色",
      detail211_phonePortalGirls_ui: "甜点商品页与像素爱心",
      detail211_phonePortalGirls_gesture: "双手探出屏幕的甜点邀约",
      detail211_phonePortalGirls_costume: "草莓巧克力甜品洛裙",
      detail211_phonePortalGirls_portal: "粉色手机与多窗口拼贴",
      scene: "黑粉故障像素爱心手机桌面",
      camera: "广角前冲透视",
      shot: "全身",
      light: "黑底霓虹像素辉光",
      composition: "手机与系统窗口叠层构图",
      pose: "身体前倾从屏幕里探出",
      outfit: "草莓巧克力洛丽塔裙",
      mood: "草莓甜点网络糖分",
    },
  },
  {
    id: "pg_strawberry_bright",
    name: "草莓糖果开屏",
    sub: "甜点向 / 亮粉手机 / 糖果感更强",
    desc: "适合更明亮的草莓甜妹路线，像甜点 app 的开屏主视觉。",
    values: {
      branch_phonePortalGirls: "草莓甜点手机跃出",
      detail211_phonePortalGirls_subfamily: "甜点向·草莓糖分",
      detail211_phonePortalGirls_palette: "糖果粉蓝Y2K配色",
      detail211_phonePortalGirls_ui: "甜点商品页与像素爱心",
      detail211_phonePortalGirls_gesture: "向镜头伸手邀约",
      detail211_phonePortalGirls_costume: "草莓巧克力甜品洛裙",
      detail211_phonePortalGirls_portal: "粉色手机与多窗口拼贴",
      scene: "粉蓝Y2K手机桌面弹窗背景",
      camera: "广角前冲透视",
      shot: "全身",
      light: "粉蓝环境辉光与屏幕补光",
      composition: "巨型斜置手机门户构图",
      pose: "跃出屏幕的悬空半蹲姿",
      outfit: "草莓巧克力洛丽塔裙",
      mood: "草莓甜点网络糖分",
    },
  },
];
(function () {
  const STYLE_ID_212 = "phonePortalGirls";
  function ensurePanel212() {
    if ($("pgPresetPanel212")) return $("pgPresetPanel212");
    const host = document.querySelector("#studio .layout > div");
    if (!host) return null;
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.id = "pgPresetPanel212";
    panel.innerHTML = `
      <div class="sectionhead"><h2>01A 女孩版模板预设</h2><div class="actions"><button class="small" id="pgRandomPreset212">随机模板</button><button class="small" id="pgClearPreset212">只保留当前手动设置</button></div></div>
      <div class="hint" style="margin-bottom:10px">仅在 <b>手机跃出·女孩版</b> 画风下显示。点击任意模板会一键套用一组更细的参数，适合直接开图，再按需微调。</div>
      <div id="pgPresetGrid212" class="pg-preset-grid"></div>
      <p id="pgPresetNote212" class="muted spaced"></p>`;
    const firstPanel = host.children[1];
    host.insertBefore(panel, firstPanel || null);
    $("pgRandomPreset212").onclick = () => {
      const p = PHONE_GIRL_PRESETS_212[Math.floor(Math.random() * PHONE_GIRL_PRESETS_212.length)];
      applyPhoneGirlPreset212(p.id, true);
    };
    $("pgClearPreset212").onclick = () => {
      s.phoneGirlPreset212 = "";
      render();
      status("已退出模板预设高亮；当前参数保持不变。");
    };
    return panel;
  }
  function applyPhoneGirlPreset212(id, announce) {
    const p = PHONE_GIRL_PRESETS_212.find((x) => x.id === id);
    if (!p) return;
    s.style = STYLE_ID_212;
    setMode221("guided");
    s.phoneGirlPreset212 = id;
    s.ratio = "9:16";
    s.layout = "normal";
    s.textmode = "none";
    for (const [k, v] of Object.entries(p.values)) {
      if (s.locks?.[k]) continue;
      if (s.pools[k]?.some?.((x) => x.z === v) || typeof s.values[k] !== "undefined") s.values[k] = v;
    }
    render();
    if (announce) status("已套用模板预设：" + p.name + "。锁定项保持不变。");
  }
  const prevUpgrade212 = upgrade;
  upgrade = function (p) {
    p = prevUpgrade212(p);
    if (p && typeof p.phoneGirlPreset212 === "undefined") p.phoneGirlPreset212 = "";
    return p;
  };
  s.phoneGirlPreset212 ||= "";

  const prevRender212 = render;
  render = function () {
    prevRender212();
    const panel = ensurePanel212();
    if (!panel) return;
    panel.hidden = s.style !== STYLE_ID_212;
    if (panel.hidden) return;
    const grid = $("pgPresetGrid212");
    grid.replaceChildren(
      ...PHONE_GIRL_PRESETS_212.map((p) => {
        const active = s.phoneGirlPreset212 === p.id;
        const card = btn(
          "",
          () => applyPhoneGirlPreset212(p.id, true),
          "pg-preset-card" + (active ? " active" : ""),
        );
        card.setAttribute("aria-pressed", active ? "true" : "false");
        card.append(el("div", p.name, "pg-preset-title"));
        card.append(el("div", p.sub, "pg-preset-sub"));
        card.append(el("div", p.desc, "pg-preset-desc"));
        return card;
      }),
    );
    const current = PHONE_GIRL_PRESETS_212.find((x) => x.id === s.phoneGirlPreset212);
    $("pgPresetNote212").textContent = current
      ? "当前模板：" + current.name + " · " + current.sub
      : "当前未锁定模板，可自由混搭分支与子选项。";
  };

  IRSources.phone = () =>
    s.style === STYLE_ID_212 ? PHONE_GIRL_PRESETS_212.find((x) => x.id === s.phoneGirlPreset212) : null;

})();

// [17 補丁：像素生活（v2.13）]

// v2.13 Pixel life: reference presets, free mix, custom bilingual options.
(function () {
  const SID = "retroPixelLife",
    BKEY = "branch_" + SID,
    modekey = "pxMode213";
  const extraFields = [
    ["pxPalette", "像素配色", "pxPalette"],
    ["pxProp", "生活道具", "pxProp"],
    ["pxDecor", "界面 / 装饰", "pxDecor"],
    ["pxGrid", "像素颗粒", "pxGrid"],
    ["pxDither", "抖色方式", "pxDither"],
  ];
  for (const [k, l, p] of extraFields) labels[p] = l;
  const old = {
    fields,
    normalize,
    options27,
    profile27,
    choose27,
    pick,
    render,
    roll,
    useGallery,
    upgrade,
  };
  const isPixel = () => s.style === SID;
  const free = () => s.values[modekey] === "free";
  const union = (k, p) => {
    let type = type27(k, p),
      names = new Set([
        ...PXBRANCHES.flatMap((b) => b.options[type] || []),
        ...(PXPOOLS[p] || []).map((x) => x.z),
      ]);
    for (const x of s.pxCustom213?.[p] || []) names.add(x);
    return (s.pools[p] || []).filter((x) => names.has(x.z));
  };
  fields = function () {
    let f = old.fields();
    return isPixel() ? [...f, ...extraFields] : f;
  };
  options27 = function (k, p) {
    if (!isPixel() || !free() || k === BKEY) return old.options27(k, p);
    const a = union(k, p);
    return a.length ? a : old.options27(k, p);
  };
  // use recommended defaults on selecting explicit preset, even in free mode
  profile27 = function (b, ratio = true) {
    if (!isPixel()) return old.profile27(b, ratio);
    let prev = s.values[modekey];
    s.values[modekey] = "guided";
    try {
      return old.profile27(b, ratio);
    } finally {
      s.values[modekey] = prev || "guided";
    }
  };
  // allow user-edited values in free mode; base normalization validates against actual pool.
  normalize = function () {
    if (isPixel() && !s.values[modekey]) s.values[modekey] = "guided";
    old.normalize();
  };
  // in free mode full randomization keeps selected reference branch, but mixes all family parameters independently
  roll = function (one) {
    if (!isPixel() || !free()) return old.roll(one);
    if (one) {
      let f = fields().find((x) => x[0] === one);
      if (f && !s.locks[one]) pick(f[0], f[2]);
    } else {
      for (const [k, l, p] of fields()) if (k !== BKEY && !s.locks[k]) pick(k, p);
    }
    s.history.unshift(makeRecord());
    s.history = s.history.slice(0, 30);
    render();
  };
  // No preset scene description competing with free choice. Fix intentional UI conflict with common negative prompt.

  function panel() {
    if ($("pxPanel213")) return $("pxPanel213");
    let elp = el("div", null, "panel");
    elp.id = "pxPanel213";
    elp.innerHTML = `<div class="sectionhead"><h2>01A 像素生活 · 自由设计</h2><button class="small" id="pxRandom213">随机参考模板</button></div><div class="actions"><button class="small" id="pxGuided213">分支联动</button><button class="small" id="pxFree213">自由混搭</button></div><p class="muted spaced" id="pxModeNote213"></p><div class="px-grid213" id="pxPresets213"></div><details class="spaced"><summary>＋ 自定义任意参数（中英文）</summary><div class="fields spaced"><div><label>参数类别</label><select id="pxCustomField213"></select></div><div><label>中文自定义值</label><input id="pxCustomZh213" placeholder="例如：下雨的复古游戏厅"></div><div><label>英文（可选）</label><input id="pxCustomEn213" placeholder="English prompt"></div></div><button class="small" id="pxAdd213">加入选项池并锁定</button><p class="muted">自定义将切换到自由混搭；未填英文时沿用原文。可在选项池编辑中修改或删除。</p></details>`;
    $("styleNote").parentElement.after(elp);
    $("pxGuided213").onclick = () => {
      setMode221("guided");
      profile27(branch27());
      render();
    };
    $("pxFree213").onclick = () => {
      setMode221("mix");
      render();
    };
    $("pxRandom213").onclick = () => {
      let bs = PXBRANCHES.filter((b) => b.name !== s.values[BKEY]);
      apply(bs[Math.floor(Math.random() * bs.length)]);
    };
    $("pxAdd213").onclick = () => {
      let k = $("pxCustomField213").value,
        f = fields().find((x) => x[0] === k),
        zz = $("pxCustomZh213").value.trim(),
        ee = $("pxCustomEn213").value.trim() || zz;
      if (!f || !zz) {
        status("请输入自定义参数。");
        return;
      }
      let p = f[2];
      s.pxCustom213 ||= {};
      s.pxCustom213[p] ||= [];
      if (!s.pxCustom213[p].includes(zz)) s.pxCustom213[p].push(zz);
      let x = s.pools[p].find((x) => x.z === zz);
      if (!x) s.pools[p].push({ z: zz, e: ee });
      else if ($("pxCustomEn213").value.trim()) x.e = ee;
      setMode221("mix");
      s.values[k] = zz;
      s.locks[k] = true;
      $("pxCustomZh213").value = "";
      $("pxCustomEn213").value = "";
      render();
      status("自定义参数已添加并锁定。");
    };
    return elp;
  }
  function apply(b) {
    if (s.locks[BKEY] && s.values[BKEY] !== b.name) {
      status("画风分支已锁定，请先解锁再切换模板。");
      return;
    }
    setMode221("guided");
    choose27(b.name);
    render();
    status("已套用 " + b.name + "；所有已锁定参数保持不变。");
  }
  render = function () {
    old.render();
    let p = panel();
    p.hidden = !isPixel();
    if (!isPixel()) return;
    let mode = free();
    $("pxGuided213").classList.toggle("primary", !mode);
    $("pxFree213").classList.toggle("primary", mode);
    $("pxModeNote213").textContent = mode
      ? "自由混搭：全库参数可手选；随机优先使用像素家族与新增自定义参数，全抽不改变参考分支。"
      : "分支联动：优先按当前参考图配套抽卡；锁定项保持不变。点击模板可应用推荐组合。";
    $("pxPresets213").replaceChildren(
      ...PXBRANCHES.map((b, i) => {
        let card = btn("", () => apply(b), "px-card213" + (b.name === s.values[BKEY] ? " active" : ""));
        let im = placeholder(b.name);
        im.loading = "lazy";
        card.append(im, el("span", b.name));
        return card;
      }),
    );
    let f = $("pxCustomField213"),
      prior = f.value;
    f.replaceChildren(
      ...fields()
        .filter((x) => x[0] !== BKEY)
        .map(([k, l]) => {
          let o = el("option", l);
          o.value = k;
          return o;
        }),
    );
    if ([...f.options].some((o) => o.value === prior)) f.value = prior;
    // Free mode shows the family union, plus any manually chosen/locked value. Guided mode still permits manual selection from all options.
    // All existing manual pool choices remain visible; random draws stay within the pixel family plus added custom values.
    $("styleNote").textContent += " · v2.13 " + (mode ? "自由混搭" : "参考分支联动");
  };

  $("stylePreset").onclick = applyPreset;
})();
