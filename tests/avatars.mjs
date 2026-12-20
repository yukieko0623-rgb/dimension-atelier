import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { at, json } from "../scripts/project.mjs";

export const ids = json("src/data/roles.official.json").filter(r => r.id !== "customrole").map(r => r.id);
assert.equal(ids.length, 8);
let baseline;

export async function checkAvatars(page) {
  const sources = await page.evaluate(async ids => {
    if ($("roles").querySelector(".initial")) throw Error("Unexpected initial badge");
    const images = [...$("roles").querySelectorAll("img")];
    await Promise.all(images.map(img => img.decode()));
    if (images.some(img => !img.complete || !img.naturalWidth)) throw Error("Broken role image");
    return ids.map(id => {
      const img = $("roles").querySelector('[data-role-id="'+id+'"] img');
      const role = s.roles.find(r => r.id === id);
      if (!img || img.naturalWidth !== 96 || img.naturalHeight !== 96 ||
          !img.getBoundingClientRect().width || img.alt !== tRoleName(role) ||
          !img.src.startsWith("data:image/webp;base64,") || img.src !== ATELIER.avatars[id])
        throw Error("Invalid avatar: " + id);
      return img.src;
    });
  },ids);
  const hashes = sources.map(src => createHash("sha256").update(Buffer.from(src.split(",")[1],"base64")).digest("hex"));
  assert.equal(new Set(hashes).size,8);
  baseline ??= hashes;
  assert.deepEqual(hashes,baseline,"Portrait bytes differ between editions");
}

// Use disposable browser storage. The old format mixed arbitrary img data with
// symbolic sheet keys, absent values, and paths from other editions.
export async function checkLegacyAvatars(page) {
  await checkAvatars(page);
  const mode = await page.evaluate(ids => {
    flushPersist();
    const state = JSON.parse(JSON.stringify(fresh(), storeValue4));
    const faces = ATELIER.avatars;
    const old = {
      mido: faces.lilo, elumi: faces.koran, lisette: "assets/roles/lisette.webp",
      leona: "atelier:sheet:leona", koran: "", flotte: null, fina: "assets/roles/retired.webp",
    };
    for (const role of state.roles) {
      if (!ids.includes(role.id)) continue;
      role.img = old[role.id];
      role.references30 = { sheet: role.id === "fina" ? "assets/roles/missing.webp" : "" };
    }
    const custom = state.roles.find(r => r.id === "customrole");
    custom.img = faces.elumi;
    state.roles.push({...custom,id:"myRole",name:"My character",img:faces.mido});
    state.extra = "keep my notes";
    localStorage.setItem(key,JSON.stringify(state));
    return ATELIER.mode;
  },ids);
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await checkAvatars(page);
  await page.evaluate(async ids => {
    const faces = ATELIER.avatars;
    if (s.extra !== "keep my notes" || s.roles.find(r => r.id === "mido").img !== faces.lilo)
      throw Error("Stored data changed");
    for (const [id,src] of [["customrole",faces.elumi],["myRole",faces.mido]]) {
      if ($("roles").querySelector('[data-role-id="'+id+'"] img')?.src !== src)
        throw Error("Lost custom image "+id);
    }
    tab("characters30");
    for (const id of ids) {
      const image = $("roleRecords").querySelector('[data-role-id="'+id+'"] img');
      await image.decode();
      if (image.src !== faces[id]) throw Error("Role list "+id);
      $("charTarget30").value = id;
      $("charLoad30").click();
      const sheet = $("charImg30sheet");
      const expected = paths["assets/roles/"+id+".webp"];
      if (ATELIER.mode === "lite") {
        if (!sheet.hidden || sheet.hasAttribute("src")) throw Error("Lite leaked a sheet");
      } else {
        sheet.loading = "eager";
        await sheet.decode();
        if (sheet.hidden || sheet.naturalWidth < 2400 || sheet.naturalHeight < 1500 ||
            sheet.getAttribute("src") !== expected || roleReference4(s.roles.find(r => r.id === id)) !== expected)
          throw Error("Sheet preview "+id);
      }
    }
  },ids);
  if (mode !== "lite") {
    const pending = page.waitForEvent("download",{timeout:10000});
    await page.evaluate(() => $("charImg30sheet").parentElement.querySelector("button:last-child").click());
    const download = await pending;
    assert(fs.readFileSync(await download.path()).equals(
      fs.readFileSync(at("assets/roles/"+ids.at(-1)+".webp"))),mode+" reference download");
  }

  // A real upload overrides the built-in portrait and survives a reload.
  await page.evaluate(() => edit("role","koran"));
  await page.setInputFiles('#roleEditor input[type=file]',at("assets/covers/story.webp"));
  await page.waitForFunction(() => $("roleEditor").querySelector(".preview").src.startsWith("data:image/jpeg"));
  await page.evaluate(() => { $("roleEditor").querySelector("button.primary").click(); flushPersist(); });
  await page.reload();
  await page.evaluate(() => window.atelierReady);
  await page.evaluate(async () => {
    const img = $("roles").querySelector('[data-role-id="koran"] img');
    await img.decode();
    const role = s.roles.find(r => r.id === "koran");
    if (img.src !== role.img || !img.src.startsWith("data:image/jpeg")) throw Error("Missing custom upload");
    if (ATELIER.mode !== "lite" && role.references30.sheet !== paths["assets/roles/koran.webp"])
      throw Error("Upload replaced HD sheet");
    role.img = "data:image/webp;base64,AAAA";
    render();
  });
  await page.waitForFunction(() =>
    $("roles").querySelector('[data-role-id="koran"] img')?.src === ATELIER.avatars.koran);
  await checkAvatars(page);
  console.log(mode,"✓ clean + legacy · 8 identical avatars · 0 badges / broken images · custom upload · reference isolation");
}
