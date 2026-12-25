// Localize presentation only. Never use translated strings as store keys or compiler inputs.
const AtelierI18n = (() => {
  const languages = ["zh-CN","zh-TW","en","ja","ko"];
  const labels = sourceLabels(styles0, official, ATELIER.pools, ATELIER.directorDetails);
  const storage = {
    get(key){ try { return localStorage.getItem(key); } catch { return null; } },
    put(key,value){ try { if(value) localStorage.setItem(key,value); else localStorage.removeItem(key); } catch {} }
  };
  function detect(tag) {
    const locale=String(tag).toLowerCase().replaceAll("_","-");
    if (/^zh-(?:hant(?:-|$)|tw\b|hk\b|mo\b)/.test(locale)) return "zh-TW";
    if (locale.startsWith("zh")) return "zh-CN";
    if (locale.startsWith("ja")) return "ja";
    if (locale.startsWith("ko")) return "ko";
    return "en";
  }
  const saved=storage.get("atelier_ui_lang");
  const initial=languages.includes(saved)?saved:detect(navigator.language);
  const packs=ATELIER.locales || {};
  const inFlight=new Map();
  let locale="zh-CN", revision=0, manual=storage.get("atelier_prompt_lang");
  let dictionary=new Map(), current=labels;
  const getLang=()=>locale;
  const pack=async(lang)=>{
    if(packs[lang])return packs[lang];
    if(!inFlight.has(lang)){
      const load=async kind=>{
        const res=await fetch("i18n/"+kind+"/"+lang+".json");
        if(!res.ok)throw Error("Locale "+lang);
        return res.json();
      };
      const task=Promise.all([load("ui"),lang==="zh-CN"?null:load("catalog")])
        .then(([ui,catalog])=>packs[lang]={ui,catalog}).finally(()=>inFlight.delete(lang));
      inFlight.set(lang,task);
    }
    return inFlight.get(lang);
  };
  function t(key,vars={}) {
    for(const lang of [locale,"en","zh-CN"]){
      const ui=packs[lang]?.ui;
      if(ui && Object.hasOwn(ui,key) && ui[key])
        return ui[key].replace(/\{(\w+)\}/g,(token,k)=>Object.hasOwn(vars,k)?String(vars[k]):token);
    }
    return String(key).replace(/\{(\w+)\}/g,(token,k)=>Object.hasOwn(vars,k)?String(vars[k]):token);
  }
  const named=(group,x)=> {
    if(!x)return "";
    const id=typeof x==="string"?x:x.id, original=labels[group][id];
    if(x.name&&x.name!==original)return x.name;
    return current[group]?.[id] || x.en || original || id;
  };
  const tStyleName=x=>named("styles",x);
  const tRoleName=x=>named("roles",x);
  const tCategory=x=>current.categories[x]||x;
  const tTraitLabel=x=>current.traits[x?.label||x]||x?.label||x;
  const tPoolLabel=(item,pool,index)=>{
    const z=item?.z??item?.label??item;
    if(pool!=null && labels.pools[pool+"."+index]===z)return current.pools[pool+"."+index];
    if(locale==="en"&&item?.e)return item.e;
    return dictionary.get(z)||z;
  };
  function indexCatalog(){
    dictionary=new Map();
    current=packs[locale]?.catalog||labels;
    for(const group of ["pools","branches","modules","traits","categories","styles","roles","descriptions","tags"]){
      for(const [key,z] of Object.entries(labels[group])){
        const value=current[group]?.[key]||z;
        dictionary.set(z,value);
        if(group==="modules"&&z.includes("（"))dictionary.set(z.replace(/（[^（）]*）$/,""),value);
      }
    }
  }
  const option = (s)=>dictionary.get(s)||t(s);
  function display(raw) {
    if(locale==="zh-CN"||!raw||!/[一-鿿]/.test(raw))return raw;
    const text=raw.trim().replace(/\s+/g," ");
    let match=text.match(/^当前有 (\d+) 项锁定\/附加设定/);
    if(match)return t("当前有 {n} 项锁定/附加设定；点「开启全新创作」可一键清零并全随机（保留角色、画风、画幅与去重历史）。",{n:match[1]});
    match=text.match(/^已记录最近 (\d+) \/ 20/);
    if(match)return t("已记录最近 {n} / 20 次灵感组合；仅对本地种子去重。",{n:match[1]});
    match=text.match(/^共享池 (\d+) 个事件 \/ (\d+) 类；最近 (\d+) 条事件/);
    if(match)return t("共享池 {n} 个事件 / {m} 类；最近 {k} 条事件记录（候选不足时允许重复）。",{n:match[1],m:match[2],k:match[3]})+(text.endsWith("可解锁。")?" "+t("当前服装仍锁定；选择情景换装可解锁。"):"");
    match=text.match(/^([\d.]+) \/ ([\d.]+) \/ ([\d.]+)（创意权重/);
    if(match)return t("{a} / {b} / {c}（创意权重，不代表成图或点赞概率）",{a:match[1],b:match[2],c:match[3]});
    match=text.match(/^([AB]) · (.+)（(固定画风|角色区选择)）$/);
    if(match)return t(match[1]+" · {name}（"+match[3]+"）",{name:match[2].split("＋").map(option).join(" + ")});
    match=text.match(/^当前 (\d+) 项显式控制；/);
    if(match)return [t("当前 {n} 项显式控制",{n:match[1]}),t(text.includes("可使用专属")?"可使用专属配方。":"当前画风使用兼容的通用选项。"),t("隐藏不相容媒介选项；不强制添加不存在的光源或道具。")].join(" ");
    if(text.endsWith(" · 关闭"))return option(text.slice(0,-5))+" · "+t("关");
    const exact=t(text);
    if(exact!==text)return exact;
    if(dictionary.has(text))return dictionary.get(text);
    const part=s=>{
      s=s.trim();
      const direct=option(s);
      if(direct!==s)return direct;
      let m=s.match(/^(#\d+\s*|[★☆✦🎲🔒🔓✓✔]+\s*)(.+)$/u);
      if(m)return m[1]+part(m[2]);
      m=s.match(/^(\d+)\s*(人|图|项|张例图|条)$/);
      if(m)return t("{n}"+(["条","张例图"].includes(m[2])?" ":"")+m[2],{n:m[1]});
      m=s.match(/^(.+?)(锁定|解锁|随机)$/);
      if(m)return option(m[1])+" · "+option(m[2]);
      m=s.match(/^(.+?)(（[^）]*）)$/);
      if(m&&dictionary.has(m[1]))return dictionary.get(m[1]);
      return s;
    };
    let m=text.match(/^显示\s*(\d+)\s*套$/);
    if(m)return t("显示 {n} 套",{n:m[1]});
    m=text.match(/^(\d+) 套 · (\d+) 张封面$/);
    if(m)return t("{n} 套 · {covers} 张封面",{n:m[1],covers:m[2]});
    m=text.match(/^复制 (.+) 提示词$/);
    if(m)return t("复制 {name} 提示词",{name:m[1]});
    m=text.match(/^(\d+) 种画风 · (\d+) 张例图（当前显示 (\d+) 张）$/);
    if(m)return t("{n} 种画风 · {total} 张例图（当前显示 {shown} 张）",{n:m[1],total:m[2],shown:m[3]});
    if(text.startsWith("当前：")&&typeof s!=="undefined"){
      const st=s.styles.find(x=>x.id===s.style);
      if(st)return [t("当前："),tStyleName(st),t("{n} 张例图",{n:examples(st.id).length})].join(" · ");
    }
    return text.split(/\s+·\s+/).map(part).join(" · ");
  }
  // Retain each source node across language switches. Textareas, original prompts and
  // all input values are excluded. Options without an explicit value need one before translation.
  const originals=new WeakMap();
  function change(node,attr){
    const owner=attr?node:node.parentElement;
    if(!owner||owner.closest("script,style,pre,code,[data-original]")||(!attr&&owner.closest("textarea,[data-original-options]")))return;
    const value=attr?node.getAttribute(attr):node.data;
    if(!value?.trim())return;
    let saved=originals.get(node);
    if(!saved){saved=new Map();originals.set(node,saved)}
    const prior=saved.get(attr);
    const source=prior?.last===value?prior.source:value;
    if(!/[一-鿿]/.test(source))return;
    let next=display(source);
    if(!attr&&owner.tagName==="OPTION"){
      if(!owner.hasAttribute("value"))owner.value=owner.value;
      if(locale!=="zh-CN"&&owner.dataset.poolKey)next=current.pools[owner.dataset.poolKey]||next;
    }
    if(!attr&&owner.tagName==="OPTION"&&dictionary.has(source.trim()))next=dictionary.get(source.trim());
    if(!attr&&owner.dataset.i18nSubtitle&&locale!=="zh-CN"){
      const n=source.match(/(\d+)\s*图/);
      next=current.subtitles[owner.dataset.i18nSubtitle]+" · "+(n?.[1]==="1"?t("1图"):t("{n}图",{n:n?.[1]||0}));
    }
    if(next!==source)next=source.match(/^\s*/)[0]+next.trim()+source.match(/\s*$/)[0];
    saved.set(attr,{source,last:next});
    if(next!==value){
      if(attr)node.setAttribute(attr,next);else node.data=next;
    }
  }
  const attrs=["placeholder","title","aria-label","alt"];
  function walk(root){
    if(root.nodeType===3)return change(root);
    if(root.nodeType!==1||root.matches("script,style,pre,code,[data-original]"))return;
    for(const k of attrs)if(root.hasAttribute(k))change(root,k);
    for(const child of root.childNodes)walk(child);
  }
  function startObserver(){
    observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attrs});
  }
  const observer=new MutationObserver(records=>{
    observer.disconnect();
    try{
      const touched=new Set();
      for(const r of records){
        if(!r.target.isConnected)continue;
        if(r.type==="attributes")change(r.target,r.attributeName);
        else if(r.type==="characterData")touched.add(r.target);
        else for(const child of r.addedNodes)if(child.isConnected)touched.add(child);
      }
      for(const node of touched)if(!touched.has(node.parentNode))walk(node);
    }finally{startObserver()}
  });
  function outputPreference(value){
    manual=value;
    storage.put("atelier_prompt_lang",value);
    updateOutput();
  }
  function updateOutput(){
    const next=["zh","en"].includes(manual)?manual:locale.startsWith("zh")?"zh":"en";
    $("outputAuto").setAttribute("aria-pressed",String(!manual));
    $("outputAuto").classList.toggle("active",!manual);
    if(s.lang!==next){s.lang=next;updatePreview4(true);persist()}
    $("outputAuto").hidden=$("outputLabel").hidden=s.targetPlatform==="mj"&&s.mode!=="meta";
  }
  async function setLang(lang){
    if(!languages.includes(lang))lang="en";
    const id=++revision;
    try{if(!packs[lang])await pack(lang)}
    catch{
      if(id!==revision)return;
      $("uiLocale").value=locale;
      $("languageIssue").hidden=false;
      return false;
    }
    if(id!==revision)return;
    observer.disconnect();
    locale=lang;
    indexCatalog();
    storage.put("atelier_ui_lang",lang);
    document.documentElement.lang=lang;
    document.title=t("次元工坊 v5.0.0 · 三端工作台");
    $("uiLocale").value=lang;
    $("languageIssue").hidden=true;
    updateOutput();
    renderStyleChoices();
    if($("gallerySearch").value || (ATELIER.mode==="lite" && $("galleryGrid").childElementCount))renderGallery();
    for(const n of document.querySelectorAll(".replay-language"))n.hidden=lang==="zh-CN";
    walk(document.body);
    startObserver();
    document.dispatchEvent(new CustomEvent("atelier:locale",{detail:lang}));
    return true;
  }
  function start(){
    for(const id of ["d05-dialog","rq10-dialog","rq10c-dialog"]){
      const note=el("p","历史原词回放保留原语言。","muted replay-language");
      note.hidden=true;
      $(id).prepend(note);
    }
    $("uiLocale").onchange=e=>setLang(e.target.value);
    $("outputAuto").onclick=()=>outputPreference(null);
    return setLang(initial);
  }
  return {alert:msg=>window.alert(display(msg)), confirm:msg=>window.confirm(display(msg)), prompt:(msg,value)=>window.prompt(display(msg),value??""),getLang,setLang,t,tStyleName,tCategory,tRoleName,tPoolLabel,tTraitLabel,start,outputPreference,display,detect};
})();
Object.assign(window,{
  AtelierI18n,
  getLang:AtelierI18n.getLang,setLang:AtelierI18n.setLang,t:AtelierI18n.t,
  tRoleName:AtelierI18n.tRoleName,tStyleName:AtelierI18n.tStyleName,
  tCategory:AtelierI18n.tCategory,tPoolLabel:AtelierI18n.tPoolLabel,tTraitLabel:AtelierI18n.tTraitLabel
});

