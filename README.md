# Dimension Atelier (次元工坊)

**English** | [简体中文](./README.zh-CN.md)

A zero-dependency, local-first AI art prompt studio with **158 art styles**, a **5-language UI**, and **3-platform prompt compilers**. No backend, no API keys, no installation — open it in your browser and start creating.

[**Live Demo**](https://yukieko0623-rgb.github.io/dimension-atelier/) · [**Download v4.4.0**](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0) · [**中文说明**](./README.zh-CN.md)

---

## What’s new in v4.4.0

* **Meta-Prompt joins Free Creation and Style Transfer.** Each mode remembers its own style and settings. Write a scene or draw one of 12 Chinese–English story seeds. Mix and match four focus areas — everyday details, lighting, expression and movement, and camera composition. Choose Subtle refinement or Bold exploration. The studio builds a director’s brief locally. Copy it into an external AI assistant to expand it into 1–3 prompts for your chosen platform.
* **Six new styles, each with a compressed `.webp` cover.** Five join Free Director. The new Curated Layout, **Patisserie Glass × Ornate Frame**, offers 12 combinations of three desserts, two gold borders and two poses on the rim.
* **Faster browsing.** All 62 styles with covers appear first in the gallery. The language switcher in the top bar now uses a globe icon with a localized accessible label.
* **Nine new sets of everyday scenes and cinematic shots.** Mix 21 new options across scene, camera, lighting, pose and composition. Try framing a supermarket aisle through a shopping cart or catching a passing train at a Dutch angle.
* **Positive-only Nano Banana output.** The compiler now filters leftover negative instructions from older styles. All 158 styles pass positive-only checks in Chinese and English across all three modes.

---

## Preview
![Main interface and dual-zone style library](docs/preview-main.png)
![Three-platform prompt workbench](docs/preview-workbench.png)
---

## Highlights

* **Dual-Zone Style Library (158 Styles):** Choose from 152 Free Director styles and 6 Curated Layout styles. Lock individual slots or use Roll All to randomize unlocked choices.
* **Style Transfer** — Lock the reference image’s structure or allow moderate reshaping, then keep the original palette or use the target style’s colors. The studio compiles separate prompts for ChatGPT, Nano Banana, and Midjourney V9. Nano Banana uses only positive descriptions and filters out negations in both English and Chinese.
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
1. Go to the [**v4.4.0 Release**](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0).
2. Download **`Atelier_Public.html`**.
3. Double-click the file to open it in any modern browser — works offline with no extra setup.

### Option 3 — Self-Hosted Static Site
Download and extract **`Dimension-Atelier-i18n-web.zip`** (201 files) from the [v4.4.0 release page](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v4.4.0), then deploy it to any static web host or local HTTP server.

---

## Checksums (SHA-256)

For verification, `SHA256SUMS.txt` is also attached to the release page.

| File | SHA-256 |
| :--- | :--- |
| `Atelier_Public.html` | `52d3ef3f6ad6272b48d0527caa69c4e5e77fe2103da1a5a8788013ab54a4db61` |
| `Dimension-Atelier-i18n-web.zip` | `4d454fb9174be93e51337d3ab09dda4126beae48faefc47c601ed1f635526979` |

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
