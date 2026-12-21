# Tableau Pets

Tableau Desktop のサイドペインで、茶トラや黒猫が歩いたり、座ったり、眠ったりする Workspace Extension です。猫をクリックするとなでられます。

歯車を押すと、ペイン上部で茶トラと黒猫を選び、名前を編集できます。チェックを押すと表示が切り替わり、名前は猫ごとに保存されます。猫はペイン下端で動き続けます。歯車は Tableau のタイトルバーに実験的に配置しています。登録できない環境ではペイン内に表示します。

## ビルドとインストール

Node.js 22 以降と Python 3 を使います。ソースと `.tpkg` は macOS と Windows で共通です。 [macOS の手順](docs/platforms/macos.md) · [Windows の手順](docs/platforms/windows.md)

```sh
npm test
npm run package
```

1. ビルドで生成された `dist/Tableau-Pets-1.0.0.tpkg` を用意します。
2. Tableau Desktop 2026.3.1 以降で **ファイル → パッケージのインポート** を選び、そのファイルを開きます。
3. ツールバーの猫アイコン、または **拡張機能 → Tableau Pets** を選びます。

パッケージには画像と Tableau Extensions API が含まれています。インストール後のローカルサーバー起動や外部サービスへの接続は不要です。拡張機能はワークブックのデータを読み取りません。

## 開発

`npm start` を実行すると、[ローカルプレビュー](http://localhost:8769/?preview) で表示を確認できます。Tableau 内で変更を試すときは、パッケージを再ビルドしてインポートします。

| パス | 内容 |
| --- | --- |
| `public/` | 拡張機能の画面と Tableau 連携 |
| `public/core/` | ペットの移動・状態遷移と名前の保存 |
| `public/pets/` | ペットごとの設定、アニメーション、画像。現在は `cat/` と `black-cat/` |
| `public/vendor/` | 同梱する Tableau Extensions API とそのライセンス全文 |
| `tableau/` | Tableau パッケージと Workspace Extension のマニフェスト |
| `scripts/` | macOS・Windows 共通のビルド |
| `docs/platforms/` | OS ごとのセットアップ・実機確認手順 |
| `test/` | 猫の動き、名前の保存、タイトルバー操作、ローカル配信のテスト |
| `dist/` | ローカルで生成される配布物。Git の追跡対象外 |

## ペットを追加する

`public/pets/<id>/` に `definition.js` を置きます。専用画像を使う場合は `frames.png` を追加します。ID は小文字の英数字とハイフンを使います。[猫の定義](public/pets/cat/definition.js)を参考に、既定名、ペット固有の名前保存キー、行動とアニメーションを定義します。ブラウザープレビューとパッケージに自動で含まれます。

黒猫は茶トラと同じコマ順・アニメーションを使います。色違いの画像は、茶トラの各コマと同じ輪郭に合わせています。

新しいペットを切り替え候補にするには、[ペットの一覧](public/pets/index.js) に定義を登録します。サイドペインには選択中の1匹が表示されます。

## SDK と検証環境

同梱の SDK は Tableau Extensions API 1.18.1 です。取得元とライセンス全文は以下を参照してください。[Tableau の SDK ソース](https://github.com/tableau/extensions-api/blob/5bed92675227fd2340c65fcd3441f932b704a108/lib/tableau.extensions.1.18.1.min.js) · [同梱ライセンス](public/vendor/LICENSE.txt)

macOS の Tableau Desktop 2026.3.3 で、1.0.0 のインポート、茶トラと黒猫の表示、設定操作を確認しました。Windows 実機での検証は未実施です。
