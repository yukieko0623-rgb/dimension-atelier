import { coverWidth, maxCoverBytes } from "./covers.mjs";
import sharp from "sharp";
import { createRequire } from "node:module";
import { brotliCompressSync, constants } from "node:zlib";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Script } from "node:vm";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const at = (name) => path.join(root, name);
export const read = (name) => fs.readFileSync(at(name), "utf8");
// Decode string dictionaries one token at a time, including across UTF-8 chunk boundaries.
function* localeTokens(file) {
  const fd = fs.openSync(file, "r");
  const chunk = Buffer.alloc(4096);
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let pending = "";
  try {
    for (;;) {
      const n = fs.readSync(fd, chunk, 0, chunk.length);
      pending += decoder.decode(chunk.subarray(0, n), { stream: n !== 0 });
      const token = /\s*([{}:,]|"(?:[^"\\]|\\.)*")/y;
      let start = 0, match;
      while ((match = token.exec(pending))) {
        yield match[1];
        start = token.lastIndex;
      }
      pending = pending.slice(start);
      if (!n) break;
    }
    if (pending.trim()) throw Error("Invalid locale token in " + file);
  } finally {
    fs.closeSync(fd);
  }
}

function readLocale(file, inspect) {
  const tokens = localeTokens(file);
  const next = () => tokens.next().value;
  function object() {
    const result = Object.create(null);
    let key = next();
    if (key === "}") return result;
    for (;;) {
      if (!key?.startsWith('"') || next() !== ":") throw Error("Invalid locale key in " + file);
      const name = JSON.parse(key);
      if (Object.hasOwn(result, name)) throw Error("Duplicate locale key " + name);
      const value = next();
      if (value === "{") result[name] = object();
      else {
        if (!value?.startsWith('"')) throw Error("Invalid locale label " + name);
        result[name] = JSON.parse(value);
      }
      inspect?.(name, typeof result[name] === "string" ? result[name] : "");
      const end = next();
      if (end === "}") return result;
      if (end !== ",") throw Error("Invalid locale separator in " + file);
      key = next();
    }
  }
  try {
    if (next() !== "{") throw Error("Expected locale map in " + file);
    const labels = object();
    if (next() !== undefined) throw Error("Trailing data in " + file);
    return labels;
  } finally {
    tokens.return();
  }
}

export const json = (name, inspect) => name.startsWith("src/i18n/")
  ? readLocale(at(name), inspect)
  : JSON.parse(read(name), inspect);
