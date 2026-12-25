// Keep the historical replay readers unchanged without inline JSON scripts.
for (const [id, value] of Object.entries(ATELIER.directors)) {
  const node = document.createElement("div");
  node.hidden = true;
  node.dataset.original = "";
  node.id = id;
  node.textContent = JSON.stringify(value);
  document.body.append(node);
}
delete ATELIER.directors;
const pair = (z, e) => ({ z, e });
const parse = (s) =>
  s
    .trim()
    .split("\n")
    .filter((x) => x.trim())
    .map((x) => {
      let [z, ...r] = x.split("|");
      return pair(z.trim(), r.join("|").trim() || z.trim());
    });
const clone = (x) => JSON.parse(JSON.stringify(x));
const $ = (id) => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const key = "dimension-atelier-v2";
const { styles: styles0, official, assets, notes, compat, paths } = ATELIER;
for (const [alias, file] of Object.entries(ATELIER.aliases)) paths[alias] = paths[file];
const { general: defaults, branches: BRANCH_DATA, branchOnly: BRANCH_ONLY, stylePools } = ATELIER.pools;
const roles0 = compat.roles0,
  byId = new Map(styles0.map((s) => [s.id, s]));
for (const st of styles0) {
  st.img ??= "";
  if (stylePools[st.id]) st.stylePools = stylePools[st.id];
}
for (const [key, value] of Object.entries(compat)) {
  if (key.endsWith("_STYLES")) compat[key] = value.map((id) => byId.get(id)).filter(Boolean);
  if (value.styles) value.styles = value.styles.map((id) => byId.get(id)).filter(Boolean);
}
for (const key of ["style308", "V210_STYLE", "V211_STYLE"]) compat[key] = byId.get(compat[key]);
const {
  styleCats,
  STUDY_STYLES,
  STUDY_POOLS,
  TEN_STYLES,
  TEN_POOLS,
  TEN_CURATED,
  V26_POOLS,
  POP_BRANCHES,
  POP_VARIANTS,
  BRANCH_STYLES,
  BRANCH_POOLS,
  DETAIL29,
  DETAIL_LABEL29,
  V210_STYLE,
  V210_BRANCHES,
  DETAIL210,
  DETAIL_LABEL210,
  POOLS210,
  V211_STYLE,
  V211_BRANCHES,
  DETAIL211,
  DETAIL_LABEL211,
  POOLS211,
  PXBRANCHES,
  PXPOOLS,
  DW216,
  DW219,
  DW220,
  prismOriginal221,
  prismMerged221,
  DW222,
  DW223,
  DW228,
  DW303,
  PURE303,
  CANDIDATES303,
  style308,
  PRESENCE3081_ID,
  PRESENCE3081_NATIVE,
} = compat;
const GALLERY = assets.gallery,
  GALLERY_ASSETS = Object.fromEntries(GALLERY.map((g) => [g.id, paths[g.file]]));
const upgradeStyles = styles0.filter((st) => st.restored305 || st.zone === "kit" || Object.hasOwn(ATELIER.directorDetails, st.id));
function pure303(st, lang) {
  if (!st) return "";
  const base = styles0.find((x) => x.id === st.id),
    v = PURE303[st.id];
  return v && base && st.z === base.z && st.e === base.e
    ? lang === "en"
      ? v.e
      : v.z
    : lang === "en"
      ? st.e
      : st.z;
}
function hard303(st, lang) {
  return st?.hard303 ? (lang === "en" ? st.hardEn303 : st.hardZh303) : "";
}
