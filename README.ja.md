# 次元工房 · Dimension Atelier

[オンラインで開く](https://dimension-atelier.pages.dev) · [v5.2.0 をダウンロード](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.2.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT、Nano Banana、Midjourney V9 向けの画像生成プロンプトを端末内で作成できます。画面は5言語に対応し、アカウントや API キーは不要です。

## v5.2.0 の変更点

- 自由演出201種とレイアウト8種、計209種すべてにカバーがあります。新しい6種ではキャラクター、衣装、背景、動作を自由に選べます。
- 「星夜の白フチ手描き PV」は太い墨線と白い縁取りが特徴です。「直交グリッドのレトロちびドット絵」は二頭身のキャラクターを水平な正方形のマスにそろえます。
- 「冬の強い日差しと実写合成アニメ」は冬の木漏れ日、「深夜の直射フラッシュとサブカル実写合成 2D」は冷たい直射光とペンの斜線、「逆光フィルム実写合成 2D」は35mmフィルムと金色の逆光を使います。
- 「真夏の強い逆光とみずみずしい漫画風イラスト」は白い光と汗の粒が輝きます。先行版の「柔らかな光とマットな艶のパステル一人称イラスト」も収録し、一人称視点の指の位置を手のひらの向きに合わせました。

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
