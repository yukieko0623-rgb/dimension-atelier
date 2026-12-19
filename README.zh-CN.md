# 次元工坊 · Dimension Atelier
[English](./README.md) | **简体中文**

> 零依赖、纯本地运行的 AI 绘画提示词工作台。内置双区 163 套画风档案、三端提示词编译器与五语界面，开箱即用。
>
> *A zero-dependency, local-first AI art prompt studio featuring 163 curated styles, a 3-platform prompt compiler (ChatGPT / Nano Banana / Midjourney V9), and a 5-language UI.*

🌐 **在线体验（GitHub Pages）**：[立即打开次元工坊](https://yukieko0623-rgb.github.io/dimension-atelier/)  
📦 **离线单文件版**：前往 [v4.5.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.5.0) 下载 `Atelier_Public.html`，双击即可在浏览器离线使用。

---

## v4.5.0 更新亮点

自由导演区新增 **5 套画风**，全库现有 **163 套画风、67 张 WebP 封面**。有封面的画风优先展示。可按本地化标签搜索，套用推荐场景、景别和光影，也可以锁定自己的选择。

| 中文 | English |
| --- | --- |
| 逆光碎金·琉璃华彩 | Backlit Crushed Gold Glaze |
| 高曝留白·琉璃彩线赛璐璐 | High-Key Glaze Crisp-Line Cel |
| 阴天柔雾·静谧轻小说 | Overcast Soft-Mist Light Novel |
| 暗室冷光·色块厚涂梦核 | Darkroom Cold-Glow Impasto Dreamcore |
| 古董童话·茶墨水彩薄纱 | Antique Fairytale Sepia Watercolor |

* 简体中文、繁体中文、英语、日语和韩语均已同步画风名、简介、标签与推荐设定。
* 自由创作、风格迁移和元提示词均沿用 ChatGPT、Nano Banana 与 Midjourney V9 编译器。五套新画风在三种模式下均通过 Nano Banana 中英文纯正向检查。

---

## 界面预览

![主界面与双区画风库](docs/preview-main.png)
![三端工作台与抽卡编译](docs/preview-workbench.png)

---

## 核心特性

* **双区画风库（共 163 套）**
  * **自由导演区（157 套）**：画风语言与主体、场景、光影、镜头完全解耦，支持单槽锁定与一键“全部抽卡”。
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
2. **离线版**：在 [v4.5.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.5.0) 下载单文件 `Atelier_Public.html`，断网也能在电脑/手机浏览器直接运行。
3. **自托管版**：从 [v4.5.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.5.0) 下载 `Dimension-Atelier-i18n-web.zip`（206 个文件），解压后将内容部署到静态网站或本地 HTTP 服务器。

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
| `Atelier_Public.html` | `b25b89d649127d87dd0cd70e04220372187cabfa993a3b9c4172d56a52d421d0` |
| `Dimension-Atelier-i18n-web.zip` | `0d3d2fb3017e23c93316f49aada05c41f11bed7477cb8cbba39f2cc5eba4c721` |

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
