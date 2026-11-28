# 水の流れを組み替え、全体の量を増やせました

CS2023 の AL-Strategies を扱う。容量条件を守って途中の流れを調整し、全体を増やせることを確認した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 独立した増加路の実行 | 直接 | Pythonで単位容量5辺を二経路SABT/SBATで更新。A→Bの最終流0、残り4本の流1、全体2。制約を守る反復の例を示す。 |

固定の整数容量の模型。一般の停止性、任意の容量、単体法の実装、補償や近似の証明、コードは評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [MIT Maximum Flow and Ford–Fulkerson](https://ocw.mit.edu/courses/6-046j-design-and-analysis-of-algorithms-spring-2015/resources/lecture-13-incremental-improvement-max-flow-min-cut/)
