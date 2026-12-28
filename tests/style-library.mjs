// Use a disposable profile and a clipboard stub. Never read or write the user's clipboard.
export async function checkStyleLibrary(page) {
  await page.evaluate(async () => {
    const check = (value, message) => {
      if (!value) throw Error("Style library: " + message);
    };
    const ids = () => [...$("styles").querySelectorAll(".choice")].map(el => el.dataset.styleId);
    const star = id => $("styles").querySelector('[data-style-id="' + id + '"] .style-star');
    const id = "chibi_photo_overlay";
    const before = s.style;
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: async text => { copied = text; } },
    });
    $("zones42").querySelector('[data-zone="all"]').click();
    $("favoriteStyles").click();
    check(!ids().length && $("favoritesOnly").disabled && $("styles").textContent.trim(), "empty");
    $("favoriteStyles").click();
    star(id).click();
    check(s.style === before && star(id).ariaPressed === "true", "independent star");
    check($("favoriteStyles").textContent.endsWith("(1)"), "counter");
    $("favoriteStyles").click();
    check(ids().join() === id, "filter");
    $("favoritesOnly").click();
    for (const name of ["drawStyle", "bbDraw221", "drawStyle"]) {
      $(name).click();
      check(s.style === id, "single favorite " + name);
    }
    await $("exportFavorites").onclick();
    check(copied === "DA-FAV:" + id && !JSON.parse(localStorage.getItem("atelier_recent"))?.length, "export");
    window.prompt = () => "wrong:pop";
    $("importFavorites").click();
    check(ids().join() === id, "prefix");
    window.prompt = () => "DA-FAV:pop, pop,missing,__proto__,custom,soft_bloom_pastel_pov," + id;
    $("importFavorites").click();
    check(ids().join() === id + ",pop,custom,soft_bloom_pastel_pov", "validated union");
    star("custom").click();
    check(ids().join() === id + ",pop,soft_bloom_pastel_pov", "remove in place");
    star("soft_bloom_pastel_pov").click();
    $("drawStyle").click();
    check(s.style === "pop", "draw from two favorites");
    window.prompt = () => "DA-FAV:soft_bloom_pastel_pov";
    $("importFavorites").click();
    $("recentStyles").click();
    check(!ids().length && $("styles").textContent.trim(), "recent empty");
    const history = ["pop","reality","story","gothic","custom","summer","ligne","cyber",id,"custom"];
    for (const item of history) {
      s.style = item;
      await $("copy").onclick();
    }
    check(ids().join() === "custom," + id + ",cyber,ligne,summer,gothic,story,reality", "recent order");
    navigator.clipboard.writeText = async () => { throw Error("denied"); };
    document.execCommand = () => false;
    s.style = "pop";
    await $("copy").onclick();
    check(!ids().includes("pop"), "failed copy");
  });
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await page.evaluate(() => {
    $("favoriteStyles").click();
    const bloom = $("styles").querySelector('[data-style-id="soft_bloom_pastel_pov"] .style-star');
    if (!bloom || bloom.ariaPressed !== "true") throw Error("Soft-bloom favorite reload");
    bloom.click();
    if ($("styles").children.length !== 2 || !$("styles").querySelector('[data-style-id="chibi_photo_overlay"]'))
      throw Error("Favorites reload");
    $("favoritesOnly").click();
    $("styles").querySelector(".style-star").click();
    $("styles").querySelector(".style-star").click();
    if ($("favoritesOnly").checked || !$("favoritesOnly").disabled) throw Error("Empty draw fallback");
    $("recentStyles").click();
    if ($("styles").children.length !== 8 || $("styles").firstChild.dataset.styleId !== "custom")
      throw Error("Recent reload");
  });
  console.log("✓ Style favorites · code validation · blind draw · recent 8 · reload");
}
