import assert from "node:assert/strict";

export async function checkCards(page, context, withImages = true) {
  const issues = await page.evaluate(withImages => {
    const cards = [...document.querySelectorAll("#styles .choice")];
    const issues = [];
    const bad = (id, problem) => issues.push(id + " " + problem);
    if (cards.length !== 177) bad("catalog", cards.length);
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
    if (withImages && covers !== 81) bad("covers",covers);
    return issues;
  }, withImages);
  assert.deepEqual(issues, [], context + " " + issues.slice(0, 8).join(", "));
}
