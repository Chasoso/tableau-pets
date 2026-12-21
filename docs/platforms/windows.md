# Windows

Node.js 22 以降と Python 3 を用意し、PowerShell またはコマンドプロンプトでリポジトリのルートから実行します。

```powershell
npm.cmd test
npm.cmd run package
```

パッケージのビルドには `py -3` を使います。`py` が見つからない環境では `python` を使うため、Python 3 に解決されるようにしてください。 [Python の Windows 向けドキュメント](https://docs.python.org/3/using/windows.html)

`dist/` の `.tpkg` を、Tableau Desktop 2026.3.1 以降の「ファイル → パッケージのインポート」から読み込みます。パッケージは macOS と共通です。 [Tableau の対応バージョン](https://tableau.github.io/extensions-api/docs/installation/) · [Tableau の公式手順](https://help.tableau.com/current/pro/desktop/en-us/tableau-studio-workspace-extensions.htm)

Windows 実機では、インポート、歩行・着座・睡眠、歯車からの名前編集、ペインを開き直した後の名前の保持を確認します。Windows 実機での検証は未実施です。
