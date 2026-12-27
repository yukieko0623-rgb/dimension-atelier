# 次元工房 · Dimension Atelier

[オンラインで開く](https://dimension-atelier.pages.dev) · [v5.1.0 をダウンロード](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.1.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT、Nano Banana、Midjourney V9 向けの画像生成プロンプトを端末内で作成できます。画面は5言語に対応し、アカウントや API キーは不要です。

## v5.1.0 の変更点

- 自由演出194種とレイアウト8種の全202種にカバーを用意しました。ChatGPT と Nano Banana の両方に対応する「ダーク魚眼・実写アニメ合成」「朝光の逆光と淡い霧の透明感イラスト」「みずみずしい薄厚塗りの一人称イラスト」の3種が加わりました。
- 少女の一人称視点では、画面の右からは右手、左からは左手が入り、親指は内側を向きます。実写旅撮りちびキャラ合成風では、目を閉じたときや笑ったときもまつ毛のカーブを控えめにしました。
- 自由演出に広角・魚眼・一人称のカメラ位置4種、街中や日常の場面7種、カメラに向けたポーズ6種、物憂げな半目の表情1種の計18項目を追加しました。
- 星を付けたお気に入りだけで抽選でき、コードで共有できます。プロンプトをコピーした直近8件のスタイルも端末に保存します。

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
