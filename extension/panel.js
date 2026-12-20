// Keep all director dialogs accessible while reserving the first screen for the catalog.
(() => {
  $("styleSearch").placeholder = "搜索画风";
  const tools = el("details");
  tools.append(el("summary", "高级导演工具"), $("d05-launch"), $("rq10-launch"), $("rq10c-launch"));
  document.querySelector("header").append(tools);

  const links = el("div");
  links.id = "panelLinks";
  for (const [id, label] of [
    ["styleLibrary","选画风"], ["castPanel","选角色"], ["paramPanel","调参数"], ["promptPanel","提示词"],
  ]) {
    const button = btn(label, () => $(id).scrollIntoView({block:"start"}));
    button.dataset.jump = id;
    links.append(button);
  }
  $("studio").prepend(links);
})();
