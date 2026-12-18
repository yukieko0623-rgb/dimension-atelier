# Dimension Atelier (次元工坊)

**English** | [简体中文](./README.zh-CN.md)

A zero-dependency, local-first AI art prompt studio with **152 art styles**, a **5-language UI**, and **3-platform prompt compilers**. No backend, no API keys, no installation — open it in your browser and start creating.

[**Live Demo**](https://yukieko0623-rgb.github.io/dimension-atelier/) · [**Download v4.3.0**](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.3.0) · [**中文说明**](./README.zh-CN.md)

---

## Preview
![Main interface and dual-zone style library](docs/preview-main.png)
![Three-platform prompt workbench](docs/preview-workbench.png)
---

## Highlights

* **Dual-Zone Style Library (152 Styles):** Choose from 147 Free Director styles and 5 Curated Layout styles. Lock individual slots or use Roll All to randomize unlocked choices.
* **Style Transfer** — Switch between Free Creation and Style Transfer without losing your settings. Lock the reference image’s structure or allow moderate reshaping, then keep the original palette or use the target style’s colors. The studio compiles separate prompts for ChatGPT, Nano Banana, and Midjourney V9. Nano Banana uses only positive descriptions and filters out negations in both English and Chinese.
* **3-Platform Prompt Compilers:** Tailored prompt compilation for **ChatGPT** (Chinese / English), **Nano Banana** (pure positive narrative), and **Midjourney V9**.
* **5-Language UI × Decoupled Output:** Full interface localization across `简体中文` / `繁體中文` / `English` / `日本語` / `한국어`, while prompt outputs remain on stable Chinese/English baselines.
* **Zero-Dependency & Local-First:** Pure client-side HTML/CSS/JS — runs completely offline with no external API calls, accounts, or tracking.
* **Original Showcase Assets:** All third-party external reference images have been removed; cover and sample illustrations are generated from the creator's original characters (OCs).

---

## Quick Start

### Option 1 — Online Demo (Fastest)
Open the live site directly in your browser:
**https://yukieko0623-rgb.github.io/dimension-atelier/**

### Option 2 — Offline Single File (Recommended)
1. Go to the [**v4.3.0 Release**](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.3.0).
2. Download **`Atelier_Public.html`**.
3. Double-click the file to open it in any modern browser — works offline with no extra setup.

### Option 3 — Self-Hosted Static Site
Download and extract **`Dimension-Atelier-i18n-web.zip`** (195 files) from the [v4.3.0 release page](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.3.0), then deploy it to any static web host or local HTTP server.

---

## Checksums (SHA-256)

For verification, `SHA256SUMS.txt` is also attached to the release page.

| File | SHA-256 |
| :--- | :--- |
| `Atelier_Public.html` | `0cb44f8ef85a0684c381df852f72c17cac6306ab8cb778a19da9ee29318ee555` |
| `Dimension-Atelier-i18n-web.zip` | `5d1c4614f509ca0a5bd9f40eff0b5ba4dfea86436ac11b53ddd20a7584fbe0fe` |

---

## Three-Tier Licensing

This repository separates code, prompt data, and original character assets under distinct terms:

| Scope | License | Details |
| :--- | :--- | :--- |
| Source code & build scripts | **GNU AGPL-3.0** | [`LICENSE`](./LICENSE) |
| Style archives, prompt templates & option pools | **CC BY-NC-SA 4.0** | [`LICENSE-DATA.md`](./LICENSE-DATA.md) |
| 8 built-in original characters (OCs) & official showcase art | **All Rights Reserved** | [`OC_RIGHTS.md`](./OC_RIGHTS.md) |

> The 8 original demonstration characters and their official artwork remain under full copyright by **StarryYuki** and may not be reproduced, redistributed, or used commercially without explicit permission. Please review [`OC_RIGHTS.md`](./OC_RIGHTS.md) for details.

---

## Author

Created and maintained by **StarryYuki** ([@yukieko0623-rgb](https://github.com/yukieko0623-rgb)).
