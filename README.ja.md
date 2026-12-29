# 次元工房 · Dimension Atelier

[オンラインで開く](https://dimension-atelier.pages.dev) · [v5.3.0 をダウンロード](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.3.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT、Nano Banana、Midjourney V9 向けの画像生成プロンプトを端末内で作成できます。画面は5言語に対応し、アカウントや API キーは不要です。

## v5.3.0 の変更点

- 自由演出207種とレイアウト8種、計215種すべてにカバーがあります。新しい6種ではキャラクター、衣装、背景、動作を自由に選べます。
- 「暖灰色の日常を描くマットな厚塗り」は焦げ茶の細い線を暖かな灰色のガッシュになじませます。「曇り空の青灰色と繊細な髪の素描」は涼しげな光の中で髪を一本ずつ描きます。
- 「レトロフィルムの雑誌風コラージュ 2D」は昼の実写背景を奥まで鮮明に写します。「深夜の青緑と琥珀色のボケ実写合成 2D」は遠くの灯りをぼかし、「荒い厚塗りと夜の街の実写合成 2D」は髪や服の太い筆跡にネオンの光を映します。
- 上記の5種は元の頭身を保ちます。「レトロポップな密線のちびキャラ」は瞳の色を残し、2.5頭身の姿を広角のあおりと細かなかけあみで描きます。

## 使い方

- 全画像をオフラインで使うには Atelier_Full.html を開きます。Lite は Atelier_Lite.html の隣に Atelier_Covers_Pack.zip を解凍し、画像が ./covers/ にある状態で再読み込みします。
- Chrome または Edge の拡張機能管理画面でデベロッパーモードを有効にし、Dimension-Atelier-Extension.zip を展開したフォルダーを読み込みます。自分で配信する場合は Dimension-Atelier-i18n-web.zip を静的サーバーに展開します。
- 切り替え前に JSON を書き出してください。バックアップ画面から不足分だけを復元でき、既存の編集や自作データは保持されます。

## ビルドと検証（Node.js 22.14 以上）

```sh
npm install
npx playwright install chromium
npm run verify
npm run build:release
npm run verify:release
```

コード、プロンプトデータ、キャラクターと公式画像にはそれぞれ異なる条件が適用されます。公式画像の権利は作者が保有します。

[AGPL-3.0](./LICENSE) · [CC BY-NC-SA 4.0](./LICENSE-DATA.md) · [OC © StarryYuki](./OC_RIGHTS.md)
