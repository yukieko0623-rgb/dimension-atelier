# Dimension Atelier (次元工坊)

[**Open the live studio**](https://dimension-atelier.pages.dev) · [Download v5.4.0](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.4.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

Compose prompts locally for ChatGPT, Nano Banana and Midjourney V9. Choose from 221 styles in five interface languages. No account, API key or backend is required.

## v5.4.0

- Six new styles bring Free Director to 213 styles. With 8 Curated Layouts, all 221 styles now have covers. Choose the character, outfit, scene and action in each new style.
- Fisheye Glitch Warp Subculture bends the edges of the frame with red and cyan ripples while keeping the eyes sharp. Dim Cyan Motion Photo Overlay pairs a finely inked figure with slow-shutter streaks of light in a dark teal photograph.
- Pink Line Halftone Moe Manga brings the figure close with wide-angle perspective, rose ink and fading dots. Cobalt Amber Dusk Cinema Anime reflects fiery clouds in rain-slick cobalt shadows. These four styles keep the character’s original proportions at 5.5–6 heads tall.
- Acid Neon Radial Doodle Chibi frames a figure 2–2.5 heads tall with bold marker strokes and neon rays. Flat Vector Street Pop Chibi uses finer lines and a full-bleed black and magenta split for a figure 3 heads tall. Both retain the character’s hairstyle, hair and eye colors, and accessories.

## Choose a download

| Edition | Open or download | Best for |
| --- | --- | --- |
| Web | [Live studio](https://dimension-atelier.pages.dev) | Instant access. For self-hosting, extract `Dimension-Atelier-i18n-web.zip` to a static HTTP server. |
| Chrome / Edge side panel | `Dimension-Atelier-Extension.zip` | Keep the studio beside your chat. Images and languages are bundled. The extension has no page access. |
| Lite + optional covers | `Atelier_Lite.html` and optionally `Atelier_Covers_Pack.zip` | Double-click the small offline file. It includes all styles and languages. It embeds nine 96×96 avatars only. Built-in styles use name cards until you add the cover pack. Old image overrides stay in your backup. |
| Full | `Atelier_Full.html` | Double-click to use the entire library offline, including covers, gallery examples and character sheets. This replaces `Atelier_Public.html`. |

Get the files from the [v5.4.0 release](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.4.0). Back up your settings before switching editions. Local storage is specific to the browser and location.

**Avatar prompts** — Choose Chinese or English for solo and paired portraits. The default follows the interface language until you choose a language. Character Studio saves an optional English description with each character file. If it is empty, the prompt uses the Chinese description and shows a reminder.

**Restore missing styles and characters** in **Backup / Help** adds missing built-ins by ID. It keeps custom entries and edits to existing styles and characters. The counters track the 221 built-in styles and 9 characters separately.

**Lite covers** — Extract the pack beside the HTML file so the files are in `./covers/*.webp`, then reload. You can also select the extracted folder in **Backup / Help** for the current session. The pack provides all 221 covers. **Show style names only** hides all style previews and remembers the setting locally.

### Load the side panel in three steps

1. Extract the extension ZIP to a permanent directory containing `manifest.json`.
2. Open `chrome://extensions` or `edge://extensions` in a current desktop browser and enable **Developer mode**.
3. Click **Load unpacked**, select that directory, then pin and click the studio icon to open the side panel.

## Preview
![Main interface and dual-zone style library](docs/preview-main.png)
![Three-platform prompt workbench](docs/preview-workbench.png)
---

## Highlights

* **Dual-Zone Style Library (221 Styles):** Choose from 213 Free Director styles and 8 Curated Layout styles. Lock individual slots or use Roll All to randomize unlocked choices.
* **New layouts** — Four-Season Prism Split keeps one face aligned across four strips of seasonal light. Beverage Gijinka Street Poster offers six drink presets and custom headlines and themes. Keep the character’s original hair and eye colors or match them to the drink.
* **Style Transfer** — Lock the reference image’s structure or allow moderate reshaping, then keep the original palette or use the target style’s colors. The studio compiles separate prompts for ChatGPT, Nano Banana, and Midjourney V9. Nano Banana uses only positive descriptions and filters out negations in both English and Chinese.
* **3-Platform Prompt Compilers:** Tailored prompt compilation for **ChatGPT** (Chinese / English), **Nano Banana** (pure positive narrative), and **Midjourney V9**.
* **5-Language UI × Decoupled Output:** Full interface localization across `简体中文` / `繁體中文` / `English` / `日本語` / `한국어`, while prompt outputs remain on stable Chinese/English baselines.
* **Zero-Dependency & Local-First:** Pure client-side HTML/CSS/JS — runs completely offline with no external API calls, accounts, or tracking.
* **Original Showcase Assets:** All third-party external reference images have been removed; cover and sample illustrations are generated from the creator's original characters (OCs).

---

## Build and test

Use Node 22.14+ and run `npm install`. Cloudflare Pages uses **`npm run build` → `dist/web`** on Node 22. The web build only writes that folder, including `_headers`.

```sh
npx playwright install chromium
npm run verify
npm run build
npm run build:release
npm run verify:release
```

Use `build:offline`, `build:lite`, `build:covers` or `build:extension` with `npm run` for individual targets. The complete release adds the web ZIP and writes all five SHA-256 digests to `dist/SHA256SUMS.txt`. Only Lite bundles a Brotli decoder. Its notices are included in the HTML.

## Three-Tier Licensing

This repository separates code, prompt data, and original character assets under distinct terms:

| Scope | License | Details |
| :--- | :--- | :--- |
| Source code & build scripts | **GNU AGPL-3.0** | [`LICENSE`](./LICENSE) |
| Style archives, prompt templates & option pools | **CC BY-NC-SA 4.0** | [`LICENSE-DATA.md`](./LICENSE-DATA.md) |
| 9 built-in original characters (OCs) & official showcase art | **All Rights Reserved** | [`OC_RIGHTS.md`](./OC_RIGHTS.md) |

> The 9 original demonstration characters (Mido, Elumi, Lisette, Koran, Flotte, Fina, Leona, Lilo and Flat White) and their official artwork remain under full copyright by **StarryYuki** and may not be reproduced, redistributed, or used commercially without explicit permission. Please review [`OC_RIGHTS.md`](./OC_RIGHTS.md) for details.

---

## Author

Created and maintained by **StarryYuki** ([@yukieko0623-rgb](https://github.com/yukieko0623-rgb)).
