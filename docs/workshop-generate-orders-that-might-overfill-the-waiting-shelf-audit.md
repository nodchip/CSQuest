# 一つの棚で起きるまれな受付順を見つけられました

CS2023 の PDC-Evaluation を扱う。失敗に至る実行順を特定し、入力、反例、テストで調べた条件を残した。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 並びの生成と再現 | 直接 | Pythonで局所順を守る6通りを列挙。確認と追加を分けた容量1の模型は4通りで違反。二つをまとめた試験ではA/B両方の順序で1件だけ受付。 |

固定された小さな状態空間。一般のレース検出器、ファズテスト、負荷試験、実コード入力、CI/CDや実装全体は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)
- [TLA+ TLC](https://docs.tlapl.us/using:tlc:start)
