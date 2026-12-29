// Run at the end of each edition's checks, in its disposable browser profile.
export async function checkRestoreBuiltins(page) {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.evaluate(async () => {
    const check = (ok, label) => { if (!ok) throw Error("Restore: " + label); };
    const button = $("restoreBuiltins");
    const counts = () => $("builtinCounts").textContent;
    const result = () => $("builtinStatus").textContent;
    const snapshot = state => JSON.stringify(state, storeValue4);
    const deleted = ["pop", "story", "gothic", "harajuku_decora_pop_cel"];
    s.styles = s.styles.filter(st => !deleted.includes(st.id));
    s.roles = s.roles.filter(r => r.id !== "flatwhite");
    const edited = s.styles.find(st => st.id === "reality");
    Object.assign(edited, { name: "My style", z: "edited style", img: ATELIER.avatars.fina });
    // A same-name user entry cannot stand in for an absent official ID.
    const original = styles0.find(st => st.id === "story");
    for (let i = 0; i < 7; i++)
      s.styles.push({ ...clone(original), id: "mine-" + i, z: "custom " + i });
    Object.assign(s.roles.find(r => r.id === "fina"), { name: "Edited", descriptionEn: "" });
    s.roles.push({ ...clone(roles0.find(r => r.id === "customrole")),
      id: "mine", name: "馥芮白", img: ATELIER.avatars.mido, descriptionEn: "Custom" });
    s.extra = "my notes";
    s.pools.scene[0].z = "my scene";
    s.favorites.push({ label: "keep", date: 123 });
    s.history.push({ label: "keep", date: 456 });
    tab("settings");
    for (const lang of ["en", "ja", "ko", "zh-TW", "zh-CN"]) {
      await setLang(lang);
      check(button.textContent === t("补齐内置画风和角色"), lang + " button");
      check(counts().includes(`${styles0.length - deleted.length}/${styles0.length}`) && counts().includes("8/9"), lang + " counts");
      check(document.documentElement.scrollWidth <= innerWidth, lang + " overflow");
    }
    flushPersist();
    const before = snapshot(s), disk = localStorage.getItem(key);
    const save = Storage.prototype.setItem;
    try {
      Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
      button.click();
      check(result().includes("未能保存") && snapshot(s) === before && localStorage.getItem(key) === disk, "quota");
      unreadableState = true;
      button.click();
      check(result().includes("原始存档") && snapshot(s) === before, "unreadable");
    } finally {
      Storage.prototype.setItem = save;
      unreadableState = false;
    }
    button.click();
    check(result() === "已补回 4 套画风、1 位角色。", result());
    check(counts().includes(`${styles0.length}/${styles0.length}`) && counts().includes("9/9"), "catalog counts");
    check(snapshot({ ...s, styles: s.styles.slice(0, -4), roles: s.roles.slice(0, -1) }) === before, "existing data");
    check(s.styles.length === styles0.length + 7 && s.styles.find(st => st.id === "story") !== original, "independent copies");
    check($("zones42").querySelector('[data-zone="all"] span').textContent === String(styles0.length + 7), "style picker");
    check($("roles").querySelector('[data-role-id="flatwhite"] img')?.src === ATELIER.avatars.flatwhite, "portrait");
    const saved = snapshot(s);
    check(localStorage.getItem(key) === saved, "immediate save");
    button.click();
    check(result().includes("已齐全") && snapshot(s) === saved && localStorage.getItem(key) === saved, "idempotency");
  });
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await page.evaluate(() => {
    tab("settings");
    const white = s.roles.find(r => r.id === "flatwhite");
    if (s.styles.length !== styles0.length + 7 || missingBuiltins().styles.length || missingBuiltins().roles.length ||
        s.styles.find(st => st.id === "reality").name !== "My style" ||
        s.styles.find(st => st.id === "mine-6").z !== "custom 6" ||
        s.roles.find(r => r.id === "mine").img !== ATELIER.avatars.mido ||
        s.roles.find(r => r.id === "fina").descriptionEn !== "" ||
        white.references30.sheet !== (paths["assets/roles/flatwhite.webp"] || ""))
      throw Error("Restore: reload");
  });
  console.log("Restore ✓ 217 + 4 built-ins + 7 custom · 9 roles · 5 locales · quota · repeat · reload");
}
