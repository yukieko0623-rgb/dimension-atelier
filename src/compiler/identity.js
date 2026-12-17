// Prompt IR v1. The UI adapters below expose selected records, never compiled text.
const IRSources = Object.create(null);
const irPair = (z = "", e = z) => ({ z, e });
const identity309 = {
  mido: irPair(
    "粉色长直姬发，齐刘海、两鬓平切，红瞳，金纹黑色大蝴蝶结缀深红玫瑰",
    "Long straight pink hime cut, blunt bangs and squared sidelocks, red eyes, oversized gold-striped black bow with a dark red rose",
  ),
  elumi: irPair(
    "银白蓬松微卷长发，层叠刘海，幽蓝星空眼，金色四角星环冠、蓝色大蝴蝶结和白花",
    "Long fluffy silver-white waves, layered bangs, deep blue star-filled eyes, gold four-point star halo, large blue ribbon and white flower",
  ),
  leona: irPair(
    "珊瑚红中长发，头顶蓬松束发，侧分层叠刘海，脑后白色大蝴蝶结，紫瞳带星形高光",
    "Medium-long coral-red hair, fluffy tied top tuft, layered side bangs, large white bow at the back, violet eyes with star highlights",
  ),
};
const atoms = {
  mido: [
    irPair(
      "粉色长直日式姬发，平直齐刘海，两侧平切鬓角为利落厚色块，后发垂顺收束；红瞳；左侧深红玫瑰黑金蝴蝶结",
      "sleek long straight pastel-pink hime-cut hair grouped into smooth broad locks, neat blunt bangs, clean thick flat-cut cheek sidelocks, crimson red eyes, dark purple-black gold-striped bow with crimson rose on the left",
    ),
    irPair(
      "黑灰紫与酒红金边礼裙，白领、荷叶袖口，酒红胸前结镶金托红菱宝石",
      "Black, gray-violet and burgundy dress with gold trim, white collar, ruffled cuffs and burgundy chest bow with a gold-set red diamond",
    ),
    irPair(
      "粉色长直姬发、平切鬓角、红瞳、深红玫瑰黑金蝴蝶结",
      "Pink hime cut, blunt sidelocks, red eyes, black and gold bow with a deep red rose",
    ),
    irPair("黑紫酒红金边裙", "Gold-trimmed black-violet and burgundy dress"),
  ],
  elumi: [
    irPair(
      "银白柔顺大波浪长发，归并为清晰宽大发束垂落，整洁柔和刘海；幽蓝星空眼；金色四角星环冠、蓝色大蝴蝶结与白花",
      "smooth softly wavy silver-white long hair gathered into clean broad flowing locks, neat gentle bangs, deep blue star-filled eyes, gold four-point-star halo, large blue ribbon and white flower",
    ),
    irPair(
      "白蓝金星圣女服，宽袖、层叠荷叶边、胸前蓝蝴蝶结和金星",
      "White and sky-blue saint dress, gold stars, wide sleeves, layered ruffles and blue chest bow",
    ),
    irPair(
      "银白长卷发、幽蓝星空眼、金星环冠、蓝结白花",
      "Silver-white waves, starry blue eyes, gold star halo, blue bow and white flower",
    ),
    irPair("白蓝金星圣女服", "White and blue saint dress with gold stars"),
  ],
  leona: [
    irPair(
      "珊瑚红中长发归并自然大发束，整洁束起的顶部发簇、顺滑侧分刘海，脑后白色大蝴蝶结，紫瞳带星形高光",
      "Medium-long coral-red hair in broad natural locks, neatly tied top tuft, smooth side-swept bangs, large white bow at the back, violet eyes with star highlights",
    ),
    irPair("年轻天才圣殿骑士的经典骑士服", "Signature uniform of a young prodigy temple knight"),
    irPair(
      "珊瑚红顶束发、星光紫瞳、脑后大白蝴蝶结",
      "Coral-red top tuft, violet star-sparkled eyes, large white bow behind the head",
    ),
    irPair("圣殿骑士服", "Temple knight uniform"),
  ],
  lisette: [
    irPair(
      "浅蓝长发、层叠刘海、明亮绿瞳，白金十字神职头饰、白花和深蓝蝴蝶结",
      "Long pale-blue hair, layered bangs, bright green eyes, white and gold cross headpiece, white flower and navy bow",
    ),
    irPair(
      "白与浅蓝金边圣职服，胸前金色十字，金环蓝晶法杖系深蓝丝带",
      "Gold-trimmed white and pale-blue clerical dress, gold chest cross, gold ring staff with a blue crystal and navy ribbon",
    ),
    irPair(
      "浅蓝长发、绿瞳、白金十字头饰、白花深蓝结",
      "Pale-blue hair, green eyes, white-gold cross headpiece, white flower and navy bow",
    ),
    irPair("白蓝金边圣职服", "Gold-trimmed blue and white clerical dress"),
  ],
};
function normalizeRole(r) {
  const base = roles0.find((x) => x.id === r.id);
  const seed =
    base && base.z === r.z && base.e === r.e && Object.hasOwn(atoms, r.id) ? atoms[r.id] : [];
  const read = (v, d) => irPair(v?.z || d.z, v?.e || v?.z || d.e);
  const identity = read(r.identity, seed[0] || irPair(r.z, r.e || r.z));
  return {
    ...r,
    identity,
    classicOutfit: read(r.classicOutfit, seed[1] || irPair()),
    chibiIdentity: read(r.chibiIdentity, seed[2] || identity),
  };
}
const mediums = {
  photo_hybrid:
    "reality cos mecha polaroid cctv merch vintageMag chekiDraw snowCompanion225 sunset225 darkNeon228 chibiRealityStreetSnap coolShadowPresence308 rqRealityFusionStreetSnap",
  watercolor: "story papercraft watercolor snowWatercolor pastelGouache303 vintageRoseGothic223",
  sketch:
    "sketch cobaltInk mintHalftoneLife floralMinimal220 rustNoirManga blackThorn228 operaNoir228 flowerInk225",
  pixel: "softPixelChibi retroPixelLife pixelLuminousCinema",
  chibi: "doodle creamChibi snowMinimal chapelStory220 characterKawaiiPopPoster",
  semi_impasto:
    "retroStreet arcane industrialPoetry crimsonShadowGothic silverJirai noirInk psychedelicPaint violetGem sunsetTravel cinemaPaintLight jewelGaze220 poeticVista221 gothicOil225 gothicCinema225 emberDream228 obsidianPrism303",
  flat_print:
    "pop ornateHeartPortrait xmas sticker gyaru graffiti bubble woodblock rock sheet idcard ligne nouveau lacquer crimsonCalligraphy minimalFashionBlocks vintageWardrobeEditorial pixelPopSchool berryPop chinesePixelPop paperDollSticker monoPopPoster nightScreenprint mutedEmotion medStickerGoth phonePortalY2K phonePortalGirls pastelPrintPortrait gothicFlat220 retroPhonePop221 retroMaximalistZakka223 spotInk225 popEditorial225 geometry225 crayon225 marker225 stainedGoth228 scarletInk228 sodaFashion228 chromaPop303 fairytaleBubblePoster minimalMangaSelfie",
};
const defaultsMeta = () => ({
  medium: "cel",
  fidelityMode: "standard",
  negExempt: [],
  simplifyRole: false,
  allowDirectorOverride: ["scene", "pose", "expression"],
});
const includesId = (s, id) => s.split(" ").includes(id);
function builtinMeta(st) {
  const m = defaultsMeta(),
    id = st.id,
    body = (st.z || "") + " " + (st.e || "");
  m.medium = Object.keys(mediums).find((k) => includesId(mediums[k], id)) || "cel";
  if (["cel", "semi_impasto", "photo_hybrid"].includes(m.medium)) {
    m.allowDirectorOverride.push("shadow", "reflect");
    if (/电影|光学|棱光/.test(st.name || "")) m.allowDirectorOverride.push("optics");
  }
  if (includesId("chekiDraw crimsonCalligraphy coolShadowPresence308", id)) {
    m.fidelityMode = "strict_raw";
    m.allowDirectorOverride = defaultsMeta().allowDirectorOverride;
  }
  m.simplifyRole =
    m.medium === "chibi" ||
    includesId(
      "softPixelChibi retroPixelLife pixelPopSchool chinesePixelPop chibiRealityStreetSnap rqRealityFusionStreetSnap",
      id,
    );
  if (
    includesId(
      "chekiDraw crimsonShadowGothic vintageWardrobeEditorial vintageMag rock sketch woodblock pastelPrintPortrait polaroid rustNoirManga ornateHeartPortrait idcard xmas nouveau gothic flowerFine225",
      id,
    ) ||
    /黑胶|花框|装饰框|相框|格纹边框|白色边框|vinyl record|ornamental frame/i.test(body)
  )
    m.negExempt.push("border");
  if (
    includesId(
      "sticker paperDollSticker sheet vintageWardrobeEditorial medStickerGoth deskCollection220",
      id,
    ) ||
    /多姿势小人|多个同一角色/.test(body)
  )
    m.negExempt.push("duplicate");
  if (
    includesId(
      "cyber catcapStreet phonePortalY2K phonePortalGirls retroPixelLife pixelPopSchool chinesePixelPop cctv",
      id,
    )
  )
    m.negExempt.push("ui");
  if (m.simplifyRole || includesId("monoPopPoster sticker minimalFashionBlocks geometry225", id))
    m.negExempt.push("perspective");
  if (/颗粒|网点|纸纹|胶片|grain|halftone/i.test(body)) m.negExempt.push("grain");
  if (id === street42)
    m.allowDirectorOverride.push("lighting", "rendering", "action", "outfit", "camera");
  return m;
}
const builtins = new Map(),
  rawLibrary = new Map();
function indexStyle(st) {
  st.zone = zone42(st);
  st.meta = builtinMeta(st);
  builtins.set(st.id, st);
  if (st.meta.fidelityMode === "strict_raw") rawLibrary.set(st.id, Object.freeze(irPair(st.z, st.e)));
}