export function write(name, body) {
  fs.mkdirSync(path.dirname(at(name)), { recursive: true });
  fs.writeFileSync(at(name), body);
}
export const indexFile = "src/data/assets.json";
export function catalog() {
  const order = json("src/data/order.json");
  const styles = fs
    .readdirSync(at("src/data/styles"))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .flatMap((f) => json("src/data/styles/" + f));
  const ids = new Set();
  for (const st of styles) {
    if (
      typeof st.id !== "string" ||
      !/^[\w-]+$/.test(st.id) ||
      Object.hasOwn(Object.prototype, st.id) ||
      ids.has(st.id) ||
      !st.name ||
      !st.category ||
      !["kit", "director"].includes(st.zone)
    )
      throw Error("检查画风 ID、名称、分类或分区 " + st.id);
    ids.add(st.id);
  }
  if (new Set(order).size !== order.length || order.some((id) => !ids.has(id)))
    throw Error("显示顺序存在重复或未知画风");
  const rank = (id) => (order.includes(id) ? order.indexOf(id) : order.length);
  return styles.sort((a, b) => rank(a.id) - rank(b.id));
}
export function report(styles, assets) {
  const seen = new Set(assets.gallery.map((g) => g.style));
  const missing = styles.filter((s) => !assets.covers[s.id] || !seen.has(s.id));
  const count = (f) => styles.filter(f).length;
  return [
    "# 待补实测生成图清单",
    "",
    "由 node scripts/sync-assets.mjs 自动更新。只计入已归档图片，文字研究不计入例图。",
    "",
    "共 " +
      styles.length +
      " 套，封面与例图均已覆盖 " +
      (styles.length - missing.length) +
      " 套，待补 " +
      missing.length +
      " 套。",
    "已有封面 " +
      count((s) => assets.covers[s.id]) +
      " 套，缺封面 " +
      count((s) => !assets.covers[s.id]) +
      " 套。已有例图 " +
      count((s) => seen.has(s.id)) +
      " 套，缺例图 " +
      count((s) => !seen.has(s.id)) +
      " 套。",
    "",
    "| ID | 名称 | 分类 | 分区 | 待补 |",
    "|---|---|---|---|---|",
    ...missing
      .map((s) =>
        [
          s.id,
          s.name,
          s.category,
          s.zone === "kit" ? "精装版式区" : "自由导演区",
          [!assets.covers[s.id] && "封面", !seen.has(s.id) && "例图"].filter(Boolean).join("、"),
        ]
          .map((x) => x.replaceAll("|", "\\|"))
          .join(" | "),
      )
      .map((x) => "| " + x + " |"),
    "",
  ].join("\n");
}
export async function verify(styles, assets, official) {
  const ids = new Set(styles.map((s) => s.id)),
    used = new Set(),
    galleryIds = new Set();
  function check(file, group) {
    if (!new RegExp("^assets/" + group + "/[A-Za-z0-9_-]+\\.webp$").test(file))
      throw Error("无效路径 " + file);
    if (!fs.lstatSync(at(file)).isFile()) throw Error(file);
    const b = fs.readFileSync(at(file));
    if (
      b.toString("ascii", 0, 4) !== "RIFF" ||
      b.toString("ascii", 8, 12) !== "WEBP" ||
      b.readUInt32LE(4) + 8 !== b.length
    )
      throw Error(file);
    used.add(file);
  }
  for (const id of ids) if (!assets.covers[id]) throw Error("Missing cover: " + id);
  for (const [id, file] of Object.entries(assets.covers)) {
    if (!ids.has(id) || file !== "assets/covers/" + id + ".webp") throw Error(id);
    check(file, "covers");
    const { width, format } = await sharp(at(file)).metadata();
    const size = fs.statSync(at(file)).size;
    if (format !== "webp" || width !== coverWidth || size > maxCoverBytes)
      throw Error(file + " requires " + coverWidth + "px WebP up to " + maxCoverBytes + " bytes, got " + width + "px / " + size);
  }
  for (const g of assets.gallery) {
    if (
      !ids.has(g.style) ||
      !g.id ||
      galleryIds.has(g.id) ||
      !g.file.startsWith("assets/gallery/" + g.style + "_") ||
      !g.kind ||
      /参考|未确认/.test(g.kind)
    )
      throw Error("例图未通过检查 " + g.id);
    check(g.file, "gallery");
    galleryIds.add(g.id);
  }
  const roster = new Set(official.map((r) => r.id));
  if (roster.size !== official.length || !roster.has("customrole"))
    throw Error("角色 ID 重复或缺少自定义角色");
  for (const r of official) {
    if (r.id === "customrole" && !r.img) continue;
    if (r.img !== "assets/roles/" + r.id + ".webp" || r.references30?.sheet !== r.img)
      throw Error("请检查角色头像及三视图 " + r.id);
    check(r.img, "roles");
  }
  return used;
}
// Center X/Y and square crop side in original pixels, keyed by role.
const portraitCrops = {
  mido: [730,165,315], elumi: [300,237,330],
  lisette: [400,419,258], koran: [400,420,317],
  flotte: [400,435,240], fina: [396,428,263],
  leona: [400,479,235], lilo: [396,442,244],
  flatwhite: [567,207,414],
};

async function buildAvatars(official) {
  const avatars = {};
  for (const { id, img } of official) {
    if (id === "customrole") continue;
    const [x, y, side] = portraitCrops[id];
    const face = await sharp(at(img)).extract({
      left: Math.round(x - side / 2), top: Math.round(y - side / 2), width: side, height: side,
    }).resize(96, 96).webp({ quality: 82 }).toBuffer();
    avatars[id] = "data:image/webp;base64," + face.toString("base64");
  }
  return avatars;
}

