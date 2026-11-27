# 灯りの数が知らない間に変わる理由を探す

CS2023 の FPL-Abstraction を扱う。大域・非局所・別名を通じて書き換わる記録を実行し、明示的に入力と更新後の値を渡す関数へ修正する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 大域と非局所の更新 | 同じ大域の2回の更新と、別のクロージャの呼び出しの出力を比べる | Python Execution Model、固定クロージャの実行 |
| 別名とコピー | 二つの札が同じ場所を指す場合と、数を新しい箱へ複製する場合を比較 | 固定のオブジェクト二例 |
| 状態の明示 | 毎回10を渡して別々に計算する場合と、12を受け取って次へ渡す場合を比べる | 既存の共有の副作用教材と独立の固定関数 |

数と浅い箱一つを扱う固定例で、依存先を見つける操作と明示的な状態の渡し方を代替評価する。自由なプログラムの修正、I/Oや並行処理の副作用、深い別名の解析は評価対象外。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Python Execution Model](https://docs.python.org/3/reference/executionmodel.html#resolution-of-names)
