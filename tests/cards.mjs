import assert from "node:assert/strict";

export async function checkCards(page, context, withImages = true) {
  const issues = await page.evaluate(withImages => {
    const cards = [...document.querySelectorAll("#styles .choice")];
    const issues = [];
    const bad = (id, problem) => issues.push(id + " " + problem);
    if (cards.length !== styles0.length) bad("catalog", cards.length);
    if (cards.at(-1)?.dataset.styleId !== "custom") bad("custom", "last");
    if (cards.at(-1)?.querySelector(".sub")?.textContent !== t("让您的模型自由发挥！")) bad("custom", "subtitle");
    let covers = 0;
    for (const card of cards) {
      const id = card.dataset.styleId, st = s.styles.find(x => x.id === id);
      const frame = card.querySelector(".type-card");
      if (!frame) { bad(id,"frame"); continue; }
      const title = frame.querySelector("strong"), group = frame.querySelector("small");
      if (title.textContent !== tStyleName(st) || group.textContent !== tCategory(styleCategory(st)))
        bad(id,"locale");
      const rect = frame.getBoundingClientRect();
      if (!rect.width || Math.abs(rect.width * 1.5 - rect.height) > 1) bad(id,"ratio");
      for (const text of [title,group]) {
        const box = text.getBoundingClientRect();
        if (!box.height || text.scrollWidth > text.clientWidth + 1 ||
            box.top < rect.top || box.bottom > rect.bottom) bad(id, "overflow");
      }
      const badge = card.querySelector(".badge42");
      if (badge && badge.getBoundingClientRect().bottom > title.getBoundingClientRect().top)
        bad(id, "badge");
      const img = frame.querySelector("img");
      if (!withImages || !assets.covers[id]) {
        if (img) bad(id,"unexpected preview");
        continue;
      }
      const eager = covers++ < 9;
      if (!img || img.loading !== (eager ? "eager" : "lazy") || img.decoding !== "async" ||
          img.getAttribute("fetchpriority") !== (eager ? "high" : "auto")) bad(id,"priority");
    }
    if (withImages && covers !== styles0.length) bad("covers",covers);
    return issues;
  }, withImages);
  assert.deepEqual(issues, [], context + " " + issues.slice(0, 8).join(", "));
}

export async function checkSections(page) {
  await page.evaluate(() => {
    const cards = [...$("sectionRail").children];
    const ids = () => [...$("styles").querySelectorAll(".choice")].map(b => b.dataset.styleId);
    const zone = key => $("zones42").querySelector('[data-zone="' + key + '"]').click();
    const check = (ok, message) => { if (!ok) throw Error("Sections: " + message); };
    check(cards.length === 8, "count");
    const directors = styles0.filter(st => zone42(st) === "director").length;
    const seen = new Set();
    for (const [i, card] of cards.entries()) {
      const group = ATELIER.sections[i];
      check(card.textContent === t(group.name) + " · " + group.ids.length, group.name);
      const label = card.lastChild.getBoundingClientRect(), box = card.getBoundingClientRect();
      check(label.height && label.top >= box.top && label.bottom <= box.bottom &&
        label.left >= box.left && label.right <= box.right, "label overflow " + group.name);
      check(card.querySelectorAll("img").length === (ATELIER.mode === "lite" ? 0 : 4), "mosaic");
      card.click();
      const actual = ids();
      check(actual.length === group.ids.length, "filter " + group.name);
      for (const id of actual) {
        check(!seen.has(id) && group.ids.includes(id), "membership " + id);
        seen.add(id);
      }
    }
    check(seen.size === directors, "coverage");
    $("allDirectors").click();
    check(ids().length === directors, "reset");
    check(ids().at(-1) === "custom", "freeform last");
    cards[0].click();
    $("styleSearch").value = "Subculture Sweet-Goth Illustration";
    $("styleSearch").dispatchEvent(new Event("input"));
    check(ids().join() === "ligne", "global search");
    $("styleSearch").value = "";
    zone("kit");
    check($("browseSections").hidden && ids().length === 8, "kit isolation");
    zone("all");
    check(!$("browseSections").hidden && ids().length === styles0.length, "restore");
  });
}
