import { encodeCover } from "./covers.mjs";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { at, catalog, indexFile, json, write, report, verify } from "./project.mjs";

const styles = catalog(),
  assets = json(indexFile);
const ids = styles.map((s) => s.id).sort((a, b) => b.length - a.length);
const jobs = new Map();
for (const group of ["covers", "gallery"]) {
  const dir = at("incoming/" + group);
  fs.mkdirSync(dir, { recursive: true });
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || entry.name.startsWith(".")) continue;
    const { name, ext } = path.parse(entry.name);
    if (!/^\.(png|jpe?g|webp)$/i.test(ext)) throw Error("不支持的图片格式 " + entry.name);
    const cover = group === "covers";
    const id = ids.find((x) => (cover ? name === x : name.startsWith(x + "_")));
    const title =
      id &&
      name
        .slice(id.length + 1)
        .normalize("NFC")
        .trim();
    if (!id || (!cover && (!title || /参考/.test(title))))
      throw Error("请确认原创素材与命名 " + entry.name);
    const hash = createHash("sha256")
      .update(id + "\n" + title)
      .digest("hex")
      .slice(0, 20);
    const key = "oc_" + hash;
    const file = "assets/" + group + "/" + id + (cover ? "" : "_" + hash) + ".webp";
    if (jobs.has(file)) throw Error("同一目标存在多份输入 " + entry.name);
    jobs.set(file, path.join(dir, entry.name));
    if (cover) assets.covers[id] = file;
    else {
      const record = { id: key, style: id, title, kind: "作者实测生成图", file };
      const i = assets.gallery.findIndex((g) => g.id === key);
      if (i < 0) assets.gallery.push(record);
      else assets.gallery[i] = record;
    }
  }
}
if (jobs.size) {
  const require = createRequire(import.meta.url);
  // Prefer the project dependency. Some portable Node distributions include sharp.
  let modulePath;
  try {
    modulePath = require.resolve("sharp");
  } catch {
    try {
      modulePath = createRequire(process.execPath).resolve("sharp");
    } catch {
      throw Error("转换图片需要 sharp，请在项目根目录运行 npm install。");
    }
  }
  const sharp = require(modulePath);
  // Decode the entire batch before changing any published file.
  for (const [file, input] of jobs) {
    const bytes = file.startsWith("assets/covers/") ? await encodeCover(input) : await sharp(input, { limitInputPixels: 64000000 })
      .rotate()
      .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 90, effort: 5, smartSubsample: true })
      .toBuffer();
    jobs.set(file, bytes);
  }
  for (const [file, bytes] of jobs) write(file, bytes);
}
await verify(styles, assets, json("src/data/roles.official.json"));
write(indexFile, JSON.stringify(assets, null, 2) + "\n");
write("REPLACEMENT_TODO.md", report(styles, assets));
console.log("已处理 " + jobs.size + " 份图片，原图保留在 incoming。");
