// Preview preferences and folder URLs are independent of character and prompt backups.
const coverCards = (() => {
  const key = "atelier_text_cards";
  const toggle = $("textCards");
  const mounted = new Map();
  const failed = new Set();
  const previews = new WeakMap();
  const lite = ATELIER.mode === "lite";
  try { toggle.checked = localStorage.getItem(key) === "1"; } catch {}
  toggle.addEventListener("change", () => {
    try { localStorage.setItem(key, toggle.checked ? "1" : "0"); } catch {}
    renderStyleChoices();
  });

  function typography(st) {
    const frame = el("span", null, "type-card");
    frame.dataset.original = "";
    const category = styleCategory(st);
    const hue = [...category].reduce((n, c) => (n * 31 + c.codePointAt(0)) % 139, 0);
    frame.style.setProperty("--hue", 224 + hue);
    const title = el("strong", tStyleName(st));
    frame.append(title, el("small", tCategory(category)));
    return frame;
  }

  function preview(st, src, eager) {
    const frame = typography(st);
    if (!src || toggle.checked || failed.has(src)) return frame;
    const prior = previews.get(st);
    const img = prior?.getAttribute("src") === src ? prior : el("img");
    img.alt = "";
    img.loading = eager ? "eager" : "lazy";
    img.decoding = "async";
    img.setAttribute("fetchpriority", eager ? "high" : "auto");
    if (img !== prior) {
      img.addEventListener("load", () => img.classList.add("ready"));
      img.addEventListener("error", () => {
        img.remove();
        if (src === st.img && src.startsWith("data:")) {
          failedUploads.set(st, src);
          renderStyleChoices();
        } else failed.add(src);
      });
      previews.set(st, img);
      img.src = src;
    }
    frame.append(img);
    return frame;
  }

  function release() {
    for (const url of mounted.values()) URL.revokeObjectURL(url);
    mounted.clear();
  }
  let count;
  function report() {
    if (count == null) return;
    $("coverStatus").textContent = count ? t("本次已挂载 {n} 张封面", {n: count}) : t("没有找到匹配的 WebP 封面");
  }
  if (lite) {
    $("coverTools").hidden = false;
    const picker = $("coverFolder");
    $("mountCovers").addEventListener("click", () => picker.click());
    picker.addEventListener("change", () => {
      if (!picker.files.length) return;
      const names = new Map(Object.entries(assets.covers).map(([id, file]) => [file.split("/").pop(), id]));
      const files = new Map();
      for (const file of picker.files) {
        const id = names.get(file.name);
        if (id) files.set(id, file);
      }
      count = files.size;
      report();
      picker.value = "";
      if (!count) return;
      release();
      failed.clear();
      for (const [id, file] of files) mounted.set(id, URL.createObjectURL(file));
      renderStyleChoices();
      if ($("styleRecords").childElementCount) renderLibrary();
    });
    window.addEventListener("pagehide", event => { if (!event.persisted) release(); });
    document.addEventListener("atelier:locale", report);
  }

  return {
    typography, preview, mounted,
    visible: src => !toggle.checked && !failed.has(src),
    local: src => lite && (Object.values(paths).includes(src) || [...mounted.values()].includes(src)),
  };
})();
