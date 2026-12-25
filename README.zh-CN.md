# 次元工坊 · Dimension Atelier

[**立即在线体验**](https://dimension-atelier.pages.dev) · [下载 v5.0.0](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.0.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

本地运行的 AI 绘画提示词工作台，内置 198 套画风、五语界面与三端提示词编译器。无需账号或 API 密钥。

## v5.0.0

- 恢复 7 套归档画风。190 套自由导演与 8 套精装版式现已全部配图，使用原创 OC 示范图与自由画风专属的紫色水晶问号卡，无第三方图片。自由画风固定排在末尾，提示「让您的模型自由发挥！」。
- 通过 8 张 Steam 风格的视觉分区卡浏览自由导演画风。纯 CSS 将已有封面斜切拼贴，叠加主题渐变和居中胶囊标签，无需额外图片。Lite 无图时显示渐变背景，仍可全局搜索或一键查看全部画风。
- 构建时逐张检查 198 张 WebP 封面，宽度必须为 512 px，单张上限 80,000 字节。统一压缩旧图，缩小完整版与独立封面包。五语字典共用键名、去重文本，构建时压缩数据，保留源码排版，Lite 控制在 1,500,000 字节以内。
- 五语统一馥芮白（Flat White）的外貌预设，齐肩短卷发止于锁骨上方，披散不扎发，迷你礼帽偏戴在右耳旁。原「法式清线漫画」在五语中更名为「亚文化甜酷插画风」（Subculture Sweet-Goth Illustration）。

## 多形态下载与选用指南

| 形态 | 入口或文件 | 适用场景 |
| --- | --- | --- |
| 在线版 | [打开次元工坊](https://dimension-atelier.pages.dev) | 即开即用。自托管可下载 `Dimension-Atelier-i18n-web.zip`，解压到静态网站或本地 HTTP 服务器。 |
| Chrome / Edge 侧边栏插件 | `Dimension-Atelier-Extension.zip` | 与对话页面并排使用，图片和语言包均在本地，不读取网页内容。 |
| 轻量单文件 + 独立图包 | `Atelier_Lite.html`，可选 `Atelier_Covers_Pack.zip` | 双击离线打开，保留全部画风和五语界面。内嵌 9 张 96×96 角色头像，不含三视图、画风封面或例图。无图包时，全部内置画风只显示名称卡，旧存档中的图片仍保留在备份内。 |
| 全图典藏单文件 | `Atelier_Full.html` | 双击即可离线使用全部封面、例图和角色三视图。原 `Atelier_Public.html` 从本版起更名。 |

在 [v5.0.0 发布页](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.0.0) 下载所需文件及 `SHA256SUMS.txt`。不同版本、文件路径和浏览器可能各自保存数据，切换前请先导出 JSON 备份。

**头像提示词**　单人和双人头像均可切换中文或英文，初始跟随界面语言，手动选择后会记住偏好。角色工坊支持在档案中保存英文描述。留空时，英文提示词会沿用中文描述并显示提醒。

在「备份 / 帮助」中点击「补齐内置画风和角色」，即可按 ID 补回缺失的条目。已有修改和自建内容都会保留。内置计数单独统计 198 套画风和 9 位角色。

**Lite 图包使用方法**　将图包解压到 HTML 同目录，确认图片路径为 `./covers/*.webp`，刷新即可。也可在「备份 / 帮助」手动选择解压后的 covers 文件夹，仅本次打开有效。图包包含全部 198 张封面。在筛选栏勾选「隐藏预览图，仅看画风名称卡」后，浏览器会记住选择。

### 三步加载 Chrome / Edge 侧边栏插件

1. 将插件 ZIP 解压到固定文件夹，确认其中有 `manifest.json`。
2. 在支持侧边栏的新版桌面浏览器中打开 `chrome://extensions` 或 `edge://extensions`，开启「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择该文件夹。固定并点击工坊图标即可打开侧边栏。

## 界面预览

![主界面与双区画风库](docs/preview-main.png)
![三端工作台与抽卡编译](docs/preview-workbench.png)

---

## 核心特性

* **双区画风库（共 198 套）**
  * **自由导演区（190 套）**：画风语言与主体、场景、光影、镜头完全解耦，支持单槽锁定与一键“全部抽卡”。
  * **精装版式区（8 套）**：四季分屏用三条白线分隔同一张脸上的四季光色。特饮海报提供 6 款预设，也可自定义英文大字与主题名，选择保留角色本色或将发瞳换成饮品配色。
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

## 构建与验证

使用 Node 22.14 或更高版本，先执行 `npm install`。Cloudflare Pages 继续使用 Node 22、构建命令 `npm run build` 和输出目录 `dist/web`。该命令只生成网页文件及缓存配置 `_headers`。

```sh
npx playwright install chromium
npm run verify
npm run build
npm run build:release
npm run verify:release
```

| 单独构建命令 | 产物 |
| --- | --- |
| `npm run build:offline` | 全图典藏单文件，兼容旧命令 `npm run offline` |
| `npm run build:lite` | 轻量单文件，内含 Brotli 解码器及其许可声明 |
| `npm run build:covers` | 独立图包 |
| `npm run build:extension` | `dist/extension/` 和插件 ZIP |

完整发布构建另含网页部署包，并将五件产物的校验值写入 `dist/SHA256SUMS.txt`。维护素材可运行 `npm run sync`，更新繁中词包可运行 `npm run i18n`。只检查词典与静态数据可运行 `npm run verify -- --static`。

## 素材声明与补图进度

全部 198 套画风已有封面。画廊例图单独统计，补充进度见 [实测生成图清单](./REPLACEMENT_TODO.md)。

---

## 分层开源协议（Licensing）

本项目按内容性质采用三层独立授权，使用或二次分发前请确认对应条款：

| 内容范围 | 授权协议 | 说明 |
| :--- | :--- | :--- |
| 程序源代码与构建脚本 | **[GNU AGPL-3.0](./LICENSE)** | 开源可用，修改及部署网络服务须按 AGPL-3.0 开源 |
| 画风档案、提示词模板与选项池 | **[CC BY-NC-SA 4.0](./LICENSE-DATA.md)** | 署名、非商业性使用、相同方式共享 |
| 内置 9 位原创示范角色（OC）及官方示范图 | **All Rights Reserved** | 保留所有权利，详见 [`OC_RIGHTS.md`](./OC_RIGHTS.md)，仅限工坊内预览测试与非商业署名试玩 |

> 内置示范角色名单：米朵（Mido）、艾露米（Elumi）、莉赛特（Lisette）、可兰（Koran）、芙洛缇（Flotte）、菲娜（Fina）、蕾奥娜（Leona）、梨落（Lilo）、馥芮白（Flat White）。

---

## 作者 · Author

**StarryYuki** (`@yukieko0623-rgb`)

* GitHub: https://github.com/yukieko0623-rgb
* X (Twitter): https://x.com/hanak0notfound
* 小红书: https://www.xiaohongshu.com/user/profile/62b109c2000000001b02670d
