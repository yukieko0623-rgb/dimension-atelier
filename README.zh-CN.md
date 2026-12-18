# 次元工坊 · Dimension Atelier
[English](./README.md) | **简体中文**

> 零依赖、纯本地运行的 AI 绘画提示词工作台。内置双区 158 套画风档案、三端提示词编译器与五语界面，开箱即用。
>
> *A zero-dependency, local-first AI art prompt studio featuring 158 curated styles, a 3-platform prompt compiler (ChatGPT / Nano Banana / Midjourney V9), and a 5-language UI.*

🌐 **在线体验（GitHub Pages）**：[立即打开次元工坊](https://yukieko0623-rgb.github.io/dimension-atelier/)  
📦 **离线单文件版**：前往 [v4.4.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0) 下载 `Atelier_Public.html`，双击即可在浏览器离线使用。

---

## v4.4.0 更新亮点

* **新增第三种工作台模式「元提示词（Meta-Prompt）」**。自由创作、画风转译、元提示词分别保存各自的画风和设置。写下一个瞬间，或从 12 条中英双语灵感种子中随机抽取一条。可多选环境、光影、表情动作、镜头构图四项侧重，再选「克制微调」或「大胆脑洞」。选好目标出图端后，工坊会在本地生成导演指令框架。将它复制给外部 AI，便可请它扩写成 1～3 组生图提示词。
* **新增 6 套画风**，每套均配压缩 `.webp` 封面。其中 5 套加入自由导演区，精装版式区新增「甜点玻璃杯×精装边框插画」。3 种杯型与甜点、2 款金线边框、2 个杯沿动作可组合出 12 种版式。
* **画廊与语言切换**。62 套有封面的画风统一排在前面。顶栏语言选择器换用小地球图标，读屏标签随界面语言切换。
* **扩充 9 组现代日常与电影感机位构图素材**。场景、机位、光影、动作、构图共新增 21 个通用选项，可从购物车内透过网格取景，也可用倾斜广角捕捉深夜电车拖影。
* **修复 Nano Banana 否定词残留**。编译器统一过滤旧画风中残留的否定指令。三种模式下，全库 158 套画风均通过中英文正向输出检查。

---

## 界面预览

![主界面与双区画风库](docs/preview-main.png)
![三端工作台与抽卡编译](docs/preview-workbench.png)

---

## 核心特性

* **双区画风库（共 158 套）**
  * **自由导演区（152 套）**：画风语言与主体、场景、光影、镜头完全解耦，支持单槽锁定与一键“全部抽卡”。
  * **精装版式区（6 套）**：围绕特定视觉版式与构图语言深度打磨的高成片率套组。
* **画风转译（Style Transfer）**
  * 转译时可严格锁定原图结构或适度重塑，配色可沿用原图或采用目标画风色调。工作台为 ChatGPT、Nano Banana 和 Midjourney V9 分别编译提示词，Nano Banana 仅输出正向描述，过滤中英文否定词。
* **三端提示词编译器**
  * **ChatGPT（中 / 英）**：结构化分段输出，自带光影色温与画风红线约束。
  * **Nano Banana**：纯正向叙事编译，规避否定词带来的反向污染。
  * **Midjourney V9**：适配高浓缩视觉语序与参数规范。
* **五语界面 × 输出语言分离**
  * 界面完整支持 **简体中文 / 繁體中文 / English / 日本語 / 한국어**。
  * 提示词输出默认维持中/英高稳基线（非中文界面自动联动英文输出，随时支持手动切换与一键恢复）。
* **纯本地零依赖**
  * 无需安装运行环境、无需填写任何 API Key、不向任何外部服务器上传数据；支持配置 JSON 跨语种导入导出。

---

## 快速开始

### 方式一：直接使用（推荐）
1. **在线版**：直接访问 [GitHub Pages 在线地址](https://yukieko0623-rgb.github.io/dimension-atelier/)。
2. **离线版**：在 [v4.4.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0) 下载单文件 `Atelier_Public.html`，断网也能在电脑/手机浏览器直接运行。
3. **自托管版**：从 [v4.4.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0) 下载 `Dimension-Atelier-i18n-web.zip`（201 个文件），解压后将内容部署到静态网站或本地 HTTP 服务器。

### 方式二：本地构建与二次开发
```bash
# 同步素材与封面（拖入新实测图后运行）
node scripts/sync-assets.mjs

# 根据简体中文源词条更新繁中词包，并校验五语词典
node scripts/sync-i18n.mjs --write

# 仅校验词典与静态数据
node scripts/verify.mjs --static

# 构建在线版与离线单文件版
node scripts/build-web.mjs
node scripts/build-offline.mjs

# 运行静态检查、网页版和离线版浏览器回归
node scripts/verify.mjs
```

---

## 文件校验（SHA-256）

发布页同时提供 `SHA256SUMS.txt`，可用于核对下载文件。

| 文件 | SHA-256 |
| :--- | :--- |
| `Atelier_Public.html` | `52d3ef3f6ad6272b48d0527caa69c4e5e77fe2103da1a5a8788013ab54a4db61` |
| `Dimension-Atelier-i18n-web.zip` | `4d454fb9174be93e51337d3ab09dda4126beae48faefc47c601ed1f635526979` |

---

## 素材声明与补图进度

为严格遵守素材版权边界，本公开仓库已 **100% 清零所有第三方外部参考图**。当前展示图全部为作者基于原创角色（OC）亲自实测生成的作品；尚未覆盖封面的画风会自动平滑降级为配色文字卡片，不影响任何提示词编译功能。后续补图进度持续维护于 [`REPLACEMENT_TODO.md`](./REPLACEMENT_TODO.md)。

---

## 分层开源协议（Licensing）

本项目按内容性质采用三层独立授权，使用或二次分发前请确认对应条款：

| 内容范围 | 授权协议 | 说明 |
| :--- | :--- | :--- |
| 程序源代码与构建脚本 | **[GNU AGPL-3.0](./LICENSE)** | 开源可用，修改及部署网络服务须按 AGPL-3.0 开源 |
| 画风档案、提示词模板与选项池 | **[CC BY-NC-SA 4.0](./LICENSE-DATA.md)** | 署名、非商业性使用、相同方式共享 |
| 内置 8 位原创示范角色（OC）及官方示范图 | **All Rights Reserved** | 保留所有权利，详见 [`OC_RIGHTS.md`](./OC_RIGHTS.md)，仅限工坊内预览测试与非商业署名试玩 |

> 内置示范角色名单：米朵（Mido）、艾露米（Elumi）、莉赛特（Lisette）、可兰（Koran）、芙洛缇（Flotte）、菲娜（Fina）、蕾奥娜（Leona）、梨落（Lilo）。

---

## 作者 · Author

**StarryYuki** (`@yukieko0623-rgb`)

* GitHub: https://github.com/yukieko0623-rgb
* X (Twitter): https://x.com/hanak0notfound
* 小红书: https://www.xiaohongshu.com/user/profile/62b109c2000000001b02670d
