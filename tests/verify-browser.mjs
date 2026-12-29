import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
import { checkCards, checkSections } from "./cards.mjs";
import {existsSync,statSync} from "node:fs";
import {at,build,read,json,catalog} from "../scripts/project.mjs";
import {compileAll} from "./compile.mjs";
import {checkTransfer} from "./transfer.mjs";
import {checkStyleLibrary} from "./style-library.mjs";
import {checkMeta} from "./meta.mjs";

// Browser-only regression run against a prebuilt web bundle, without source data or image I/O.
const builtWeb=process.argv.includes("--built-web");
const glass="patisserieGlassOrnateFrame";
const restored = Object.keys(json("tests/restored305.json"));
const v490 = Object.keys(json("tests/v490.json"));
const v480 = Object.keys(json("tests/v480.json"));
const v520 = Object.keys(json("tests/v520.json"));
assert.equal(v520.length, 6);
const v530 = Object.keys(json("tests/v530.json"));
assert.equal(v530.length, 6);
const v540 = Object.keys(json("tests/v540.json"));
assert.equal(v540.length, 6);
const softBloom = "soft_bloom_pastel_pov";
const trio = ["gritty_fisheye_overlay", "morning_backlit_airy", "glossy_luminous_pov"];
const newStyles = [
  ...v480, ...v490, "chibi_photo_overlay", ...trio, softBloom, ...v520, ...v530, ...v540,
  "mist_blue_ink_wash",
  "vintage_crimson_doll_impasto",
  "starlight_flat_gouache",
  "anime_genga_sheet",
  "overcast_alley_photo_cel",
  "overexposed_prism_iris",
  "pastel_blue_comic_doodle",
  "warm_sepia_moe_card",
  "liquid_chrome_dusk_photo",
  "overexposed_mist_concept",
  "whisper_wash_ink_drip",
  "harajuku_decora_pop_cel",
  "four_season_prism_split",
  "beverage_gijinka_poster"
];
const newKits = newStyles.slice(-2);
const allDirectors = newStyles.slice(0,-2);
const newDirectors=[
  "backlitCrushedGoldGlaze","highKeyGlazeCrispLineCel","overcastSoftMistLightNovel",
  "darkroomColdGlowImpastoDream","antiqueFairytaleSepiaWatercolor"
];
const illustrated=[
  ...newDirectors,
  "morningPastelShoujo","inkSplatterCollageDaily","dappledLightChromaticPainterly",
  "woodlandCabinPineMatteInk",glass,"porcelainPaleCrimsonCrispLine"
];
if(!builtWeb){
  const styles=catalog(), {covers}=json("src/data/assets.json");
  assert.deepEqual(styles.slice(177).map(st=>st.id),[...v480,...v490,...restored,"chibi_photo_overlay",...trio, softBloom, ...v520, ...v530, ...v540]);
  assert.equal(styles.length,221);
  assert.equal(styles.filter(st=>st.zone==="director").length,213);
  assert.equal(styles.filter(st=>st.zone==="kit").length,8);
  assert.equal(styles.filter(st=>covers[st.id]).length,styles.length);
  assert.equal(Object.keys(covers).length,styles.length);
  for (const id of [...v520, ...v530, ...v540]) {
    const style = styles.find(st => st.id === id);
    const details = json("src/data/director-details.json")[id];
    assert(!/\b(?:no|not|never|zero|none|without|negative)\b|-(?:less|free)\b/i.test(style.e), id);
    const definition = [style.z, style.e, details.mj, ...Object.values(details.gpt)].join(" ");
    assert(!/米朵|馥芮白|女仆装|泳装|运动服|厨房|出租车|操场|甲板|\b(?:Miduo|Mido|Flat White|maid uniform|swimsuit|sportswear|kitchen|taxi|playground|deck)\b/i.test(definition), id);
  }
  const require=createRequire(import.meta.url);
  let sharp;
  try { sharp=require("sharp") } catch { sharp=createRequire(process.execPath)("sharp") }
  const pools=json("src/data/pools.json").general;
  for(const id of [...newDirectors,...allDirectors]){
    const style=styles.find(st=>st.id===id);
    for(const [key,value] of Object.entries(style.profile)){
      const keys={action:["single","mido","elumi"],expression:["expr","exprM","exprE"]}[key]??[key];
      for(const pool of keys)assert(pools[pool].some(item=>item.z===value),id+" "+pool);
    }
  }
  for(const id of newStyles){
    assert.equal(styles.find(st=>st.id===id)?.zone,newKits.includes(id)?"kit":"director");
    assert.equal(covers[id],"assets/covers/"+id+".webp");
    const image=sharp(at(covers[id])), {format,width,height}=await image.metadata();
    assert.equal(format,"webp");
    assert(width>0 && height>0 && Math.max(width,height)<=2400);
    if (v530.includes(id)) assert.deepEqual([width, height], [512, 768], id);
    if (v540.includes(id)) {
      assert.equal(width, 512, id);
      assert(statSync(at(covers[id])).size <= 80000, id);
    }
    await image.raw().toBuffer();
  }
  for(const id of illustrated){
    assert.equal(styles.find(st=>st.id===id)?.zone,id===glass?"kit":"director");
    assert.equal(covers[id],"assets/covers/"+id+".webp");
    const image=sharp(at(covers[id])), {format,width,height}=await image.metadata();
    assert.equal(format,"webp");
    assert(width>=480 && width<=512 && height*2===width*3,id+" aspect");
    assert(statSync(at(covers[id])).size<=80*1024,id+" size");
    await image.raw().toBuffer();
  }
}
const dailyPools={scene:[324,7],camera:[128,4],light:[177,4],pose:[78,1],composition:[157,5]};
const directorPools = {
  scene: [331,7], camera: [132,4], single: [212,6], mido: [223,6], elumi: [223,6],
  expr: [99,1], exprM: [101,1], exprE: [100,1],
};
if(!builtWeb)for(const [file,hash] of Object.entries(json("tests/data-hashes.json"))){
  let source=read(file).replaceAll("\r\n","\n");
  if (file === "src/data/styles/通用扩展.json") {
    // Compare the original prompts and every other field against the frozen library.
    const records = JSON.parse(source);
    const renamed = records.find(st => st.id === "ligne");
    assert.equal(renamed.name, "亚文化甜酷插画风");
    assert.equal(renamed.en, "Subculture Sweet-Goth Illustration");
    assert(renamed.display.tags && renamed.display.description);
    delete renamed.display;
    renamed.name = "法式清线漫画";
    renamed.en = "French Ligne Claire";
    source = JSON.stringify(records, null, 2) + "\n";
  }
  if(file==="src/data/roles.official.json"){
    // Keep the original eight records under their frozen checksum.
    const roles=JSON.parse(source);
    assert.equal(roles.filter(r=>r.id==="flatwhite").length,1);
    for(const r of roles.filter(r=>r.id!=="customrole")){
      assert(r.descriptionEn?.trim() && !/\p{Script=Han}/u.test(r.descriptionEn),r.id);
      delete r.descriptionEn;
    }
    source=JSON.stringify(roles.filter(r=>r.id!=="flatwhite"),null,2)+"\n";
  }
  if(file==="src/data/pools.json"){
    // Retain the original checksum for every pre-existing row and index.
    const pools=JSON.parse(source);
    const modules=pools.stylePools[glass];
    assert.deepEqual(modules.map(g=>g.id),["glassDessert","goldFrame","rimGesture"]);
    for(const g of modules){
      assert(g.options.length>=2 && g.options.some(o=>o.id===g.initial));
      assert(g.options.every(o=>o.label&&o.zh&&o.en));
    }
    delete pools.stylePools[glass];
    for(const id of newKits){
      const groups=pools.stylePools[id];
      assert.deepEqual(groups.map(g=>g.id),id===newKits[0]?["prismFocus"]:["beverageTheme","colorMode"]);
      for(const g of groups){
        assert(g.options.some(o=>o.id===g.initial));
        assert(g.options.every(o=>o.label&&o.zh&&o.en));
      }
      delete pools.stylePools[id];
    }
    for(const [key,[start,count]] of [...Object.entries(directorPools), ...Object.entries(dailyPools)]){
      const pool=pools.general[key];
      assert.equal(pool.length,start+count);
      for(let i=start;i<pool.length;i++){
        const {z,e}=pool[i];
        assert(z.trim()&&e.trim()&&!/[一-鿿]/.test(e));
        assert(!pool.slice(0,i).some(x=>x.z===z||x.e===e),key+" duplicate "+z);
      }
      pool.length=start;
    }
    source=JSON.stringify(pools,null,2)+"\n";
  }
  const actual=createHash("sha256").update(source).digest("hex");
  assert.equal(actual,hash,"v4.2.1 baseline changed: "+file);
}
if(!process.argv.includes("--static")) await checkBrowser();
async function checkBrowser(){
  const require=createRequire(import.meta.url);
  let chromium;
  try {({chromium}=require("playwright"))}
  catch {try {({chromium}=createRequire(process.execPath)("playwright"))}
    catch{throw Error("Install Playwright and Chromium or use --static for data checks only.")}}
  if(!builtWeb){
    await build("web");
    await build("full");
  }
  const additions=json("tests/director-additions.json");
  const frozenHashes={...json("tests/v421.json"),...additions};
  const baseline={...frozenHashes,...json("tests/nano-positive.json"), ...json("tests/v480.json"), ...json("tests/v490.json")};
  for(const id of illustrated)delete frozenHashes[id];
  assert.equal(Object.keys(frozenHashes).length,152);
  assert.equal(Object.keys(baseline).length,191);
  assert.equal(restored.length,7);
  Object.assign(baseline,json("tests/restored305.json"),json("tests/chibi-photo.json"),json("tests/director-trio.json"),json("tests/soft-bloom.json"),json("tests/v520.json"));
  assert.equal(Object.keys(baseline).length,209);
  Object.assign(baseline, json("tests/v530.json"), json("tests/v540.json"));
  assert.equal(Object.keys(baseline).length,221);
  const addedIds=[...Object.keys(additions),...newDirectors,...newStyles];
  const browser=await chromium.launch(existsSync(chromium.executablePath()) ? {channel:"chromium"} :
    process.platform==="win32" ? {channel:"msedge"} : {});
  try{
    for(const online of builtWeb?[true]:[true,false]){
      const mode=online?"web":"file";
      const page=await browser.newPage({locale:"zh-HK",offline:!online,acceptDownloads:true});
      const errors=[],requests=[];
      page.on("pageerror",e=>errors.push(e.message));
      page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
      page.on("dialog",d=>d.accept());
      page.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(new URL(r.url()).pathname)});
      if(online)await page.route("**/*",r=>{
        const u=new URL(r.request().url());
        if(builtWeb && r.request().resourceType()==="image")return r.fulfill({status:204});
        const file=path.resolve(at("dist/web"),"."+u.pathname.slice("/atelier".length));
        if(u.host!=="local.test"||!file.startsWith(at("dist/web")+path.sep))return r.abort();
        return r.fulfill({path:file});
      });
      await page.goto(online?"https://local.test/atelier/index.html":pathToFileURL(at("dist/Atelier_Full.html")).href);
      await page.evaluate(()=>window.atelierReady);
      assert.equal(await page.evaluate(()=>getLang()),"zh-TW");
      if(online)assert.deepEqual(requests.filter(x=>x.includes("/i18n/")).sort(),
        ["/atelier/i18n/catalog/zh-TW.json","/atelier/i18n/ui/zh-TW.json"]);
      const frozen=await page.evaluate(()=>{
        const d=JSON.parse($("d05-data").textContent),q=JSON.parse($("rq10-data").textContent);
        for(const id of Object.keys(d.replays))AtelierD05.replay(id);
        for(const r of q.replay)AtelierRQ10.replay(r.id);
        return [d.expectedCore===AtelierD05.coreHash,q.frozen.every((x,i)=>AtelierD05.sha(x)===q.hashes[i])];
      });
      assert.deepEqual(frozen,[true,true]);
      await checkDailyShots(page);
      await checkStyleOverrides(page, [...v530, ...v540]);
      await checkStyleOrder(page);
      if(!builtWeb){
        const dimensions=await page.evaluate(async ids=>Promise.all(ids.map(async id=>{
          const image=$("styles").querySelector('[data-style-id="'+id+'"] img');
          image.loading="eager";
          await image.decode();
          return [image.naturalWidth,image.naturalHeight];
        })),illustrated);
        for(const [w,h] of dimensions)assert(w>=480&&w<=512&&w*3===h*2);
      }
      await checkGlassKit(page);
      assert.deepEqual(await page.evaluate(()=>["zh","zh-CN","zh-MO","zh-HK","zh-TW","ja-JP","ko-KR","fr"].map(AtelierI18n.detect)),["zh-CN","zh-CN","zh-TW","zh-TW","zh-TW","ja","ko","en"]);
      const values=()=>page.evaluate(()=>[...document.querySelectorAll("#fields select, #styleCategory")].map(n=>[n.value,...Array.from(n.options,o=>o.value)]));
      const original=await values();
      const backup=async()=>{
        const wait=page.waitForEvent("download");
        await page.evaluate(()=>$("backup").click());
        const download=await wait;
        assert.equal(download.suggestedFilename(),"Atelier_v490_Backup.json");
        const stream=await download.createReadStream(), chunks=[];
        for await(const b of stream)chunks.push(b);
        return Buffer.concat(chunks);
      };

      for(const lang of ["zh-CN","en","ja","ko","zh-TW"]){
        await page.selectOption("#uiLocale",lang);
        await page.waitForFunction(l=>getLang()===l,lang);
        const state=await page.evaluate(()=>[document.documentElement.lang,s.lang,localStorage.getItem("atelier_ui_lang"),$("styles").children.length]);
        assert((await page.title()).includes("v"+json("package.json").version));
        assert.deepEqual(state,[lang,lang.startsWith("zh")?"zh":"en",lang,Object.keys(baseline).length]);
        assert.deepEqual(await values(),original);
        const language=json("src/i18n/ui/"+lang+".json")["界面语言"];
        assert.deepEqual(await page.evaluate(()=>{
          const select=$("uiLocale"), label=select.labels[0];
          return [select.getAttribute("aria-label"),select.title,label.title,label.control===select];
        }),[language,language,language,true]);
        for(const w of [1280,390]){
          await page.setViewportSize({width:w,height:844});
          if(!builtWeb) {
            await checkCards(page,mode+" "+lang+" "+w);
            await page.locator("#textCards").check();
            await checkCards(page,mode+" text "+lang+" "+w,false);
            await page.locator("#textCards").uncheck();
          }
          const issues=await page.evaluate(()=>{
            const issues=[];
            const check=()=>{if(document.documentElement.scrollWidth>innerWidth+1)issues.push("page")};
            for(const t of document.querySelectorAll("#nav [data-tab]")){t.click();check()}
            tab("studio");check();
            const header=document.querySelector("h1").getBoundingClientRect(),select=$("uiLocale").getBoundingClientRect();
            const icon=document.querySelector('.locale-switch svg[aria-hidden="true"]').getBoundingClientRect();
            if(header.right>icon.left&&header.top<select.bottom)issues.push("header");
            if(!icon.width||icon.right>select.left||Math.abs(icon.top+icon.height/2-select.top-select.height/2)>1)issues.push("globe");
            for(const n of document.querySelectorAll("#zones42 button,#platforms4 button,#nav button,.badge42,.choice .name,.traitLine42 button")){
              if(n.clientWidth&&n.scrollWidth>n.clientWidth+2)issues.push(n.id||n.className);
            }
            for(const id of ["d05","rq10","rq10c"]){
              if(id==="d05")AtelierD05UI.open();else $(id+"-launch").click();
              const d=$(id+"-dialog");
              if(d.scrollWidth>d.clientWidth+2)issues.push(id+" dialog");
              if(d.querySelector(".replay-language").hidden!==(getLang()==="zh-CN"))issues.push(id+" replay");
              $(id+"-close").click();
            }
            return issues;
          });
          assert.deepEqual(issues,[],[mode,lang,w,issues.join(",")].join(" "));
        }
        const found=await page.evaluate(()=>{
          const st=s.styles.find(x=>x.id==="rqRealityFusionStreetSnap");
          for(const keyword of [st.name,st.en,tStyleName(st)]){
            $("styleSearch").value=keyword;renderStyleChoices();
            if(!$("styles").querySelector('[data-style-id="'+st.id+'"]'))return keyword;
            $("gallerySearch").value=keyword;renderGallery();
            if(!$("galleryGrid").childElementCount)return keyword;
          }
          $("styleSearch").value=$("gallerySearch").value="";renderStyleChoices();renderGallery();
          return true;
        });
        assert.equal(found,true);
        const cards=await page.evaluate(ids=>ids.map(id=>{
          const st=s.styles.find(x=>x.id===id);
          const card=$("styles").querySelector('[data-style-id="'+id+'"]');
          return [zone42(st),!!styleCover(st),card?.textContent.includes(tStyleName(st)),
            card?.querySelector(".sub")?.textContent];
        }),addedIds);
        const labels=lang==="zh-CN"?null:json("src/i18n/catalog/"+lang+".json");
        const details=await page.evaluate(ids=>ids.map(id=>ATELIER.directorDetails[id].subtitle),addedIds);
        for(const [i,id] of addedIds.entries()){
          assert.deepEqual(cards[i].slice(0,3),[id===glass||newKits.includes(id)?"kit":"director",true,true],lang+" "+id);
          assert(cards[i][3].startsWith(labels?.subtitles[id]??details[i]),lang+" "+id+" subtitle");
        }
        await checkSections(page);
        await checkDirectors(page,labels);
        const hashes=await page.evaluate(compileAll,frozenHashes);
        const diff=Object.keys(baseline).filter(id=>hashes[id]!==baseline[id]);
        assert.deepEqual(diff,[],mode+" "+lang+" compiler differences "+diff.slice(0,4));
        const before=await backup();
        // Render the selection first so the saved director card matches its style.
        await page.evaluate(()=>{
          s.style="reality";
          s.locks.outfit=true;
          s.extra="Preserve this note";
          s.styles.find(x=>x.id==="reality").e="Personal style edit";
          render();
        });
        const expected=await backup();
        const legacy=JSON.parse(expected);
        const removed=lang==="zh-TW"?[...v480,...v490,"chibi_photo_overlay",...trio, softBloom, ...v520, ...v530, ...v540,"harajuku_decora_pop_cel"]:lang==="ko"?newStyles:lang==="en"?[...illustrated,...newStyles]:
          lang==="ja"?[...newDirectors,...newStyles]:addedIds;
        const priorCount=lang==="zh-TW"?176:lang==="ko"?163:lang==="en"?152:lang==="ja"?158:149;
        legacy.styles=legacy.styles.filter(x=>!removed.includes(x.id) && !restored.includes(x.id));
        assert.equal(legacy.styles.length,priorCount);
        const digest=b=>createHash("sha256").update(JSON.stringify(JSON.parse(b))).digest("hex");
        await page.evaluate(()=>{$("backupStatus").textContent="";s.extra="test legacy import"});
        await page.setInputFiles("#importFile",{name:"Legacy.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(legacy))});
        await page.waitForFunction(()=>!!$("backupStatus").textContent);
        assert.equal(digest(await backup()),digest(expected),lang+" upgrade from "+priorCount+" styles");
        await page.evaluate(()=>{$("backupStatus").textContent="";s.extra="test import"});
        await page.setInputFiles("#importFile",{name:"Atelier_v490_Backup.json",mimeType:"application/json",buffer:before});
        await page.waitForFunction(()=>!!$("backupStatus").textContent);
        const after=await backup();
        assert.equal(digest(after),digest(before),lang+" JSON round trip");
        assert.equal(errors.length,0,errors.join("; "));
        console.log(mode,lang,"✓ 1280/390 · "+Object.keys(baseline).length+" compiler snapshots · backup");
      }
      await page.locator("#textCards").check();
      await page.evaluate(async()=>{$("zh").click();await setLang("ja")});
      assert.equal(await page.evaluate(()=>s.lang),"zh");
      await page.reload();
      await page.evaluate(()=>window.atelierReady);
      assert.deepEqual(await page.evaluate(()=>[getLang(),s.lang]),["ja","zh"]);
      assert(await page.locator("#textCards").isChecked());
      assert.equal(await page.locator("#styles img").count(),0);
      await page.locator("#textCards").uncheck();
      assert.equal(await page.evaluate(()=>{$("outputAuto").click();return s.lang}),"en");
      if (online && !builtWeb) {
        // Invalid image data must leave a name card.
        const broken = await page.evaluate(() => {
          const img = document.querySelector("#styles img");
          const id = img.closest(".choice").dataset.styleId;
          img.src = "data:image/webp;base64,AAAA";
          return id;
        });
        await page.waitForFunction(id => !document.querySelector('[data-style-id="'+id+'"] img'), broken);
        assert(await page.locator('[data-style-id="'+broken+'"] .type-card strong').isVisible());
      }
      await checkTransfer(page,backup);
      await checkMeta(page,backup);
      await checkStyleLibrary(page);
      if(!online)assert.equal(requests.length,0);
      assert.equal(errors.length,0,errors.join("; "));
      await page.context().close();
    }
  }finally{await browser.close()}
}

