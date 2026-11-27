# 品と台の組合せで道具を選ぶ

CS2023 の FPL-Constructs を扱う。機能を共用する仕組みと、呼ぶ操作を決める仕組みを使い分けよう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 継承とミックスイン | 親の順序と鈴の追加 | [Pythonの継承順](workshop-inherited-tools-audit.md) と[機能の追加](workshop-shared-promises-audit.md) |
| トレイト | 同名の操作を指定し、出力4と9 | Rustの同上の依頼で診断と照合 |
| 多重メソッド | 品と台の4通りから操作を選ぶ | Clojure 1.12 の defmulti と defmethod で確認 |

四種類の仕組みを固定例で比較する。自由なクラス設計や、任意のディスパッチの優先順位は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clojure Multimethods](https://clojure.org/reference/multimethods)
