import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { createServer } from "node:http";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import JSZip from "jszip";
import sharp from "sharp";
import { chromium } from "playwright";
import { at, json, read } from "../scripts/project.mjs";
import { checkCards, checkSections } from "./cards.mjs";
import { compileAll } from "./compile.mjs";
import { checkLegacyAvatars, checkStudios } from "./avatars.mjs";
import { checkRestoreBuiltins } from "./restore-builtins.mjs";
import { checkKits } from "./new-kits.mjs";
import { checkLiteAssets } from "./lite-assets.mjs";

const manifest = json("dist/extension/manifest.json");
const { covers } = json("src/data/assets.json");
for (const id of ["reality","pop","story","gothic"]) assert.equal(covers[id],"assets/covers/"+id+".webp");
const bytes = name => fs.readFileSync(at("dist/" + name));
const baseline = {
  ...json("tests/v421.json"), ...json("tests/director-additions.json"), ...json("tests/nano-positive.json"), ...json("tests/v480.json"), ...json("tests/v490.json"), ...json("tests/restored305.json"), ...json("tests/chibi-photo.json"), ...json("tests/director-trio.json"), ...json("tests/soft-bloom.json"), ...json("tests/v520.json"),
  ...json("tests/v530.json"),
  ...json("tests/v540.json"),
};
assert.equal(Object.keys(baseline).length,221);
const names = ["Atelier_Full.html", "Atelier_Lite.html", "Atelier_Covers_Pack.zip",
  "Dimension-Atelier-i18n-web.zip", "Dimension-Atelier-Extension.zip"];
assert.equal(read("dist/SHA256SUMS.txt"), names.map(name =>
  createHash("sha256").update(bytes(name)).digest("hex") + "  " + name + "\n").join(""));
assert.equal(read("dist/web/_headers"), read("src/_headers"));
assert(bytes(names[1]).length < 1500000);
assert.doesNotMatch(read("dist/" + names[1]), /data:image\/webp;base64,[A-Za-z0-9+/]{20}/);
for (const [name, dir] of [[names[3],"web"], [names[4],"extension"]]) {
  const zip = await JSZip.loadAsync(bytes(name), {checkCRC32:true});
  const base = at("dist/" + dir);
  const files = fs.readdirSync(base,{recursive:true}).filter(f => fs.statSync(path.join(base,f)).isFile());
  assert.deepEqual(Object.keys(zip.files).sort(),files.map(f => f.replaceAll("\\","/")).sort());
  for (const file of Object.keys(zip.files))
    assert(bytes(dir + "/" + file).equals(await zip.file(file).async("nodebuffer")), file);
}
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, json("package.json").version);
assert.deepEqual(manifest.permissions, ["sidePanel","storage"]);
for (const key of ["host_permissions","optional_permissions","optional_host_permissions","content_scripts"])
  assert(!Object.hasOwn(manifest,key));
assert.deepEqual(manifest.action.default_icon, manifest.icons);
for (const size of [16,32,48,128]) {
  const meta = await sharp(bytes("extension/" + manifest.icons[size])).metadata();
  assert.deepEqual([meta.width, meta.height, meta.format],[size,size,"png"]);
}
const html = read("dist/extension/" + manifest.side_panel.default_path);
assert.deepEqual(html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi),['<script src="app.js"></script>']);
assert.doesNotMatch(html, /<style\b|\s(?:on\w+|style)\s*=|javascript:/i);
for (const file of ["app.js",manifest.background.service_worker])
  assert.doesNotMatch(read("dist/extension/" + file), /\beval\s*\(|\bnew\s+Function\b|<[^<>]+\son\w+\s*=/i);
console.log("SHA-256 × 5 · ZIP parity · MV3 permissions, CSP & icons ✓");

function track(page, allowMissing = false) {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => {
    if (m.type() !== "error") return;
    if (allowMissing && /\/covers\/[\w-]+\.webp$/.test(m.location().url) &&
        m.text().includes("ERR_FILE_NOT_FOUND")) return;
    errors.push(m.text().slice(0,200));
  });
  page.on("request", r => { if (/^https?:/.test(r.url())) errors.push(r.url()); });
  return () => assert.deepEqual(errors,[]);
}

