const stylize = {
  flat_print: 130,
  cel: 150,
  semi_impasto: 175,
  photo_hybrid: 120,
  watercolor: 180,
  pixel: 120,
  chibi: 140,
  sketch: 145,
};
function compileMJ(ir, lang = "en") {
  if (ir.mode === "meta") return compileMeta(ir, "mj", lang);
  if (ir.mode === "transfer") {
    const strict = ir.fidelity !== "reshape";
    const phrases = [
      extractStyleDNA(ir.style, "mj"),
      strict
        ? "faithful composition and pose matching reference image, consistent framing and subject placement"
        : "stylized artistic reinterpretation of reference subject, expressive style-adapted proportions and linework",
      ir.colorStrategy === "target"
        ? "harmonized in the target style's signature color grading and atmospheric lighting"
        : "preserving original color palette and signature hues",
      ir.curated && "framed in signature editorial graphic layout",
      ir.extraNote.replace(/--iw\s+\S+/gi, "").trim(),
    ];
    // Earlier transfer presets rely on their original image-weight suffix.
    const version = ir.mjVersion === 9 ? " --v 9" : "";
    return phrases.filter(Boolean).join(", ") + version + " --iw " + (strict ? "1.75" : "1.0");
  }
  if (ir.blocked) return blockNotice.e;
  const vivid = ir.style.mj || readCore(ir, "en");
  const g = ir.style.meta.fidelityMode === "strict_raw" ? null : ir.craftGuards;
  const content = [
    ...traitText42(ir, "e"),
    ir.style.facialOverride?.e,
    ...(ir.subject || []).map((x) => x.e),
    ...ir.style.visual.map((x) => x.e),
    castText(ir, "e"),
    g?.hair?.e,
    ...sceneParts(ir, "e"),
    g?.hand?.e,
    ...ir.lighting.map((x) => x.e),
    ir.extra,
  ];
  const no = ["watermark", "signature", ...(ir.anti ? ["extra limbs", "malformed hands"] : [])];
  if (ir.textmode === "none") no.push("unwanted lettering");
  if (ir.anti && !ir.exempt.includes("duplicate")) no.push("duplicate characters");
  const desc = [
    vivid,
    ...new Set(
      content
        .filter((x) => x && !vivid.includes(x))
        .map((x) => x.replace(/\s*--[a-z]+.*$/gi, "").trim()),
    ),
  ].join(", ");
  return (
    desc +
    " --ar " +
    ir.ratio +
    " --v 9 --raw --s " +
    (stylize[ir.style.meta.medium] || 150) +
    (ir.style.meta.positiveOnly ? "" : " --no " + no.join(", "))
  );
}
