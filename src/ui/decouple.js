(function () {
  const previousRender = render;

  render = function () {
    previousRender();
    let st = s.styles.find((x) => x.id === s.style);
    let h = $("decouple303Status");
    if (!h) {
      h = el("p", null, "muted");
      h.id = "decouple303Status";
      $("prompt").before(h);
    }
    h.textContent =
      st?.hard303 && roles().length !== 1
        ? "人数冲突：该画风仅允许单角色，请调整角色数量。"
        : st?.source?.startsWith("v3.03")
          ? st.source
          : "开放抽卡：画风语言与例图内容分离；复现模式保留旧配方。";
  };
  window.__decouple303 = {
    counts: () => ({
      styles: s.styles.length,
      gallery: GALLERY.length,
      assets: Object.keys(paths).length,
    }),
    pure303,
    hard303,
  };
})();
