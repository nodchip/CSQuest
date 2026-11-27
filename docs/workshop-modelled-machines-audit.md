# 扉と橋の決まりから道具を組み立てる

CS2023 の FPL-Constructs を扱う。短い指示を展開し、模型から作る道具を試そう。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| マクロ | 条件によって開けて点灯、または動かない | Clojure macroexpand-1 と実評価 |
| 生成とモデル | 扉と橋で、正しい操作と誤った操作を比較 | Clojureとゲームの生成器で4結果を照合 |
| 効果 | 規則と共通処理の分離、誤りの波及を判断 | 実測の生産性は別途評価 |

固定の状態表を扱う。任意のマクロ・モデルの記述や生産性の実測は直接評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clojure Macros](https://clojure.org/macros)
- [OMG Model Driven Architecture](https://www.omg.org/mda/)
