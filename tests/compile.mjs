// Runs in a disposable page. The v4.2.1 baseline uses the same seed for each style.
export function compileAll(frozen = {}) {
  const prohibited = /\b(no|not|zero|never|without|avoid\w*|omit\w*|none|neither|nor|negative|cannot|exclude\w*|remove\w*|forbid\w*)\b|n['’]t\b|不|无|勿|非|没|禁止|避免|拒绝|去除|移除|负面/i;
  const checkNano = (result,id) => {
    if (!result.positive.trim() || result.negative || prohibited.test(result.positive))
      throw Error("Expected positive-only Nano output for "+id);
  };
  const previous=s;
  s=clone(previous);
  const random = Math.random;
  try {
  const base = {values:clone(s.values)};
  const results = {};
  for (const style of s.styles) {
    // Isolate additions from the aspect ratio and layout left by legacy presets.
    const details = ATELIER.directorDetails[style.id];
    if (details) s = clone(previous);
    let seed = 23;
    Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    s.style = style.id;
    s.selected = ["mido"];
    s.values = clone(base.values);
    s.locks = {outfit:true};
    s.values.outfit = "经典原设服装";
    setMode221("guided");
    normalize();
    specialPreset();
    normalize();
    const ir = arbitrateAndBuildIR(resolveContext(s));
    const outputs = [
      compileGPT(ir,"zh"), compileGPT(ir,"en"),
      compileNanoBanana(ir,"zh"), compileNanoBanana(ir,"en"), compileMJ(ir)
    ];
    if (!outputs[4].includes(" --v 9 --raw")) throw Error("Expected MJ V9 for "+style.id);
    for (const result of outputs.slice(2,4)) checkNano(result,style.id);
    if (style.id === "harajuku_decora_pop_cel") {
      if (ir.version !== 1 || !nanoExcluded("别画水印") || !nanoExcluded("小别针，别画文字"))
        throw Error("PromptIR version or exclusion screening changed");
      for (const result of outputs.slice(0, 4)) {
        if (result.negative || nanoExcluded(result.positive) || /馥芮白|Flat White/i.test(result.positive))
          throw Error("Expected positive, cast-independent pop-cel content");
      }
      if (nanoExcluded(outputs[4]) || /Flat White/i.test(outputs[4]) ||
          !outputs[0].positive.includes("硬边单层冷灰紫") || !outputs[0].positive.includes("问号气泡"))
        throw Error("Pop-cel design or MJ parameters");
    }
    if (details?.mjVersion === 9) {
      const zh = outputs[0].positive;
      const sections = ["画风与视觉语言","主体与穿搭","场景、动作与镜头","光影与色温控制","画风红线"];
      if (!zh.startsWith("本次独立创作") ||
          zh.match(/^【.+】$/gm)?.join("") !== sections.map(x => "【"+x+"】").join(""))
        throw Error("ChatGPT structure: "+style.id);
      if (outputs.slice(2,4).some(result => nanoExcluded(result.positive)))
        throw Error("Nano exclusion: "+style.id);
      for (const mode of ["transfer","meta"]) {
        const mj = compileMJ(arbitrateAndBuildIR(resolveContext({...s,mode})));
        if (!mj.includes(" --v 9")) throw Error("MJ V9 "+mode+": "+style.id);
      }
    }
    // Preserve the pre-screening snapshots as well as checking the public compiler below.
    if (frozen[style.id]) {
      const original = [outputs[0],outputs[1],composeNanoBanana(ir,"zh"),composeNanoBanana(ir,"en"),outputs[4]];
      if (AtelierD05.sha(JSON.stringify(original))!==frozen[style.id])
        throw Error("Unexpected change before Nano screening: "+style.id);
    }
    if (details) {
      if(!outputs[3].positive.includes(style.e))
        throw Error("Expected positive English DNA for "+style.id);
      if (style.ratio) {
        if(!outputs[2].positive.includes(style.z)||!outputs[0].positive.includes(style.z.replace(/。$/,""))||
           !outputs[1].positive.includes(style.e.replace(/[.]$/,""))||!outputs[4].includes("--ar 2:3"))
          throw Error("New style DNA or aspect ratio missing: "+style.id);
        for (const lang of ["zh","en"]) {
          const edited=compileNanoBanana({...ir,extra:"soft glow, avoid grain, no lettering, without text, 禁止水印，不要模糊"},lang);
          checkNano(edited,style.id);
          if(!/soft glow/i.test(edited.positive)||/水印|lettering|模糊/i.test(edited.positive))
            throw Error("Nano note filtering: "+style.id);
        }
      }
      if (!outputs[4].startsWith(details.mj)) throw Error("MJ keywords missing for "+style.id);
      s.values.outfit = "现代休闲装";
      const mj = () => compileMJ(arbitrateAndBuildIR(resolveContext(s)));
      if (!mj().startsWith(details.mj)) throw Error("MJ wardrobe override lost style "+style.id);
      s.styles.find(x=>x.id===style.id).e = "Custom brushwork";
      if (!mj().startsWith("Custom brushwork")) throw Error("Edited style ignored "+style.id);
    }
    results[style.id] = AtelierD05.sha(JSON.stringify(outputs));
  }
  return results;
  } finally { Math.random=random; s=previous; }
}


