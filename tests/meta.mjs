import assert from "node:assert/strict";
import { json } from "../scripts/project.mjs";

function metaMatrix() {
  const focus = [
    ["environment", "环境杂物与生活感", "Everyday surroundings"],
    ["lighting", "光影与氛围叙事", "Light and atmosphere"],
    ["expression", "微表情与动作张力", "Expression and movement"],
    ["camera", "镜头与构图创意", "Camera and composition"],
  ];
  let outputs = 0;
  for (const zone of ["director", "kit"]) {
    const style = Object.freeze({
      id: "test", zone, ratio: "4:5", meta: { medium: "watercolor" },
      z: "水彩纸肌理，禁止水印", e: "Cold-press watercolor, avoid lettering",
      raw: "LEAK", neg: "LEAK",
    });
    for (const metaFreedom of ["restrained", "bold"]) for (let mask = 0; mask < 16; mask++) {
      const metaFocus = focus.filter((_, i) => mask & (1 << i)).map(([key]) => key);
      const ctx = resolveContext({
        mode: "meta", style: style.id, styles: [style], metaFocus, metaFreedom,
        metaSeed: "  Blue lantern, no text, avoid haze, 不要水印，无杂物  ",
        extraNote: "LEAK", extra: "LEAK", values: { scene: "LEAK" },
      });
      const ir = arbitrateAndBuildIR(ctx);
      for (const p of ["gpt", "nanobanana", "mj"]) for (const lang of ["zh", "en"]) {
        const result = PromptEngine.compile(p, lang, { ctx, ir });
        const text = result.positive ?? result, en = lang === "en";
        const check = (ok, message) => {
          if (!ok) throw Error([zone, metaFreedom, mask, p, lang, message].join(" / "));
        };
        check(!result.negative && !/LEAK|undefined|--iw/.test(text), "isolation");
        check(text.includes(en ? "storyboard director" : "分镜导演") && text.includes("Blue lantern"), "role + seed");
        check(text.includes(en || p === "mj" ? "Cold-press watercolor" : "水彩纸肌理"), "style DNA");
        check(text.includes(en ? "linework" : "线稿") && text.includes(en ? "paper texture" : "纸面质感"), "guards");
        check(text.includes(en ? "graphic layout" : "专属版式") === (zone === "kit"), "layout");
        check(text.includes(en ? "1–3" : "1～3"), "count");
        check(text.includes(en ? "Bold exploration" : "大胆脑洞") === (metaFreedom === "bold"), "bold");
        check(text.includes(en ? "Restrained refinement" : "克制微调") === (metaFreedom === "restrained"), "restrained");
        for (const [key, z, e] of focus)
          check(text.includes(en ? e : z) === metaFocus.includes(key), key);
        if (p === "nanobanana") {
          check(!nanoExcluded(text) && !/haze|水印|无杂物|lettering/.test(text), "positive only");
          check(text.includes(en ? "affirmative" : "正向") && text.includes("Nano Banana"), "Nano rule");
        } else if (p === "mj") {
          check(typeof result === "string" && text.includes(en ? "English visual phrases" : "英文视觉词串"), "English MJ");
          check(text.includes("--ar 4:5 --v 9 --raw --s 180"), "parameters");
        } else {
          check(text.includes("ChatGPT") && text.includes(en ? "foreground" : "构图层次"), "narrative");
        }
        outputs++;
      }
    }
  }
  const themes = [/便利店/, /购物车/, /公交车/, /秋千/, /拉杆箱/, /透明伞/, /楼梯间/, /超广角/, /电车.*拖影/, /木屋.*打盹/, /微缩.*甜点/, /微缩.*特调/];
  if (metaSeeds.length !== themes.length) throw Error("Expected 12 bilingual seeds");
  for (const theme of themes)
    if (!metaSeeds.some(seed => theme.test(seed.z))) throw Error("Missing seed: " + theme);
  for (const style of s.styles) for (const lang of ["zh", "en"]) {
    const state = { mode: "meta", styles: [style], style: style.id, metaFocus: Object.keys(metaFocusCues) };
    const ir = arbitrateAndBuildIR(resolveContext(state));
    const text = compileNanoBanana(ir, lang).positive;
    if (nanoExcluded(text)) throw Error("Nano exclusion: " + style.id + "/" + lang);
  }
  for (const item of metaSeeds) for (const lang of ["zh", "en"]) {
    const seed = lang === "en" ? item.e : item.z;
    const ctx = resolveContext({ ...s, mode: "meta", metaSeed: item.z });
    if (!seed || nanoExcluded(seed) || !compileGPT(ctx, lang).positive.includes(seed))
      throw Error("Seed translation: " + seed);
  }
  const blank = resolveContext({
    ...s, mode: "meta", metaSeed: "no text, 不要水印", metaFocus: ["camera", "camera", "bad"],
    metaFreedom: "bad",
  });
  const fallback = compileNanoBanana(blank, "zh").positive;
  if (nanoExcluded(fallback) || !fallback.includes("日常小场景") || blank.metaFocus.join() !== "camera"
      || blank.metaFreedom !== "restrained") throw Error("Meta fallback");
  return outputs;
}

