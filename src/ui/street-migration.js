/* RQ10D — native style registration for the v3.08.4 Lite / RQ10C host. */
(() => {
  "use strict";

  const id = "rqRealityFusionStreetSnap";
  const source = JSON.parse(document.getElementById("rq10-data").textContent);
  if (
    source.frozen.length !== 4 ||
    source.frozen.some((block, i) => window.AtelierD05.sha(block) !== source.hashes[i])
  ) {
    throw new Error("RQ10D 无法注册：母版四段 RQ 原词与研发档案的哈希不一致。");
  }
  const definition = source.frozen.join("\n\n");
  const card = byId.get(id);

  // Keep the existing first/default style and the ordering of every previous record.
  function insert(rows) {
    rows.splice(Math.min(1, rows.length), 0, clone(card));
  }

  // A user-created record in an older backup can happen to use the new ID.
  // Move its references with it so historical records still resolve to that record.
  function moveCustomReferences(state, customId) {
    function config(c) {
      if (!c) return;
      if (c.style === id) c.style = customId;
      if (c.values?._bb221?.fusion === id) c.values._bb221.fusion = customId;
      const visual = c.values?._visual228?.byStyle;
      if (visual && Object.hasOwn(visual, id)) {
        visual[customId] = visual[id];
        delete visual[id];
      }
    }
    config(state);
    for (const entry of [...(state.favorites || []), ...(state.history || [])]) config(entry.config);
    for (const image of state.gallery || []) if (image.style === id) image.style = customId;
  }

  function register(state) {
    if (!Array.isArray(state?.styles)) return state;
    const existing = state.styles.find((row) => row.id === id);
    if (existing?.rq10dVersion === 2) return state;
    if (existing?.rq10dVersion === 1) {
      if (existing.z !== definition || existing.e !== definition || existing.img)
        existing.previous41 = {
          z: existing.z,
          e: existing.e,
          img: existing.img,
          neg: existing.neg,
          raw: existing.raw,
        };
      Object.assign(existing, clone(card));
      return state;
    }
    if (existing) {
      let customId = id + "_custom";
      for (let i = 2; state.styles.some((row) => row.id === customId); i++)
        customId = id + "_custom_" + i;
      existing.id = customId;
      moveCustomReferences(state, customId);
    }
    insert(state.styles);
    return state;
  }

  for (const st of styles0) if (!builtins.has(st.id)) indexStyle(st);
  register(s);
  migrateIR(s);
  const previousUpgrade = upgrade;
  upgrade = function (backup) {
    return register(previousUpgrade(backup));
  };

  render();
})();
