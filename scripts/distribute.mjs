import fs from "node:fs";
import { createHash } from "node:crypto";
import JSZip from "jszip";
import { at, build, catalog, indexFile, json, read, verify, write } from "./project.mjs";

const coversZip = "Atelier_Covers_Pack.zip";
const webZip = "Dimension-Atelier-i18n-web.zip";
const extensionZip = "Dimension-Atelier-Extension.zip";
const files = ["Atelier_Full.html", "Atelier_Lite.html", coversZip, webZip, extensionZip];

async function archive(name, entries) {
  const zip = new JSZip();
  // Fixed timestamps and ordering keep repeated builds byte-identical.
  for (const key of Object.keys(entries).sort()) {
    zip.file(key, entries[key], {
      date: new Date("2000-01-01T00:00:00Z"), createFolders: false,
      compression: /\.(webp|png)$/.test(key) ? "STORE" : "DEFLATE",
    });
  }
  write("dist/" + name, await zip.generateAsync({ type: "nodebuffer" }));
  console.log("dist/" + name);
}

function zipDirectory(name, dir) {
  const entries = {};
  for (const rel of fs.readdirSync(at(dir), { recursive: true })) {
    const file = at(dir + "/" + rel);
    if (fs.statSync(file).isFile()) entries[rel.replaceAll("\\", "/")] = fs.readFileSync(file);
  }
  return archive(name, entries);
}

async function covers() {
  const assets = json(indexFile);
  await verify(catalog(), assets, json("src/data/roles.official.json"));
  const entries = {
    "README.txt": "\uFEFF解压到 Atelier_Lite.html 同目录即可自动加载封面。也可在「备份 / 帮助」中选择 covers 文件夹。\r\n" +
      "Extract covers/ beside Atelier_Lite.html, or select the folder in Backup / Help.\r\n" +
      "© 2026 StarryYuki · All Rights Reserved. 仅限工坊内预览测试。\r\n" +
      json("package.json").repository + "/blob/main/OC_RIGHTS.md\r\n",
  };
  for (const file of Object.values(assets.covers))
    entries[file.slice("assets/".length)] = fs.readFileSync(at(file));
  await archive(coversZip, entries);
}

async function extension() {
  const { default: sharp } = await import("sharp");
  const manifest = json("extension/manifest.json");
  if (manifest.version !== json("package.json").version) throw Error("Extension version mismatch");
  await build("extension");
  for (const file of ["manifest.json", "background.js"]) write("dist/extension/" + file, read("extension/" + file));
  for (const [size, file] of Object.entries(manifest.icons)) {
    const icon = await sharp(at("extension/icon.svg")).resize(Number(size)).png().toBuffer();
    write("dist/extension/" + file, icon);
  }
  await zipDirectory(extensionZip, "dist/extension");
}

switch (process.argv[2]) {
  case "extension": await extension(); break;
  case "covers": await covers(); break;
  case "release": {
    await build("web");
    await build("full");
    await build("lite");
    await covers();
    await zipDirectory(webZip, "dist/web");
    await extension();
    const lines = files.map(name => {
      const bytes = fs.readFileSync(at("dist/" + name));
      return createHash("sha256").update(bytes).digest("hex") + "  " + name;
    });
    write("dist/SHA256SUMS.txt", lines.join("\n") + "\n");
    console.log(lines.join("\n"));
    break;
  }
  default: throw Error("Choose covers, extension or release");
}