async function checkStyleOverrides(page, ids) {
  await page.evaluate(({ ids, v540 }) => {
    const original = s;
    try {
      const legacy = clone(s);
      legacy.styles = legacy.styles.filter(st => !ids.includes(st.id));
      legacy.styles[0].e = "Personal edit";
      const prior = JSON.stringify(legacy.styles);
      upgrade(legacy);
      upgrade(legacy);
      if (JSON.stringify(legacy.styles.slice(0, -ids.length)) !== prior ||
          legacy.styles.slice(-ids.length).map(st => st.id).join() !== ids.join())
        throw Error("Legacy backup should append each missing style exactly once");

      for (const id of ids) {
        const style = styles0.find(st => st.id === id);
        const proportions = {
          retro_pop_ink_hatch_chibi: ["2.5 头身", "2.5-head-tall"],
          acid_neon_radial_doodle_chibi: ["2–2.5 头身", "2-to-2.5 head-tall"],
          flat_vector_street_pop_chibi: ["3 头身", "3-head-tall"],
        };
        const chibi = Object.hasOwn(proportions, id);
        const [zhRatio, enRatio] = proportions[id] ?? (v540.includes(id)
          ? ["5.5–6 头身", "5.5–6 heads tall"]
          : ["少女或少年头身比例", "anime proportions"]);
        const { gpt, ...details } = ATELIER.directorDetails[id];
        const definition = JSON.stringify([style, details, gpt.scene, gpt.lighting]);
        if (v540.includes(id) &&
            /风衣|卫衣|潮靴|围巾|斧头|光环|齿轮|小幽灵|站牌|地铁站|小巷|东京塔|\b(?:trench coat|hoodie|boots|scarf|axe|halo|gear|ghost|tired|subway station|alley|Tokyo Tower)\b/i.test(definition + gpt.redLines))
          throw Error(id + " contains fixed example details");
        if (nanoExcluded(style.e) || nanoExcluded(style.z) ||
            /米朵|馥芮白|兔子|寿司|火锅|香烟|烟雾|水手服|运动外套|开衫|咖啡馆|阶梯|书房|窄巷|Miduo|Mido|Flat White|rabbit|sushi|hot pot|cigarette|smoke|sailor uniform|track jacket|cardigan|café|cafe|staircase|study room|narrow alley/i.test(definition))
          throw Error(id + " exclusion or example content in style");
        for (const role of original.roles) {
          s = clone(original);
          s.mode = "create";
          s.style = id;
          s.selected = [role.id];
          setMode221("guided");
          const key = ["mido", "elumi"].includes(role.id) ? role.id : "single";
          s.locks = { outfit: true, scene: true, [key]: true };
          Object.assign(s.values, { outfit: "日式浴衣", scene: "电车车厢", [key]: "迎风回头" });
          normalize();
          specialPreset();
          normalize();
          const ir = arbitrateAndBuildIR(resolveContext(s));
          const zh = compileGPT(ir, "zh").positive;
          const en = compileNanoBanana(ir, "en");
          if (![role.name, "日式浴衣", "电车车厢", "迎风回头", style.z, gpt.redLines].every(x => zh.includes(x)) ||
              ![role.en, "Japanese yukata", "Local train interior", "turn back into the wind", style.e].every(x => en.positive.includes(x)) ||
              en.negative || nanoExcluded(en.positive) || style.meta.simplifyRole !== chibi ||
              !zh.includes(zhRatio) || !en.positive.includes(enRatio))
            throw Error(id + " lost style or selection for " + role.id);
          if (chibi && role.id === "lisette" && (!zh.includes("翡翠绿瞳") || !en.positive.includes("emerald eyes")))
            throw Error(id + " changed iris color");
        }
      }
    } finally { s = original; }
  }, { ids, v540 });
  console.log("Legacy backup · twelve positive anchors · character, outfit, scene and action overrides ✓");
}