export async function build(mode) {
  if (!["web", "extension", "full", "lite"].includes(mode)) throw Error("Unknown target " + mode);
  const offline = mode === "full" || mode === "lite";
  const dest = "dist/" + mode + "/";
  const styles = catalog(), assets = json(indexFile), official = json("src/data/roles.official.json");
  const used = await verify(styles, assets, official);
  const paths = {}, aliases = {}, first = new Map();
  for (const file of used) {
    if (mode === "lite") {
      if (file.startsWith("assets/covers/")) paths[file] = file.replace("assets/", "./");
      continue;
    }
    if (mode !== "full") {
      paths[file] = file;
      continue;
    }
    const value = "data:image/webp;base64," + fs.readFileSync(at(file)).toString("base64");
    if (first.has(value)) aliases[file] = first.get(value);
    else {
      first.set(value, file);
      paths[file] = value;
    }
  }
  const pkg = json("package.json");
  const data = {
    mode, styles, assets, official, paths, aliases, repository: pkg.repository,
    sections: json("src/data/sections.json"),
    directorDetails: json("src/data/director-details.json"),
    directors: Object.fromEntries(["d05-data", "rq10-data", "rq10c-data"].map(id =>
      [id, json("src/data/directors/" + id + ".json")])),
    notes: json("src/data/analysis.json"),
    compat: json("src/data/compatibility.json"),
    pools: json("src/data/pools.json"),
  };
  if (!offline) fs.rmSync(at(dest), { recursive: true, force: true });
  if (offline) data.locales = {};
  for (const lang of ["zh-CN","zh-TW","en","ja","ko"]) {
    if (offline) data.locales[lang] = {};
    for (const group of ["ui","catalog"]) {
      if (lang === "zh-CN" && group === "catalog") continue;
      const file = "i18n/" + group + "/" + lang + ".json";
      const pack = json("src/" + file);
      if (offline) data.locales[lang][group] = pack;
      else write(dest + file, JSON.stringify(pack));
    }
  }
  if (mode === "lite") {
    // Check every nested field before adding the only permitted inline images.
    if (/data:image\//i.test(JSON.stringify(data))) throw Error("Unexpected embedded image in Lite data");
  }
  data.avatars = await buildAvatars(official);
  const code = json("src/scripts.json").map(name => {
    const source = read("src/" + name + ".js");
    return mode === "lite" ? compactTables(name, source, data) : source;
  })
    .join("\n;\n") +
    (mode === "extension" ? "\n;\n" + read("extension/panel.js") : "") +
    "\n;window.atelierReady = AtelierI18n.start();";
  new Script(code);
  // Compact JSON at the serialization boundary, preserving whitespace inside strings.

  const sourceCss = read("src/styles.css");
  // Keep room under Lite's size ceiling using the same minifier as the application.
  const css = mode === "lite"
    ? createRequire(import.meta.url)("esbuild").transformSync(sourceCss, {
        loader: "css", ...liteText,
      }).code
    : sourceCss;
  if (mode === "lite") {
    data.css = css;
    data.locales = packLocales(data.locales);
  }
  const payload = JSON.stringify(data);
  const js = mode === "lite" ? liteScript(payload, code) : "const ATELIER=" + payload + ";\n" + code;
  let html = read("src/index.html");
  if (mode === "lite") {
    // Keep one separator between tags and preserve whitespace-sensitive content verbatim.
    html = html.replace(/<(pre|textarea|script|style)\b[^>]*>[\s\S]*?<\/\1>|>\s+(?=<)/gi,
      part => part.startsWith(">") ? "> " : part);
  }
  if (offline) {
    const output = mode === "lite" ? "dist/Atelier_Lite.html" : "dist/Atelier_Full.html";
    html = html.replace('<link rel="stylesheet" href="styles.css" />', () => "<style>" + (mode === "lite" ? "" : css) + "</style>")
      .replace('<script src="app.js"></script>', () => "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script>");
    if (mode === "lite" && Buffer.byteLength(html) >= 1500000)
      throw Error("Lite exceeds 1.5 MB: " + Buffer.byteLength(html));
    write(output, html);
    console.log(output, Buffer.byteLength(html), "bytes");
    return;
  }
  if (mode === "extension") {
    html = html.replace("<body>", '<body class="da-extension">');
  } else {
    write(dest + "_headers", read("src/_headers"));
    const tag = "v" + pkg.version;
    for (const name of ["README.md", "README.zh-CN.md", "README.zh-TW.md", "README.ja.md", "README.ko.md"]) {
      const doc = read(name)
        .replaceAll("](docs/", "](" + pkg.repository + "/raw/" + tag + "/docs/")
        .replace("](./REPLACEMENT_TODO.md)", "](" + pkg.repository + "/blob/" + tag + "/REPLACEMENT_TODO.md)");
      write(dest + name, doc);
    }
  }
  for (const name of ["LICENSE", "LICENSE-DATA.md", "OC_RIGHTS.md"]) write(dest + name, read(name));
  for (const file of used) write(dest + file, fs.readFileSync(at(file)));
  write(dest + "styles.css", css);
  write(dest + "app.js", js);
  write(dest + "index.html", html);
  console.log(dest, styles.length + " 套画风", used.size + " 个素材文件");
}

// Share Lite's Brotli dictionary with immutable bilingual tables. Only accept
// named array literals, leaving executable expressions and other builds alone.
function compactTables(name, source, data) {
  const tables = {
    app: ["shortLooks4", "concise4"],
    "ui/blind-box": ["world", "concept", "event", "studies221"],
    "ui/scene-director": ["themes"],
    "ui/quality": ["q"],
  }[name];
  if (!tables) return source;
  const declaration = /^( *)const (\w+) = (\[\r?\n[\s\S]*?^\1\]);$/gm;
  return source.replace(declaration, (original, indent, key, literal) => {
    if (!tables.includes(key)) return original;
    try {
      // Trailing commas before a closing bracket, on separate lines.
      const table = JSON.parse(literal.replace(/,(?=\r?\n *\])/g, ""));
      (data.tables ??= {})[key] = table;
      return indent + "const " + key + " = ATELIER.tables." + key + ";";
    } catch {
      return original;
    }
  });
}

