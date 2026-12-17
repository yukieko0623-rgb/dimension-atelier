import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {createHash} from "node:crypto";
import assert from "node:assert/strict";
import path from "node:path";
import {at,build,read,json} from "../scripts/project.mjs";
import {compileAll} from "./compile.mjs";

for(const [file,hash] of Object.entries(json("tests/data-hashes.json"))){
  const actual=createHash("sha256").update(read(file).replaceAll("\r\n","\n")).digest("hex");
  assert.equal(actual,hash,"v4.2.1 baseline changed: "+file);
}
if(!process.argv.includes("--static")) await checkBrowser();
async function checkBrowser(){
  const require=createRequire(import.meta.url);
  let chromium;
  try {({chromium}=require("playwright"))}
  catch {try {({chromium}=createRequire(process.execPath)("playwright"))}
    catch{throw Error("Install Playwright and Chromium or use --static for data checks only.")}}
  build(false);
  build(true);
  const baseline=json("tests/v421.json");
  const browser=await chromium.launch(process.platform==="win32"?{channel:"msedge"}:{});
  try{
    for(const online of [true,false]){
      const mode=online?"web":"file";
      const page=await browser.newPage({locale:"zh-HK",offline:!online,acceptDownloads:true});
      const errors=[],requests=[];
      page.on("pageerror",e=>errors.push(e.message));
      page.on("console",m=>{if(m.type()==="error")errors.push(m.text().slice(0,200))});
      page.on("dialog",d=>d.accept());
      page.on("request",r=>{if(/^https?:/.test(r.url()))requests.push(new URL(r.url()).pathname)});
      if(online)await page.route("**/*",r=>{
        const u=new URL(r.request().url());
        const file=path.resolve(at("dist/web"),"."+u.pathname.slice("/atelier".length));
        if(u.host!=="local.test"||!file.startsWith(at("dist/web")+path.sep))return r.abort();
        return r.fulfill({path:file});
      });
      await page.goto(online?"https://local.test/atelier/index.html":pathToFileURL(at("dist/Atelier_Public.html")).href);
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
      assert.deepEqual(await page.evaluate(()=>["zh","zh-CN","zh-MO","zh-HK","zh-TW","ja-JP","ko-KR","fr"].map(AtelierI18n.detect)),["zh-CN","zh-CN","zh-TW","zh-TW","zh-TW","ja","ko","en"]);
      const values=()=>page.evaluate(()=>[...document.querySelectorAll("#fields select, #styleCategory")].map(n=>[n.value,...Array.from(n.options,o=>o.value)]));
      const original=await values();
      const backup=async()=>{
        const wait=page.waitForEvent("download");
        await page.evaluate(()=>$("backup").click());
        const stream=await (await wait).createReadStream(), chunks=[];
        for await(const b of stream)chunks.push(b);
        return Buffer.concat(chunks);
      };

      for(const lang of ["zh-CN","en","ja","ko","zh-TW"]){
        await page.selectOption("#uiLocale",lang);
        await page.waitForFunction(l=>getLang()===l,lang);
        const state=await page.evaluate(()=>[document.documentElement.lang,s.lang,localStorage.getItem("atelier_ui_lang"),$("styles").children.length]);
        assert.deepEqual(state,[lang,lang.startsWith("zh")?"zh":"en",lang,Object.keys(baseline).length]);
        assert.deepEqual(await values(),original);
        for(const w of [1280,390]){
          await page.setViewportSize({width:w,height:844});
          const issues=await page.evaluate(()=>{
            const issues=[];
            const check=()=>{if(document.documentElement.scrollWidth>innerWidth+1)issues.push("page")};
            for(const t of document.querySelectorAll("#nav [data-tab]")){t.click();check()}
            tab("studio");check();
            const header=document.querySelector("h1").getBoundingClientRect(),select=$("uiLocale").getBoundingClientRect();
            if(header.right>select.left&&header.top<select.bottom)issues.push("header");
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
        const hashes=await page.evaluate(compileAll);
        const diff=Object.keys(baseline).filter(id=>hashes[id]!==baseline[id]);
        assert.deepEqual(diff,[],mode+" "+lang+" compiler differences "+diff.slice(0,4));
        const before=await backup();
        await page.evaluate(()=>{$("backupStatus").textContent="";s.extra="test import"});
        await page.setInputFiles("#importFile",{name:"Atelier_v421_Backup.json",mimeType:"application/json",buffer:before});
        await page.waitForFunction(()=>!!$("backupStatus").textContent);
        const after=await backup();
        const digest=b=>createHash("sha256").update(JSON.stringify(JSON.parse(b))).digest("hex");
        assert.equal(digest(after),digest(before),lang+" JSON round trip");
        assert.equal(errors.length,0,errors.join("; "));
        console.log(mode,lang,"✓ 1280/390 · 149 compiler snapshots · backup");
      }
      await page.evaluate(async()=>{$("zh").click();await setLang("ja")});
      assert.equal(await page.evaluate(()=>s.lang),"zh");
      await page.reload();
      await page.evaluate(()=>window.atelierReady);
      assert.deepEqual(await page.evaluate(()=>[getLang(),s.lang]),["ja","zh"]);
      assert.equal(await page.evaluate(()=>{$("outputAuto").click();return s.lang}),"en");
      if(!online)assert.equal(requests.length,0);
      assert.equal(errors.length,0,errors.join("; "));
      await page.context().close();
    }
  }finally{await browser.close()}
}
