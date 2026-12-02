# 扉と橋の決まりを組んで動かそう

CS2023 の FPL-Constructs を扱う。

## 検証の根拠

短い指示から条件と動作を展開し、同じ組み立て器で扉・橋の規則を実行する。準備なしと誤った動作の反例を試し、欠けた規則を補って結果を比べる。固定の構文と有限状態の模型であり、一般の生成器の実装や保守性の計測は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clojure Macros](https://clojure.org/macros)
- [OMG Model Driven Architecture](https://www.omg.org/mda/)
