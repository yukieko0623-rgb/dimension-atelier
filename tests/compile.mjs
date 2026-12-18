// Runs in a disposable page. The v4.2.1 baseline uses the same seed for each style.
export function compileAll() {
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
    if (details) {
      const nano=outputs[3];
      if(nano.negative || !nano.positive.includes(style.e) || /\b(no|not|never|without|avoid)\b/i.test(nano.positive))
        throw Error("Expected positive English DNA for "+style.id);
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


