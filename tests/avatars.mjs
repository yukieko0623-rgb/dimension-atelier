import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { at, json } from "../scripts/project.mjs";

export const ids = json("src/data/roles.official.json").filter(r => r.id !== "customrole").map(r => r.id);
assert.equal(ids.length, 9);
let baseline;

export async function checkAvatars(page) {
  const sources = await page.evaluate(async ids => {
    if ($("roles").querySelector(".initial")) throw Error("Unexpected initial badge");
    const images = [...$("roles").querySelectorAll("img")];
    await Promise.all(images.map(img => img.decode()));
    if (images.some(img => !img.complete || !img.naturalWidth)) throw Error("Broken role image");
    return ids.map(id => {
      const img = $("roles").querySelector('[data-role-id="'+id+'"] img');
      const role = s.roles.find(r => r.id === id);
      if (!img || img.naturalWidth !== 96 || img.naturalHeight !== 96 ||
          !img.getBoundingClientRect().width || img.alt !== tRoleName(role) ||
          !img.src.startsWith("data:image/webp;base64,") || img.src !== ATELIER.avatars[id])
        throw Error("Invalid avatar: " + id);
      return img.src;
    });
  },ids);
  const hashes = sources.map(src => createHash("sha256").update(Buffer.from(src.split(",")[1],"base64")).digest("hex"));
  assert.equal(new Set(hashes).size,ids.length);
  baseline ??= hashes;
  assert.deepEqual(hashes,baseline,"Portrait bytes differ between editions");
}

// Use disposable browser storage. The old format mixed arbitrary img data with
// symbolic sheet keys, absent values, and paths from other editions.
export async function checkLegacyAvatars(page) {
  await checkAvatars(page);
  const mode = await page.evaluate(ids => {
    flushPersist();
    const state = JSON.parse(JSON.stringify(fresh(), storeValue4));
    const faces = ATELIER.avatars;
    state.rosterVersion = 4;
    state.roles = state.roles.filter(r => r.id !== "flatwhite");
    for (const r of state.roles) delete r.descriptionEn;
    Object.assign(state.roles.find(r => r.id === "fina"), {name:"My Fina", z:"我的描述", e:"My own look"});
    const old = {
      mido: faces.lilo, elumi: faces.koran, lisette: "assets/roles/lisette.webp",
      leona: "atelier:sheet:leona", koran: "", flotte: null, fina: "assets/roles/retired.webp",
    };
    for (const role of state.roles) {
      if (!ids.includes(role.id)) continue;
      role.img = old[role.id];
      role.references30 = { sheet: role.id === "fina" ? "assets/roles/missing.webp" : "" };
    }
    const custom = state.roles.find(r => r.id === "customrole");
    custom.img = faces.elumi;
    state.roles.push({...custom,id:"myRole",name:"My character",img:faces.mido});
    state.extra = "keep my notes";
    localStorage.setItem(key,JSON.stringify(state));
    return ATELIER.mode;
  },ids);
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await checkAvatars(page);
  await page.evaluate(async ids => {
    const faces = ATELIER.avatars;
    const saved = s.roles.find(r => r.id === "fina");
    if (saved.name !== "My Fina" || saved.z !== "我的描述" || saved.e !== "My own look" || saved.descriptionEn ||
        s.roles.filter(r => r.id === "flatwhite").length !== 1 ||
        !s.roles.find(r => r.id === "mido").descriptionEn) throw Error("Lost legacy appearance");
    if (s.extra !== "keep my notes" || s.roles.find(r => r.id === "mido").img !== faces.lilo)
      throw Error("Stored data changed");
    for (const [id,src] of [["customrole",faces.elumi],["myRole",faces.mido]]) {
      if ($("roles").querySelector('[data-role-id="'+id+'"] img')?.src !== src)
        throw Error("Lost custom image "+id);
    }
    tab("characters30");
    for (const id of ids) {
      const image = $("roleRecords").querySelector('[data-role-id="'+id+'"] img');
      await image.decode();
      if (image.src !== faces[id]) throw Error("Role list "+id);
      $("charTarget30").value = id;
      $("charLoad30").click();
      const sheet = $("charImg30sheet");
      const expected = paths["assets/roles/"+id+".webp"];
      if (ATELIER.mode === "lite") {
        if (!sheet.hidden || sheet.hasAttribute("src")) throw Error("Lite leaked a sheet");
      } else {
        sheet.loading = "eager";
        await sheet.decode();
        if (sheet.hidden || sheet.naturalWidth < 2400 || sheet.naturalHeight < 1500 ||
            sheet.getAttribute("src") !== expected || roleReference4(s.roles.find(r => r.id === id)) !== expected)
          throw Error("Sheet preview "+id);
      }
    }
  },ids);
  if (mode !== "lite") {
    const pending = page.waitForEvent("download",{timeout:10000});
    await page.evaluate(() => $("charImg30sheet").parentElement.querySelector("button:last-child").click());
    const download = await pending;
    assert(fs.readFileSync(await download.path()).equals(
      fs.readFileSync(at("assets/roles/"+ids.at(-1)+".webp"))),mode+" reference download");
  }

  // A real upload overrides the built-in portrait and survives a reload.
  await page.evaluate(() => edit("role","koran"));
  await page.setInputFiles('#roleEditor input[type=file]',at("assets/covers/story.webp"));
  await page.waitForFunction(() => $("roleEditor").querySelector(".preview").src.startsWith("data:image/jpeg"));
  await page.evaluate(() => { $("roleEditor").querySelector("button.primary").click(); flushPersist(); });
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await page.evaluate(async () => {
    const img = $("roles").querySelector('[data-role-id="koran"] img');
    await img.decode();
    const role = s.roles.find(r => r.id === "koran");
    if (img.src !== role.img || !img.src.startsWith("data:image/jpeg")) throw Error("Missing custom upload");
    if (ATELIER.mode !== "lite" && role.references30.sheet !== paths["assets/roles/koran.webp"])
      throw Error("Upload replaced HD sheet");
    role.img = "data:image/webp;base64,AAAA";
    render();
  });
  await page.waitForFunction(() =>
    $("roles").querySelector('[data-role-id="koran"] img')?.src === ATELIER.avatars.koran);
  await checkAvatars(page);
  console.log(mode,"✓ clean + legacy · 9 identical avatars · 0 badges / broken images · custom upload · reference isolation");
}

