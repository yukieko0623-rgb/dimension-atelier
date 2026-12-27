// Style IDs stay separate from saved prompt records and their backups.
const styleLibrary = (() => {
  const favorites = $("favoriteStyles");
  const recent = $("recentStyles");
  const only = $("favoritesOnly");
  const notice = $("libraryNotice");
  const prefix = "DA-FAV:";
  let active;

  function read(key) {
    try {
      const ids = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(ids)) return [...new Set(ids)];
    } catch {}
    return [];
  }

  const lists = {
    favorites: read("atelier_favorites"),
    recent: read("atelier_recent").slice(0, 8),
  };

  function save(key, ids) {
    lists[key] = ids;
    try {
      localStorage.setItem("atelier_" + key, JSON.stringify(ids));
    } catch {
      notice.textContent = t("存储不可用，改动仅本页有效。");
    }
    if (active === key) renderStyleChoices();
    else update();
  }

  function valid(ids) {
    const known = new Set(s.styles.map(st => st.id));
    return [...new Set(ids.filter(id => known.has(id)))];
  }

  function update() {
    const count = valid(lists.favorites).length;
    favorites.textContent = "★ " + t("我的收藏") + " (" + count + ")";
    recent.textContent = t("最近使用");
    favorites.ariaPressed = active === "favorites";
    recent.ariaPressed = active === "recent";
    $("favoriteActions").hidden = active !== "favorites";
    $("exportFavorites").disabled = only.disabled = !count;
    if (!count) only.checked = false;
    $("drawStyle").classList.toggle("limited", only.checked);
    $("drawStyle").title = t(only.checked ? "仅在收藏夹内随机抽卡" : "画风盲盒");
  }

  function choose(key) {
    const next = active === key ? null : key;
    sectionBrowser.reset();
    active = next;
    $("zones42").dataset.zone = "all";
    $("styleSearch").value = "";
    $("styleCategory").selectedIndex = 0;
    renderStyleChoices();
    $("styles").scrollTop = 0;
  }

  document.addEventListener("atelier:locale", () => { notice.textContent = ""; });
  favorites.onclick = () => choose("favorites");
  recent.onclick = () => choose("recent");
  only.onchange = update;
  $("exportFavorites").onclick = async () => {
    const code = prefix + valid(lists.favorites).join();
    if (await copyText(code)) notice.textContent = t("已复制收藏码");
    else AtelierI18n.prompt("导出收藏码", code);
  };
  $("importFavorites").onclick = () => {
    const code = AtelierI18n.prompt("请粘贴收藏码")?.trim();
    if (!code) return;
    const ids = code.startsWith(prefix) ? valid(code.slice(prefix.length).split(",").map(x => x.trim())) : [];
    notice.textContent = t(ids.length ? "已合并收藏" : "收藏码无效");
    if (ids.length) save("favorites", valid([...lists.favorites, ...ids]));
  };

  function star(st) {
    const button = el("button", null, "style-star");
    button.ariaLabel = t("收藏画风") + " · " + tStyleName(st);
    button.ariaPressed = lists.favorites.includes(st.id);
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l3 6.4 7 1-5 5 .9 7-5.9-3.3-6.2 3.3 1.2-7-5-5 7-1Z"/></svg>';
    button.onclick = event => {
      event.stopPropagation();
      notice.textContent = "";
      const ids = lists.favorites;
      const add = !ids.includes(st.id);
      button.ariaPressed = add;
      save("favorites", add ? [...ids, st.id] : ids.filter(id => id !== st.id));
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
        button.animate({ transform: ["scale(.85)", "scale(1.18)", "scale(1)"] }, 240);
    };
    return button;
  }

  return {
    star, update,
    clear() {
      sectionBrowser.reset();
      save("favorites", []);
      save("recent", []);
    },
    reset() { active = null; notice.textContent = ""; },
    get ids() { return lists[active]; },
    empty() {
      if (active && !valid(lists[active]).length)
        return t(active === "favorites" ? "点按画风左下角的星星即可收藏。" : "复制提示词后，画风会出现在这里。");
      return t("没有匹配的画风");
    },
    pool() {
      if (!only.checked) return s.styles;
      const saved = s.styles.filter(st => lists.favorites.includes(st.id));
      return saved.length ? saved : s.styles;
    },
    remember(id) {
      if (s.styles.some(st => st.id === id))
        save("recent", [id, ...lists.recent.filter(x => x !== id)].slice(0, 8));
    },
  };
})();

async function copyStylePrompt(text, id = s.style) {
  const copied = await copyText(text);
  if (copied) styleLibrary.remember(id);
  return copied;
}
