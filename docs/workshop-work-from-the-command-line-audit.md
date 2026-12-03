# 帳面から必要な行だけ届けよう

CS2023 の OS-Purpose を扱う。

## 検証の根拠

帳面を開き、行を絞り、数える順に操作する。別の窓口で同じ行が読めること、設定を道具に渡すのは起動時であること、途中の出力と終了結果の違いを固定の模型で調べる。Windows PowerShellのGet-ContentとWhere-Object、Node.jsのreadFileSyncを使った同じファイルの照合結果は解説に残す。任意のコマンドの入力・実行や、任意のOS APIの利用は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Microsoft PowerShell About Pipelines](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_pipelines)
- [Node.js Child Process](https://nodejs.org/api/child_process.html)
