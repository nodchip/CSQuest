# 先の報酬から価値と運び方を選び直した

CS2023 の AI-ML を扱う。同じMDPで価値の更新と方策の評価・改善を使い分け、先の報酬が伝わる順を追う。

## 検証の根拠

- 割引率1/2で終点価値0。ゼロ初期から同期価値反復は(0,0)→(2,6)→(3,6)。方策の初期に即終了を評価して(2,6)、AをBへ改善して(3,6)。

２状態の決定的な固定例。実装、一般の収束証明、不確かな報酬や連続状態は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Sutton と Barto の強化学習書](http://incompleteideas.net/book/the-book-2nd.html)