async function checkDirectors(page,labels){
  const checks=await page.evaluate(async ids=>{
    const prev=s, checks=[];
    try {
      for(const id of ids){
        s=clone(prev);
        s.style=id;
        s.mode="create";
        s.selected=["lisette"];
        s.locks={outfit:true};
        s.values.outfit="经典原设服装";
        setMode221("guided");
        normalize();
        specialPreset();
        normalize();
        const style=s.styles.find(st=>st.id===id);
        for(const [key,,pool] of fields()){
          const field=pool==="single"?"action":pool==="expr"?"expression":key;
          if(field!=="outfit" && (!style.profile[field] || s.values[key]!==style.profile[field]))
            throw Error(id+" preset "+field);
        }
        for(const mode of ["create","transfer","meta"]){
          const ctx=resolveContext({...s,mode});
          const ir=arbitrateAndBuildIR(ctx);
          const mj=compileMJ(ir);
          if(!mj.includes(ATELIER.directorDetails[id].mj) ||
              (ATELIER.directorDetails[id].mjVersion===9 && !mj.includes("--v 9")) ||
              !(mode==="transfer" ? / --iw (1\.75|1\.0)$/.test(mj) : mj.includes("--v 9 --raw")))
            throw Error(id+" MJ "+mode);
          for(const lang of ["zh","en"]){
            const dna=(lang==="zh"?style.z:style.e).slice(0,-1);
            const nano=compileNanoBanana(ir,lang);
            const nanoDNA = id === "chibi_photo_overlay" && lang === "zh"
              ? dna.replace("波澜不惊", "平静从容").replace("（弧度平淡，绝不画成夸张弯曲的弯月笑眼）", "，弧度极浅")
              : id === "gritty_fisheye_overlay" ? dna.replace("无缝合成", "自然合成")
              : id === "soft_bloom_pastel_pov" ? dna.replace("柔和克制而不发白洗灰", "柔和克制，色阶饱满通透") : dna;
            if(nano.negative||nanoExcluded(nano.positive)||!nano.positive.includes(nanoDNA)||
                !compileGPT(ir,lang).positive.includes(dna))
              throw Error(id+" "+mode+" "+lang+" DNA or Nano exclusion");
          }
        }
        if (id === "fisheye_peephole_composite") {
          renderStyleChoices();
          const compile = () => {
            const ir = arbitrateAndBuildIR(resolveContext(s));
            return [compileGPT(ir, "zh").positive, compileNanoBanana(ir, "en").positive];
          };
          const before = compile();
          for (const [key, zh, en] of [
            ["night", "夜景街头鱼眼", "Night street fisheye"],
            ["gray", "灰调单色拼贴", "Grayscale monochrome collage"],
            ["default", style.z.slice(0, -1), style.e.slice(0, -1)],
          ]) {
            const select = $("fisheyeScene");
            select.value = key;
            select.dispatchEvent(new Event("change"));
            const [gpt, nano] = compile();
            if (!gpt.includes(zh) || !nano.includes(en) || nanoExcluded(nano))
              throw Error("Fisheye variant " + key);
            if (key !== "default" && /sunlit countryside|Hard daylight/i.test(nano))
              throw Error("Daylight leaked into " + key);
          }
          if (JSON.stringify(compile()) !== JSON.stringify(before)) throw Error("Fisheye reset");
        }
        s.values.scene=defaults.scene[0].z;
        s.locks.scene=true;
        specialPreset();
        if(s.values.scene!==defaults.scene[0].z)throw Error(id+" scene lock");
        renderStyleChoices();
        await Promise.resolve();
        const info=ATELIER.directorDetails[id];
        const tags=$("styleNote").querySelector(".style-tags").textContent;
        const description=$("styleNote").querySelector(".style-description").textContent;
        $("styleSearch").value=tags;
        renderStyleChoices();
        if(!$("styles").querySelector('[data-style-id="'+id+'"]'))throw Error(id+" tag search");
        $("styleSearch").value="";
        checks.push({id,tags,description,info});
      }
    } finally {
      s=prev;
      $("styleSearch").value="";
      renderStyleChoices();
    }
    return checks;
  },[...newDirectors,...allDirectors]);
  for(const {id,tags,description,info} of checks){
    assert.equal(tags,labels?.tags[id]??info.tags);
    assert.equal(description,labels?.descriptions[id]??info.description);
  }
  assert.match(await page.textContent("#count42"),/221.*221/);
}

