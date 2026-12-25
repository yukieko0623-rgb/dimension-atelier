import "./sync-i18n.mjs";
import fs from "node:fs";
import { at, catalog, indexFile, json, read, report, verify } from "./project.mjs";

const styles = catalog(),
  assets = json(indexFile),
  roles = json("src/data/roles.official.json");
const used = await verify(styles, assets, roles);
const sections = json("src/data/sections.json");
const directors = new Set(styles.filter(st => st.zone === "director").map(st => st.id));
if (sections.length !== 8) throw Error("Expected eight director sections");
const uiPacks = ["zh-CN", "zh-TW", "en", "ja", "ko"].map(lang => [lang, json("src/i18n/ui/" + lang + ".json")]);
for (const { name, ids } of sections) {
  for (const id of ids) if (!directors.delete(id)) throw Error("Duplicate or invalid director: " + id);
  if (ids.filter(id => assets.covers[id]).length < 4) throw Error("Missing section covers: " + name);
  for (const [lang, ui] of uiPacks)
    if (!ui[name]) throw Error(lang + " section: " + name);
}
if (directors.size) throw Error("Unassigned directors: " + [...directors].join(", "));
const pools = json("src/data/pools.json");
const ids = new Set(styles.map((s) => s.id));
for (const id of Object.keys(pools.stylePools)) if (!ids.has(id)) throw Error("专属模块未绑定 " + id);
for (const s of styles) {
  if (s.img || s.cover || s.coverImg) throw Error("请通过素材索引绑定封面 " + s.id);
  if (!s.z || !s.e) throw Error("缺少画风描述 " + s.id);
  if (s.zone === "kit" && !(pools.stylePools[s.id] || s.stylePools)?.length)
    throw Error("缺少模块 " + s.id);
}
if (read("REPLACEMENT_TODO.md").replaceAll("\r\n", "\n") !== report(styles, assets))
  throw Error("清单已过期，请执行 node scripts/sync-assets.mjs");
for (const folder of ["assets", "src"]) {
  for (const f of fs.readdirSync(at(folder), { recursive: true, withFileTypes: true })) {
    if (f.isDirectory()) continue;
    const path =
      folder +
      "/" +
      f.parentPath.slice(at(folder).length).replaceAll("\\", "/").replace(/^\//, "") +
      "/" +
      f.name;
    const file = path.replace("//", "/");
    if (!f.isFile()) throw Error("不允许链接 " + file);
    if (folder === "assets") {
      if (!used.has(file)) throw Error("未登记素材 " + file);
    } else {
      const inspectText = (text) => {
        if (
          /data:image\/[^,]+;base64,[\w+/]{30}|\u7528\u6237\u53c2\u8003|references\/[^"]+\.(?:png|jpe?g|webp)|[a-z]:[\\/]+Users[\\/]+/i.test(
            text,
          )
        )
          throw Error("发现未清理内容 " + file);
      };
      const inspectValue = (k, v) => {
        if (k === "kind" && /\u7528\u6237\u53c2\u8003/.test(v)) throw Error("拒绝参考素材 " + file);
        if (
          typeof v === "string" &&
          /^(?:data:image\/|https?:\/\/.+\.(?:jpe?g|webp|png|gif)(?:$|[?#]))/i.test(v)
        )
          throw Error("外部或内嵌图片 " + file);
        return v;
      };
      if (file.startsWith("src/i18n/") && file.endsWith(".json")) {
        json(file, (k, v) => {
          inspectText(k);
          inspectText(v);
          inspectValue(k, v);
        });
      } else {
        const text = read(file);
        inspectText(text);
        if (file.endsWith(".json")) JSON.parse(text, inspectValue);
      }
    }
  }
}
for (const x of json("src/data/directors/rq10-data.json").images)
  if (!used.has(x.data)) throw Error(x.data);
console.log(
  "通过：" +
    styles.length +
    " 套画风，" +
    Object.keys(assets.covers).length +
    " 张封面，" +
    assets.gallery.length +
    " 张例图，" +
    used.size +
    " 份 WebP。参考图标记 0。",
);

await import("../tests/verify-browser.mjs");
