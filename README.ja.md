# 次元工房 · Dimension Atelier

[オンラインで開く](https://dimension-atelier.pages.dev) · [v5.0.0 をダウンロード](https://github.com/yukieko0623-rgb/dimension-atelier/releases/tag/v5.0.0)

[English](./README.md) · [简体中文](./README.zh-CN.md) · [繁體中文](./README.zh-TW.md) · [日本語](./README.ja.md) · [한국어](./README.ko.md)

ChatGPT、Nano Banana、Midjourney V9 向けの画像生成プロンプトを端末内で作成できます。画面は5言語に対応し、アカウントや API キーは不要です。

## v5.0.0 の変更点

- 過去の7スタイルを復元し、自由演出190種とレイアウト8種の全198種にカバーを用意しました。第三者の画像は使わず、オリジナルキャラクターの作例を採用しています。最後の自由スタイルの目印は紫の水晶の「？」です。
- Steam 風の8つのカテゴリから選べます。既存のカバーを CSS で斜めに切り抜き、テーマカラーのグラデーションと中央の丸いラベルを重ねました。追加画像は不要です。画像のない Lite でもグラデーションを表示し、全体検索と一覧への復帰ができます。
- ビルド時に各 WebP の幅が 512 px、サイズが 80,000 バイト以下であることを検査します。旧画像を再圧縮して Full とカバー集を軽量化しました。5言語の辞書キーを共有し、重複文字列をまとめてビルド時に圧縮することで、ソースの読みやすさを保ちつつ Lite を 1,500,000 バイト以内に抑えています。
- Flat White の髪は鎖骨のすぐ上までの巻き髪ボブで、結ばずに下ろし、ミニハットは右耳のそばに固定しました。旧フランス風クリアライン漫画の名称を5言語で「サブカル甘辛ゴシックイラスト」に変更しました。

## 使い方

- 全画像をオフラインで使うには Atelier_Full.html を開きます。Lite は Atelier_Lite.html の隣に Atelier_Covers_Pack.zip を解凍し、画像が ./covers/ にある状態で再読み込みします。
- Chrome または Edge の拡張機能管理画面でデベロッパーモードを有効にし、Dimension-Atelier-Extension.zip を展開したフォルダーを読み込みます。自分で配信する場合は Dimension-Atelier-i18n-web.zip を静的サーバーに展開します。
- 切り替え前に JSON を書き出してください。バックアップ画面から不足分だけを復元でき、既存の編集や自作データは保持されます。配布ファイルは SHA256SUMS.txt と照合できます。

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