// Disposable browser profile. Exercise the same controls used for clipboard and TXT output.
export async function checkStudios(page) {
  await page.setViewportSize({width:360,height:800});
  await page.evaluate(async () => {
    const assert = (ok, where) => { if (!ok) throw Error(where); };
    const english = (text, id) => assert(text.trim() && !/[\p{Script=Han}]|undefined/u.test(text) &&
      !nanoExcluded(text), id + " " + text.slice(0,100));
    for (const role of ROLES_V4) {
      english(role.descriptionEn, role.id);
      assert(portraitIdentity(role,true).includes(role.descriptionEn),role.id);
    }
    for (const style of s.styles) english(portraitStyle(style,true),style.id);
    for (const [id, lang] of [["mido","exprM"],["elumi","exprE"],["flatwhite","expr"]]) {
      const role = s.roles.find(r => r.id === id);
      for (const pool of [lang,"pose","light","mood","outfit"])
        for (const {z} of s.pools[pool])
          english(portraitOptionEn(pool === lang ? "expression" : pool,z,role,s.pools),z);
    }
    tab("characters30");
    $("charTarget30").value = "flatwhite";
    $("charLoad30").click();
    for (const [lang,name,heading,front,choose] of [
      ["zh-CN","馥芮白","三视图导入与角色档案","正面","选择文件"],
      ["zh-TW","馥芮白","匯入三視圖與角色檔案","正面","選擇檔案"],
      ["ko","플랫 화이트","삼면도 가져오기 및 캐릭터 파일","정면","파일 선택"],
      ["ja","フラットホワイト","三面図インポートとキャラファイル","正面","ファイルを選択"],
      ["en","Flat White","Three-View Import & Character Files","Front","Choose File"],
    ]) {
      await setLang(lang);
      const preview = $("charPresetTranslation");
      const phrase = {"zh-TW":"畫面左上方",ja:"画面左上",ko:"화면 왼쪽 위"}[lang];
      assert(phrase ? preview.textContent.includes(phrase) && !preview.hidden : preview.hidden, lang+" preset");
      assert($("charDesc301").value.includes("披散不扎发") && $("charDescEn").value.includes("upper-left of frame"),lang+" bob");
      const studio = $("characters30").innerText;
      if (lang === "ja") assert(!/3ビューインポート|役割名|バックナンバー|ロールファイル|ロール\/更新|高度の編集/.test(studio),studio);
      if (lang === "en") assert(!/Three View Imports|combined three-view view|post uploading|character Name|Original character painting|Heads|Loading existing files|Putting or Paste/.test(studio),studio);
      assert($("charName30").value === name && $("characters30").querySelector("h2").textContent === heading,lang+" studio");
      assert($("charImg30front").parentElement.firstChild.textContent === front,lang+" front");
      assert($("charImages30").querySelector(".file-button").textContent === choose,lang+" picker");
      assert(document.documentElement.scrollWidth <= innerWidth,lang+" character overflow");
      if (lang === "en") assert([...$("workshops30").children].map(b=>b.textContent).join("/") ===
        "Style Studio/Avatar Studio/Character Studio","workshop titles");
    }
    $("charName30").value = "My custom name";
    $("charName30").dispatchEvent(new Event("input"));
    await setLang("ja");
    assert($("charName30").value === "My custom name","unsaved name");
    $("charTarget30").value = "";
    $("charLoad30").click();
    $("charJSON30").value = JSON.stringify({name:"Legacy",z:"旧外貌"});
    $("charImport301").click();
    assert($("charDesc301").value === "旧外貌" && !$("charDescEn").value, "old JSON");
    $("charJSON30").value = JSON.stringify({name:"Sample",description:"短发",descriptionEn:"Short hair"});
    $("charImport301").click();
    assert($("charDescEn").value === "Short hair","bilingual import");
    $("charDescEn").value = "Short silver hair";
    $("charSave30").click();
    assert($("charDescEn").value === "Short silver hair" && $("charDesc301").value === "短发","save");
    const originalDownload = download, originalCopy = copyText;
    try {
      let copied, exported;
      copyText = async text => { copied = text; return true; };
      download = (_, text) => { exported = text; };
      $("charExport30").click();
      assert(JSON.parse(exported).descriptionEn === "Short silver hair","JSON export");
      await $("charAnalyze30").onclick();
      assert(copied.includes("中国語") && copied.includes("英語"),"bilingual instruction");
      tab("avatar30");
      assert($("avPrompt30").lang === "en","Japanese default");
      await setLang("zh-CN");
      assert($("avPrompt30").lang === "zh","Chinese default");
      document.querySelector("#avatar30 .prompt-language [data-lang=en]").click();
      const select = $("avFields30").querySelector("select");
      select.value = "flatwhite";
      select.onchange();
      const check = async (prompt,copy,save) => {
        const text = $(prompt).value;
        english(text,prompt);
        assert(document.documentElement.scrollWidth <= innerWidth,prompt+" overflow");
        await $(copy).onclick();
        $(save).click();
        assert(copied === text && exported === text,prompt+" copy/export");
      };
      await check("avPrompt30","avCopy30","avExport30");
      assert($("avPrompt30").value.includes("Flat White: Fluffy shoulder-length curly bob"),"flatwhite portrait");
      s.roles.at(-1).descriptionEn = "";
      s.avatar30.role = s.roles.at(-1).id;
      tab("avatar30");
      assert($("avPrompt30").value.includes("短发") && !$("avPrompt30").previousElementSibling.hidden,"fallback");
      s.avatar30.role = "flatwhite";
      $("avatar30").firstElementChild.lastElementChild.click();
      for (const output of ["2:1 横向合图","两张独立 1:1","1:1 双人同框"]) {
        Object.assign(s.pair302.v,{output,a:"flatwhite",b:"elumi",style:"reality"});
        tab("avatar30");
        await check("pairPrompt302","pairCopy302","pairExport302");
        assert($("pairPrompt302").value.includes("Flat White") && $("pairPrompt302").value.includes("Elumi"), output);
      }
      document.querySelectorAll("#avatar30 .prompt-language [data-lang=zh]")[1].click();
      assert($("pairPrompt302").value.includes("馥芮白"),"pair zh");
      await setLang("en");
      flushPersist();
      assert(JSON.parse(localStorage.getItem(key)).avatar30.lang === "zh","remember manual choice");
    } finally {
      download = originalDownload;
      copyText = originalCopy;
      tab("studio");
    }
  });
  console.log("Studios ✓ 9 identities · 198 English anchors · 5 locales · solo/pairs · JSON · copy/TXT · 360px");
}
