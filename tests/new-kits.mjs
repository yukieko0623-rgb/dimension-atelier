import assert from "node:assert/strict";
import { json } from "../scripts/project.mjs";

const poster = "beverage_gijinka_poster";
const seasons = "four_season_prism_split";
const titles = ["CHERRY MOCHA", "WHITE LATTE", "HONEY LEMON TEA", "PISTACHIO LATTE",
  "BLUEBERRY MOCHA", "BLACK SESAME LATTE"];

export async function checkKits(page) {
  const select = id => page.locator('#styles [data-style-id="' + id + '"]').click();
  const group = name => page.locator("#pool41-" + name);
  const mode = await page.evaluate(() => {
    s.selected = ["mido"];
    s.extra = "";
    render();
    return ATELIER.mode;
  });
  await select(poster);
  assert.equal(await group("colorMode").inputValue(), "keep_oc");
  assert.equal(await group("beverageTheme").inputValue(), "beverageTheme_1");
  assert.match(await page.inputValue("#prompt"), /CHERRY MOCHA/);

  // Use the visible controls and verify the IR for every platform in both output languages.
  for (const [i, title] of titles.entries()) {
    await group("beverageTheme").selectOption("beverageTheme_" + (i + 1));
    for (const color of ["keep_oc", "gijinka"]) {
      await group("colorMode").selectOption(color);
      assert((await page.inputValue("#prompt")).includes(title));
      await page.evaluate(({ title, color }) => {
        const ir = arbitrateAndBuildIR(resolveContext(s));
        const { colorMode, beverageTheme } = ir.style.modules;
        if (ir.version !== 1 || colorMode.id !== color || ir.wardrobe !== "module")
          throw Error("Poster mode " + color);
        for (const lang of ["zh", "en"]) {
          const nano = compileNanoBanana(ir, lang);
          if (nano.negative || nanoExcluded(nano.positive)) throw Error("Poster Nano " + title);
          const mj = compileMJ(ir);
          if (!mj.includes(" --v 9 --raw") || mj.includes("unwanted lettering")) throw Error("Poster MJ");
          const outputs = [nano.positive, compileGPT(ir, lang).positive];
          if (lang === "en") outputs.push(mj);
          for (const text of outputs) {
            for (const cue of [title, beverageTheme[lang], colorMode[lang]])
              if (!text.includes(cue)) throw Error("Missing " + cue);
            if (/粉色长直姬发|红瞳|pink hime cut|red eyes/i.test(text) !== (color === "keep_oc"))
              throw Error("OC color conflict " + color + " " + lang);
          }
        }
      }, { title, color });
    }
  }
  await group("beverageTheme").selectOption("custom");
  await group("headline").fill("MATCHA CLOUD");
  await group("themeName").fill("抹茶云朵");
  for (const lang of ["en","ja","ko","zh-TW","zh-CN"]) {
    await page.evaluate(lang => setLang(lang),lang);
    const catalog = lang === "zh-CN" ? null : json("src/i18n/catalog/" + lang + ".json");
    const ui = json("src/i18n/ui/" + lang + ".json");
    for (const pool of json("src/data/pools.json").stylePools[poster]) {
      const label = item => catalog?.modules[item.label] ?? item.label;
      assert.equal(await group(pool.id).evaluate(el => el.labels[0].textContent), label(pool));
      assert.deepEqual(await group(pool.id).locator("option").allTextContents(),pool.options.map(label));
    }
    for (const [key, label] of [["headline","英文海报大字"],["themeName","自定义主题名"]])
      assert.equal(await group(key).evaluate(el => el.labels[0].textContent), ui[label]);
    if (mode === "extension") for (const width of [360,380,420]) {
      await page.setViewportSize({width, height:800});
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth &&
        [...$("pools41").querySelectorAll("input,select")].every(el =>
          el.getBoundingClientRect().right <= innerWidth && el.clientWidth > 0)));
    }
  }
  for (const platform of ["gpt","nanobanana","mj"]) {
    await page.click('[data-platform="' + platform + '"]');
    const text = await page.inputValue("#prompt");
    assert(text.includes("MATCHA CLOUD") && text.includes("抹茶云朵"));
  }
  await select(seasons);
  assert.equal(await group("colorMode").count(),0);
  assert.equal(await group("beverageTheme").count(),0);
  const before = await page.inputValue("#prompt");
  assert(!before.includes("MATCHA CLOUD"));
  await group("prismFocus").selectOption("prismFocus_2");
  assert.notEqual(await page.inputValue("#prompt"),before);
  assert(await page.evaluate(() => {
    const ir = arbitrateAndBuildIR(resolveContext({...s,selected:["mido","elumi"]}));
    return ir.constraints.solo && ir.blocked;
  }));
  await select(poster);
  assert.equal(await group("headline").inputValue(),"MATCHA CLOUD");
  assert.equal(await group("themeName").inputValue(),"抹茶云朵");
  assert.equal(await group("colorMode").inputValue(),"gijinka");
  await group("headline").fill("NO TEXT");
  await group("themeName").fill("禁止水印");
  assert(await page.evaluate(() => ["zh","en"].every(lang => {
    const output = compileNanoBanana(arbitrateAndBuildIR(resolveContext(s)),lang);
    return !output.negative && !nanoExcluded(output.positive) && !/水印|NO TEXT/.test(output.positive);
  })));
  console.log(mode, "✓ poster 6 × 2 · custom lettering · 5 locales · kit isolation · single face");
}
