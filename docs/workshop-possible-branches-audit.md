# 通れる道だけを調べて、規則を破る入力を探す

CS2023 の FPL-Analysis を扱う。同じ許可の値が各経路をどう制約するか調べ、四つの入力を全て検査する。条件を外した版で到達する反例と、矛盾する条件で通れない道を区別する。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 到達可能な条件 | 許可なしで値が0の経路は、同じ許可を必要とする計算へ入れない | 二値入力を固定した経路の全列挙 |
| 検査 | 四入力を全列挙し、許可を確認する版で0を使う経路なし | ゲームの固定模型と Clang Static Analyzer で確認 |
| 反例 | 許可なし・要請ありで、条件を省いた版だけ0を使う。入力と経路を記録 | Clang core.DivideZero の診断経路と一致 |

二つの真偽入力で有限の固有状態を全探索する例。任意のループや並行プログラムの検証、一般の探索規模、自由な仕様・コードの記述は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang Static Analyzer Checkers](https://clang.llvm.org/docs/analyzer/checkers.html#core-dividezero)
- [Clarke・Emerson の同期機構の設計と合成](https://www.cs.cmu.edu/~emc/papers/Conference%20Papers/Design%20and%20Synthesis%20of%20Synchronization%20Skeletons.pdf)
