# 共通の記録から二人が変えた箇所を見て、二つの案を統合しよう

CS2023 の SE-Teamwork を扱う。工房は担当と確認することを共有し、次に進めました。

## 検証の根拠

- 共通の元の版／西門は開いている、予定を記した版／日没に開ける予定、現場を見た版／点検の後も閉鎖中。
- 現地の状態／西門閉鎖。再び開く時刻は点検待ち、統合された版／二つを親に持ち、確かめた現在の案内がある、確認した範囲／未解決のファイルなし。記録の内容と状態を検査。
- Git 2.56.0.windows.4 の独立した一時リポジトリーで、route.txt の一行に競合を起こした。索引の第1〜3段階は順に west: open ／ west: scheduled to open at dusk ／ west: closed after inspection。統合結果は west: closed; reopening time pending inspection。未解決なし・２親を検査。
- 一時リポジトリーから取り出した共通版・作業側・相手側・統合結果を、ゲーム内の表示でも比較。入力やコマンド実行は不要。

実Gitで確認した一つの衝突を固定の選択でたどります。コマンド入力、分散チームでの実際の協働、一般の競合解決は評価しません。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Git: Basic Branching and Merging](https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging)
