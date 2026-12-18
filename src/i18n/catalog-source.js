// Shared by the browser and Node validators. Keys are never written to an Atelier backup.
function sourceLabels(styles, roles, pools, details) {
  const labels = { categories:{}, roles:{}, styles:{}, subtitles:{}, pools:{}, branches:{}, modules:{}, traits:{} };
  for (const s of styles) {
    labels.categories[s.category] = s.category;
    labels.styles[s.id] = s.name;
    labels.subtitles[s.id] = details[s.id]?.subtitle ?? s.category;
    for (const trait of s.styleTraits || [])
      for (const item of [trait, ...trait.options]) labels.traits[item.label] = item.label;
  }
  for (const r of roles) labels.roles[r.id] = r.name;
  for (const [key, list] of Object.entries(pools.general))
    list.forEach((item,i) => labels.pools[key+"."+i] = item.z);
  for (const branch of Object.values(pools.branches).flat()) labels.branches[branch.name] = branch.name;
  for (const group of Object.values(pools.stylePools).flat())
    for (const item of [group,...group.options]) labels.modules[item.label] = item.label;
  return labels;
}
if (typeof module !== "undefined") module.exports = sourceLabels;
