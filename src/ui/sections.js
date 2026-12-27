// A browsing filter is transient. It never changes the selected style or a saved preset.
const sectionBrowser = (() => {
  const root = $("browseSections");
  const rail = $("sectionRail");
  const zones = $("zones42");
  const groups = ATELIER.sections.map(({ name, ids }) => ({ name, ids: new Set(ids) }));
  let active = null;

  function choose(group) {
    styleLibrary.reset();
    active = group;
    zones.dataset.zone = "director";
    $("styleSearch").value = "";
    $("styleCategory").selectedIndex = 0;
    renderStyleChoices();
    $("styles").scrollTop = 0;
  }

  function arrows() {
    $("sectionPrev").disabled = rail.scrollLeft < 2;
    $("sectionNext").disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
  }
  rail.addEventListener("scroll", arrows, { passive: true });
  new ResizeObserver(arrows).observe(rail);
  for (const [id, direction] of [["sectionPrev", -1], ["sectionNext", 1]]) {
    $(id).onclick = () => rail.scrollBy({
      left: direction * (rail.firstElementChild.offsetWidth + 10),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }
  $("allDirectors").onclick = () => choose(null);

  for (const group of groups) {
    const card = el("button", null, "section-card");
    const grid = el("span", null, "section-mosaic");
    grid.setAttribute("aria-hidden", "true");
    card.append(grid, el("span", null, "section-title"));
    card.onclick = () => choose(group);
    rail.append(card);
  }

  function update() {
    styleLibrary.update();
    root.hidden = !!styleLibrary.ids || zones.dataset.zone === "kit";
    if (root.hidden) return;
    $("sectionPrev").ariaLabel = t("上一组分区");
    $("sectionNext").ariaLabel = t("下一组分区");
    const directors = new Set(s.styles.filter(st => zone42(st) === "director").map(st => st.id));
    $("allDirectors").textContent = t("全部 {n} 套", { n: directors.size });
    $("allDirectors").setAttribute("aria-pressed", !active && zones.dataset.zone === "director");
    groups.forEach((group, i) => {
      const card = rail.children[i];
      const ids = [...group.ids].filter(id => directors.has(id));
      card.disabled = !ids.length;
      card.setAttribute("aria-pressed", active === group);
      card.lastChild.textContent = t(group.name) + " · " + ids.length;
      const grid = card.firstChild;
      const files = ATELIER.mode === "lite" || $("textCards").checked ? [] :
        ids.map(id => assets.covers[id]).filter(Boolean).slice(0, 4);
      if (grid.dataset.files === files.join()) return;
      grid.dataset.files = files.join();
      grid.replaceChildren(...files.map(file => {
        const img = el("img");
        img.alt = "";
        img.decoding = "async";
        img.src = paths[file];
        return img;
      }));
    });
    arrows();
  }

  return {
    update,
    reset() { active = null; styleLibrary.reset(); },
    matches(st) { return !active || active.ids.has(st.id); },
  };
})();
