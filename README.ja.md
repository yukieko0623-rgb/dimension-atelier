# 次元工房 · Dimension Atelier

[オンラインで開く](https://dimension-atelier.pages.dev) · [v5.4.0 をダウンロード](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.4.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT、Nano Banana、Midjourney V9 向けの画像生成プロンプトを端末内で作成できます。画面は5言語に対応し、アカウントや API キーは不要です。

## v5.4.0 の変更点

- 自由演出に6種を追加し、全213種になりました。レイアウト8種を含む全221種にカバーがあります。新しい画風ではキャラクター、衣装、背景、動作を自由に選べます。
- 「魚眼グリッチ・サブカル」は瞳を鮮明に保ったまま、赤とシアンの波で画面の縁をゆがめます。「暗い青緑の流し撮り実写合成 2D」は横に流れる光を背景に、手描きの人物を際立たせます。
- 「ピンクの線と網点の萌え系カラー漫画」は広角で人物を手前に引き寄せます。「コバルトブルーと橙の夕焼け劇場アニメ」は雨上がりの地面に夕焼けを映します。以上の4種は元の5.5～6頭身を保ちます。
- 「蛍光アシッドポップの落書きちびキャラ」は太い黒線と集中線で2～2.5頭身に。「黒とピンクのフラットなベクターちびキャラ」は細めの線と裁ち落としの構図で3頭身に仕上げます。どちらも髪型、髪と瞳の色、アクセサリーを引き継ぎます。

## 使い方

- 全画像をオフラインで使うには Atelier_Full.html を開きます。Lite は Atelier_Lite.html の隣に Atelier_Covers_Pack.zip を解凍し、画像が ./covers/ にある状態で再読み込みします。
- Chrome または Edge の拡張機能管理画面でデベロッパーモードを有効にし、Dimension-Atelier-Extension.zip を展開したフォルダーを読み込みます。自分で配信する場合は Dimension-Atelier-i18n-web.zip を静的サーバーに展開します。
- 切り替え前に JSON を書き出してください。バックアップ画面から不足分だけを復元でき、既存の編集や自作データは保持されます。

## 画面プレビュー

![メイン画面と自由演出・レイアウトの2つに分かれた画風ライブラリ](docs/preview-main.png)
![3つのプラットフォームに対応したプロンプトスタジオとランダム生成機能](docs/preview-workbench.png)

---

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
