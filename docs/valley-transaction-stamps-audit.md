# 二人の注文を台帳で調停する

CS2023 の DM-Internals を扱う。読取り・検証・書込みの分担を在庫と版から追い、別方式ではデータ項目の最大読取り時刻と書込み時刻による三種類の中止を判定する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 楽観的な判定 | 読取り、版の検証、書込みを区別。検証と書込みを一続きにした一項目モデル | CMU Timestamp Ordering、既存 optimisticReplay |
| 競合後の操作 | 最新の在庫が残れば再試行、なければ売切れ。一件の書込み消失を比較 | 固定モデル、CMU の競合と再試行 |
| 基本時刻順序法 | 読取りは書込み札を、書込みは最大読取り札と書込み札を比較。順序違反を中止 | CMU、既存 timestampState |

一項目・固定二取引での基本方式を扱う。複数項目の検証集合、並行性制御の実装や比較測定、Thomas の書込み規則、未確定データの読み取り対策、実際の確定・復旧は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [CMU Timestamp Ordering Concurrency Control](https://15445.courses.cs.cmu.edu/fall2022/notes/17-timestampordering.pdf)
