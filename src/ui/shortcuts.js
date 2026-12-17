// [18 補丁：快捷預設（v2.15）]

// v2.15: ornate heart portrait branch + quick preset buttons for sticker lookbook / mono pop.
(function () {
  const clone215 = (x) => JSON.parse(JSON.stringify(x));
  const STYLE_IDS_215 = ["paperDollSticker", "monoPopPoster", "ornateHeartPortrait"];

  function addPoolItems215(key, pairs) {
    if (!defaults[key]) defaults[key] = [];
    if (!TEN_POOLS[key]) TEN_POOLS[key] = [];
    for (const [z, e] of pairs) {
      const item = { z, e };
      if (!defaults[key].some((v) => v.z === z)) defaults[key].push(item);
      if (!TEN_POOLS[key].some((v) => v.z === z)) TEN_POOLS[key].push(item);
      if (s?.pools) {
        if (!Array.isArray(s.pools[key])) s.pools[key] = clone215(defaults[key]);
        else if (!s.pools[key].some((v) => v.z === z)) s.pools[key].push(item);
      }
    }
  }
  function ensureStyle215(st) {
    if (!TEN_STYLES.some((x) => x.id === st.id)) TEN_STYLES.push(st);
    if (s?.styles && !s.styles.some((x) => x.id === st.id)) s.styles.push(clone215(st));
  }

  const ornateStyle215 = {
    id: "ornateHeartPortrait",
    category: "装饰肖像",
    name: "蕾丝心框肖像",
    en: "Ornate Heart-Frame Portrait",
    img: "",
    source: "2026-11-26 新参考图整合 · 蕾丝心框肖像",
    ratio: "2:3",
    ...clone215(laceRecipe421),
    profile: {
      scene: "月星蕾丝心框",
      camera: "正面居中平视",
      shot: "半身",
      light: "柔和纸面平光",
      mood: "梦幻收藏徽章感",
      outfit: "月星夜空洋装",
      composition: "对称心形边框徽章构图",
    },
  };
  ensureStyle215(ornateStyle215);
  if (!styles0.some((x) => x.id === ornateStyle215.id)) styles0.push(clone215(ornateStyle215));

  const poolAdditions215 = {
    scene: [
      ["月星蕾丝心框", "Moon-and-star lace heart frame"],
      ["深夜蝴蝶结心框", "Midnight ribbon heart frame"],
      ["糖霜蓝爱心边框", "Frosted blue candy heart frame"],
      ["哥特十字圣像心框", "Gothic cross sacred heart frame"],
      ["薰衣草珠链心框", "Lavender beaded heart frame"],
      ["薄荷双马尾甜心框", "Mint twin-tail sweetheart frame"],
      ["玫粉蕾丝女仆心框", "Rose-pink lace maid heart frame"],
      ["蜜桃花冠丝带心框", "Peach floral ribbon heart frame"],
    ],
    camera: [
      ["正面居中平视", "Centered straight-on eye-level view"],
      ["轻微俯视居中", "Slight top-down centered view"],
      ["徽章海报式平视", "Badge-poster straight-on view"],
    ],
    shot: [
      ["胸像特写", "Bust close-up"],
      ["半身", "Half-body"],
      ["腰部以上", "Waist-up"],
    ],
    light: [
      ["柔和纸面平光", "Soft flat paper-like light"],
      ["深色背景下柔光", "Soft light against a dark background"],
      ["奶油低饱和微光", "Creamy low-saturation glow"],
      ["糖霜粉彩柔光", "Frosted pastel glow"],
    ],
    mood: [
      ["梦幻收藏徽章感", "Dreamy collectible-badge vibe"],
      ["古典圣像装饰感", "Classical sacred-icon vibe"],
      ["甜美糖霜少女感", "Sweet frosted-girl vibe"],
      ["静谧哥特浪漫感", "Quiet gothic romantic vibe"],
      ["轻复古插画书签感", "Light retro illustrated-bookmark vibe"],
    ],
    outfit: [
      ["月星夜空洋装", "Moon-and-star night dress"],
      ["奶油蝴蝶结吊带裙", "Cream bow slip dress"],
      ["浅蓝荷叶边连衣裙", "Pale-blue ruffle dress"],
      ["修女式哥特束腰裙", "Nun-inspired gothic corset dress"],
      ["薰衣草爱心链条裙", "Lavender heart-chain dress"],
      ["薄荷粉双马尾女仆装", "Mint-and-pink twin-tail maid outfit"],
      ["黑粉古典女仆裙", "Black-and-pink classical maid dress"],
      ["蜜桃花饰公主裙", "Peach floral princess dress"],
    ],
    single: [
      ["双手轻扶心框边缘", "Lightly hold both sides of the heart frame"],
      ["一手提丝带一手自然下垂", "Lift a ribbon with one hand and relax the other"],
      ["手指轻点唇边露出神秘微笑", "Touch lips lightly with a mysterious smile"],
      ["一手托腮一手展示袖口", "Rest cheek on one hand and show the cuff with the other"],
      ["双手优雅悬停在胸前", "Hold both hands elegantly near the chest"],
    ],
    mido: [
      ["双手轻扶心框边缘", "Lightly hold both sides of the heart frame"],
      ["手指轻点唇边露出神秘微笑", "Touch lips lightly with a mysterious smile"],
      ["一手托腮一手展示袖口", "Rest cheek on one hand and show the cuff with the other"],
      ["双手优雅悬停在胸前", "Hold both hands elegantly near the chest"],
    ],
    elumi: [
      ["双手轻扶心框边缘", "Lightly hold both sides of the heart frame"],
      ["一手提丝带一手自然下垂", "Lift a ribbon with one hand and relax the other"],
      ["一手托腮一手展示袖口", "Rest cheek on one hand and show the cuff with the other"],
      ["双手优雅悬停在胸前", "Hold both hands elegantly near the chest"],
    ],
    duo: [
      ["双人并肩嵌入双层心框", "Two characters side by side inside a double heart frame"],
      ["前后错落共享装饰边框", "Share one ornate frame with staggered depth"],
    ],
    group: [
      ["多人徽章拼贴式并列展示", "Multiple characters displayed like medallion stickers"],
      ["围绕中心心框排布", "Arrange around a central heart frame"],
    ],
    expr: [
      ["温柔微笑", "Gentle smile"],
      ["含蓄呆萌脸", "Subtly cute blank look"],
      ["俏皮眨眼", "Playful wink"],
      ["慵懒半眯眼", "Half-lidded dreamy gaze"],
    ],
    exprM: [
      ["温柔微笑", "Gentle smile"],
      ["俏皮眨眼", "Playful wink"],
      ["得意甜笑", "Self-satisfied sweet smile"],
      ["慵懒半眯眼", "Half-lidded dreamy gaze"],
    ],
    exprE: [
      ["温柔微笑", "Gentle smile"],
      ["含蓄呆萌脸", "Subtly cute blank look"],
      ["俏皮眨眼", "Playful wink"],
      ["安静柔和表情", "Quiet soft expression"],
    ],
    composition: [
      ["对称心形边框徽章构图", "Symmetrical heart-frame medallion composition"],
      ["装饰纹样环绕的中心肖像", "Centered portrait surrounded by ornament"],
      ["丝带蝴蝶结封印式海报", "Ribbon-and-bow emblem poster layout"],
      ["圣像卡片式纵向构图", "Holy-card-like vertical composition"],
    ],
    pose: [
      ["上身挺直，头部微微侧倾", "Keep the upper body upright with a slight head tilt"],
      ["肩颈放松，手势轻巧贴近脸旁", "Relax shoulders and keep delicate gestures near the face"],
      ["手肘内收，姿态像收藏卡立绘", "Keep elbows inward like a collectible-card standing portrait"],
    ],
  };
  for (const [k, pairs] of Object.entries(poolAdditions215)) addPoolItems215(k, pairs);

  TEN_CURATED.ornateHeartPortrait = {
    scene: [
      "月星蕾丝心框",
      "深夜蝴蝶结心框",
      "糖霜蓝爱心边框",
      "哥特十字圣像心框",
      "薰衣草珠链心框",
      "薄荷双马尾甜心框",
      "玫粉蕾丝女仆心框",
      "蜜桃花冠丝带心框",
    ],
    camera: ["正面居中平视", "轻微俯视居中", "徽章海报式平视"],
    shot: ["腰部以上", "半身", "胸像特写"],
    light: ["柔和纸面平光", "深色背景下柔光", "奶油低饱和微光", "糖霜粉彩柔光"],
    mood: ["梦幻收藏徽章感", "古典圣像装饰感", "甜美糖霜少女感", "静谧哥特浪漫感", "轻复古插画书签感"],
    composition: [
      "对称心形边框徽章构图",
      "装饰纹样环绕的中心肖像",
      "丝带蝴蝶结封印式海报",
      "圣像卡片式纵向构图",
    ],
    outfit: [
      "月星夜空洋装",
      "奶油蝴蝶结吊带裙",
      "浅蓝荷叶边连衣裙",
      "修女式哥特束腰裙",
      "薰衣草爱心链条裙",
      "薄荷粉双马尾女仆装",
      "黑粉古典女仆裙",
      "蜜桃花饰公主裙",
      "经典原设服装",
    ],
    single: [
      "双手轻扶心框边缘",
      "一手提丝带一手自然下垂",
      "手指轻点唇边露出神秘微笑",
      "一手托腮一手展示袖口",
      "双手优雅悬停在胸前",
    ],
    mido: [
      "双手轻扶心框边缘",
      "手指轻点唇边露出神秘微笑",
      "一手托腮一手展示袖口",
      "双手优雅悬停在胸前",
    ],
    elumi: ["双手轻扶心框边缘", "一手提丝带一手自然下垂", "一手托腮一手展示袖口", "双手优雅悬停在胸前"],
    duo: ["双人并肩嵌入双层心框", "前后错落共享装饰边框"],
    group: ["多人徽章拼贴式并列展示", "围绕中心心框排布"],
    expr: ["温柔微笑", "含蓄呆萌脸", "俏皮眨眼", "慵懒半眯眼"],
    exprM: ["温柔微笑", "俏皮眨眼", "得意甜笑", "慵懒半眯眼"],
    exprE: ["温柔微笑", "含蓄呆萌脸", "俏皮眨眼", "安静柔和表情"],
    pose: ["上身挺直，头部微微侧倾", "肩颈放松，手势轻巧贴近脸旁", "手肘内收，姿态像收藏卡立绘"],
  };

  const QUICK_PRESETS_215 = [
    {
      id: "qp215_pinkMaid",
      style: "paperDollSticker",
      name: "亮粉女仆",
      sub: "贴纸图鉴",
      desc: "热粉主色，大头肖像 + 多张全身贴纸。",
      values: {
        scene: "热粉贴纸时装图鉴",
        camera: "正面近距离肖像",
        shot: "上半身",
        light: "柔和纸面漫反射光",
        mood: "甜酷收藏卡感",
        composition: "大头肖像与多张全身贴纸拼贴",
        outfit: "亮粉女仆甜心裙",
        single: "双手托脸甜甜微笑",
        mido: "双手托脸甜甜微笑",
        elumi: "双手托脸甜甜微笑",
      },
    },
    {
      id: "qp215_pastelY2K",
      style: "paperDollSticker",
      name: "粉彩 Y2K",
      sub: "贴纸图鉴",
      desc: "软糖粉收藏板，毛绒帽与针织穿搭。",
      values: {
        scene: "软糖粉贴纸收藏板",
        camera: "正面平面展示",
        shot: "上半身",
        light: "明亮平涂与细黑线稿",
        mood: "俏皮杂志内页感",
        composition: "主脸特写与穿搭小人图鉴",
        outfit: "软萌Y2K针织与毛绒帽",
        single: "双手在脸旁摆展示手势",
        mido: "双手在脸旁摆展示手势",
        elumi: "双手在脸旁摆展示手势",
      },
    },
    {
      id: "qp215_purplePunk",
      style: "paperDollSticker",
      name: "紫黑偶像朋克",
      sub: "贴纸图鉴",
      desc: "紫黑甜酷偶像系，厚底靴与绑带突出。",
      values: {
        scene: "紫色偶像贴纸图鉴",
        camera: "正面近距离肖像",
        shot: "上半身",
        light: "明亮平涂与细黑线稿",
        mood: "甜酷收藏卡感",
        composition: "杂志内页式贴纸排版",
        outfit: "紫黑偶像朋克短裙",
        single: "一手托腮一手展示自己",
        mido: "一手托腮一手展示自己",
        elumi: "一手托腮一手展示自己",
      },
    },
    {
      id: "qp215_kimonoHearts",
      style: "paperDollSticker",
      name: "和风爱心袴裙",
      sub: "贴纸图鉴",
      desc: "和洋折衷的心形图鉴，适合节庆少女。",
      values: {
        scene: "和风爱心贴纸图鉴",
        camera: "正面平面展示",
        shot: "上半身",
        light: "柔和纸面漫反射光",
        mood: "少女时装图鉴感",
        composition: "主脸特写与穿搭小人图鉴",
        outfit: "爱心和风袴裙混搭",
        single: "捏着脸颊露出俏皮笑",
        mido: "捏着脸颊露出俏皮笑",
        elumi: "捏着脸颊露出俏皮笑",
      },
    },
    {
      id: "qp215_beerPop",
      style: "monoPopPoster",
      name: "BEER 海报",
      sub: "极简撞色波普",
      desc: "黑白蓝红限制色，大标题与前景鞋底。",
      values: {
        scene: "黑白蓝波普漫画房间",
        camera: "低机位夸张广角",
        shot: "全身",
        light: "高对比黑白平面光",
        mood: "懒散厌世波普",
        composition: "巨型标题字与前景鞋底构图",
        outfit: "黑白棋盘格街头装",
        single: "懒洋洋瘫坐伸展双腿",
        mido: "懒洋洋瘫坐伸展双腿",
        elumi: "懒洋洋瘫坐伸展双腿",
      },
    },
    {
      id: "qp215_shoesPop",
      style: "monoPopPoster",
      name: "前景鞋底",
      sub: "极简撞色波普",
      desc: "更夸张的近大远小透视，鞋底冲向镜头。",
      values: {
        scene: "极简撞色标题海报",
        camera: "前景鞋底近大远小",
        shot: "全身",
        light: "单色撞色补光",
        mood: "玩世不恭漫画感",
        composition: "懒散躺坐的波普海报版式",
        outfit: "超大蝴蝶结与厚底帆布鞋",
        single: "窝在座位里抬脚展示鞋底",
        mido: "窝在座位里抬脚展示鞋底",
        elumi: "窝在座位里抬脚展示鞋底",
      },
    },
    {
      id: "qp215_moonFrame",
      style: "ornateHeartPortrait",
      name: "月星夜空",
      sub: "蕾丝心框肖像",
      desc: "紫蓝夜空洋装与珠链星月边框。",
      values: {
        scene: "月星蕾丝心框",
        camera: "正面居中平视",
        shot: "半身",
        light: "柔和纸面平光",
        mood: "梦幻收藏徽章感",
        composition: "对称心形边框徽章构图",
        outfit: "月星夜空洋装",
        single: "双手轻扶心框边缘",
        mido: "双手轻扶心框边缘",
        elumi: "双手轻扶心框边缘",
      },
    },
    {
      id: "qp215_gothicNun",
      style: "ornateHeartPortrait",
      name: "哥特圣像",
      sub: "蕾丝心框肖像",
      desc: "深底桃粉心框，修女式哥特束腰。",
      values: {
        scene: "哥特十字圣像心框",
        camera: "徽章海报式平视",
        shot: "半身",
        light: "深色背景下柔光",
        mood: "静谧哥特浪漫感",
        composition: "圣像卡片式纵向构图",
        outfit: "修女式哥特束腰裙",
        single: "手指轻点唇边露出神秘微笑",
        mido: "手指轻点唇边露出神秘微笑",
        elumi: "一手托腮一手展示袖口",
      },
    },
    {
      id: "qp215_lavender",
      style: "ornateHeartPortrait",
      name: "薰衣草珠链",
      sub: "蕾丝心框肖像",
      desc: "珠链爱心与长辫，梦幻柔和。",
      values: {
        scene: "薰衣草珠链心框",
        camera: "正面居中平视",
        shot: "腰部以上",
        light: "糖霜粉彩柔光",
        mood: "甜美糖霜少女感",
        composition: "装饰纹样环绕的中心肖像",
        outfit: "薰衣草爱心链条裙",
        single: "双手优雅悬停在胸前",
        mido: "双手优雅悬停在胸前",
        elumi: "双手优雅悬停在胸前",
      },
    },
    {
      id: "qp215_peachFlower",
      style: "ornateHeartPortrait",
      name: "蜜桃花冠",
      sub: "蕾丝心框肖像",
      desc: "桃色花饰公主裙，暖奶油氛围。",
      values: {
        scene: "蜜桃花冠丝带心框",
        camera: "正面居中平视",
        shot: "腰部以上",
        light: "奶油低饱和微光",
        mood: "轻复古插画书签感",
        composition: "丝带蝴蝶结封印式海报",
        outfit: "蜜桃花饰公主裙",
        single: "双手优雅悬停在胸前",
        mido: "双手优雅悬停在胸前",
        elumi: "双手优雅悬停在胸前",
      },
    },
  ];

  function ensurePanel215() {
    if ($("quickPresetPanel215")) return $("quickPresetPanel215");
    const host = document.querySelector("#studio .layout > div");
    if (!host) return null;
    const panel = document.createElement("div");
    panel.className = "panel";
    panel.id = "quickPresetPanel215";
    panel.innerHTML = `
      <div class="sectionhead"><h2>01A v2.15 快捷预设</h2><div class="actions"><button class="small" id="qpRandom215">随机快捷</button><button class="small" id="qpClear215">退出预设高亮</button></div></div>
      <div class="hint" style="margin-bottom:10px">把 <b>贴纸图鉴少女拼贴</b>、<b>极简撞色波普漫画</b> 做成更明显的一键按钮，并新增 <b>蕾丝心框肖像</b> 分支。可以先点大按钮切换家族，再点下面的小卡片套用更细的模板。</div>
      <div id="qpStyleRow215" class="qp-style-row"></div>
      <div id="qpPresetGrid215" class="qp-grid"></div>
      <p id="qpNote215" class="muted spaced"></p>`;
    const firstPanel = host.children[1];
    host.insertBefore(panel, firstPanel || null);
    $("qpRandom215").onclick = () => {
      const list = QUICK_PRESETS_215.filter(
        (p) => !STYLE_IDS_215.includes(s.style) || p.style === s.style,
      );
      const p = list[Math.floor(Math.random() * list.length)] || QUICK_PRESETS_215[0];
      applyQuickPreset215(p.id, true);
    };
    $("qpClear215").onclick = () => {
      s.quickPreset215 = "";
      render();
      status("已退出 v2.15 快捷预设高亮；当前参数保持不变。");
    };
    return panel;
  }

  function switchBranch215(styleId, announce) {
    s.style = styleId;
    s.quickPreset215 = "";
    specialPreset();
    render();
    if (announce) {
      const st = s.styles.find((x) => x.id === styleId);
      status("已切换到快捷分支：" + (st?.name || styleId) + "。");
    }
  }

  function applyQuickPreset215(id, announce) {
    const p = QUICK_PRESETS_215.find((x) => x.id === id);
    if (!p) return;
    s.style = p.style;
    setMode221("guided");
    s.quickPreset215 = id;
    s.ratio = "2:3";
    s.layout = "normal";
    s.textmode = "none";
    specialPreset();
    for (const [k, v] of Object.entries(p.values)) {
      if (s.locks?.[k]) continue;
      s.values[k] = v;
    }
    render();
    if (announce) status("已套用 v2.15 快捷预设：" + p.name + "。锁定项保持不变。");
  }

  const prevUpgrade215 = upgrade;
  upgrade = function (p) {
    p = prevUpgrade215(p);
    if (p && typeof p.quickPreset215 === "undefined") p.quickPreset215 = "";
    for (const st of TEN_STYLES) if (!p.styles.some((x) => x.id === st.id)) p.styles.push(clone215(st));
    for (const [k, items] of Object.entries(TEN_POOLS)) {
      if (!Array.isArray(p.pools[k])) p.pools[k] = clone215(items);
      else
        for (const item of items)
          if (!p.pools[k].some((x) => x.z === item.z)) p.pools[k].push(clone215(item));
    }
    return p;
  };
  s.quickPreset215 ||= "";

  const prevRender215 = render;
  render = function () {
    prevRender215();
    const panel = ensurePanel215();
    if (!panel) return;
    const styleRow = $("qpStyleRow215");
    styleRow.replaceChildren(
      ...STYLE_IDS_215.map((id) => {
        const st = s.styles.find((x) => x.id === id) || TEN_STYLES.find((x) => x.id === id);
        const active = s.style === id;
        const b = btn("", () => switchBranch215(id, true), "qp-style-btn" + (active ? " active" : ""));
        b.setAttribute("aria-pressed", active ? "true" : "false");
        b.append(el("div", st?.name || id, "qp-style-title"));
        b.append(el("div", st?.category || "", "qp-style-sub"));
        return b;
      }),
    );

    const currentList = QUICK_PRESETS_215.filter((p) => p.style === s.style);
    const showList = currentList.length ? currentList : QUICK_PRESETS_215;
    const grid = $("qpPresetGrid215");
    grid.replaceChildren(
      ...showList.map((p) => {
        const active = s.quickPreset215 === p.id;
        const card = btn(
          "",
          () => applyQuickPreset215(p.id, true),
          "qp-preset-card" + (active ? " active" : ""),
        );
        card.setAttribute("aria-pressed", active ? "true" : "false");
        card.append(el("div", p.name, "qp-preset-title"));
        card.append(el("div", p.sub, "qp-preset-sub"));
        card.append(el("div", p.desc, "qp-preset-desc"));
        return card;
      }),
    );
    const current = QUICK_PRESETS_215.find((x) => x.id === s.quickPreset215 && x.style === s.style);
    $("qpNote215").textContent = current
      ? "当前快捷预设：" + current.name + " · " + current.sub
      : STYLE_IDS_215.includes(s.style)
        ? "当前已进入快捷家族，可继续点下方小卡片一键套用更细模板。"
        : "当前画风不在 v2.15 快捷家族中；可点击上方大按钮快速切换到“贴纸图鉴 / 波普漫画 / 蕾丝心框”。";
  };

  IRSources.quick = () =>
    QUICK_PRESETS_215.find((x) => x.id === s.quickPreset215 && x.style === s.style);

})();