async function checkDailyShots(page){
  for (const [ranges, flag] of [[directorPools, "directorElementsAdded"], [dailyPools, "dailyShotsAdded"]]) {
    await page.evaluate(({ranges, flag}) => {
      const legacy = clone(s);
      delete legacy[flag];
      for(const [key,[start,count]] of Object.entries(ranges))legacy.pools[key].splice(start,count);
      const edited={z:defaults.scene[ranges.scene[0]].z,e:"Personal edit"};
      legacy.pools.scene.push(edited);
      upgrade(legacy);
      for(const [key,[start,count]] of Object.entries(ranges)){
        for(const item of defaults[key].slice(start,start+count)){
          const matches=legacy.pools[key].filter(x=>x.z===item.z);
          if(matches.length!==1||matches[0].e!==(item.z===edited.z?edited.e:item.e))throw Error(key+" migration "+item.z);
        }
      }
      legacy.pools.scene=legacy.pools.scene.filter(x=>x.z!==edited.z);
      if(upgrade(legacy).pools.scene.some(x=>x.z===edited.z))throw Error("Deleted option restored");
    }, {ranges, flag});
  }
  await page.evaluate(() => {
    const previous=s;
    try{
      s=clone(previous);
      const shots=[
        {scene:324,composition:157}, {scene:325,camera:128},
        {scene:158,camera:91,light:177}, {scene:326,camera:122,light:178,composition:158},
        {scene:5,composition:159}, {scene:327,light:179},
        {scene:328,camera:129,composition:160}, {scene:329,camera:130,composition:161},
        {scene:330,camera:131,pose:78,light:180}
      ];
      for(const id of ["rawPhoneMatteCelDaily","nightSnapRoughInkWide"]){
        s.style=id;
        s.selected=["mido"];
        setMode221("mix");
        for(const shot of shots){
          s.locks={};
          for(const [key,i] of Object.entries(shot)){
            s.values[key]=defaults[key][i].z;
            s.locks[key]=true;
          }
          normalize();
          const ir=arbitrateAndBuildIR(resolveContext(s));
          const zh=compileGPT(ir,"zh").positive, en=compileGPT(ir,"en").positive;
          for(const [key,i] of Object.entries(shot)){
            const item=defaults[key][i], rows=key==="light"?ir.lighting:[ir[key]];
            if(!rows.some(row=>row?.z===item.z&&row.e===item.e))throw Error(id+" missing "+key+"."+i);
            if(!zh.includes(item.z)||!en.includes(item.e))throw Error(id+" prompt missing "+key+"."+i);
          }
        }
      }
    }finally{s=previous}
  });
}