export async function checkMeta(page, backup) {
  assert.equal(await page.evaluate(metaMatrix), 384);
  const click = selector => page.locator(selector).click();
  const mode = name => click('[data-mode="' + name + '"]');
  const style = id => click('#styles [data-style-id="' + id + '"]');
  const preview = () => page.inputValue("#prompt");
  const creation = () => page.evaluate(() => AtelierD05.sha(JSON.stringify([
    s.style, s.selected, s.values, s.locks, s.extra, s.ratio, s.layout, s.textmode, s.history,
  ])));
  const transfer = () => page.evaluate(() => [s.mode, s.style, s.fidelity, s.colorStrategy, s.extraNote]);
  const meta = () => page.evaluate(() => [s.mode, s.style, s.metaSeed, s.metaFocus, s.metaFreedom]);
  const restore = async data => {
    await page.evaluate(() => { $("backupStatus").textContent = ""; });
    await page.setInputFiles("#importFile", { name: "backup.json", mimeType: "application/json", buffer: data });
    await page.waitForFunction(() => !!$("backupStatus").textContent);
  };
  await mode("create");
  await style("patisserieGlassOrnateFrame");
  await click("#reroll");
  await page.selectOption("#pool41-glassDessert", { index: 1 });
  await page.fill("#extra", "creation only");
  const original = await creation();
  await mode("transfer");
  await style("nightSnapRoughInkWide");
  await page.selectOption("#fidelity", "reshape");
  await page.selectOption("#colorStrategy", "target");
  await page.fill("#extraNote", "transfer only");
  const translated = await transfer();
  const legacy = JSON.parse(await backup());
  await mode("meta");
  assert.deepEqual(await meta(), ["meta", translated[1], "", [], "restrained"]);
  for (const id of ["roles", "fields", "reroll", "freshBar305", "transferControls", "layoutHint", "negative", "imagePromptHint"])
    assert.equal(await page.locator("#" + id).isVisible(), false, id);
  assert(await page.evaluate(() => {
    const entry = allGallery().find(g => g.style !== s.style && s.styles.some(st => st.id === g.style));
    useGallery(entry, true);
    return s.mode === "meta" && s.style === entry.style;
  }));
  await style("woodlandCabinPineMatteInk");
  await click("#zh");
  await click("#metaDraw");
  const first = await page.inputValue("#metaSeed");
  assert(first && (await preview()).includes(first.slice(0, -1)));
  await click("#en");
  assert.doesNotMatch(await page.inputValue("#metaSeed"), /[一-鿿]/);
  await click("#zh");
  assert.equal(await page.inputValue("#metaSeed"), first);
  await click("#metaDraw");
  assert.notEqual(await page.inputValue("#metaSeed"), first);
  await page.fill("#metaSeed", "Window seat\nblue lantern");
  await click('[data-focus="environment"]');
  await click('[data-focus="camera"]');
  await click('[data-focus="lighting"]');
  await click('[data-focus="lighting"]');
  await page.check('#metaFreedom [value="bold"]');
  await click('[data-platform="gpt"]');
  assert.match(await preview(), /深松绿/);
  assert.doesNotMatch(await preview(), /creation only|transfer only/);
  await click('[data-platform="mj"]');
  assert.match(await preview(), /英文视觉词串/);
  await click("#en");
  assert.match(await preview(), /woodland cabin pen illustration/);
  for (const locale of ["zh-CN", "zh-TW", "en", "ja", "ko"]) {
    await page.evaluate(lang => setLang(lang), locale);
    const dictionary = json("src/i18n/ui/" + locale + ".json");
    assert.equal(await page.textContent('[data-mode="meta"]'), dictionary["元提示词"]);
    const labels = await page.locator("#metaControls label, #metaControls legend, #metaControls button, #metaControls p, #copy")
      .allTextContents();
    const keys = [
      "核心灵感种子", "🎲 随机抽灵感", "重置灵感", "扩写侧重（可多选）",
      "环境杂物与生活感", "光影与氛围叙事", "微表情与动作张力", "镜头与构图创意",
      "AI 自由度", "克制微调", "大胆脑洞",
      "选择目标出图端，再将元提示词复制给 ChatGPT、Claude 或 Gemini 扩写。", "复制元提示词",
    ];
    assert.deepEqual(labels.map(text => text.trim()), keys.map(key => dictionary[key]), locale);
    assert.equal(await page.getAttribute("#metaSeed", "placeholder"), dictionary["写下一个瞬间，留空由 AI 构思"]);
    for (const width of [390, 1280]) {
      await page.setViewportSize({ width, height: 844 });
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), locale);
    }
  }
  const current = await meta(), prompt = await preview();
  assert.deepEqual(current, ["meta", "woodlandCabinPineMatteInk", "Window seat\nblue lantern", ["environment", "camera"], "bold"]);
  const copied = await page.evaluate(async () => {
    const original = copyText, texts = [];
    try {
      copyText = async text => { texts.push(text); return true; };
      await $("copy").onclick();
      return texts;
    } finally { copyText = original; }
  });
  assert.deepEqual(copied, [prompt]);
  const download = page.waitForEvent("download");
  await click("#txt");
  const file = await download, chunks = [];
  for await (const chunk of await file.createReadStream()) chunks.push(chunk);
  assert.equal(Buffer.concat(chunks).toString(), prompt);
  await click("#save");
  assert.equal(await page.evaluate(() => s.favorites[0].en.positive), prompt);
  assert.match(await page.evaluate(() => s.favorites[0].zh.positive), /导演任务/);
  const exported = await backup();
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  assert.deepEqual(await meta(), current);
  assert.equal(await preview(), prompt);
  await mode("transfer");
  assert.deepEqual(await transfer(), translated);
  assert.equal(await page.inputValue("#extraNote"), "transfer only");
  await mode("create");
  assert.equal(await creation(), original, "draw, history and locks after reload");
  await mode("meta");
  assert.deepEqual(await meta(), current);
  await click("#metaReset");
  assert.deepEqual(await meta(), ["meta", current[1], "", [], "restrained"]);
  await mode("create");
  assert.equal(await creation(), original, "reset must stay local");
  await mode("transfer");
  assert.deepEqual(await transfer(), translated);
  await click('[data-tab="history"]');
  await page.locator("#favorites .record button").first().click();
  assert.deepEqual(await meta(), current);
  assert.equal(await preview(), prompt);
  await mode("create");
  await click("#freshClearBtn305");
  await mode("meta");
  assert.deepEqual(await meta(), current);
  await restore(exported);
  assert.deepEqual(await meta(), current);
  await mode("create");
  assert.equal(await creation(), original, "JSON round trip");
  for (const config of [legacy, ...legacy.history.map(r => r.config), ...legacy.favorites.map(r => r.config)])
    for (const key of ["metaSeed", "metaFocus", "metaFreedom", "metaStyle", "transferStyle"]) delete config[key];
  await restore(Buffer.from(JSON.stringify(legacy)));
  assert.deepEqual(await transfer(), translated);
  await mode("meta");
  assert.deepEqual(await meta(), ["meta", translated[1], "", [], "restrained"]);
  await page.fill("#metaSeed", "discard on factory reset");
  await page.evaluate(() => $("resetAll").click());
  assert.deepEqual(await meta(), ["create", "rqRealityFusionStreetSnap", "", [], "restrained"]);
  console.log("✓ meta: 384 outputs, 12 bilingual seeds, Nano zh/en library scan, 5 locales, 3 modes, reset, favorites, reload and legacy JSON");
}
