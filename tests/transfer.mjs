import assert from "node:assert/strict";
import { json } from "../scripts/project.mjs";

function transferMatrix() {
  const prohibited = /\b(no|not|never|without|avoid\w*|omit\w*|none|neither|nor|negative|cannot|exclude\w*|remove\w*|forbid\w*)\b|n['’]t\b|不|无|勿|非|没|禁止|避免|拒绝|去除|移除|负面/i;
  let cases = 0, outputs = 0;
  for (const zone of ["director", "kit"]) {
    const style = Object.freeze({ id: "test", zone,
      z: "水彩纸肌理，禁止文字，不要水印", e: "Cold-press watercolor, avoid noise, no lettering",
      neg: "LEAK", raw: "LEAK" });
    for (const fidelity of ["strict", "reshape"]) for (const colorStrategy of ["original", "target"]) {
      const strict = fidelity === "strict", original = colorStrategy === "original", kit = zone === "kit";
      const state = { mode: "transfer", styles: [style], style: style.id, fidelity, colorStrategy,
        extra: "LEAK", extraNote: "  soft glow, not glossy, never blur, 避免模糊，不要水印  " };
      const compile = (p, lang, note = state.extraNote) => {
        const ctx = resolveContext({ ...state, extraNote: note });
        const ir = arbitrateAndBuildIR(ctx);
        return PromptEngine.compile(p, lang, { ctx, ir });
      };
      for (const p of ["gpt", "nanobanana", "mj"]) {
        cases++;
        for (const lang of p === "mj" ? ["en"] : ["zh", "en"]) {
          outputs++;
          const result = compile(p, lang), blank = compile(p, lang, "   ");
          const text = result.positive ?? result, clean = blank.positive ?? blank;
          const en = lang === "en", nano = p === "nanobanana";
          function check(ok, rule) {
            if (!ok) throw Error([zone, fidelity, colorStrategy, p, lang, rule].join(" / "));
          }
          check(text.includes(en ? "Cold-press watercolor" : "水彩纸肌理"), "DNA");
          check(!text.includes("LEAK") && !result.negative && !text.includes("undefined"), "isolation");
          check(text.includes("soft glow") && !/soft glow|微调|Additional/.test(clean), "optional note");
          if (p === "mj") {
            const parts = [
              "Cold-press watercolor",
              strict ? "faithful composition and pose matching reference image, consistent framing and subject placement"
                : "stylized artistic reinterpretation of reference subject, expressive style-adapted proportions and linework",
              original ? "preserving original color palette and signature hues"
                : "harmonized in the target style's signature color grading and atmospheric lighting",
              kit && "framed in signature editorial graphic layout",
            ].filter(Boolean);
            const weight = strict ? " --iw 1.75" : " --iw 1.0";
            check(clean === parts.join(", ") + weight, "MJ");
            check(text === parts.join(", ") + ", " + state.extraNote.trim() + weight, "MJ note");
          } else {
            check(text.includes("1:1") === strict, "structure");
            check(text.includes(en ? "hue distribution" : "色相分布") === original, "palette");
            check(text.includes(en ? "graphic layout" : "版式框架") === kit, "layout");
            if (nano) {
              check(!prohibited.test(text) && !/[\r\n]/.test(text), "positive only");
              check(text === clean + (en ? " Additional scene refinement: soft glow." : "补充微调：soft glow。"), "Nano note");
              check(compile(p, lang, "Without noise, don't blur, 无水印").positive === clean, "empty sanitized note");
            } else {
              check(text === clean + (en ? "\n\n[Additional Adjustments]\n- " : "\n\n【补充微调】\n- ") + state.extraNote.trim(), "GPT note");
            }
          }
        }
      }
    }
  }
  for (const style of s.styles) {
    const ctx = resolveContext({ ...s, mode: "transfer", style: style.id });
    for (const lang of ["zh", "en"]) {
      const text = compileNanoBanana(arbitrateAndBuildIR(ctx), lang).positive;
      if (prohibited.test(text)) throw Error("Nano exclusion in " + style.id + "/" + lang);
    }
  }
  return { cases, outputs };
}

export async function checkTransfer(page, backup) {
  assert.deepEqual(await page.evaluate(transferMatrix), { cases: 24, outputs: 40 });
  const fields = ["mode", "fidelity", "colorStrategy", "extraNote", "createStyle"];
  const read = () => page.evaluate(() => [s.mode, s.fidelity, s.colorStrategy, s.extraNote]);
  const creation = () => page.evaluate(() => AtelierD05.sha(JSON.stringify([s.style, s.selected, s.values, s.locks, s.extra, s.ratio])));
  const original = await creation();
  const visible = (id) => page.locator("#" + id).isVisible();
  const click = (selector) => page.locator(selector).click();
  assert.deepEqual(await read(), ["create", "strict", "original", ""]);
  await click('[data-mode="transfer"]');
  for (const id of ["roles", "fields", "reroll", "freshBar305", "layoutHint", "negative"])
    assert.equal(await visible(id), false, id);
  await page.locator('#styles [data-zone="kit"]').first().click();
  assert(await visible("layoutHint"));
  await click('[data-platform="mj"]');
  assert(await visible("imagePromptHint"));
  assert.match(await page.inputValue("#prompt"), / --iw 1\.75$/);
  await page.selectOption("#fidelity", "reshape");
  await page.selectOption("#colorStrategy", "target");
  await page.fill("#extraNote", "warm glow");
  assert.match(await page.inputValue("#prompt"), /graphic layout, warm glow --iw 1\.0$/);
  const keys = Object.keys(json("src/i18n/ui/zh-CN.json")).sort();
  for (const locale of ["zh-CN", "zh-TW", "en", "ja", "ko"]) {
    const dictionary = json("src/i18n/ui/" + locale + ".json");
    assert.deepEqual(Object.keys(dictionary).sort(), keys);
    await page.evaluate(lang => setLang(lang), locale);
    assert.equal(await page.textContent('[data-mode="transfer"]'), dictionary["画风转译"]);
    assert.equal(await page.textContent("#layoutHint"), dictionary["转译时会保留原图主体，并套用所选画风的版式框架。"]);
    for (const width of [390, 1280]) {
      await page.setViewportSize({width, height:844});
      assert(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth + 1), locale);
    }
  }
  await click('[data-platform="nanobanana"]');
  assert.equal(await visible("imagePromptHint"), false);
  await click("#save");
  assert(await page.evaluate(() => s.favorites[0][s.lang].positive === $("prompt").value));
  const exported = await backup();
  const restore = async (data) => {
    await page.evaluate(() => { $("backupStatus").textContent = ""; });
    await page.setInputFiles("#importFile", { name:"backup.json", mimeType:"application/json", buffer:Buffer.from(data) });
    await page.waitForFunction(() => !!$("backupStatus").textContent);
  };
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  const current = ["transfer", "reshape", "target", "warm glow"];
  assert.deepEqual(await read(), current);
  assert(await visible("layoutHint"));
  await click('[data-mode="create"]');
  assert.equal(await creation(), original, "Creation selections should survive transfer and reload");
  await restore(exported);
  assert.deepEqual(await read(), current);
  const legacy = JSON.parse(exported);
  for (const config of [legacy, legacy.favorites[0].config]) for (const key of fields) delete config[key];
  await restore(JSON.stringify(legacy));
  assert.deepEqual(await read(), ["create", "strict", "original", ""]);
  assert.equal(await page.evaluate(() => s.favorites[0].config.mode), "create");
  assert.equal(await visible("transferControls"), false);
  console.log("✓ transfer: 24 combinations, 40 outputs, Nano zh/en library scan, 5 locales, reload and legacy JSON");
}