async function checkStyleOrder(page){
  const order=await page.evaluate(()=>{
    const ids=()=>Array.from($("styles").children,n=>n.dataset.styleId);
    const prior=st=>st.id===featuredStyleId?3:zone42(st)==="kit"?2:enhanced42(st)?1:0;
    const old=s.styles.filter(st=>st.id!=="custom").sort((a,b)=>prior(b)-prior(a));
    const covered=st=>!!assets.covers[st.id];
    const expected=[...old.filter(covered),...old.filter(st=>!covered(st))].map(st=>st.id);
    expected.push("custom");
    const actual=ids(), active=s.style;
    const target=s.styles.find(st=>st.id===active);
    $("zones42").querySelector('[data-zone="'+zone42(target)+'"]').click();
    $("styleCategory").value=styleCategory(target);
    $("styleSearch").value=target.id;
    renderStyleChoices();
    const filtered=ids(),selected=$("styles").querySelector(".active")?.dataset.styleId;
    $("styleSearch").value="";
    $("styleCategory").selectedIndex=0;
    $("zones42").querySelector('[data-zone="all"]').click();
    return {actual,expected,filtered,selected,active,restored:ids()};
  });
  assert.deepEqual(order.actual,order.expected);
  assert.deepEqual(order.filtered,[order.active]);
  assert.equal(order.selected,order.active);
  assert.deepEqual(order.restored,order.expected);
}

