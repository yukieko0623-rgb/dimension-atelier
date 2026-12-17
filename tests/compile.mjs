// Runs in a disposable page. The v4.2.1 baseline uses the same seed for each style.
export function compileAll() {
  const previous=s;
  s=clone(previous);
  const random = Math.random;
  try {
  const base = {values:clone(s.values)};
  const results = {};
  for (const style of s.styles) {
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
    results[style.id] = AtelierD05.sha(JSON.stringify([
      compileGPT(ir,"zh"), compileGPT(ir,"en"),
      compileNanoBanana(ir,"zh"), compileNanoBanana(ir,"en"), compileMJ(ir)
    ]));
  }
  return results;
  } finally { Math.random=random; s=previous; }
}


