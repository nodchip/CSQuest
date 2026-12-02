# 一枚しか置けない棚の受付を直す

CS2023 の PDC-Evaluation を扱う。

## 検証の根拠

手動で順を組み、一人ずつの受け付けは1枚、空きの確認が重なると2枚を再現する。二人の局所順を守る6通りを列挙し、確認と追加を分ける場合の4件と一つにまとめた場合の0件の違反を比較する。見つけた失敗例を保存して同じ順で再試行する。固定の容量と入力であり、汎用の競合検出や実機の負荷は評価しない。

| 場面 | 操作と判定 | 根拠 |
| --- | --- | --- |
| 並びの生成と再現 | 直接 | Pythonで局所順を守る6通りを列挙。確認と追加を分けた容量1の模型は4通りで違反。二つをまとめた試験ではA/B両方の順序で1件だけ受付。 |

固定された小さな状態空間。一般のレース検出器、ファズテスト、負荷試験、実コード入力、CI/CDや実装全体は評価しない。

- [CS2023 原典](https://ieeecs-media.computer.org/media/education/reports/CS2023.pdf)
- [Clang ThreadSanitizer](https://clang.llvm.org/docs/ThreadSanitizer.html)
- [TLA+ TLC](https://docs.tlapl.us/using:tlc:start)