async function checkGlassKit(page){
  const combinations=await page.evaluate(id=>{
    const previous=s;
    try{
      s=clone(previous);
      s.style=id;
      s.selected=["mido"];
      normalize();
      specialPreset();
      const [desserts,frames,gestures]=s.styles.find(st=>st.id===id).stylePools;
      const seen=new Set();
      for(const glass of desserts.options)for(const frame of frames.options)for(const pose of gestures.options){
        const values={glassDessert:glass.id,goldFrame:frame.id,rimGesture:pose.id};
        s.values._stylePools41={[id]:{values,locks:{}}};
        const ir=arbitrateAndBuildIR(resolveContext(s));
        const mj=compileMJ(ir);
        seen.add(mj);
        for(const lang of ["zh","en"]){
          const nano=compileNanoBanana(ir,lang), gpt=compileGPT(ir,lang);
          if(nano.negative||nanoExcluded(nano.positive))throw Error("Glass kit Nano exclusion");
          for(const item of [glass,frame,pose]){
            if(!nano.positive.includes(item[lang])||!gpt.positive.includes(item[lang])||!mj.includes(item.en))
              throw Error("Glass kit selection missing: "+item.id);
          }
        }
      }
      return seen.size;
    }finally{s=previous}
  },glass);
  assert.equal(combinations,12);
}
