# 二人が使う作業台の仕様を調べる

CS2023 の FPL-Methodologies を扱う。二人が使う作業台を形式モデルにし、性質を保つ場合と反例を探し、担当を一人分記録する実装へ対応づける。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 形式仕様 | 初めは空き。出入りの許可と高々一人を別々に表す | TLA+で状態・遷移・不変条件を定義 |
| モデル検査 | 安全案の異なる状態は3、違反案は4。空き→北→北、南 | TLC 2.19の実行。違反時は全探索の前に停止 |
| 詳細化 | 担当なしと北・南をモデルの値へ写す | 固定の操作列で実装案と仕様を照合 |

二人、一つの台、有限の状態を扱う。実際のシステムの並行制御、待ちの公平性やいつか使えること、自由な仕様と実装の記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [TLA+ TLC](https://lamport.azurewebsites.net/tla/tlc.html)
- [TLC release](https://github.com/tlaplus/tlaplus/releases/tag/v1.7.4)
