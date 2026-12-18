const COMPILERS = Object.assign(Object.create(null), { gpt: compileGPT, mj: compileMJ });
const PromptEngine = (window.PromptEngine = {
  resolveContext,
  arbitrateAndBuildIR,
  COMPILERS,
  readCore,
  extractStyleDNA,
  sanitizeVisualText,
  normalizeRole,
  getStyleMeta,
  notice: "",
  register(name, compiler) {
    if (typeof compiler !== "function") throw new TypeError("Expected a compiler function");
    COMPILERS[name] = compiler;
  },
  compile(platform, lang = "zh", shared = null) {
    const fn = COMPILERS[platform];
    if (!fn) throw Error("Unknown platform " + platform);
    const ctx = shared?.ctx || resolveContext(s),
      ir = shared?.ir || arbitrateAndBuildIR(ctx);
    const old = this.notice;
    if (ir.mode === "transfer" || ir.mode === "meta") {
      this.notice = "";
      return fn(ir, lang);
    }
    const tips =
      platform === "gpt"
        ? ir.craftGuards.warnings.map((t) => t.replace("较少，较易崩手", "较少，GPT 较易崩手"))
        : ir.craftGuards.warnings;
    this.notice = ir.blocked
      ? blockNotice.z
      : [ir.filtered.length ? "为保留当前画风，已屏蔽不兼容的导演或电影光影项。" : "", ...tips]
          .filter(Boolean)
          .join(" ");
    if (
      $("status") &&
      (old !== this.notice || (this.notice && !$("status").textContent.includes(this.notice)))
    )
      status($("status").textContent.replace(old, "").trim());
    if (ctx.id === PRESENCE3081_ID)
      IRSources.presence?.audit({
        used: ["画风原文", "人物身份", ir.scene.source, "现场光照"],
        wardrobe: ir.wardrobe,
        skipped: ir.filtered,
        warnings: [],
      });
    return fn(ir, lang);
  },
});

PromptEngine.register("nanobanana", compileNanoBanana);
