# 次元工坊 · Dimension Atelier

[**立即線上體驗**](https://dimension-atelier.pages.dev) · [下載 v5.2.0](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.2.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

本地執行的 AI 繪畫提示詞工作臺，內建 209 套畫風、五語介面與三端提示詞編譯器。無需帳號或 API 金鑰。

## v5.2.0

- 全部 209 套畫風均附封面，含 201 套自由導演畫風與 8 套精裝版式。六款新畫風均可搭配自選角色、穿搭、場景與動作。
- 「星夜白邊手繪 PV」用黑色鋼筆線和白色貼紙邊勾出剪影。「正交復古低像素 Q 版」將兩頭身精靈對齊 0° 方格，光池隨場景光源變化。
- 「冬日強光實景日系」強調清冷斑駁的日光，「深夜閃光亞文化實景 2D」用冷白直閃照亮排線，「逆光底片實景 2D」將平面動漫臉融入暖灰 35mm 底片與金色逆光。
- 「盛夏水光強逆光輕漫」以乳白強光、微汗和水晶瞳表現夏日活力。預覽版的「柔霧軟萌膠感 POV」也已收錄，保留深色層次與輕薄柔光。兩款 POV 畫風的手指配置會隨掌心方向與動作調整。

## 多形態下載與選用指南

| 形態 | 入口或檔案 | 適用場景 |
| --- | --- | --- |
| 線上版 | [開啟次元工坊](https://dimension-atelier.pages.dev) | 即開即用。自託管可下載 `Dimension-Atelier-i18n-web.zip`，解壓到靜態網站或本地 HTTP 伺服器。 |
| Chrome / Edge 側邊欄外掛 | `Dimension-Atelier-Extension.zip` | 與對話頁面並排使用，圖片和語言包均在本地，不讀取網頁內容。 |
| 輕量單檔案 + 獨立圖包 | `Atelier_Lite.html`，可選 `Atelier_Covers_Pack.zip` | 雙擊離線開啟，保留全部畫風和五語介面。內嵌 9 張 96×96 角色頭像，不含三檢視、畫風封面或例圖。無圖包時，全部內建畫風只顯示名稱卡，舊存檔中的圖片仍保留在備份內。 |
| 全圖典藏單檔案 | `Atelier_Full.html` | 雙擊即可離線使用全部封面、例圖和角色三檢視。原 `Atelier_Public.html` 從本版起更名。 |

在 [v5.2.0 發布頁](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.2.0) 下載所需檔案。不同版本、檔案路徑和瀏覽器可能各自儲存資料，切換前請先匯出 JSON 備份。

**頭像提示詞**　單人和雙人頭像均可切換中文或英文，初始跟隨介面語言，手動選擇後會記住偏好。角色工坊支援在檔案中儲存英文描述。留空時，英文提示詞會沿用中文描述並顯示提醒。

在「備份 / 幫助」中點選「補齊內建畫風和角色」，即可按 ID 補回缺失的條目。已有修改和自建內容都會保留。內建計數單獨統計 209 套畫風和 9 位角色。

**Lite 圖包使用方法**　將圖包解壓到 HTML 同目錄，確認圖片路徑為 `./covers/*.webp`，重新整理即可。也可在「備份 / 幫助」手動選擇解壓後的 covers 資料夾，僅本次開啟有效。圖包包含全部 209 張封面。在篩選欄勾選「隱藏預覽圖，僅看畫風名稱卡」後，瀏覽器會記住選擇。

### 三步載入 Chrome / Edge 側邊欄外掛

1. 將外掛 ZIP 解壓到固定資料夾，確認其中有 `manifest.json`。
2. 在支援側邊欄的新版桌面瀏覽器中開啟 `chrome://extensions` 或 `edge://extensions`，開啟「開發者模式」。
3. 點選「載入已解壓的擴充套件程式」，選擇該資料夾。固定並點選工坊圖示即可開啟側邊欄。

## 介面預覽

![主介面與雙區畫風庫](docs/preview-main.png)
![三端工作臺與抽卡編譯](docs/preview-workbench.png)

---

## 核心特性

* **雙區畫風庫（共 209 套）**
  * **自由導演區（201 套）**：畫風語言與主體、場景、光影、鏡頭完全解耦，支援單槽鎖定與一鍵“全部抽卡”。
  * **精裝版式區（8 套）**：四季分屏用三條白線分隔同一張臉上的四季光色。特飲海報提供 6 款預設，也可自定義英文大字與主題名，選擇保留角色本色或將發瞳換成飲品配色。
* **畫風轉譯（Style Transfer）**
  * 轉譯時可嚴格鎖定原圖結構或適度重塑，配色可沿用原圖或採用目標畫風色調。工作臺為 ChatGPT、Nano Banana 和 Midjourney V9 分別編譯提示詞，Nano Banana 僅輸出正向描述，過濾中英文否定詞。
* **三端提示詞編譯器**
  * **ChatGPT（中 / 英）**：結構化分段輸出，自帶光影色溫與畫風紅線約束。
  * **Nano Banana**：純正向敘事編譯，規避否定詞帶來的反向汙染。
  * **Midjourney V9**：適配高濃縮視覺語序與引數規範。
* **五語介面 × 輸出語言分離**
  * 介面完整支援 **簡體中文 / 繁體中文 / English / 日本語 / 한국어**。
  * 提示詞輸出預設維持中/英高穩基線（非中文介面自動聯動英文輸出，隨時支援手動切換與一鍵恢復）。
* **純本地零依賴**
  * 無需安裝執行環境、無需填寫任何 API Key、不向任何外部伺服器上傳資料；支援配置 JSON 跨語種匯入匯出。

---

## 建置與驗證

使用 Node 22.14 或更高版本，先執行 `npm install`。Cloudflare Pages 繼續使用 Node 22、建置命令 `npm run build` 和輸出目錄 `dist/web`。該命令只生成網頁檔案及快取配置 `_headers`。

```sh
npx playwright install chromium
npm run verify
npm run build
npm run build:release
npm run verify:release
```

| 單獨建置命令 | 產物 |
| --- | --- |
| `npm run build:offline` | 全圖典藏單檔案，相容舊命令 `npm run offline` |
| `npm run build:lite` | 輕量單檔案，內含 Brotli 解碼器及其許可宣告 |
| `npm run build:covers` | 獨立圖包 |
| `npm run build:extension` | `dist/extension/` 和外掛 ZIP |

完整發布建置另含網頁部署包，並將五件產物的校驗值寫入 `dist/SHA256SUMS.txt`。維護素材可執行 `npm run sync`，更新繁中詞包可執行 `npm run i18n`。只檢查詞典與靜態資料可執行 `npm run verify -- --static`。

## 素材宣告與補圖進度

全部 209 套畫風已有封面。畫廊例圖單獨統計，補充進度見 [實測生成圖清單](./REPLACEMENT_TODO.md)。

---

## 分層開源協議（Licensing）

本專案按內容性質採用三層獨立授權，使用或二次分發前請確認對應條款：

| 內容範圍 | 授權協議 | 說明 |
| :--- | :--- | :--- |
| 程式原始碼與建置腳本 | **[GNU AGPL-3.0](./LICENSE)** | 開源可用，修改及部署網路服務須按 AGPL-3.0 開源 |
| 畫風檔案、提示詞模板與選項池 | **[CC BY-NC-SA 4.0](./LICENSE-DATA.md)** | 署名、非商業性使用、相同方式共享 |
| 內建 9 位原創示範角色（OC）及官方示範圖 | **All Rights Reserved** | 保留所有權利，詳見 [`OC_RIGHTS.md`](./OC_RIGHTS.md)，僅限工坊內預覽測試與非商業署名試玩 |

> 內建示範角色名單：米朵（Mido）、艾露米（Elumi）、莉賽特（Lisette）、可蘭（Koran）、芙洛緹（Flotte）、菲娜（Fina）、蕾奧娜（Leona）、梨落（Lilo）、馥芮白（Flat White）。

---

## 作者 · Author

**StarryYuki** (`@yukieko0623-rgb`)

* GitHub: https://github.com/yukieko0623-rgb
* X (Twitter): https://x.com/hanak0notfound
* 小紅書: https://www.xiaohongshu.com/user/profile/62b109c2000000001b02670d
