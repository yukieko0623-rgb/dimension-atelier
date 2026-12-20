import assert from "node:assert/strict";
import { json } from "../scripts/project.mjs";
import { checkCards } from "./cards.mjs";

const ids = json("src/data/roles.official.json").filter(r => r.id !== "customrole").map(r => r.id);
const retained = ["reality", "pop", "story", "gothic"];
assert.equal(ids.length, 8);

async function checkAvatars(page) {
  const roles = await page.evaluate(async () => {
    const result = [];
    for (const box of document.querySelectorAll("#roles .face4")) {
      const id = box.dataset.roleId, img = box.querySelector("img");
      if (!img) throw Error("Missing avatar: " + id);
      await img.decode();
      const role = s.roles.find(r => r.id === id);
      if (!img.complete || img.naturalWidth !== 96 || img.naturalHeight !== 96 ||
          !img.getBoundingClientRect().width || img.alt !== tRoleName(role) ||
          !img.src.startsWith("data:image/webp;base64,") || img.src !== ATELIER.avatars[id])
        throw Error("Invalid avatar: " + id);
      result.push(id);
    }
    return result;
  });
  assert.deepEqual(roles, ids);
}

async function noStyleImages(page, label) {
  // Force off-screen lazy images to resolve too. Missing optional files must remove the node.
  await page.evaluate(() => document.querySelectorAll("#styles img").forEach(img => img.loading="eager"));
  await page.waitForFunction(() => !document.querySelector("#styles img"));
  await checkCards(page, label, false);
  await checkAvatars(page);
  assert.equal(await page.locator("#styles .type-card:visible").count(),163);
  assert.equal(await page.locator("#styles img:visible").count(),0);
  const issues = await page.evaluate(async () => {
    const images = [...document.images];
    await Promise.all(images.filter(img => img.hasAttribute("src")).map(async img => {
      img.loading = "eager";
      try { await img.decode(); } catch {}
    }));
    return [...document.images].filter(img =>
      (img.hasAttribute("src") || img.getClientRects().length) && (!img.complete || !img.naturalWidth)
    ).map(img => img.id || img.alt || img.className);
  });
  assert.deepEqual(issues, [], label + " broken images");
}

export async function checkLiteAssets(page) {
  await noStyleImages(page,"clean Lite");
  assert.deepEqual(await page.evaluate(() => {
    const { avatars, ...payload } = ATELIER;
    return [Object.keys(avatars), new Set(Object.values(avatars)).size, /data:image\//i.test(JSON.stringify(payload))];
  }), [ids,8,false]);
  for (const lang of ["en","ja","ko","zh-TW","zh-CN"]) {
    await page.evaluate(lang => setLang(lang),lang);
    await checkAvatars(page);
  }
  await page.evaluate(() => {
    $("roles").querySelector('[data-role-id="koran"] img').src = "data:image/webp;base64,AAAA";
  });
  await page.waitForFunction(() => $("roles").querySelector(".initial")?.textContent === "可");
  assert.equal(await page.locator("#roles .initial img").count(),0);

  // Reproduce the pre-patch mixed store: four inline portraits, four symbolic sheets,
  // and old image overrides in style and gallery records, without any user's data.
  const backup = await page.evaluate(retained => {
    const state = clone(s);
    state.extra = "legacy assets fixture";
    for (const role of state.roles) {
      if (role.id === "customrole") continue;
      const token = "atelier:sheet:" + role.id;
      role.img = ["koran","flotte","fina","lilo"].includes(role.id) ? token : ATELIER.avatars[role.id];
      role.references30.sheet = token;
    }
    for (const id of retained) {
      const style = state.styles.find(x => x.id === id);
      style.img = ATELIER.avatars.mido;
      style.images = [style.img, ATELIER.avatars.elumi];
      state.gallery.push({id:"old_"+id,style:id,title:id,img:style.img,kind:"history"});
    }
    return JSON.stringify(state);
  }, retained);
  page.on("dialog", dialog => dialog.accept());
  await page.setInputFiles("#importFile", {name:"legacy.json",mimeType:"application/json",buffer:Buffer.from(backup)});
  await page.waitForFunction(() => s.extra === "legacy assets fixture");
  await noStyleImages(page,"imported Lite");
  await page.evaluate(backup => {
    flushPersist();
    localStorage.setItem("dimension-atelier-v2",backup);
  },backup);
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await noStyleImages(page,"restored Lite");
  await page.evaluate(retained => {
    if (s.extra !== "legacy assets fixture") throw Error("Old state not loaded");
    for (const id of retained) {
      const style = s.styles.find(x => x.id === id);
      if (!style.img || styleCover(style) !== "./covers/"+id+".webp") throw Error("Cover override "+id);
    }
    tab("avatar30");
    if ($("avatar30").querySelector("img[src]")) throw Error("Avatar workshop");
    tab("characters30");
    $("charTarget30").value = "koran";
    $("charLoad30").click();
    if ($("charImages30").querySelector("img[src]")) throw Error("Invalid reference sheet");
    tab("library");
    edit("style","pop");
    if ($("styleRecords").querySelector("img[src]") || $("styleEditor").querySelector("img[src]"))
      throw Error("Style management preview");
    tab("gallery");
    if ($("galleryGrid").querySelector("img[src]")) throw Error("Gallery previews");
    for (const g of allGallery()) {
      if (gallerySrc(g)) throw Error("Unexpected gallery source "+g.id);
      if (!retained.includes(g.style)) continue;
      showImage(g);
      if (!$("bigImage").hidden || $("bigImage").hasAttribute("src") || !$("downloadImage").hidden)
        throw Error("Popup "+g.id);
      closeImage();
    }
    tab("studio");
  },retained);
  await noStyleImages(page,"Lite after workshop, editor and gallery");
  console.log("Lite ✓ 8 avatars × 5 locales · badge · 163 text cards · clean / import / restore · zero broken images");
}