async function decodeAll(page, prefix) {
  const loaded = await page.evaluate(async prefix => {
    const images = [...document.querySelectorAll("#styles img")];
    await Promise.all(images.map(async img => {
      img.loading = "eager";
      await img.decode();
      const id = img.closest(".choice").dataset.styleId;
      if (!img.getAttribute("src").startsWith(prefix) || !img.naturalWidth ||
          (prefix.endsWith("/") && !img.src.endsWith("/" + id + ".webp"))) throw Error(id);
    }));
    return images.map(img => img.closest(".choice").dataset.styleId);
  },prefix);
  assert.deepEqual(loaded.sort(),Object.keys(covers).sort());
  await page.waitForFunction(() => {
    const images = [...document.querySelectorAll("#styles img.ready")];
    return images.length === styles0.length && images.every(img => img.complete && img.naturalWidth > 0 &&
      img.getClientRects().length && getComputedStyle(img).opacity === "1");
  });
}

async function checkOffline(tmp) {
  const browser = await chromium.launch({ channel:"chromium" });
  try {
    // Browser-managed image downloads need a real HTTP response, outside page routing.
    const types = {".html":"text/html",".js":"text/javascript",".css":"text/css",
      ".json":"application/json",".webp":"image/webp"};
    const server = createServer((req,res) => {
      const file = path.resolve(at("dist/web"), "." + req.url);
      const mime = types[path.extname(file)];
      if (!file.startsWith(at("dist/web")+path.sep) || !mime || !fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return res.writeHead(404).end();
      res.writeHead(200,{"Content-Type":mime}).end(fs.readFileSync(file));
    });
    await new Promise((resolve,reject) => server.once("error",reject).listen(0,"127.0.0.1",resolve));
    try {
      const web = await browser.newPage({acceptDownloads:true});
      await web.goto("http://127.0.0.1:"+server.address().port+"/index.html");
      await web.evaluate(() => window.atelierReady);
      await checkKits(web);
      await checkStudios(web);
      await checkLegacyAvatars(web);
      await checkRestoreBuiltins(web);
      await web.close();
    } finally { server.close(); }
    const full = await browser.newPage({offline:true});
    const fullOK = track(full);
    await full.goto(pathToFileURL(at("dist/" + names[0])).href);
    await full.evaluate(() => window.atelierReady);
    const fullThemes = await full.evaluate(() => window.__director227.themes);
    await decodeAll(full,"data:image/webp;base64,");
    await checkKits(full);
    await checkLegacyAvatars(full);
    await checkRestoreBuiltins(full);
    fullOK();
    await full.close();
    const lite = path.join(tmp,names[1]);
    fs.writeFileSync(lite,bytes(names[1]));
    const liteContext = await browser.newContext({offline:true, locale:"zh-CN"});
    const page = await liteContext.newPage();
    const liteOK = track(page,true);
    await page.goto(pathToFileURL(lite).href);
    await page.evaluate(() => window.atelierReady);
    assert.deepEqual(await page.evaluate(() => window.__director227.themes), fullThemes);
    for (const lang of ["en", "ja", "ko", "zh-TW", "zh-CN"]) {
      await page.evaluate(lang => setLang(lang), lang);
      assert.equal(await page.evaluate(() => getLang()), lang);
      await checkSections(page);
      const hashes = await page.evaluate(compileAll, {});
      assert.deepEqual(hashes, baseline, "Lite prompt snapshots " + lang);
    }
    assert.equal(await page.evaluate(() => Object.values(paths).some(v => v.startsWith("data:"))),false);
    await checkLiteAssets(page);
    const zip = await JSZip.loadAsync(bytes(names[2]),{checkCRC32:true});
    const folder = path.join(tmp,"covers");
    fs.mkdirSync(folder);
    const expectedFiles = ["README.txt", ...Object.values(covers).map(file => file.slice("assets/".length))];
    assert.deepEqual(Object.keys(zip.files).sort(), expectedFiles.sort(), "Cover pack contents");
    assert.match(await zip.file("README.txt").async("string"), /Atelier_Lite\.html/);
    for (const file of Object.values(covers)) {
      const data = await zip.file(file.slice("assets/".length)).async("nodebuffer");
      assert(data.equals(fs.readFileSync(at(file))));
      fs.writeFileSync(path.join(folder,path.basename(file)),data);
    }
    await page.evaluate(() => {
      const revoke = URL.revokeObjectURL;
      window.revoked = [];
      URL.revokeObjectURL = url => { revoked.push(url); revoke.call(URL,url); };
    });
    for (let i=0; i<2; i++) {
      await page.click('[data-tab="settings"]');
      await page.setInputFiles("#coverFolder",folder);
      await page.click('[data-tab="studio"]');
      await page.waitForFunction(() => document.querySelectorAll('#styles img[src^="blob:"]').length === styles0.length);
      await decodeAll(page,"blob:");
    }
    assert.equal(await page.evaluate(() => new Set(revoked).size),Object.keys(covers).length);
    liteOK();
    await page.close();
    const auto = await liteContext.newPage();
    const autoOK = track(auto);
    await auto.goto(pathToFileURL(lite).href);
    await auto.evaluate(() => window.atelierReady);
    assert.equal(await auto.evaluate(() => s.extra), "legacy assets fixture");
    await decodeAll(auto,"./covers/");
    await checkKits(auto);
    await checkLegacyAvatars(auto);
    await checkRestoreBuiltins(auto);
    autoOK();
    console.log("Full file:// × 221 · Lite file:// × 221 snapshots × 5 locales · no covers / folder × 2 / automatic × 221 ✓");
  } finally { await browser.close(); }
}

async function checkExtension() {
  const dir = at("dist/extension");
  const context = await chromium.launchPersistentContext("", {
    channel:"chromium", headless:true, viewport:{width:380,height:800}, locale:"zh-CN",
    args:["--disable-extensions-except="+dir, "--load-extension="+dir],
  });
  try {
    const worker = context.serviceWorkers()[0] || await context.waitForEvent("serviceworker");
    const behavior = await worker.evaluate(() => chrome.sidePanel.getPanelBehavior());
    assert.equal(behavior.openPanelOnActionClick,true);
    const page = await context.newPage();
    const clean = track(page);
    await page.goto(new URL(manifest.side_panel.default_path,worker.url()).href);
    await page.evaluate(() => window.atelierReady);
    const fit = async () => {
      const result = await page.evaluate(() => ({
        overflow:document.documentElement.scrollWidth > innerWidth,
        columns:getComputedStyle($("styles")).gridTemplateColumns.split(" ").length,
        handlers:[...document.querySelectorAll("*")].some(el => el.getAttributeNames().some(k => /^on/i.test(k))),
      }));
      assert.deepEqual(result,{overflow:false,columns:2,handlers:false});
    };
    for (const lang of ["en","ja","ko","zh-TW","zh-CN"]) {
      await page.evaluate(lang => setLang(lang),lang);
      for (const width of [360,420,380]) {
        await page.setViewportSize({width,height:800});
        await fit();
        await checkCards(page,"extension "+lang+" "+width);
      }
    }
    await page.locator("#textCards").check();
    await checkCards(page,"extension text only",false);
    await page.locator("#textCards").uncheck();
    await decodeAll(page,"assets/covers/");
    assert(await page.evaluate(() => document.querySelector("#styles .choice").getBoundingClientRect().bottom <= innerHeight));
    assert.deepEqual(await page.evaluate(compileAll, {}), baseline);
    const other = page.locator("#styles .choice:not(.active)").first();
    const id = await other.getAttribute("data-style-id");
    await other.click();
    assert.equal(await page.evaluate(() => s.style),id);
    await page.click('[data-jump="paramPanel"]');
    await page.selectOption("#ratio","3:4");
    await page.click('[data-jump="promptPanel"]');
    assert(await page.locator("#prompt").isVisible());
    const outputs = new Set();
    for (const platform of ["gpt","nanobanana","mj"]) {
      await page.click('[data-platform="'+platform+'"]');
      const prompt = await page.inputValue("#prompt");
      assert(prompt.length>100 && !prompt.includes("undefined"));
      if (platform === "mj") assert.match(prompt,/ --ar 3:4 --v 9 --raw/);
      outputs.add(prompt);
      await fit();
    }
    assert.equal(outputs.size,3);
    // Exercise both clipboard paths without touching the system clipboard.
    await page.evaluate(() => {
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async text => { window.copied=text; }}});
    });
    await page.click("#copy");
    assert(await page.evaluate(() => window.copied === $("prompt").value));
    await page.evaluate(() => {
      navigator.clipboard.writeText = async () => { throw Error("denied"); };
      document.execCommand = name => (window.fallback = name === "copy" && document.activeElement.value === $("prompt").value);
    });
    await page.click("#copy");
    assert(await page.evaluate(() => window.fallback));
    await checkKits(page);
    await checkStudios(page);
    await checkLegacyAvatars(page);
    await checkRestoreBuiltins(page);
    clean();
    console.log("MV3 service worker · 5 locales × 360/380/420 × 800 · 2 columns · 3 platforms · clipboard/fallback · zero errors ✓");
  } finally { await context.close(); }
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(),"atelier-test-"));
try {
  await checkOffline(tmp);
  await checkExtension();
} finally {
  fs.rmSync(tmp,{recursive:true,force:true});
}