const liteText = { minifyWhitespace: true, legalComments: "none", charset: "utf8" };

// Store each key once across locales. A null cell repeats its own key.
function packLocales(locales) {
  function columns(dicts) {
    const keys = Object.keys(dicts[0]);
    return [keys, ...dicts.map(dict => keys.map(key => {
      if (!Object.hasOwn(dict, key)) throw Error("Missing translation: " + key);
      return dict[key] === key ? null : dict[key];
    }))];
  }
  const packs = Object.values(locales);
  const catalogs = packs.map(p => p.catalog).filter(Boolean);
  const groups = Object.keys(catalogs[0]).map(group =>
    [group, columns(catalogs.map(c => c[group]))]);
  return [Object.keys(locales), columns(packs.map(p => p.ui)), groups];
}

// Serialized by the build and executed before the application reads its dictionaries.
function restoreLite(data) {
  const [languages, ui, groups] = data.locales;
  const dict = ([keys, ...rows], index) =>
    Object.fromEntries(keys.map((key, j) => [key, rows[index][j] ?? key]));
  data.locales = Object.fromEntries(languages.map((lang, i) => {
    const pack = { ui: dict(ui, i) };
    if (i) pack.catalog = Object.fromEntries(groups.map(([k, table]) => [k, dict(table, i - 1)]));
    return [lang, pack];
  }));
  document.querySelector("style").textContent = data.css;
  delete data.css;
}

// Compress only JSON. Lite runs the same plain application scripts, even on file://.
function liteScript(payload, code) {
  const require = createRequire(import.meta.url);
  const esbuild = require("esbuild");
  const app = esbuild.transformSync("(" + restoreLite.toString() + ")(ATELIER);\n" + code, { ...liteText, minifyIdentifiers: true, minifySyntax: true }).code;
  const decoder = esbuild.buildSync({
    entryPoints: [require.resolve("brotli/decompress")],
    bundle: true, write: false, minify: true, globalName: "unpackBrotli",
  }).outputFiles[0].text;
  const bytes = Buffer.from(payload);
  const packed = brotliCompressSync(bytes, {
    params: { [constants.BROTLI_PARAM_LGWIN]: 24, [constants.BROTLI_PARAM_MODE]: constants.BROTLI_MODE_TEXT },
  }).toString("base64");
  const notice = read("scripts/decoder-notices.txt");
  return "/*\n" + notice + "\n*/\n" + decoder +
    'const ATELIER=JSON.parse(new TextDecoder().decode(unpackBrotli(Uint8Array.from(atob("' +
    packed + '"),c=>c.charCodeAt(0)),' + bytes.length + ')));\n' + app;
}
